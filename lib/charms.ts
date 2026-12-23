export type CharmId =
  | "hermony" | "lifeos" | "ecolocal" | "zentry" | "library"
  | "camera" | "nib" | "tram" | "bow";

export type Project = {
  id: CharmId;
  name: string;
  kind: string;
  status: string;
  summary: string;
  details: string;
  role: string;
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    id: "hermony",
    name: "HERmony",
    kind: "Women's wellness, full-stack",
    status: "In development",
    summary: "A wellness space built around cycle awareness, mood tracking, journaling and practical everyday support.",
    details:
      "Designed the application flow across cycle, mood, journal and wellness features. Worked across a Next.js frontend and Django REST backend, with authentication and data persistence as core parts of the build.",
    role: "Product concept, frontend and backend",
    stack: ["Next.js", "React", "Tailwind CSS", "Django REST", "PostgreSQL", "Gemini"],
    links: [
      { label: "Open HERmony", href: "https://flow-seven-gamma.vercel.app/" },
      { label: "View code", href: "https://github.com/debopriyadebnath/flow" },
    ],
  },
  {
    id: "lifeos",
    name: "LifeOS",
    kind: "Personal productivity, full-stack",
    status: "In development",
    summary: "A personal operating system concept bringing everyday planning and useful information into one dashboard.",
    details:
      "Built the dashboard experience with a Next.js App Router frontend and a PostgreSQL-backed application setup. The current focus is on making the experience modular, useful and easy to extend.",
    role: "Full-stack development",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "PostgreSQL"],
    links: [],
  },
  {
    id: "ecolocal",
    name: "EcoLocal",
    kind: "Sustainability, Hack4Bengal 4.0",
    status: "Hackathon build",
    summary: "A more local and accessible way to discover sustainable options, made for Hack4Bengal 4.0.",
    details:
      "Built as part of a hackathon team. The project gave me experience turning an idea into a working prototype under time constraints and collaborating through GitHub.",
    role: "Core development contribution",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Chakra UI"],
    links: [{ label: "View code", href: "https://github.com/debopriyadebnath/ecolocal" }],
  },
  {
    id: "zentry",
    name: "Zentry",
    kind: "Mobile, AI-assisted",
    status: "Project build",
    summary: "A mobile app that reads receipts with OCR, built on an Expo and React Native client.",
    details:
      "Worked with a mobile-first stack, authentication, a backend API and Gemini-powered OCR functionality. This project strengthened my understanding of connecting client experiences to backend services.",
    role: "Application development",
    stack: ["Expo", "React Native", "Express", "Prisma", "NeonDB", "Gemini"],
    links: [{ label: "View code", href: "https://github.com/debonir-projects/Zentry" }],
  },
  {
    id: "library",
    name: "Techno Library",
    kind: "Library management, backend",
    status: "Project build",
    summary: "A library management system focused on backend development and API functionality.",
    details: "A Python and Django project for practising how a real API is put together, from data models to endpoints.",
    role: "Backend development",
    stack: ["Python", "Django", "REST API"],
    links: [{ label: "View code", href: "https://github.com/debopriyadebnath/techno-library" }],
  },
];

export const moments: { id: CharmId; name: string; note: string }[] = [
  { id: "camera", name: "Photography", note: "Usually taking pictures of something." },
  { id: "nib", name: "Writing", note: "Content Co-Head at Eclectica, the student magazine." },
  { id: "tram", name: "City walks", note: "Little ones, around Kolkata." },
  { id: "bow", name: "Fashion", note: "And collecting references for later." },
];

export const allCharms: CharmId[] = [...projects, ...moments].map((charm) => charm.id);

export const charmName = (id: CharmId) => [...projects, ...moments].find((charm) => charm.id === id)?.name ?? id;
