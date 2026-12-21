// All project content lives here — edit text without touching components.
// Screenshots go in /public/projects/<slug>/.

export type ProjectCategory = "analytics-featured" | "analytics-more" | "engineering";

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  stack: string[];
  github: string;
  summary: string;
  highlights: string[];
  /** Real findings only. `null` means genuine findings are still needed. */
  findings: string[] | null;
  /** Headline finding shown on gallery hover/tap. */
  headline?: string;
  dataset?: string;
};

export const projects: Project[] = [
  {
    slug: "retail-sales",
    title: "Retail Sales and Profitability Analysis",
    category: "analytics-featured",
    stack: ["MySQL", "Excel", "Power BI"],
    github: "https://github.com/syedkhush31/01-Retail-Sales-Analytics",
    summary: "Where a retailer's discounts and categories were quietly eating its profit.",
    dataset: "9,994 sales records",
    highlights: [
      "Validated 9,994 sales records in SQL; used CTEs, RANK and LAG for product rankings and yearly growth.",
      "Power BI dashboard: sales, profit and margin KPIs by year, category and region.",
    ],
    findings: [
      "Sales discounted above 20% lost money overall.",
      "Furniture earned only a 2.5% margin.",
    ],
    headline: "Discounts above 20% lost money overall.",
  },
  {
    slug: "saudi-beverage-sales",
    title: "Saudi Beverage Sales Dashboard",
    category: "analytics-featured",
    stack: ["Python", "Pandas", "Power BI", "DAX"],
    github: "https://github.com/syedkhush31/Saudi-Beverage-Sales-Analytics",
    summary: "An executive view of SAR 22.2M in revenue across 7 Saudi regions (synthetic data).",
    dataset: "20,000 synthetic transactions",
    highlights: [
      "Validated 20,000 synthetic transactions in Pandas for duplicates and revenue/cost/profit errors.",
      "Executive dashboard covering SAR 22.2M revenue across 7 Saudi regions.",
    ],
    findings: [
      "Makkah, Riyadh and the Eastern Province drive 77% of revenue.",
      "Wholesale sells the most at the lowest margin (36.9%).",
    ],
    headline: "Makkah, Riyadh and the Eastern Province drive 77% of revenue.",
  },
  {
    slug: "ecommerce-delivery",
    title: "E-Commerce Delivery Performance Analysis",
    category: "analytics-featured",
    stack: ["SQL", "Python", "Pandas", "Streamlit"],
    github: "https://github.com/syedkhush31/E-Commerce-Order-Delivery-Performance-Dashboard",
    summary: "How late deliveries turn into one-star reviews, and where the days go.",
    dataset: "~99,000 marketplace orders",
    highlights: [
      "Analysed ~99,000 marketplace orders with SQL joins, CTEs and window functions, plus Streamlit.",
    ],
    findings: [
      "8.1% of orders arrived late.",
      "Ratings fall from 4.29 to about 1.7 stars when orders are over a week late.",
      "Carrier transit takes 9.3 of the 12.6 average delivery days.",
    ],
    headline: "8.1% of orders arrived late — and ratings dropped from 4.29 to ~1.7 stars.",
  },
  {
    slug: "workforce-hr-analytics",
    title: "Workforce HR Analytics",
    category: "analytics-more",
    stack: ["Excel", "SQL", "Power BI"],
    github: "https://github.com/syedkhush31/Workforce-HR-Analytics-Dashboard",
    summary: "HR workforce dashboard.",
    dataset: "1,470 rows, 32 columns",
    highlights: [],
    findings: null, // TODO: genuine findings needed
  },
  {
    slug: "bank-loan-risk-analytics",
    title: "Bank Loan Risk Analytics",
    category: "analytics-more",
    stack: ["SQL", "Python", "Power BI"],
    github: "https://github.com/syedkhush31/bank-loan-risk-analytics",
    summary: "Loan portfolio risk analysis.",
    highlights: [],
    findings: null, // TODO: genuine findings needed
  },
  {
    slug: "retail-budget-vs-actual",
    title: "Retail Budget vs Actual",
    category: "analytics-more",
    stack: ["Excel", "Power BI"],
    github: "https://github.com/syedkhush31/retail-budget-vs-actual-dashboard",
    summary: "Budget against actual performance dashboard.",
    highlights: [],
    findings: null, // TODO: genuine findings needed
  },
  {
    slug: "inventory-system",
    title: "Inventory and Order Management System",
    category: "engineering",
    stack: ["React.js", "Node.js", "Express.js", "MySQL"],
    github: "https://github.com/syedkhush31/inventory-order-management",
    summary: "Tracks products, stock, customers and orders from pending through to delivery.",
    highlights: [
      "Tracks products, stock, customers and orders from pending through to delivery.",
      "Protects stock accuracy with MySQL transactions and row locks; keeps an audit log of changes.",
    ],
    findings: null,
  },
  {
    slug: "url-shortener",
    title: "URL Shortener with Analytics",
    category: "engineering",
    stack: ["React.js", "Node.js", "Express.js", "MySQL"],
    github: "https://github.com/syedkhush31/url-shortener-analytics",
    summary: "Link management app with a click-analytics dashboard (trends, devices, countries).",
    highlights: [
      "Link management app with a click-analytics dashboard (trends, devices, countries).",
      "Rate limiting, link expiry and hashed visitor data for security and privacy.",
    ],
    findings: null,
  },
];

export const byCategory = (c: ProjectCategory) => projects.filter((p) => p.category === c);
