// Sunshine Finance - Local Proxy Server for LUSE Data
// Uses Puppeteer (headless browser) to bypass Cloudflare challenges
//
// Usage:  node server.js
// Serves the app at http://localhost:3000
// API endpoints:
//   GET /api/luse/market-data   - proxies LUSE daily stock data
//   GET /api/luse/bonds         - proxies LUSE listed debt instruments

const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');

puppeteer.use(StealthPlugin());

const PORT = 3000;

// MIME types for static files
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
};

// ---- Puppeteer Browser Pool ----
let browser = null;

async function getBrowser() {
  if (!browser || !browser.connected) {
    console.log('[puppeteer] Launching browser...');
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
        '--disable-infobars',
        '--window-size=1920,1080',
        '--disable-features=IsolateOrigins,site-per-process',
      ],
    });
    console.log('[puppeteer] Browser ready (stealth mode)');
  }
  return browser;
}

// Close and re-create browser to get fresh fingerprint
async function recycleBrowser() {
  if (browser && browser.connected) {
    try { await browser.close(); } catch(e) {}
    browser = null;
  }
}

async function fetchPageWithPuppeteer(url) {
  const b = await getBrowser();
  const page = await b.newPage();

  try {
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1920, height: 1080 });

    console.log(`[puppeteer] Navigating to ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

    // Wait for Cloudflare challenge to resolve (if any)
    // Look for a table or standard page content
    try {
      await page.waitForSelector('table', { timeout: 30000 });
      console.log('[puppeteer] Table found on page');
    } catch (e) {
      // Cloudflare may still be solving - wait and retry
      console.warn('[puppeteer] No table yet, waiting for Cloudflare...');
      await new Promise(r => setTimeout(r, 10000));
      try {
        await page.waitForSelector('table', { timeout: 20000 });
        console.log('[puppeteer] Table found after extra wait');
      } catch (e2) {
        console.warn('[puppeteer] No table found, returning page content anyway');
      }
    }

    // Small delay to ensure JS rendering completes
    await new Promise(r => setTimeout(r, 2000));

    const html = await page.content();
    console.log(`[puppeteer] Got ${html.length} bytes from ${url}`);
    return html;
  } finally {
    await page.close();
  }
}

// ---- In-memory cache ----
const cache = {};
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes (LUSE data typically updates once per trading day)

async function fetchWithCache(url) {
  const now = Date.now();
  if (cache[url] && (now - cache[url].timestamp) < CACHE_TTL) {
    console.log(`[cache hit] ${url}`);
    return cache[url].body;
  }

  console.log(`[fetching] ${url}`);
  const html = await fetchPageWithPuppeteer(url);

  if (html && html.length > 1000) {
    // Check if Cloudflare challenge page leaked through
    if (html.includes('challenge-platform') && !html.includes('<table')) {
      console.warn(`[cloudflare] Challenge page detected for ${url}`);
      // Recycle browser for next attempt
      await recycleBrowser();
      if (cache[url]) {
        console.log('[cache fallback] Returning stale cache');
        return cache[url].body;
      }
      throw new Error('Cloudflare challenge could not be solved');
    }

    cache[url] = { body: html, timestamp: now };
    return html;
  }

  throw new Error('Empty or invalid response');
}

// ---- Static File Server ----
function serveStatic(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
}

// ---- HTTP Server ----
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // CORS headers for API
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API: LUSE Market Data
  if (url.pathname === '/api/luse/market-data') {
    try {
      const html = await fetchWithCache('https://www.luse.co.zm/trading/market-data/');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (err) {
      console.error('[api error]', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // API: LUSE Bonds
  if (url.pathname === '/api/luse/bonds') {
    try {
      const html = await fetchWithCache('https://www.luse.co.zm/listed-debt-instruments/');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (err) {
      console.error('[api error]', err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Static files
  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  filePath = path.join(__dirname, filePath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  serveStatic(filePath, res);
});

// ---- Startup ----
(async () => {
  // Pre-launch browser so first request is fast
  try {
    await getBrowser();
  } catch (err) {
    console.error('[startup] Failed to launch browser:', err.message);
    console.error('Make sure puppeteer is installed: npm install puppeteer');
    process.exit(1);
  }

  server.listen(PORT, () => {
    console.log(`\n  ☀️  Sunshine Finance Server (Puppeteer)`);
    console.log(`  ────────────────────────────────────────`);
    console.log(`  App:    http://localhost:${PORT}`);
    console.log(`  API:    http://localhost:${PORT}/api/luse/market-data`);
    console.log(`          http://localhost:${PORT}/api/luse/bonds`);
    console.log(`\n  Press Ctrl+C to stop\n`);
  });
})();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n[shutdown] Closing browser...');
  if (browser) await browser.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  if (browser) await browser.close();
  process.exit(0);
});
