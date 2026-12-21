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
    summary: "Discount and category analysis for a retail business, locating where sales volume failed to become profit.",
    dataset: "9,994 sales records",
    highlights: [
      "Validated 9,994 sales records in SQL, then ranked products and measured year-over-year growth with CTEs, RANK and LAG.",
      "Power BI dashboard tracks sales, profit and margin by year, category and region.",
    ],
    findings: [
      "Sales discounted above 20% lost money overall.",
      "Furniture generated only a 2.5% profit margin.",
    ],
    headline: "Discounts above 20% lost money overall.",
  },
  {
    slug: "saudi-beverage-sales",
    title: "Saudi Beverage Sales Dashboard",
    category: "analytics-featured",
    stack: ["Python", "Pandas", "Power BI", "DAX"],
    github: "https://github.com/syedkhush31/Saudi-Beverage-Sales-Analytics",
    summary: "Regional and channel performance across SAR 22.2M in revenue and seven Saudi regions, modelled on a synthetic dataset.",
    dataset: "20,000 synthetic transactions",
    highlights: [
      "Checked 20,000 synthetic transactions in Pandas for duplicates and revenue, cost and profit errors.",
      "Executive Power BI dashboard with DAX measures covering SAR 22.2M in revenue across seven Saudi regions.",
    ],
    findings: [
      "Makkah, Riyadh and the Eastern Province account for 77% of revenue.",
      "Wholesale sells the most but carries the lowest channel margin, at 36.9%.",
    ],
    headline: "Makkah, Riyadh and the Eastern Province account for 77% of revenue.",
  },
  {
    slug: "ecommerce-delivery",
    title: "E-Commerce Delivery Performance Analysis",
    category: "analytics-featured",
    stack: ["SQL", "Python", "Pandas", "Streamlit"],
    github: "https://github.com/syedkhush31/E-Commerce-Order-Delivery-Performance-Dashboard",
    summary: "Order-level analysis of delivery delays, where the time is lost and what lateness does to customer ratings.",
    dataset: "~99,000 marketplace orders",
    highlights: [
      "Joined and examined ~99,000 marketplace orders in SQL with CTEs and window functions, presented in an interactive Streamlit dashboard.",
    ],
    findings: [
      "8.1% of orders arrived late.",
      "Ratings fell from 4.29 to about 1.7 stars once delivery ran more than a week late.",
      "Carrier transit accounts for 9.3 of the 12.6 average delivery days.",
    ],
    headline: "8.1% of orders arrived late, and ratings fell from 4.29 to about 1.7 stars beyond a week's delay.",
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
    summary: "Manages products, stock, customers and orders across the order lifecycle, from pending to delivered.",
    highlights: [
      "Manages products, stock, customers and orders across the order lifecycle, from pending to delivered.",
      "MySQL transactions and row locks keep stock counts accurate when updates overlap; an audit log records changes.",
    ],
    findings: null,
  },
  {
    slug: "url-shortener",
    title: "URL Shortener with Analytics",
    category: "engineering",
    stack: ["React.js", "Node.js", "Express.js", "MySQL"],
    github: "https://github.com/syedkhush31/url-shortener-analytics",
    summary: "Link-management application with a click-analytics dashboard covering trends, devices and countries.",
    highlights: [
      "Link-management application with a click-analytics dashboard covering trends, devices and countries.",
      "Rate limiting, link expiry and hashed visitor data protect the service and its visitors' privacy.",
    ],
    findings: null,
  },
];

export const byCategory = (c: ProjectCategory) => projects.filter((p) => p.category === c);
