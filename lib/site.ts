import type { CharmId } from "./charms";

export const contact = {
  linkedin: "https://www.linkedin.com/in/debopriya-debnath-159184330/",
  github: "https://github.com/debopriyadebnath",
  instagram: "https://www.instagram.com/all_.about.debopriyaaa/",
  // Fill this in and it appears in the contact section.
  email: "",
};

export const skills: [string, string[]][] = [
  ["Languages", ["Python", "C++", "JavaScript"]],
  ["Frontend", ["HTML", "CSS", "React", "Next.js", "Tailwind CSS"]],
  ["Backend", ["Django", "Django REST Framework", "Express"]],
  ["Databases", ["MySQL", "PostgreSQL", "NeonDB"]],
  ["Everyday tools", ["Git", "GitHub", "REST APIs", "Docker (learning)"]],
];

export const polishing = [
  { title: "Data structures and algorithms", note: "Practising problem-solving in C++" },
  { title: "Full-stack engineering", note: "Building stronger frontend and backend fundamentals" },
  { title: "AI and machine learning", note: "Exploring practical applications and intelligent workflows" },
  { title: "Better product thinking", note: "Making software useful, clear and thoughtful" },
];

type Chapter = { charm: CharmId; velvet: string; when?: string; title: string; where?: string; text: string };

// Told in order as you scroll. Each chapter is one charm on the chain.
export const chapters: Chapter[] = [
  {
    charm: "lifeos",
    velvet: "#5e1038",
    title: "Every charm has a story.",
    text: "This is mine so far. Keep scrolling and follow the chain.",
  },
  {
    charm: "tram",
    velvet: "#661339",
    when: "2024",
    title: "It starts in Kolkata.",
    where: "B.Tech, Electronics & Computer Science, Techno Main Salt Lake",
    text: "Four years of circuits and code, 2024 to 2028. Software is the part I couldn’t put down.",
  },
  {
    charm: "nib",
    velvet: "#4a1450",
    when: "2025",
    title: "I pick up a pen.",
    where: "Media Team, Eclectica",
    text: "I join the student magazine and start working on its media and creative projects.",
  },
  {
    charm: "bow",
    velvet: "#70163f",
    when: "2025",
    title: "I find my people.",
    where: "Builder, Girls Who Yap Fellowship 2.0, DoraDAO",
    text: "A community of women who build things, and learn out loud together.",
  },
  {
    charm: "ecolocal",
    velvet: "#17453a",
    when: "2025",
    title: "I race the clock.",
    where: "Hack4Bengal 4.0, Diversion, HackNITR",
    text: "Hackathons teach me to turn an idea into a working prototype in very little time. EcoLocal comes out of one.",
  },
  {
    charm: "library",
    velvet: "#5f1030",
    when: "2026",
    title: "I lead the words.",
    where: "Content Co-Head, Eclectica",
    text: "Now I coordinate the magazine’s content contributions and editorial work.",
  },
  {
    charm: "hermony",
    velvet: "#2f1250",
    when: "Now",
    title: "I build my own.",
    where: "HERmony, in development",
    text: "A wellness space for cycles, moods and ordinary days. The next charm is still being made.",
  },
];
