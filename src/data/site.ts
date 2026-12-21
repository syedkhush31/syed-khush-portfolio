export const profile = {
  name: "Syed Khush",
  headline: "Computer Science Engineer · Data Analyst",
  title: "Computer Science Engineer",
  subheadline: "Data Analytics · Business Intelligence · Software Engineering",
  statement: "I turn raw data and engineering problems into clear, useful solutions.",
  location: "Riyadh, Saudi Arabia",
  nationality: "Indian",
  availability: "Available for immediate joining",
  email: "sayedkhush31@gmail.com",
  phone: "+966 53 104 3541",
  linkedin: "https://linkedin.com/in/syedkhush",
  github: "https://github.com/syedkhush31",
  cv: "/Syed_Khush_CV.pdf",
} as const;

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "engineering", label: "Engineering" },
  { id: "analytics", label: "Analytics" },
  { id: "mis", label: "MIS/BI" },
  { id: "contact", label: "Contact" },
] as const;

export const education = {
  degree: "Bachelor of Engineering – Computer Science",
  school: "Anjuman Institute of Technology and Management",
  place: "Bhatkal, Karnataka, India",
  period: "Dec 2022 – Jun 2026",
  cgpa: "7.78 / 10.0",
  coursework: ["DBMS", "Data Structures and Algorithms", "OOP", "Software Engineering"],
};

export type Role = {
  title: string;
  org: string;
  place: string;
  period: string;
  stack?: string[];
  points: string[];
};

export const experience: Role[] = [
  {
    title: "Data Analytics Intern",
    org: "Procraft",
    place: "Dubai, UAE · Remote",
    period: "Dec 2025 – Mar 2026",
    stack: ["SQL", "Excel", "Power BI"],
    points: [
      "Wrote SQL queries to retrieve, join, filter and aggregate business data into reporting-ready tables.",
      "Ran data-quality checks before analysis, finding duplicate records, missing values and inconsistent formats.",
      "Prepared structured Excel reports, using formulas and aggregations to calculate the KPIs each report tracked.",
      "Organised the reporting data and built Power BI dashboards that show trends and performance indicators at a glance.",
      "Checked reported figures for consistency before results were presented.",
    ],
  },
  {
    title: "Python and AI Developer Trainee",
    org: "Golden Bird Education",
    place: "Pune, India · Remote",
    period: "Feb 2025 – Oct 2025",
    stack: ["Python", "Git", "GitHub", "VS Code"],
    points: [
      "Built Python fundamentals through hands-on coding exercises in a structured training programme.",
      "Read, transformed and wrote structured JSON data in basic data-handling tasks.",
      "Practised calling REST APIs and handling the request/response cycle in Python.",
      "Debugged Python code in VS Code, tracing errors to their cause and fixing them.",
      "Kept exercises under version control with Git and managed them in GitHub repositories.",
    ],
  },
];

export const certifications = [
  { name: "Data Analysis Virtual Work Experience", issuer: "Misk Foundation and stc", date: "Nov 2026" },
  { name: "Data Analytics Job Simulation", issuer: "Deloitte (Forage)" },
  { name: "Data Analytics Essentials", issuer: "Cisco Networking Academy", inProgress: true },
];

export const languages = [
  { name: "English", level: "Professional" },
  { name: "Hindi", level: "Native" },
  { name: "Urdu", level: "Native" },
  { name: "Kannada", level: "Basic" },
  { name: "Arabic", level: "Beginner, currently learning" },
];

/** `match` lists the stack names used in projects.ts, to link skills to real projects. */
export type Skill = { id: string; name: string; detail: string; match: string[] };

export const skillClusters: { id: string; title: string; summary: string; skills: Skill[] }[] = [
  {
    id: "data",
    title: "Data analytics",
    summary: "Querying, cleaning, modelling and reporting on business data.",
    skills: [
      {
        id: "sql",
        name: "SQL (MySQL)",
        detail:
          "Multi-table joins, subqueries, CTEs, recursive CTEs, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, NTILE), running totals, CASE, views, stored procedures, indexing, query optimisation",
        match: ["SQL", "MySQL"],
      },
      {
        id: "excel",
        name: "Excel",
        detail:
          "XLOOKUP, INDEX-MATCH, SUMIFS, COUNTIFS, dynamic arrays (FILTER, UNIQUE, SORT), pivot tables, Power Query, Power Pivot, what-if analysis, data validation, conditional formatting",
        match: ["Excel"],
      },
      {
        id: "power-bi",
        name: "Power BI",
        detail:
          "DAX (CALCULATE, FILTER, SUMX, RANKX), time intelligence, star-schema modelling, Power Query, drill-through, bookmarks, row-level security, KPI dashboards",
        match: ["Power BI", "DAX"],
      },
      { id: "python", name: "Python", detail: "Pandas, Matplotlib, Jupyter, EDA, Streamlit", match: ["Python", "Pandas", "Streamlit"] },
      {
        id: "data-quality",
        name: "Data quality",
        detail: "Cleaning, validation, duplicate and missing-value checks, reconciliation, KPI reporting",
        match: [],
      },
    ],
  },
  {
    id: "engineering",
    title: "Software engineering",
    summary: "Full-stack web apps backed by well-designed relational databases.",
    skills: [
      { id: "web", name: "Web", detail: "React.js, Node.js, Express.js, REST APIs", match: ["React.js", "Node.js", "Express.js"] },
      { id: "databases", name: "Databases", detail: "MySQL database design, transactions, row locks", match: ["MySQL"] },
      { id: "tools", name: "Tools", detail: "Git, GitHub, VS Code, Postman, Microsoft 365", match: [] },
    ],
  },
];

export type MilestoneKind = "education" | "training" | "work" | "graduation" | "relocation" | "programme";

/** `highlight` milestones get the orange accent on the journey timeline. */
export const timeline: { date: string; title: string; place: string; kind: MilestoneKind; highlight?: boolean }[] = [
  { date: "Dec 2022", title: "B.E. Computer Science begins", place: "AITM, Bhatkal", kind: "education" },
  { date: "2025", title: "Python & AI Developer Trainee", place: "Golden Bird Education", kind: "training" },
  { date: "Dec 2025", title: "Data Analytics Intern", place: "Procraft, Dubai (Remote)", kind: "work" },
  { date: "Jun 2026", title: "Graduated, CGPA 7.78", place: "AITM, Bhatkal", kind: "graduation", highlight: true },
  { date: "2026", title: "Moved to Riyadh", place: "Saudi Arabia", kind: "relocation" },
  { date: "Nov 2026", title: "Misk × stc Data Analysis programme", place: "Virtual work experience", kind: "programme", highlight: true },
];

/**
 * Technologies orbiting the hero. `skill` is the Skills-section anchor they jump to.
 * `logo` = Simple Icons path (src/data/logos.ts); `src` = full-colour official SVG in /public/logos
 * (Excel, Power BI, Python from Wikimedia Commons; SQL has no official mark, so a database pictogram).
 */
export const heroTech = [
  { name: "Python", src: "/logos/python.svg", skill: "python" },
  { name: "SQL", src: "/logos/sql.svg", skill: "sql" },
  { name: "Pandas", logo: "pandas", skill: "python" },
  { name: "Power BI", src: "/logos/power-bi.svg", skill: "power-bi" },
  { name: "Excel", src: "/logos/excel.svg", skill: "excel" },
  { name: "MySQL", logo: "mysql", skill: "databases" },
  { name: "React", logo: "react", skill: "web" },
  { name: "Node.js", logo: "node", skill: "web" },
  { name: "Git", logo: "git", skill: "tools" },
] as const;
