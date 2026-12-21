export const profile = {
  name: "Syed Khush",
  headline: "Full-Stack Developer & Data Analyst",
  title: "Full-Stack Developer & Data Analyst",
  subheadline: "Data Analytics · Business Intelligence · Software Engineering",
  statement: "I query and validate business data, report it clearly in Excel and Power BI, and build full-stack applications in React, Node.js and MySQL.",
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
      "Retrieved and consolidated business data with SQL, using joins, filtering and aggregation to prepare it for reporting.",
      "Ran data-quality checks to identify duplicate records, missing values and inconsistent formats before analysis.",
      "Prepared structured Excel reports, applying formulas and aggregations to calculate reporting KPIs.",
      "Designed Power BI dashboards that communicate trends and operational performance indicators.",
      "Reconciled report figures and confirmed their consistency before results were presented.",
    ],
  },
  {
    title: "Python and AI Developer Trainee",
    org: "Golden Bird Education",
    place: "Pune, India · Remote",
    period: "Feb 2025 – Oct 2025",
    stack: ["Python", "Git", "GitHub", "VS Code"],
    points: [
      "Strengthened Python fundamentals through structured training and practical programming exercises.",
      "Parsed, transformed and handled structured JSON data in guided data-handling tasks.",
      "Practised REST API integration, working through request–response workflows.",
      "Debugged code in VS Code, investigating errors and implementing corrections.",
      "Managed training exercises under source control with Git and GitHub.",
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
export type Skill = { id: string; name: string; summary: string; groups: { label: string; items: string }[]; match: string[] };

export type SkillCluster = { id: string; title: string; summary: string; tone: "accent" | "silver" | "amber"; skills: Skill[] };

export const skillClusters: SkillCluster[] = [
  {
    id: "data",
    title: "Data analytics",
    summary: "Querying, preparing, modelling and reporting on business data.",
    tone: "accent",
    skills: [
      {
        id: "sql",
        name: "SQL (MySQL)",
        summary: "Querying, shaping and ranking relational data.",
        groups: [
          { label: "Querying", items: "Multi-table joins, subqueries, CASE, views" },
          { label: "Analysis", items: "CTEs, recursive CTEs, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, NTILE), running totals" },
          { label: "Performance", items: "Stored procedures, indexing, query optimisation" },
        ],
        match: ["SQL", "MySQL"],
      },
      {
        id: "excel",
        name: "Excel, Power Query & Power Pivot",
        summary: "Structured reporting and data preparation.",
        groups: [
          { label: "Lookups", items: "XLOOKUP, INDEX-MATCH, SUMIFS, COUNTIFS" },
          { label: "Analysis", items: "Dynamic arrays (FILTER, UNIQUE, SORT), pivot tables, what-if analysis" },
          { label: "Preparation", items: "Power Query, Power Pivot, data validation, conditional formatting" },
        ],
        match: ["Excel"],
      },
      {
        id: "power-bi",
        name: "Power BI & DAX",
        summary: "Data models and KPI dashboards for business reporting.",
        groups: [
          { label: "DAX", items: "CALCULATE, FILTER, SUMX, RANKX, time intelligence" },
          { label: "Modelling", items: "Star schema, Power Query" },
          { label: "Reports", items: "KPI dashboards, drill-through, bookmarks, row-level security" },
        ],
        match: ["Power BI", "DAX"],
      },
      {
        id: "data-quality",
        name: "Data quality & KPI reporting",
        summary: "Making sure a number is right before it is reported.",
        groups: [{ label: "Checks", items: "Cleaning, validation, duplicate and missing-value checks, reconciliation, KPI reporting" }],
        match: [],
      },
    ],
  },
  {
    id: "programming",
    title: "Programming & data",
    summary: "Exploratory analysis and validation in code.",
    tone: "silver",
    skills: [
      {
        id: "python",
        name: "Python & Pandas",
        summary: "Cleaning, exploring and presenting data in Python.",
        groups: [
          { label: "Libraries", items: "Pandas, Matplotlib" },
          { label: "Tools", items: "Jupyter Notebook, Streamlit" },
        ],
        match: ["Python", "Pandas", "Streamlit"],
      },
    ],
  },
  {
    id: "engineering",
    title: "Software engineering",
    summary: "Full-stack web applications on relational databases.",
    tone: "accent",
    skills: [
      {
        id: "web",
        name: "React.js, Node.js & Express.js",
        summary: "Component-based interfaces on a JavaScript back end.",
        groups: [{ label: "Stack", items: "React.js, Node.js, Express.js, REST APIs" }],
        match: ["React.js", "Node.js", "Express.js"],
      },
      {
        id: "databases",
        name: "MySQL & relational design",
        summary: "Schemas that keep data consistent.",
        groups: [{ label: "Design", items: "Relational schema design, transactions, row locks" }],
        match: ["MySQL"],
      },
      {
        id: "tools",
        name: "Developer tools",
        summary: "Version control, debugging and API testing.",
        groups: [{ label: "Tools", items: "Git, GitHub, Postman" }],
        match: [],
      },
    ],
  },
  {
    id: "ai",
    title: "AI-assisted development",
    summary: "Using AI coding assistants to build, debug and ship applications.",
    tone: "amber",
    skills: [
      {
        id: "ai-tools",
        name: "AI coding assistants",
        summary: "AI-assisted coding, debugging and application development.",
        groups: [{ label: "Tools", items: "Claude Code, OpenAI Codex, ChatGPT" }],
        match: [],
      },
    ],
  },
];

export type MilestoneKind = "education" | "training" | "work" | "graduation" | "relocation" | "programme";

/** `highlight` milestones get the orange accent on the journey timeline. */
export const timeline: { date: string; title: string; place: string; kind: MilestoneKind; highlight?: boolean }[] = [
  { date: "December 2022", title: "B.E. Computer Science begins", place: "AITM, Bhatkal", kind: "education" },
  { date: "February 2025", title: "Python and AI Developer Trainee", place: "Golden Bird Education · Pune, India (Remote)", kind: "training" },
  { date: "December 2025", title: "Data Analytics Intern", place: "Procraft · Dubai, UAE (Remote)", kind: "work" },
  { date: "June 2026", title: "Graduated, B.E. Computer Science", place: "CGPA 7.78/10 · AITM, Bhatkal", kind: "graduation", highlight: true },
  { date: "August 2026", title: "Relocated to Riyadh", place: "Saudi Arabia", kind: "relocation" },
  { date: "November 2026", title: "Misk × stc Data Analysis Programme", place: "Virtual Work Experience", kind: "programme", highlight: true },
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
  { name: "Jupyter Notebook", logo: "jupyter", skill: "python" },
  { name: "GitHub", logo: "github", skill: "tools" },
  { name: "NumPy", logo: "numpy", skill: "python" },
  { name: "VS Code", logo: "vscode", skill: "tools" },
  { name: "Postman", logo: "postman", skill: "tools" },
] as const;
