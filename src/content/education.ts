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
