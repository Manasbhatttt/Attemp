// Who he is: name, role, links and the short story used on the About page.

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
