# Redi Mahagedara — Online Order Management Demo
A personalised independent client demonstration by Dopmin Technologies for a fabric business operating through online orders only (WhatsApp, Facebook, Instagram, other online channels).

The supplied business emblem is included, with an AI-assisted transparent-background extract for the interface. The original reference artwork is also included, unmodified. Confirm the client-approved logo and branding before publishing or using it in a production application.

## Run locally
Use Node.js 22 LTS or another supported Node.js version (Next.js requires Node 20.9+).

```bash
npm ci
npm audit
npm run dev
```

Open http://localhost:3000. December 2026 is the initial report month to display fictional example data. Use the date filters for other periods. Close the development server with Ctrl+C, then run:

```bash
npm run typecheck
npm run build
npm start
```

## GitHub and Vercel
1. Extract the ZIP and open the `redi-mahagedara-demo` folder containing package.json.
2. Create a clean private GitHub repository named `redi-mahagedara-demo` (no generated README, gitignore or license).
3. Commit and push the project. The included .gitignore excludes node_modules, .next, environment files and local Vercel state.
4. In Vercel, Add New → Project, import your new repository, choose Next.js, leave the root directory at the folder containing package.json, and use the default install/build commands.
5. No environment variables or database are required. Deploy in a Vercel workspace whose plan permits your business use. Test the generated deployment URL before sharing it privately with the prospective client.
6. This project is not an official business portal or endorsement.

## Demo features
- Online order entry with customer details, social channel, fabric quantities in metres or yards, discounts and delivery charge.
- One management dashboard: no cashier checkout or in-store income channel. New → Confirmed → Packed → Dispatched → Delivered.
- New orders reserve fabric immediately. Available stock = physical stock minus reserved quantities. Dispatch deducts physical stock and removes the reservation. Cancellation before dispatch releases reservations, and for amounts received records a fictional refund. Actual post-dispatch returns/refunds are outside this demo.
- Record bank transfer and cash-on-delivery payments, partial payments and due balance. All payment records are illustrative, not actual money transfers.
- Add/edit products, inventory availability, flags for low stock (≤15 of the product unit), add/update/delete operating expenses, customer history and delivery register.
- Manual courier and tracking references; no real courier or social-platform integrations.
- Daily/monthly/yearly/all-time financial reports, CSV exports, browser Print/Save as PDF invoice and financial reports.
- Local JSON backup export and validated restore/reset.
- Responsive desktop/mobile design, original Dopmin artwork/fonts, supplied client-theme colours.

## Data and accounting limitations
All data in this demo is fictional. Never enter real customer addresses, phone numbers, payment references, or confidential operational records. Data is localStorage on a particular browser/origin, not a shared database. No authentication, role-based authorization, online payment gateways, social-media APIs, courier APIs, real invoice/tax compliance, real stock or business records, or automated server backups are included. Clearing browser storage erases local changes. Use Export backup to preserve demo records.

Report order value counts non-cancelled orders by order creation date; received payments are net receipts/refunds by payment date. Estimated operating profit is delivered-order value for the order-date cohort less captured fabric cost and manually entered period expenses. It is a sample operating estimate, not audited financial accounts, accrual accounting, a tax statement, or courier cost accounting. Reports do not automatically reconcile real COD remittances. No customer website or automated checkout is included. A production implementation requires approved requirements, secure auth, a transactional database, verified financial and stock rules, refunds/returns, data protection, backup/recovery, audit logs, deployment and device testing.
