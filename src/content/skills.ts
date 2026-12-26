// Skills, grouped by "element" for the Jutsu wheel, plus the words that scroll in the marquee.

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
