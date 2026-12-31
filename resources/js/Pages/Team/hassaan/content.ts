// Every fact on the page, in one place. Taken from Hassaan's CV and the earlier version of this page.
const ROUTE = "/assets/images/team/portfolio/hassaan/route/";

export const LINKS = {
  email: "hassaanawan777@gmail.com",
  mailto: "mailto:hassaanawan777@gmail.com",
  linkedin: "https://www.linkedin.com/in/hassaan712/",
  github: "https://github.com/HassaanAwan786",
  faculty: "https://cust.edu.pk/our_team/mr-muhammad-hassaan/",
  company: "https://www.backcaps.com",
  cv: "/assets/images/team/portfolio/hassaan/Hassaan_CV.pdf",
};

export const NAV = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "What I do", id: "whatido" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Certificates", id: "certificates" },
  { label: "Contact", id: "contact" },
];

export const PORTRAIT = `${ROUTE}portrait.webp`;

// The three towns he studied in, in order. All of them are on the GT Road, the N-5.
export const EDUCATION = [
  {
    stop: "sohawa", town: "Sohawa", urdu: "سوہاوہ", years: "2016–18",
    title: "Matriculation in Computer Science",
    school: "Seena Academy",
    text: "Grade A+.",
  },
  {
    stop: "gujar-khan", town: "Gujar Khan", urdu: "گوجر خان", years: "2018–20",
    title: "Intermediate in Computer Science",
    school: "Punjab Group of Colleges",
    text: "Grade A.",
  },
  {
    stop: "islamabad", town: "Islamabad", urdu: "اسلام آباد", years: "2020–24",
    title: "BS in Software Engineering",
    school: "Capital University of Science and Technology (CUST)",
    text: "CGPA 3.90 out of 4.00 and the Bronze Medal for third position in the graduating class. My final year project, BackCAPS Logistics, earned an A.",
  },
];

export const ROLES = [
  {
    title: "Co-founder and COO",
    items: [
      ["Business operations", "Overseeing day-to-day operations and keeping teams, processes and company goals aligned."],
      ["Project delivery", "Taking projects from requirements through development to deployment."],
      ["Team management", "Building, mentoring and leading technical and cross-functional teams."],
      ["Client alignment", "Matching what clients expect with what is technically real, in plain language."],
    ],
  },
  {
    title: "Software engineer",
    items: [
      ["Frontend development", "Responsive interfaces with React, HTML, CSS and JavaScript."],
      ["Backend and APIs", "Backend logic and REST APIs that scale cleanly."],
      ["Database design", "Efficient schemas, integrated properly with the applications that use them."],
      ["End-to-end delivery", "Features owned from design spec to production deployment."],
    ],
  },
];

export const SKILLS = [
  { title: "Programming", items: "Python, C++, Java, JavaScript, TypeScript, Dart, SQL" },
  { title: "Machine learning and data", items: "pandas, NumPy, scikit-learn, LightGBM, SHAP, Ollama" },
  { title: "Web, mobile and cloud", items: "React, HTML and CSS, Node.js, Express, FastAPI, REST APIs, Flutter, Firebase, MongoDB, MySQL, Docker, AWS, Azure CLI, Vercel" },
  { title: "Systems and tools", items: "Linux, Git and GitHub, VS Code, Postman, Figma, Cisco Packet Tracer, Wireshark, Jira, Trello, UML (Enterprise Architect)" },
];
export const LEADERSHIP = "Business operations, project management, team leadership, client relations, strategic planning, risk assessment";

export const PROJECTS = [
  {
    stop: "emberlog", name: "Emberlog", kind: "NASA Space Apps Challenge 2026, team lead",
    text: "NASA changed fire-watching satellites in 2012, and the new sensor sees about five times more fires. That makes burning in Pakistan and India look as if it exploded. Emberlog rebuilds 26 years and about 8.5 million detections into one fair record, then forecasts the week ahead.",
    facts: ["22% lower error than a fixed-ratio conversion", "0.91 ROC-AUC across 5,381 grid cells, against 0.86 for a five-year seasonal baseline"],
    tech: "Python, LightGBM, SHAP, FastAPI, React, Docker",
    image: `${ROUTE}emberlog.webp`, alt: "Emberlog's forecast map: Punjab covered in red squares that mark a high chance of fire in the week of 3 November 2025",
    links: [["Source code", "https://github.com/ProgramTechBro/Emberlog"]],
  },
  {
    stop: "logistics", name: "BackCAPS Logistics", kind: "Final year project, grade A",
    text: "It started with my family's transport business, where bookings came by phone and nobody could say where a truck was. One app joins customers, drivers and transport companies, with fuel-based fares, bargaining and live tracking. In our team of three I led analysis and design.",
    facts: ["15 logistics services reviewed; none let a small transport business register and run its operations"],
    tech: "Flutter, Firebase, Google Maps, OpenRouteService",
    image: `${ROUTE}backcaps-logistics.webp`, alt: "BackCAPS Logistics on phones and tablets, with vehicle, route and parcel screens",
    links: [["Source code", "https://github.com/HassaanAwan786/BackCAPS_Logistics-FYP"], ["Documentation", "https://drive.google.com/file/d/1IvONkinU77iopq4TbHhNfzBOZ7zUHzUE/view?usp=sharing"], ["Case study", "/work/backcaps-logistics"]],
  },
  {
    stop: "loaders", name: "Loaders", kind: "BackCAPS product, in development",
    text: "A logistics platform for booking a vehicle, matching it with a driver and following the shipment. A company desk covers fleet, drivers and loads. It keeps us close to real transport operations and real data.",
    facts: [],
    tech: "JavaScript, MySQL, REST API",
    image: `${ROUTE}loaders.webp`, alt: "The Loaders company desk with delivery fares, open orders and a delivery breakdown",
    links: [["Open Loaders", "https://www.backcaps.com/loaders/"]],
  },
  {
    stop: "karighar", name: "KariGhar", kind: "BackCAPS product",
    text: "A service marketplace that connects households with skilled workers. Choose the job, pick a day and time, and see who is coming.",
    facts: [],
    tech: "React, Node.js, MongoDB, REST API",
    image: `${ROUTE}karighar.webp`, alt: "Three KariGhar screens: service categories, choosing a date and time, and a list of bookings",
    links: [["Booking screens", "/zohaib/work/karighar/"]],
  },
  {
    stop: "fitness", name: "mNaeem Fitness", kind: "Client work",
    text: "A web platform for a fitness coach: workout logging, a nutrition calculator, session booking and an AI coach. It contributed to a 15% increase in the client's customer base. The public code is a partial demo, shared with the client's consent.",
    facts: [],
    tech: "React, TypeScript, Express, Tailwind CSS",
    image: `${ROUTE}mnaeem-fitness.webp`, alt: "mNaeem Fitness home screen with workout log, macro calculator, coach chat and planner",
    links: [["Source code", "https://github.com/HassaanAwan786/mNAeemFitness"]],
  },
  {
    stop: "imagegen", name: "AI text-to-image", kind: "Full-stack web app",
    text: "Describe a picture and get one back. The app covers the whole path, from accounts and credits to generation.",
    facts: [],
    tech: "React, Node.js, Express, MongoDB",
    image: `${ROUTE}text-to-image.webp`, alt: "Home page of the text-to-image app with the headline Turn text to image, in seconds",
    links: [["Source code", "https://github.com/HassaanAwan786/Image-Generator-"]],
  },
];

export const MORE = [
  ["Local AI agent", "An agent that runs on its own machine with no cloud API, built to learn how LLM agents behave when self-hosted. Ollama, Qwen3 8B, Node.js."],
  ["ZK Traders", "A business management system for a client."],
  ["WhatsApp assistants", "AI assistants that work inside WhatsApp."],
  ["8th ExcITe Cup Hackathon", "A machine learning solution to a medical problem."],
  ["BackCAPS website", "The company site this page belongs to. Laravel, React, Vite and Tailwind.", "/"],
  ["This portfolio", "One 3D world drawn in code with React and Three.js."],
];

export const EXPERIENCE = [
  {
    role: "Co-founder and COO", place: "BackCAPS (Pvt.) Ltd., Islamabad", years: "2024 to present", href: LINKS.company,
    items: [
      "Co-founded a software company that solves operational problems for small businesses, building on my final year project and my family's transport business.",
      "Take clients from requirements to deployment on full-stack web applications, cloud solutions and AI-based tools.",
      "Oversee operations, delivery and hiring, and keep code quality and reviews on track across the team.",
    ],
  },
  {
    role: "Lab Engineer, Software Engineering", place: "CUST, Islamabad", years: "March 2025 to present", href: LINKS.faculty,
    items: [
      "Run undergraduate labs across seven courses, from operating systems and networks to web engineering and information security.",
      "Coach students for ACM ICPC regional contests, and built the free judging system that shows live rankings at departmental hackathons.",
      "Ran three-day AI workshops for Punjab Police officers on data correlation, digital forensics and crime pattern recognition.",
      "Automated about 80% of the Quality Enhancement Cell's manual data processing with Python and AI tools.",
    ],
  },
  {
    role: "Requirements Engineering Intern", place: "Micro-Merger (Pvt.) Ltd., Islamabad", years: "July to September 2023",
    items: ["Gathered and documented requirements for a property management system, using UML, Frappe, ERPNext and Linux."],
  },
];

export const HONOURS = [
  ["Bronze Medal", "BS Software Engineering, CUST", "2024"],
  ["Quaid-e-Azam Medal, shortlisted", "CUST", "2024"],
  ["Honorable Mention, ACM ICPC", "Asia Topi Regional Contest 2023, GIKI", "2024"],
  ["Chancellor's Roll of Honor, 3 times", "Dean's Roll of Honor, 5 times, CUST", "2021–24"],
  ["Academic Excellence Scholarship", "100% of tuition fees, CUST", ""],
  ["Runner-up, VisioSpark", "Debugging competition, COMSATS University", "2022"],
];

export const CERTIFICATES = [
  { title: "Galactic Problem Solver", issuer: "NASA Space Apps Challenge", date: "2026", art: "swath" },
  { title: "NASA Open Science 101", issuer: "NASA Science Mission Directorate", date: "Nov 2026", art: "orbit" },
  { title: "Google AI Professional Certificate", issuer: "Google", date: "Mar 2026", art: "network" },
  { title: "Aspire Leaders Program", issuer: "Aspire Institute", date: "Jul–Oct 2025", art: "steps" },
  { title: "Introduction to Generative AI", issuer: "Google Cloud", date: "Jul 2025", art: "wave" },
  { title: "Agile Project Management", issuer: "Google", date: "Oct 2024", art: "loop" },
] as const;

/** Words and pictures that are painted into the 3D world. */
export const WORLD = {
  pictures: "/assets/images/team/portfolio/hassaan/route/",
  stones: EDUCATION.map(({ town, urdu, years }) => ({ town, urdu, years })),
  containers: SKILLS.map((s) => s.title.toUpperCase()),
  boards: PROJECTS.map((p) => p.image),
  signs: [["BackCAPS", "COO, 2024"], ["CUST", "Lab Engineer, 2025"], ["Micro-Merger", "Intern, 2023"]],
};
