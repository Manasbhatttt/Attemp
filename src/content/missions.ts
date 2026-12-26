export type Mission = {
  rank: "S" | "A" | "B";
  period: string;
  title: string;
  org: string;
  type: "Full-time" | "Internship";
  location: string;
  points: string[];
  // Named projects shipped in the role, distilled from his closed tickets; shown on the Work page only.
  projects?: { name: string; detail: string }[];
  // Only the current role carries these; they feed the home page's current-mission section.
  since?: string;
  summary?: string;
  stack?: string[];
};

// Newest first; mirrors the experience section of his LinkedIn profile.
export const missions: Mission[] = [
  {
    rank: "S",
    period: "Aug 2026 – Present",
    title: "Jr. PHP Developer",
    org: "WASP (Wasp Mobile LLC)",
    type: "Full-time",
    location: "Boca Raton, Florida · Remote",
    since: "Feb 2026",
    summary: "Developing, testing and maintaining Laravel and WordPress applications, mostly the backend of a live-music events and ticket listings platform that keeps thousands of concerts, venues and prices accurate and fast.",
    stack: ["PHP", "Laravel", "WordPress", "PostgreSQL", "MySQL", "Typesense", "AWS"],
    points: [
      "Ingest and reconcile ticket listings from partner marketplaces such as StubHub and Ticketmaster.",
      "Keep listings honest: hid roughly 2,500 cancelled and draft events without losing their history, and added a Postponed status end to end with Google structured data.",
      "Fixed event redirect loops and wrote repair commands for the links already affected.",
      "Build admin tools, like on-demand listing cache clearing, and ship everything through reviewed pull requests and CI.",
    ],
    projects: [
      {
        name: "Giveaways module",
        detail: "Built giveaways end to end: entry behind login, tracking and reporting with unique-entry counts, a My Giveaways page for readers and its own sitemap.",
      },
      {
        name: "Spanish edition",
        detail: "Rolled out a Spanish version of the site: language plugin on every post type, an /es/ landing page and country switcher, then hreflang, meta, trailing-slash and 404 fixes so it indexes cleanly.",
      },
      {
        name: "Structured data and SEO",
        detail: "Product schema for store items on artist pages, automated schema for affiliate links, an image sitemap, a concerts sitemap read straight from Typesense, and artist pages cut back under 2 MB of HTML.",
      },
      {
        name: "Ad targeting",
        detail: "Google Ad Manager targeting by artist and category on every page of both sites, plus better viewability for in-content ads on desktop and mobile.",
      },
      {
        name: "Reader accounts",
        detail: "A signup landing page, saved articles, a follow-artist shortcode and a new-artists prompt that feed each reader's preferences.",
      },
      {
        name: "Video",
        detail: "A slider for vertical videos and infinite-scroll related videos inside articles.",
      },
    ],
  },
  {
    rank: "A",
    period: "Feb 2026 – Aug 2026",
    title: "Frontend Developer",
    org: "WASP (Wasp Mobile LLC)",
    type: "Internship",
    location: "Boca Raton, Florida · Remote",
    points: ["Built responsive interfaces in HTML, CSS and JavaScript, and worked with the backend team to ship interactive features."],
    projects: [
      {
        name: "Navigation",
        detail: "A new mobile menu, login and preferences inside the menu, and a fix for the transparent menu on Safari for iOS.",
      },
      {
        name: "Personalised home",
        detail: "A Personalized for You section, filter-by-genre on category pages, and a mini feed that remembers where you were.",
      },
      {
        name: "Concerts search",
        detail: "Worked through a QA round on event search: relevance, date ranges, pagination that dropped filters, location defaults, the mobile layout and unrelated AI search results.",
      },
      {
        name: "Performance and sharing",
        detail: "Fixed the largest contentful paint on the homepage, added Open Graph and Twitter tags, and filled in missing alt text.",
      },
    ],
  },
  {
    rank: "A",
    period: "Mar 2025 – Feb 2026",
    title: "Executive Head",
    org: "Dev Bhoomi Incubation & Innovation Foundation (DBIIF)",
    type: "Full-time",
    location: "Dehradun · On-site",
    points: [],
  },
  {
    rank: "B",
    period: "Jan 2025 – Feb 2025",
    title: "Technical Head",
    org: "IEC DBUU",
    type: "Full-time",
    location: "Dehradun, Uttarakhand",
    points: [],
  },
  {
    rank: "B",
    period: "Apr 2024 – Sep 2024",
    title: "Business Analyst",
    org: "CITIS EDUCON Private Limited",
    type: "Internship",
    location: "Pune, Maharashtra · Remote",
    points: ["Managed project execution and optimised client websites, including WordPress development."],
  },
];
