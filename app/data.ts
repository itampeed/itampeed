export const profile = {
  brand: "itampeed",
  name: "M. Bilal",
  fullName: "Muhammad Bilal Safdar",
  role: "Full-Stack Developer",
  tagline: "Web · Mobile · AI",
  location: "Faisalabad, Pakistan",
  email: "itampeed@gmail.com",
  whatsapp: "+92 320 7452763",
  socials: {
    linkedin: "https://www.linkedin.com/in/itampeed",
    fiverr: "https://www.fiverr.com/itampeed",
    whatsapp: "https://wa.me/923207452763",
  },
  intro:
    "I'm Muhammad Bilal Safdar — a full-stack developer who ships web apps, mobile apps and AI-powered products end to end. I've worked in-house, remotely for a UK company, and as a freelancer from day one of my career.",
  introMore:
    "I hold a BS in Information Technology from the University of Agriculture Faisalabad, and I love taking a product from idea to a live URL — frontend, backend, database and deployment included.",
  stats: [
    { value: "3+", label: "Years of experience" },
    { value: "03", label: "Companies worked with" },
    { value: "03", label: "Core stacks — web, mobile, AI" },
  ],
  details: [
    { label: "Location", value: "Faisalabad, Pakistan" },
    {
      label: "Education",
      value: "BS IT — University of Agriculture Faisalabad",
    },
    { label: "Freelance", value: "Available — Fiverr @itampeed" },
    { label: "Languages", value: "English, Urdu" },
  ],
};

export const services = [
  {
    title: "Mobile App Development",
    description:
      "Cross-platform mobile apps built and shipped to real users, from UI to store release.",
    icon: "phone",
  },
  {
    title: "Full-Stack Web Development",
    description:
      "Modern web apps end to end — React/Next.js frontends, solid backends, databases and deployment.",
    icon: "globe",
  },
  {
    title: "AI & Chatbot Solutions",
    description:
      "AI-powered features and chatbots integrated into real products, backed by live production work.",
    icon: "spark",
  },
  {
    title: "AI Automation",
    description:
      "Agents, integrations and pipelines that automate your workflows and business processes end to end.",
    icon: "bolt",
  },
  {
    title: "AI / ML & Deep Learning",
    description:
      "Custom model training and fine-tuning — from classical ML to deep learning, built around your data.",
    icon: "brain",
  },
  {
    title: "Personal AI Assistants",
    description:
      "Tailor-made AI assistants that know your business, your data and your tools — and work the way you do.",
    icon: "bot",
  },
  {
    title: "Big Data Analytics",
    description:
      "Turning large, messy datasets into clean pipelines, dashboards and decisions you can act on.",
    icon: "chart",
  },
  {
    title: "Data Research & Scraping",
    description:
      "Web scraping, data collection and research pipelines delivered as clean, ready-to-use datasets.",
    icon: "database",
  },
];

export const techStack = [
  "React.js",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "React Native",
  "Supabase",
  "Firebase",
  "PostgreSQL",
  "MongoDB",
  "Tailwind CSS",
  "OpenAI API",
  "LangChain",
  "TensorFlow",
  "PyTorch",
  "Docker",
  "AWS",
];

export const experience = [
  {
    company: "Freelance — Fiverr",
    role: "Full-Stack Developer (@itampeed)",
    period: "Ongoing · since the start of my career",
    description:
      "Delivering web, mobile and AI projects for clients worldwide, with live URLs to show for it.",
  },
  {
    company: "Netzalive UK",
    role: "Full-Stack Developer",
    period: "Feb 2025 — Apr 2026 · Remote",
    description:
      "Worked remotely for a UK-based company building and maintaining production web applications.",
  },
  {
    company: "SI Energies",
    role: "Software Developer",
    period: "Jun 2024 — Dec 2024",
    description:
      "Built software solutions in the energy sector as part of the in-house development team.",
  },
  {
    company: "Techtiz",
    role: "Software Engineering Intern",
    period: "Internship",
    description:
      "Started my professional journey here — learned real-world development workflows and shipped my first production code.",
  },
];

export const education = {
  degree: "BS Information Technology",
  school: "University of Agriculture, Faisalabad",
};

// Shown when Supabase is not configured yet (or returns no rows).
export const fallbackProjects: Project[] = [
  {
    id: "sample-1",
    title: "AI Chatbot Platform",
    category: "AI",
    description:
      "Production chatbot with custom knowledge base and live deployment.",
    image_urls: null,
    live_url: null,
    tags: ["AI", "Chatbot", "Full-Stack"],
  },
  {
    id: "sample-2",
    title: "Mobile App Project",
    category: "Mobile",
    description: "Cross-platform mobile application shipped to real users.",
    image_urls: null,
    live_url: null,
    tags: ["Mobile", "React Native"],
  },
  {
    id: "sample-3",
    title: "Full-Stack Web App",
    category: "Web",
    description: "End-to-end web application with live URL.",
    image_urls: null,
    live_url: null,
    tags: ["Next.js", "Full-Stack"],
  },
  {
    id: "sample-4",
    title: "Client Project",
    category: "Freelance",
    description: "One of many freelance deliveries via Fiverr.",
    image_urls: null,
    live_url: null,
    tags: ["Freelance"],
  },
];

export type Project = {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  image_urls: string[] | null;
  live_url: string | null;
  tags: string[] | null;
};
