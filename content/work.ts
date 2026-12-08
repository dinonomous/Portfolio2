// Case studies. Numbers must match ~/Documents/resume maker/base/cv.pdf word for word.
// Client and internship work: no code links, no client screenshots.

export type Section = {
  // Fixed order: problem, constraints, architecture, decision (1-3), results, next.
  kind: "problem" | "constraints" | "architecture" | "decision" | "results" | "next";
  title: string;
  body: string[]; // paragraphs
  pipeline?: string[]; // architecture only: ordered stages, drawn as a diagram
};

export type Work = {
  slug: string;
  name: string;
  tagline: string; // one line, used on cards
  kind: "Own product" | "Client · SpazorLabs" | "Internship" | "Student project";
  period?: string;
  status: "live" | "private" | "offline";
  links: { live?: string; repo?: string };
  stack: string[];
  metrics: { value: string; label: string }[];
  pipeline: string[]; // shown by the "Under the hood" lens
  featured: boolean;
  media?: { video?: string; poster?: string };
  sections: Section[];
};

export const work: Work[] = [
  {
    slug: "narrator",
    name: "Narrator",
    tagline: "Desktop app that turns an illustrated story into a fully narrated 40+ minute video.",
    kind: "Own product",
    status: "live",
    links: { live: "https://narrator.dineshwar.me" },
    stack: ["Electron", "LangGraph", "ONNX Runtime", "Cloudflare Workers", "Terraform", "GitHub Actions"],
    metrics: [
      { value: "92%", label: "panel recall on unseen chapters" },
      { value: "0.97", label: "face recall against teacher labels" },
      { value: "−26%", label: "AI cost per video" },
    ],
    pipeline: ["Chapter", "Panel detector", "Vision LLM", "Narration + memory", "TTS", "Render"],
    featured: true,
    sections: [],
  },
  {
    slug: "mythus-ai",
    name: "Mythus AI",
    tagline: "Turns a feature-length screenplay into a complete production breakdown.",
    kind: "Client · SpazorLabs",
    status: "private",
    links: {},
    stack: ["Electron", "FastAPI", "LangGraph", "LangChain", "LiteLLM", "Redis", "SQLite"],
    metrics: [
      { value: "133/133", label: "scenes on a 204-page script" },
      { value: "~15×", label: "lower LLM cost per script" },
      { value: "−83%", label: "output tokens" },
    ],
    pipeline: ["Screenplay", "Scene boundaries", "Per-scene extraction", "Map-reduce summary", "Excel + call sheets"],
    featured: true,
    sections: [],
  },
  {
    slug: "advengeo",
    name: "Advengeo",
    tagline: "Production e-commerce platform: storefront, admin back-office and the API behind both.",
    kind: "Client · SpazorLabs",
    status: "live",
    links: { live: "https://advengeo.com" },
    stack: ["Next.js", "Express", "MongoDB", "Razorpay", "PayPal", "React Three Fiber"],
    metrics: [
      { value: "2", label: "payment gateways, one idempotent finalize path" },
      { value: "2", label: "carriers behind one shipping interface" },
    ],
    pipeline: ["Checkout", "Payment intent", "Webhook / confirm", "Idempotent finalize", "Atomic stock", "Shipping"],
    featured: true,
    sections: [],
  },
  {
    slug: "whatsapp-campaigns",
    name: "WhatsApp Campaigns",
    tagline: "Outreach platform for pharma field reps on the WhatsApp Cloud API.",
    kind: "Client · SpazorLabs",
    status: "private",
    links: {},
    stack: ["React", "Express", "TypeScript", "MongoDB", "Redis"],
    metrics: [
      { value: "1,000+", label: "personalized messages per campaign" },
      { value: "4", label: "delivery states tracked per message" },
    ],
    pipeline: ["Contacts (Excel)", "Template", "Redis queue", "Throttled batches", "Cloud API", "Webhook analytics"],
    featured: true,
    sections: [],
  },
  {
    slug: "acadmate",
    name: "Acadmate",
    tagline: "Student portal with live attendance, marks, timetable and mess menu.",
    kind: "Student project",
    status: "offline",
    links: { repo: "https://github.com/dinonomous/AcadmateFE" },
    stack: ["Next.js", "Cloudflare Workers", "AWS S3", "Service worker"],
    metrics: [{ value: "$0", label: "monthly infrastructure cost" }],
    pipeline: ["University portal", "Workers scraper", "S3 + SW cache", "Next.js app"],
    featured: false,
    sections: [],
  },
  {
    slug: "assignhub",
    name: "AssignHub",
    tagline: "Analytics platform for SRM faculty: marks, batches and students falling behind.",
    kind: "Student project",
    status: "live",
    links: { live: "https://assignhub.dineshwar.me" },
    stack: ["Next.js", "MongoDB", "AWS S3"],
    metrics: [{ value: "2-tier", label: "course and batch access control" }],
    pipeline: ["PDF result sheet", "Import", "Per-batch analytics", "Faculty dashboard"],
    featured: false,
    sections: [],
  },
  {
    slug: "ja-assure-extraction",
    name: "Insurance Document Extraction",
    tagline: "LangGraph state machine that turns scanned insurance documents into validated JSON.",
    kind: "Internship",
    period: "JA Assure · 2026",
    status: "private",
    links: {},
    stack: ["Node.js", "LangGraph", "Ollama", "Zod", "Tesseract.js"],
    metrics: [{ value: "100s", label: "documents migrated, still in use" }],
    pipeline: ["Scan", "OCR", "Local VLM", "JSON repair + backoff", "Zod validate", "Canonical fields"],
    featured: false,
    sections: [],
  },
];

export const getWork = (slug: string) => work.find((w) => w.slug === slug);
