# CRM Application Specification

## 1. Project Overview

- **Project Name**: NeonCRM
- **Type**: Single-page web application
- **Core Functionality**: A sleek customer relationship management dashboard with CRUD operations, dark/light mode toggle, and data visualization
- **Target Users**: Small business owners and sales teams

## 2. UI/UX Specification

### Layout Structure

- **Header**: Fixed top navigation with logo, search bar, theme toggle, and user avatar
- **Sidebar**: Collapsible left sidebar (280px) with navigation menu
- **Main Content**: Fluid content area with customer cards/table view
- **Modal**: Centered modal for add/edit customer forms

### Responsive Breakpoints
- Desktop: 1200px+
- Tablet: 768px - 1199px
- Mobile: < 768px (sidebar becomes hamburger menu)

### Visual Design

#### Color Palette

**Light Theme:**
- Background: `#f8f9fc`
- Surface: `#ffffff`
- Primary: `#6366f1` (indigo)
- Secondary: `#22d3ee` (cyan)
- Text Primary: `#1e293b`
- Text Secondary: `#64748b`
- Border: `#e2e8f0`
- Success: `#10b981`
- Warning: `#f59e0b`
- Danger: `#ef4444`

**Dark Theme:**
- Background: `#0f172a`
- Surface: `#1e293b`
- Primary: `#818cf8`
- Secondary: `#67e8f9`
- Text Primary: `#f1f5f9`
- Text Secondary: `#94a3b8`
- Border: `#334155`
- Success: `#34d399`
- Warning: `#fbbf24`
- Danger: `#f87171`

#### Typography
- **Font Family**: "Outfit" (Google Fonts) - modern geometric sans-serif
- **Headings**: 700 weight
  - H1: 32px
  - H2: 24px
  - H3: 18px
- **Body**: 400 weight, 14px
- **Small**: 12px

#### Spacing System
- Base unit: 4px
- XS: 4px, SM: 8px, MD: 16px, LG: 24px, XL: 32px, 2XL: 48px

#### Visual Effects
- Border radius: 12px (cards), 8px (buttons), 6px (inputs)
- Shadows (light): `0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)`
- Shadows (dark): `0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)`
- Transitions: 200ms ease-out for all interactive elements
- Hover effects: Scale 1.02 on cards, brightness shift on buttons

### Components

#### Header
- Logo (left): "NeonCRM" text with gradient
- Search bar (center): Rounded input with search icon
- Theme toggle (right): Sun/moon icon button
- User avatar: Circular initials with

#### Sidebar
- Navigation items with icons:
  - Dashboard (grid icon)
  - Customers (users icon)
  - Leads (target icon)
  - Deals (briefcase icon)
  - Settings (gear icon)
- Active state: highlighted background with accent border

#### Customer Cards (Grid View)
- Avatar with status indicator
- Name, email, phone
- Company name
- Status badge (Active/Inactive/Lead)
- Total deals value
- Quick action buttons (edit, delete)

#### Customer Table (List View)
- Sortable columns: Name, Email, Company, Status, Deals Value, Last Contact
- Row hover effect
- Checkbox for bulk actions

#### Add/Edit Modal
- Form fields: Name*, Email*, Phone, Company, Status, Notes
- Save and Cancel buttons
- Smooth fade-in animation

#### Stats Cards (Dashboard)
- Total Customers
- Total Revenue
- New Leads (this month)
- Conversion Rate
- Each with icon, value, and percentage change

## 3. Functionality Specification

### Core Features

1. **View Customers**
   - Grid view (default) and list view toggle
   - Search by name, email, or company
   - Filter by status (All, Active, Inactive, Lead)
   - Sort by any column

2. **Add Customer**
   - Open modal form
   - Validate required fields (name, email)
   - Save to JSON data source
   - Show success notification

3. **Edit Customer**
   - Pre-populate form with existing data
   - Update customer in JSON
   - Show success notification

4. **Delete Customer**
   - Confirmation dialog
   - Remove from JSON
   - Show success notification

5. **Theme Toggle**
   - Persist preference in localStorage
   - Smooth transition between themes
   - System preference detection on first load

6. **Dashboard Stats**
   - Calculate totals from customer data
   - Display key metrics with visual indicators

### Data Structure (customers.json)
```json
{
  "customers": [
    {
      "id": "uuid",
      "name": "string",
      "email": "string",
      "phone": "string",
      "company": "string",
      "status": "active|inactive|lead",
      "dealsValue": number,
      "lastContact": "ISO date",
      "avatar": "url or null",
      "notes": "string"
    }
  ]
}
```

### Edge Cases
- Empty state: Show friendly message when no customers
- Long text: Truncate with ellipsis
- Invalid email: Show validation error
- Network error: Show retry option

## 4. Acceptance Criteria

- [ ] Page loads without errors
- [ ] Dark/light mode toggle works and persists
- [ ] At least 10 dummy customers displayed
- [ ] Search filters customers in real-time
- [ ] Status filter works correctly
- [ ] Add customer modal opens and saves new data
- [ ] Edit customer pre-fills form and updates data
- [ ] Delete customer with confirmation works
- [ ] View toggle (grid/list) works
- [ ] Responsive on mobile/tablet
- [ ] Smooth animations and transitions
- [ ] Dashboard stats calculate correctly
