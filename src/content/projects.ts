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
