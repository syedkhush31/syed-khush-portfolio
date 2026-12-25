# CLAUDE.md — Syed Khush Portfolio
## Cinematic Computer Science & Data Analytics Portfolio

You are acting as a senior creative developer, frontend engineer, 3D web developer, UI/UX designer and animation specialist.

Your job is to design, build, test and deploy my personal portfolio website, **one phase at a time** (see section 10).

- Make sensible technical decisions yourself. Do not ask me to approve small design or code choices.
- Ask me only for: logins (GitHub, Vercel), personal content you don't have, or a major decision you can't infer.
- At the end of each phase: run the checks, summarise what you built, list what genuine content is still missing, and **stop**.

---

## 1. WHO I AM (verified facts — use exactly, invent nothing)

**Name:** Syed Khush
**Headline:** Full-Stack Developer & Data Analyst
**Sub-headline:** Data Analytics · Business Intelligence · Software Engineering
**Location:** Riyadh, Saudi Arabia
**Nationality:** Indian
**Availability:** Available for immediate joining

**Contact (public on the site):**
- Email: sayedkhush31@gmail.com
- Phone: +966 53 104 3541
- LinkedIn: https://linkedin.com/in/syedkhush
- GitHub: https://github.com/syedkhush31
- CV: `/public/Syed_Khush_CV.pdf` (I will supply the file; the button must work once it exists)

**Education:**
- Bachelor of Engineering – Computer Science, December 2022 – June 2026
- Anjuman Institute of Technology and Management, Bhatkal, Karnataka, India
- CGPA: **7.78 / 10.0**
- Relevant coursework: DBMS, Data Structures and Algorithms, OOP, Software Engineering

**Experience:**
1. **Data Analytics Intern** — Procraft, Dubai, UAE (Remote) · Dec 2025 – Mar 2026 · SQL, Excel, Power BI
   - Queried business datasets in SQL to filter, join and summarise data for reporting.
   - Cleaned and validated data: duplicates, missing values, format errors.
   - Calculated KPIs and prepared structured reports in Excel.
   - Built Power BI dashboards presenting results visually.
2. **Python and AI Developer Trainee** — Golden Bird Education, Pune, India (Remote) · Feb 2025 – Oct 2025 · Python, Git, GitHub, VS Code
   - Python programming and data handling through practical training.
   - Worked with JSON data and REST APIs.
   - Debugging in VS Code; version control with Git and GitHub.
(Warehouse Supervisor role at Anfal Hyper Market is intentionally NOT featured on the website. Do not mention warehouse work anywhere on the site.)

**Certifications:**
- Data Analysis Virtual Work Experience — Misk Foundation and stc (November 2026)
- Data Analytics Job Simulation — Deloitte (Forage)
- Data Analytics Essentials — Cisco Networking Academy (in progress — label it so)

**Languages:** English (Professional), Hindi (Native), Urdu (Native), Kannada (Basic), Arabic (Beginner – currently learning)

**Skills (real, from my CV — no proficiency percentages, ever):**
- **SQL (MySQL):** multi-table joins, subqueries, CTEs, recursive CTEs, window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, NTILE), running totals, CASE, views, stored procedures, indexing, query optimisation
- **Excel:** XLOOKUP, INDEX-MATCH, SUMIFS, COUNTIFS, dynamic arrays (FILTER, UNIQUE, SORT), pivot tables, Power Query, Power Pivot, what-if analysis, data validation, conditional formatting
- **Power BI:** DAX (CALCULATE, FILTER, SUMX, RANKX), time intelligence, star-schema modelling, Power Query, drill-through, bookmarks, row-level security, KPI dashboards
- **Python:** Pandas, Matplotlib, Jupyter, EDA, Streamlit
- **Data quality:** cleaning, validation, duplicate and missing-value checks, reconciliation, KPI reporting
- **Web & databases:** React.js, Node.js, Express.js, REST APIs, MySQL database design
- **Tools:** Git, GitHub, VS Code, Postman, Microsoft 365

Do NOT add AI/ML, TypeScript or Next.js as skills I claim (Next.js/TypeScript may be mentioned only as "this site is built with…").

---

## 2. PROJECTS (verified content)

### Data analytics — featured (real findings, use exactly)

**01 · Retail Sales and Profitability Analysis** — MySQL, Excel, Power BI
Route: `/projects/retail-sales` · GitHub: https://github.com/syedkhush31/01-Retail-Sales-Analytics
- Validated 9,994 sales records in SQL; used CTEs, RANK and LAG for product rankings and yearly growth.
- Finding: sales discounted above 20% lost money overall.
- Finding: Furniture earned only a 2.5% margin.
- Power BI dashboard: sales, profit and margin KPIs by year, category and region.

**02 · Saudi Beverage Sales Dashboard** — Python, Pandas, Power BI, DAX
Route: `/projects/saudi-beverage-sales` · GitHub: https://github.com/syedkhush31/Saudi-Beverage-Sales-Analytics
- Validated 20,000 **synthetic** transactions in Pandas (always say synthetic) for duplicates and revenue/cost/profit errors.
- Executive dashboard covering SAR 22.2M revenue across 7 Saudi regions.
- Finding: Makkah, Riyadh and the Eastern Province drive 77% of revenue.
- Finding: Wholesale sells the most at the lowest margin (36.9%).

**03 · E-Commerce Delivery Performance Analysis** — SQL, Python, Pandas, Streamlit
Route: `/projects/ecommerce-delivery` · GitHub: https://github.com/syedkhush31/E-Commerce-Order-Delivery-Performance-Dashboard
- Analysed ~99,000 marketplace orders with SQL joins, CTEs and window functions, plus Streamlit.
- Finding: 8.1% of orders arrived late.
- Finding: ratings fall from 4.29 to about 1.7 stars when orders are over a week late.
- Finding: carrier transit takes 9.3 of the 12.6 average delivery days.

### Data analytics — more projects (repos exist; findings not supplied yet)
Show as smaller entries with GitHub links. Build the case-study template, but leave findings as clearly marked `TODO: genuine findings needed` in the data file — never invent numbers.
- Workforce HR Analytics — https://github.com/syedkhush31/Workforce-HR-Analytics-Dashboard (dataset: 1,470 rows, 32 columns; Excel, SQL, Power BI)
- Bank Loan Risk Analytics — https://github.com/syedkhush31/bank-loan-risk-analytics (SQL, Python, Power BI)
- Retail Budget vs Actual — https://github.com/syedkhush31/retail-budget-vs-actual-dashboard (Excel, Power BI)

### Software engineering (from my CV)

**Inventory and Order Management System** — React.js, Node.js, Express.js, MySQL
Route: `/projects/inventory-system` · GitHub: https://github.com/syedkhush31/inventory-order-management
- Tracks products, stock, customers and orders from pending through to delivery.
- Protects stock accuracy with MySQL transactions and row locks; keeps an audit log of changes.

**URL Shortener with Analytics** — React.js, Node.js, Express.js, MySQL
Route: `/projects/url-shortener` · GitHub: https://github.com/syedkhush31/url-shortener-analytics
- Link management app with a click-analytics dashboard (trends, devices, countries).
- Rate limiting, link expiry and hashed visitor data for security and privacy.

All project content lives in `src/data/projects.ts` so I can edit it without touching components. Dashboard screenshots go in `/public/projects/<slug>/` — use tasteful, clearly marked placeholders until I add them.

---

## 3. STACK (mandatory — do not add other animation or 3D libraries)

| Technology | Role |
|---|---|
| Next.js (App Router) + strict TypeScript | Framework |
| Tailwind CSS | Styling |
| React Three Fiber + Drei | 3D — **hero only** |
| @react-three/postprocessing | Subtle bloom — desktop only |
| GSAP + ScrollTrigger | Scroll storytelling, pinned sections |
| Motion (motion/react) | UI interactions |
| Lenis | Smooth scroll, synced with ScrollTrigger |
| Vercel | Hosting (free Hobby plan) |

Rules:
- Only ONE WebGL canvas on the page (the hero). The analytics pipeline is built with **SVG + DOM + GSAP**, not WebGL — it must run smoothly on mid-range phones.
- No Blender/GLB models. Build 3D shapes in code.
- Server components by default; client components only where interactive.
- Keep 3D scenes, animation logic and content in separate folders (`src/scenes`, `src/animations`, `src/data`).
- Install packages only when the phase needs them. Use latest stable compatible versions.

---

## 4. DESIGN SYSTEM

**Theme: Daylight Studio — bright white page with soft sky and peach daylight washes, graphite type (#101828), one ultramarine accent (#3B4EE8), coral (#C2461F / #FF8A65) for small highlights. The hero is Riyadh as a full-width 3D city of data bars (built in code) with the Kingdom Centre, Al Faisaliah and the PIF Tower, fading into the page; buildings rise under the cursor and a tap sends a ring through the city. Motion kept minimal: Lenis smooth scroll, the chart, one travelling request packet, the timeline draw.**

| Token | Value | Tailwind name |
|---|---|---|
| Main background | #0B1220 | `bg` |
| Secondary background | #101A2B | `bg-2` |
| Card background | #131F32 | `surface` |
| Elevated surfaces | #1D2B40 | `surface-2` |
| Borders | #293A52 | `line` |
| Primary text | #F1F5FA | `ink` |
| Secondary text | #A7B4C7 | `soft` |
| Muted text (decorative only, low contrast) | #718096 | `muted` |
| Primary blue | #367DEB | `brand` |
| Bright blue | #65A5FF | `steel` |
| Burnt orange | #E88745 | `signal` |
| Soft orange | #F2A66F | `signal-soft` |
| Champagne gold (milestones, section details) | #C49A6C | `gold` |
| Sage green (favourable / validated) | #6FAF9B | `sage` |
| Muted lavender (secondary data series) | #B8A4D9 | `lavender` |
| Silver (3D core, fine technical detail) | #DCE3EC | `silver` |

- Deep navy backgrounds with subtle differences between sections (`bg` / `bg-2`), layered slate cards (`card` utility), soft blue lighting (`glow-blue`).
- Blue for interactive elements and data; primary buttons are bright blue with dark text (white on #367DEB fails contrast). Orange only for small highlights, active indicators and key data points.
- No pure black, purple gradients, excessive neon or glassmorphism, overly rounded generic cards.
- The 3D hero uses metallic silver with blue and small burnt-orange elements against the dark navy environment.
- Fonts: **Plus Jakarta Sans** for everything (extrabold display headings, regular body; one 27KB variable font), the system monospace font (small figures; no web-font download).
- Large editorial type, generous negative space, fine borders, controlled shadows, restrained glass.
- Avoid: purple gradients, heavy glassmorphism, pill buttons everywhere, neon overload, emoji, fake stats, fake testimonials, fake logos, generic AI copy.

---

## 5. THE EXPERIENCE — SECTIONS

### 01 · Boot intro (max ~1.8s, skippable, never blocks)
Terminal-style lines reveal character by character:
`> INITIALIZING PORTFOLIO` → `> LOADING PROJECTS` → `> SYSTEM READY` (no DATA//MIND branding anywhere; the identity is simply "Syed Khush")
Scrambled characters resolve into **SYED KHUSH**, then the hero fades in. Skip button. Shown once per session. Disabled with prefers-reduced-motion.

### 02 · 3D hero
- An elegant abstract core (e.g. a faceted metallic/glass form wrapped in a fine particle field) — not a cartoon solar system.
- Tech elements orbit at varied radii, sizes, speeds and tilts, passing **behind and in front of the name** for real depth: Python, SQL, Power BI, Excel, Pandas, React, Node.js, MySQL, Git. Use the official logos as textured discs/plates.
- Mouse (desktop) / gentle device tilt (mobile, optional) moves the camera slightly. Hover a logo → its name appears; click → scrolls to Skills.
- Text: **SYED KHUSH** · Computer Science Engineer · "Data Analytics · Business Intelligence · Software Engineering"
- Statement: "I turn raw data and engineering problems into clear, useful solutions."
- Buttons: **Explore my work** · **Download CV**. Scroll indicator.
- Mobile: fewer particles, lower DPR, no postprocessing. Static image fallback if WebGL is unavailable. Lazy-load the canvas; text and buttons render first.

### 03 · About
Headline: "Engineering perspective. Analytical mindset."
Write a short intro from my real story: CS engineering graduate → Python training → data analytics internship → technical skills and projects → now in Riyadh building dashboards and software.
Facts panel: B.E. Computer Science (2026) · AITM Bhatkal · CGPA 7.78 · Riyadh · Available immediately · Languages.

### 04 · Skills network (Computer Networks–inspired)
An SVG node graph: Data Analytics cluster (SQL, Excel, Power BI, DAX, Python, Pandas, Data Cleaning, EDA, KPI Reporting) and Engineering cluster (React, Node.js, Express, REST APIs, MySQL, Git, Postman).
- Small packets travel along edges.
- Hover/tap a node → it lights up, its edges glow, a panel shows the real projects using it; click → go to that project.
- No percentages. Mobile: a clean, tappable grouped layout instead of the free graph.

### 05 · Software engineering
Two projects (Inventory System, URL Shortener). Each gets an animated architecture strip:
Browser → React → Express API → MySQL → response, with a request packet travelling out and a response travelling back (SVG + GSAP).
Card content: name, description, stack, GitHub, case-study link. No live-demo link unless I supply one.

### 06 · Data analytics — FLAGSHIP pinned scroll story (SVG + GSAP)
"From raw input to clear output." Pinned, scroll-scrubbed, short (about 3–4 screen heights on desktop, less on mobile). Visitors can always scroll past.
1. **Ingest:** messy files (CSV, XLSX, JSON, SQL, LOG, PDF) float, tilted and broken — tags like `NULL`, `N/A`, `####`, duplicate rows, mixed date formats.
2. **Converge:** curved paths pull the files into a funnel.
3. **Pipeline:** data rows flow down a pipe; stages light up in turn — Extract (SQL) → Clean (Pandas) → Validate.
4. **Monitor:** a retro-futuristic monitor powers on and types line by line:
   `> LOADING DATASETS…` `> INSPECTING STRUCTURE…` `> REMOVING DUPLICATES…` `> HANDLING MISSING VALUES…` `> NORMALISING DATE FORMATS…` `> VALIDATING RECORDS…` `✓ DATA IS CLEAN`
5. **Insight:** a dashboard draws itself (KPI cards, bars, trend line), then real findings type out, e.g.
   - "8.1% of orders arrived late — and ratings dropped from 4.29 to ~1.7 stars."
   - "Makkah, Riyadh and the Eastern Province drive 77% of revenue."
   - "Discounts above 20% lost money overall."
6. **Closing line:** "Raw data becomes valuable when it answers the right questions."
Any number shown must come from section 2, or be labelled "illustrative".
Mobile: same story, vertical, simpler, shorter pin.

### 07 · Analytics case studies
A distinctive gallery for the 3 featured projects (large dashboard image, project number, the headline finding on hover/tap), then the 3 "more projects" as a compact list.
Case-study template (`/projects/[slug]`): business problem · dataset · data preparation · SQL/Python methodology (real snippets from the repos where possible) · dashboard screenshots · key findings · business implications · limitations · GitHub link · next/previous project.

### 08 · MIS & reporting
For MIS/BI roles: an interactive dashboard preview — KPI tiles, target vs actual, daily/weekly/monthly toggle, a reconciliation check. Use sample data with a visible "Sample data" label. Tie it to my internship reporting and data-validation work.

### 09 · Journey timeline
A line that draws as you scroll: B.E. Computer Science starts (Dec 2022) → Python & AI Trainee (2025) → Data Analytics Intern, Procraft (Dec 2025) → Graduated, CGPA 7.78 (Jun 2026) → Moved to Riyadh (2026) → Misk × stc Data Analysis programme (Nov 2026).

### 10 · Contact
Headline: "Let's build something meaningful."
Line: "Hiring for a Data Analyst, MIS, BI or software role in Riyadh or the GCC? I'd be glad to talk."
Large tiles: Email, Phone, LinkedIn, GitHub, Download CV. Primary button with a subtle magnetic pull. Footer: © 2026 Syed Khush · live Riyadh time.

---

## 6. NAVIGATION & UX
Nav: Home · About · Skills · Engineering · Analytics · MIS/BI · Contact · [Download CV].
Floating nav that hides on scroll down and shows on scroll up; active-section indicator; smooth anchors via Lenis; full-screen mobile menu; full keyboard accessibility and visible focus states. A recruiter must reach any project within two clicks.

---

## 7. MOTION RULES
- GSAP: pinned storytelling, scroll-scrubbed timelines, text reveals, line drawing.
- Motion: hovers, buttons, menu, card interactions, page transitions.
- Lenis: smooth scroll, synced with ScrollTrigger, cleaned up on route change.
- Never let two systems animate the same element.
- Pause animations and the 3D render loop when off-screen.
- Avoid: fading every paragraph, bouncing, heavy parallax, cursor gimmicks, anything that delays reading.
- Respect prefers-reduced-motion everywhere (static versions of each scene).

---

## 8. PERFORMANCE, SEO, ACCESSIBILITY
- Targets (measure, don't claim): Lighthouse Performance 90+ (desktop), Accessibility 95+, SEO 95+, Best Practices 95+.
- Dynamic-import heavy components; lazy-load the canvas; next/image for screenshots; next/font for fonts; no layout shift.
- Mobile: DPR ≤ 1.5, reduced particles, no postprocessing.
- SEO: title "Syed Khush | Computer Science Engineer & Data Analyst"; description "Computer Science Engineering graduate in Riyadh, Saudi Arabia, showcasing data analytics, business intelligence and software engineering projects."; Open Graph image; favicon; sitemap; robots.txt; semantic HTML; one h1.

---

## 9. QUALITY BAR — $5,000 AGENCY STANDARD
This must look like a bespoke site from a premium creative studio, not a template or a pile of Tailwind cards.
- Intentional art direction in every section; each section has its own visual identity within one consistent language.
- Premium typography, deliberate spacing, refined surfaces.
- 3D must have a purpose: no random floating cubes or generic particle backgrounds.
- Motion with careful timing, easing and staging.
- Benchmarks for quality (not to copy): Awwwards Sites of the Day, Active Theory, Lusion, Bruno Simon, Rejouice.

Before finishing any section, check honestly:
1. Custom-designed or template-looking? 2. Premium typography? 3. Intentional spacing? 4. Smooth, purposeful motion? 5. Sophisticated 3D? 6. Memorable identity? 7. Beautiful on mobile? 8. Credible to a senior frontend dev and a recruiter?
If any answer is no, improve it before moving on. Craft over feature count.

---

## 10. PHASES — do ONE phase per request, then stop

1. **Foundation:** inspect the folder (never delete existing work without asking); create Next.js + TS + Tailwind; folder structure; design tokens; fonts; layout; navigation; empty sections with IDs; `projects.ts` data file. Create GitHub repo `syedkhush31/syed-khush-portfolio` and deploy to Vercel (preferred URL: syed-khush.vercel.app, else a close professional alternative). Verify the live URL loads.
2. **Content & layout:** every section built with real content and final layout, no heavy animation yet. Mobile layouts included.
3. **Boot intro + 3D hero.**
4. **Analytics pipeline story** (SVG + GSAP) + skills network + architecture strips.
5. **Case-study pages** + MIS dashboard + journey timeline + contact polish.
6. **Polish & QA:** responsive testing (390px, 768px, 1280px, 1440px+), reduced motion, accessibility, Lighthouse, console errors, production build, SEO files, final deploy.

Each phase ends with: `tsc` + ESLint + `next build` passing, a commit with a clear message, a deploy, and a short report: what was built, what still needs my genuine content, any decisions you made.

---

## 11. HARD RULES
- Never invent metrics, experience, certifications, testimonials or company logos.
- Placeholders must be visibly marked and listed in your report — never presented as real.
- No buttons that look functional but do nothing.
- Never commit secrets, `.env` files or personal documents other than the public CV PDF.
- Fix TypeScript, lint and build errors; don't silence them.
- Mobile is never an afterthought.
- For GitHub/Vercel login, stop and tell me exactly what command to run (e.g. `gh auth login`, `vercel login`); I type credentials myself.
