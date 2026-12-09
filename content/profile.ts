// Source of truth: ~/Documents/resume maker/base/cv.pdf (12 Nov 2026).
// Every number here must match the CV word for word.

export const profile = {
  name: "Dineshwar Nagubothu",
  alias: "Dinonomous",
  role: "Software Engineer · Backend & Cloud",
  aliasRole: "Agentic AI Engineer · LLM Systems",
  intro:
    "B.Tech CSE at SRM, final year, 9.3 CGPA. Research intern at Samsung R&D, then founding engineer and tech lead at SpazorLabs.",
  aliasIntro:
    "LangGraph pipelines, model routing with eval gates, on-device vision models. B.Tech CSE at SRM, same person, the other résumé.",
  availability: "Available now · SDE & AI roles",
  availabilityLong: "Available now for SDE and AI engineering roles, anywhere in India or remote.",
  location: "Hyderabad, India",
  email: "dineshwear@gmail.com",
  site: "https://dineshwar.me",
  resumes: {
    sde: { label: "SDE résumé", href: "/resume.pdf" },
    ai: { label: "AI résumé", href: "/resume-ai.pdf" },
  },
  links: {
    github: "https://github.com/dinonomous",
    linkedin: "https://www.linkedin.com/in/dineshwar-nagubothu",
    leetcode: "https://leetcode.com/u/dinonomous/",
    hackerrank: "https://www.hackerrank.com/profile/dineshwear",
    instagram: "https://www.instagram.com/dinonomous/",
    telegram: "https://t.me/Dinonomous",
  },
} as const;

export const proof = [
  { value: "133/133", label: "scene boundaries found on a 204-page script", work: "mythus-ai" },
  { value: "~15×", label: "lower LLM cost per script", work: "mythus-ai" },
  { value: "92%", label: "panel recall on unseen chapters", work: "narrator" },
  { value: "1,000+", label: "personalized messages per campaign", work: "whatsapp-campaigns" },
] as const;

export type Role = {
  company: string;
  title: string;
  period: string;
  place: string;
  summary: string;
  bullets: string[];
  stack: string[];
};

export const experience: Role[] = [
  {
    company: "JA Assure",
    title: "Agentic AI Developer Intern",
    period: "Jan – Mar 2026, Jun – Jul 2026",
    place: "Remote, Kuala Lumpur",
    summary: "Document-extraction pipeline for a legacy underwriting migration. Still in use.",
    bullets: [
      "Engineered a document-extraction pipeline as a LangGraph typed state machine around a local vision-language model (Ollama), converting scanned insurance documents into Zod-validated JSON. It has processed hundreds of documents for a legacy underwriting migration and is still in use.",
      "Designed a canonical field-mapping layer that kept raw model output out of normalized business fields, so the migration schema stayed stable whatever the model returned.",
      "Made it run unattended by adding OCR preprocessing, JSON repair with exponential backoff, and persisted batch state, so restarts resumed from the last processed document rather than reprocessing completed work. Per-run success, failure, and duration reports made every batch auditable.",
    ],
    stack: ["Node.js", "Express", "LangGraph", "Ollama", "Zod", "Tesseract.js"],
  },
  {
    company: "SpazorLabs",
    title: "Technical Lead",
    period: "Apr 2025 – Jul 2026",
    place: "Chennai · Full-time",
    summary: "Founding sole engineer. Shipped three client products to production.",
    bullets: [
      "Shipped three client products to production as the founding sole engineer: Mythus AI (an LLM screenplay-breakdown desktop app), Advengeo (an e-commerce platform), and a WhatsApp campaign platform for pharma field reps, owning each from architecture to deployment.",
      "Worked with project managers who owned client timelines, turning requirements into production releases across payments, logistics, messaging, and LLM document processing.",
    ],
    stack: ["Next.js", "React", "Express", "MongoDB", "Redis", "AWS S3", "FastAPI", "Electron", "LangGraph", "LiteLLM"],
  },
  {
    company: "Samsung R&D Institute (PRISM)",
    title: "Research Intern, GenAI/LLM",
    period: "Nov 2024 – Aug 2025",
    place: "Remote · Research internship",
    summary: "Network FCAPS correlation using LLMs. Excellence-level certification.",
    bullets: [
      "Engineered a network element simulator in Go with GNS3 and SNMP OID monitoring that reproduced real device behavior closely enough to replace physical hardware during stress tests.",
      "Built the real-time SNMP trap and syslog correlation pipeline on FastAPI, and put an LLM assistant (Mistral, DeepSeek) over MilvusDB vector search on top of it so operators could query live fault state in plain English instead of reading raw streams.",
      "Earned Excellence-level certification, the worklet's top tier.",
    ],
    stack: ["Go", "Python", "FastAPI", "GNS3", "SNMP", "Mistral", "DeepSeek", "MilvusDB", "Redis"],
  },
  {
    company: "Niramaya",
    title: "Backend Developer Intern",
    period: "Aug 2024 – Sep 2024",
    place: "Chennai · Part-time",
    summary: "REST APIs and MongoDB schema for a health-tourism booking platform.",
    bullets: [
      "Built the REST APIs and owned MongoDB schema design for a health tourism booking platform, connecting backend services to the client-facing frontend.",
    ],
    stack: ["Node.js", "Express", "MongoDB", "React"],
  },
];

export const education = [
  {
    school: "SRM Institute of Science and Technology",
    detail: "B.Tech, Computer Science & Engineering · CGPA 9.3 / 10",
    period: "Graduating May 2027",
    place: "Chennai, India",
  },
  {
    school: "Jeonbuk National University",
    detail:
      "Semester abroad, student exchange. Document-intelligence capstone: schema-preserving extraction pipelines to digitize legacy insurance documents.",
    period: "2026",
    place: "South Korea",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "Go", "JavaScript", "Java", "C++", "SQL"] },
  {
    group: "Frontend & Backend",
    items: ["React", "Next.js", "Electron", "Tailwind CSS", "Three.js", "Node.js", "Express", "FastAPI", "REST", "WebSockets", "Webhooks", "JWT", "OAuth 2.0", "RBAC"],
  },
  { group: "Cloud & DevOps", items: ["AWS", "Cloudflare", "Terraform", "Docker", "GitHub Actions", "Nginx", "Linux", "Git"] },
  { group: "Databases", items: ["MongoDB", "PostgreSQL", "SQLite", "Redis", "MilvusDB"] },
  {
    group: "AI & LLM",
    items: ["LangGraph", "LangChain agents", "LiteLLM routing", "Model tiering & fallback", "RAG", "Gemini / Mistral / DeepSeek / OpenAI APIs", "Ollama VLM", "ONNX Runtime", "YOLOX / RF-DETR training", "OCR"],
  },
  {
    group: "LLM Reliability",
    items: ["Structured output (Pydantic, Zod)", "JSON-Schema guardrails", "Retry & backoff", "Eval gates", "Prompt-injection boundaries"],
  },
  { group: "Engineering", items: ["Data Structures & Algorithms", "System Design", "OOP", "Operating Systems", "DBMS", "Computer Networks"] },
];

// `line` is the CV sentence (résumé page); stat/of/text split it for the homepage cards.
export const achievements = [
  { stat: "Top 5", of: "of 2,000 teams", text: "UltraThon: a Web3 hiring platform with RAG-powered vector search over candidate profiles.",
    line: "Top 5 of 2,000 teams at UltraThon, for a Web3 hiring platform with RAG-powered vector search over candidate profiles." },
  { stat: "Top 10", of: "of 200 teams", text: "RedBull hackathon: a driver drowsiness detector built in OpenCV.",
    line: "Top 10 of 200 teams at the RedBull hackathon, for a driver drowsiness detector built in OpenCV." },
  { stat: "10+", of: "developers led", text: "GameForge Club web dev team: managed and mentored developers on gaming-adjacent web projects.",
    line: "Led the GameForge Club web dev team, managing and mentoring 10+ developers on gaming-adjacent web projects." },
  { stat: "Assoc. Head", of: "web dev, CodeNex Club", text: "Drove backend architecture decisions across student-led software projects.",
    line: "Associate Web Dev Head at CodeNex Club, driving backend architecture decisions across student-led software projects." },
];

export const featuredCert = {
  title: "AWS Certified Solutions Architect – Associate",
  issuer: "Amazon Web Services",
  period: "Jul 2025 – Jul 2028",
  verify: "https://www.credly.com/badges/c4b02667-3869-4c8a-b385-663603a61233/public_url",
};
