import { getStore } from "@netlify/blobs";

const HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const DEFAULT_DATA = {
  expenses: [],
  investments: [],
  transactions: [],
};

export default async (req, context) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: HEADERS });
  }

  const store = getStore("finance-data");

  if (req.method === "GET") {
    try {
      const data = await store.get("app-state", { type: "json" });
      return new Response(JSON.stringify(data || DEFAULT_DATA), {
        status: 200,
        headers: HEADERS,
      });
    } catch (err) {
      console.error("Failed to read data:", err);
      return new Response(JSON.stringify(DEFAULT_DATA), {
        status: 200,
        headers: HEADERS,
      });
    }
  }

  if (req.method === "PUT") {
    try {
      const body = await req.json();

      // Validate structure
      const data = {
        expenses: Array.isArray(body.expenses) ? body.expenses : [],
        investments: Array.isArray(body.investments) ? body.investments : [],
        transactions: Array.isArray(body.transactions) ? body.transactions : [],
      };

      await store.setJSON("app-state", data);

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: HEADERS,
      });
    } catch (err) {
      console.error("Failed to save data:", err);
      return new Response(JSON.stringify({ error: "Failed to save data" }), {
        status: 500,
        headers: HEADERS,
      });
    }
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405,
    headers: HEADERS,
  });
};

export const config = {
  path: "/api/data",
};
