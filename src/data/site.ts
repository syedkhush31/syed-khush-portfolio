export const profile = {
  name: "Syed Khush",
  headline: "Computer Science Engineer · Data Analyst",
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
  note?: string;
};

export const experience: Role[] = [
  {
    title: "Data Analytics Intern",
    org: "Procraft",
    place: "Dubai, UAE · Remote",
    period: "Dec 2025 – Mar 2026",
    stack: ["SQL", "Excel", "Power BI"],
    points: [
      "Queried business datasets in SQL to filter, join and summarise data for reporting.",
      "Cleaned and validated data: duplicates, missing values, format errors.",
      "Calculated KPIs and prepared structured reports in Excel.",
      "Built Power BI dashboards presenting results visually.",
    ],
  },
  {
    title: "Python and AI Developer Trainee",
    org: "Golden Bird Education",
    place: "Pune, India · Remote",
    period: "Feb 2025 – Oct 2025",
    stack: ["Python", "Git", "GitHub", "VS Code"],
    points: [
      "Python programming and data handling through practical training.",
      "Worked with JSON data and REST APIs.",
      "Debugging in VS Code; version control with Git and GitHub.",
    ],
  },
  {
    title: "Warehouse Supervisor",
    org: "Anfal Hyper Market",
    place: "Karnataka, India",
    period: "Feb 2024 – Jan 2025",
    points: [
      "Led stock counts and inventory reconciliation against recorded stock.",
      "Maintained receiving, stock and dispatch records; monitored stock levels, expiry and returns.",
      "Supervised receiving, storage, picking, packing and dispatch; coordinated staff and enforced SOPs.",
    ],
    note: "Where my eye for data accuracy started: every count had to match the record.",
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
export type Skill = { name: string; detail: string; match: string[] };

export const skillClusters: { id: string; title: string; summary: string; skills: Skill[] }[] = [
  {
    id: "data",
    title: "Data analytics",
    summary: "Querying, cleaning, modelling and reporting on business data.",
    skills: [
      {
        name: "SQL (MySQL)",
        detail:
          "Multi-table joins, subqueries, CTEs, recursive CTEs, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, NTILE), running totals, CASE, views, stored procedures, indexing, query optimisation",
        match: ["SQL", "MySQL"],
      },
      {
        name: "Excel",
        detail:
          "XLOOKUP, INDEX-MATCH, SUMIFS, COUNTIFS, dynamic arrays (FILTER, UNIQUE, SORT), pivot tables, Power Query, Power Pivot, what-if analysis, data validation, conditional formatting",
        match: ["Excel"],
      },
      {
        name: "Power BI",
        detail:
          "DAX (CALCULATE, FILTER, SUMX, RANKX), time intelligence, star-schema modelling, Power Query, drill-through, bookmarks, row-level security, KPI dashboards",
        match: ["Power BI", "DAX"],
      },
      { name: "Python", detail: "Pandas, Matplotlib, Jupyter, EDA, Streamlit", match: ["Python", "Pandas", "Streamlit"] },
      {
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
      { name: "Web", detail: "React.js, Node.js, Express.js, REST APIs", match: ["React.js", "Node.js", "Express.js"] },
      { name: "Databases", detail: "MySQL database design, transactions, row locks", match: ["MySQL"] },
      { name: "Tools", detail: "Git, GitHub, VS Code, Postman, Microsoft 365", match: [] },
    ],
  },
];

export const timeline = [
  { date: "Dec 2022", title: "B.E. Computer Science begins", place: "AITM, Bhatkal" },
  { date: "2024", title: "Warehouse Supervisor", place: "Anfal Hyper Market" },
  { date: "2025", title: "Python & AI Developer Trainee", place: "Golden Bird Education" },
  { date: "Dec 2025", title: "Data Analytics Intern", place: "Procraft, Dubai (remote)" },
  { date: "Jun 2026", title: "Graduated, CGPA 7.78", place: "AITM, Bhatkal" },
  { date: "2026", title: "Moved to Riyadh", place: "Saudi Arabia" },
  { date: "Nov 2026", title: "Misk × stc Data Analysis programme", place: "Virtual work experience" },
];
