// Every piece of copy on the site lives here, so edits never require touching layout code.

export const profile = {
  name: "Manas Bhatt",
  firstName: "Manas",
  lastName: "Bhatt",
  katakana: "マナス・バット",
  role: "Full-stack developer",
  roleDetail: "Laravel · Next.js · applied AI",
  location: "Dehradun, India",
  email: "manasbhatt04@gmail.com",
  links: {
    github: "https://github.com/manasbhatttt",
    linkedin: "https://www.linkedin.com/in/manas-bhatt-1a248226a/",
  },
  // Rotated through in the hero, one at a time.
  craft: ["Laravel backends", "Next.js frontends", "RAG pipelines", "things that ship"],
  tagline:
    "I build the backend that holds the weight and the frontend people actually enjoy using. Currently shipping on a live concert-listings platform.",
};

export const story = {
  narration: [
    "Dehradun. A computer science graduate who learned the craft by shipping, breaking and fixing real things.",
    "Today he works on a production Laravel platform serving concert listings, where every query and every cache key matters.",
  ],
  speech: "Give me the hard ticket. I like the ones nobody else wants.",
  stats: [
    { value: 2500, suffix: "+", label: "dead listings cleaned out of production" },
    { value: 5, suffix: "", label: "projects shipped, from RAG to Arduino" },
    { value: 2, suffix: "", label: "Microsoft Azure certifications" },
  ],
};

// `icon` is a Simple Icons export name; tools without a published mark get a monogram tile instead.
export type Skill = { name: string; icon?: string };

export type JutsuGroup = {
  name: string;
  element: string;
  kanji: string;
  note: string;
  skills: Skill[];
};

export const jutsu: JutsuGroup[] = [
  {
    name: "Backend",
    element: "Earth",
    kanji: "土",
    note: "The foundation. APIs, queues, caching, queries that hold under load.",
    skills: [
      { name: "Laravel", icon: "siLaravel" },
      { name: "PHP", icon: "siPhp" },
      { name: "PostgreSQL", icon: "siPostgresql" },
      { name: "MySQL", icon: "siMysql" },
      { name: "Redis", icon: "siRedis" },
      { name: "Node.js", icon: "siNodedotjs" },
    ],
  },
  {
    name: "Frontend",
    element: "Wind",
    kanji: "風",
    note: "Fast, accessible interfaces that feel alive without getting in the way.",
    skills: [
      { name: "TypeScript", icon: "siTypescript" },
      { name: "JavaScript", icon: "siJavascript" },
      { name: "React", icon: "siReact" },
      { name: "Next.js", icon: "siNextdotjs" },
      { name: "Tailwind CSS", icon: "siTailwindcss" },
    ],
  },
  {
    name: "Cloud & Ops",
    element: "Lightning",
    kanji: "雷",
    note: "Getting it deployed, observable and cheap to run.",
    skills: [
      { name: "AWS" },
      { name: "Google Cloud", icon: "siGooglecloud" },
      { name: "Docker", icon: "siDocker" },
      { name: "Linux", icon: "siLinux" },
      { name: "Git", icon: "siGit" },
      { name: "Vercel", icon: "siVercel" },
    ],
  },
  {
    name: "Applied AI",
    element: "Fire",
    kanji: "火",
    note: "Retrieval, agents and models wired into products people use.",
    skills: [
      { name: "Python", icon: "siPython" },
      { name: "FastAPI", icon: "siFastapi" },
      { name: "LangChain", icon: "siLangchain" },
      { name: "CrewAI", icon: "siCrewai" },
      { name: "ChromaDB" },
      { name: "TensorFlow", icon: "siTensorflow" },
    ],
  },
];

export type Mission = {
  rank: "S" | "A" | "B";
  period: string;
  title: string;
  org: string;
  points: string[];
};

export const missions: Mission[] = [
  {
    rank: "S",
    period: "Now",
    title: "Web Developer",
    org: "Concert listings platform (Laravel, PostgreSQL, Typesense, AWS)",
    points: [
      "Hid roughly 2,500 cancelled, deleted and draft events from public listings without losing their history.",
      "Added a Postponed status end to end, including Google structured data so search shows the right state.",
    ],
  },
  {
    rank: "A",
    period: "Internship",
    title: "Business Analyst & WordPress Developer Intern",
    org: "CITIS EDUCON PVT.",
    points: ["Managed project execution and optimized client websites."],
  },
];

export type EducationEntry = {
  kanji: string;
  label: string;
  title: string;
  place: string;
  detail: string;
};

// Facts only: dates are left out because they have not been confirmed.
export const education: EducationEntry[] = [
  {
    kanji: "学",
    label: "Degree",
    title: "B.Tech, Computer Science",
    place: "Dev Bhoomi Uttarakhand University",
    detail: "Graduated in Computer Science: algorithms, systems and databases, learned alongside shipping side projects.",
  },
  {
    kanji: "証",
    label: "Certification",
    title: "Microsoft Azure Fundamentals",
    place: "Microsoft",
    detail: "Core cloud concepts, Azure services, security and pricing.",
  },
  {
    kanji: "智",
    label: "Certification",
    title: "Microsoft Azure AI Fundamentals",
    place: "Microsoft",
    detail: "Machine learning, computer vision and language workloads on Azure.",
  },
  {
    kanji: "闘",
    label: "Hackathon",
    title: "2nd Runner-up, Padmavyuha 2.0",
    place: "Hackathon",
    detail: "Built and pitched against the clock, and finished on the podium.",
  },
];

export type Project = {
  id: string;
  title: string;
  sfx: string;
  kind: string;
  summary: string;
  stack: string[];

  live?: string;
  code?: string;
};

export const projects: Project[] = [
  {
    id: "verity",
    title: "Verity",
    sfx: "ズン",
    kind: "AI study assistant",
    summary:
      "Ask questions of your course material and get grounded answers, quizzes, summaries and question banks. Hybrid BM25 + dense retrieval fused with RRF, MMR re-ranking, streamed over SSE.",
    stack: ["React", "Express", "MongoDB", "FastAPI", "ChromaDB", "RAG"],
    code: "https://github.com/manasbhatttt/Verity-ml-services",
  },
  {
    id: "trash-talk",
    title: "Trash Talk",
    sfx: "ガシャ",
    kind: "Waste classifier",
    summary:
      "Snap a photo of rubbish and get its category plus its environmental impact. A TensorFlow model behind a Flask API, with a Next.js front end and Firebase.",
    stack: ["Next.js", "Tailwind", "Flask", "TensorFlow", "Firebase"],
    live: "https://trash-talk-app.vercel.app/",
  },
  {
    id: "blood",
    title: "Blood Report Analyzer",
    sfx: "ドクン",
    kind: "Multi-agent LLM API",
    summary:
      "A tongue-in-cheek crew of LLM agents that reads a blood test report and argues about it. FastAPI orchestration with CrewAI and LangChain.",
    stack: ["FastAPI", "CrewAI", "LangChain", "Python"],
    live: "https://blood-test-report-analyzer-api.vercel.app",
  },
  {
    id: "weather",
    title: "Weather App",
    sfx: "ザァ",
    kind: "Live forecast",
    summary: "Search any city for current conditions from the OpenWeatherMap API, in plain HTML, CSS and JavaScript.",
    stack: ["JavaScript", "OpenWeatherMap", "CSS"],
    live: "https://weather-app-using-open-weather-map.vercel.app",
  },
  {
    id: "voice",
    title: "Voice Assistant",
    sfx: "ピピッ",
    kind: "Python + Arduino",
    summary: "Speak a command, hear a reply, and switch real hardware over serial on an Arduino Uno.",
    stack: ["Python", "SpeechRecognition", "pyttsx3", "Arduino"],
  },
];

export const marquee = [
  "Laravel",
  "Next.js",
  "PostgreSQL",
  "TypeScript",
  "RAG",
  "AWS",
  "Redis",
  "FastAPI",
  "Docker",
  "React",
];

// Site pages. `kanji` titles each page; `href` "/" sections are anchors on the home page.
export const pages = [
  { href: "/", label: "Home", kanji: "表紙" },
  { href: "/about", label: "About", kanji: "人物" },
  { href: "/education", label: "Education", kanji: "修業" },
  { href: "/projects", label: "Projects", kanji: "武器" },
];

export const nav = [
  { href: "#profile", label: "Profile", chapter: "01", numeral: "壱", kanji: "人物" },
  { href: "#jutsu", label: "Skills", chapter: "02", numeral: "弐", kanji: "忍術" },
  { href: "#missions", label: "Experience", chapter: "03", numeral: "参", kanji: "任務" },
  { href: "#arsenal", label: "Projects", chapter: "04", numeral: "肆", kanji: "武器" },
  { href: "#contact", label: "Contact", chapter: "05", numeral: "伍", kanji: "契約" },
];
