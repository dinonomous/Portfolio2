import { narratorFlows, type Flow } from "./flows";

// Case studies. Numbers must match ~/Documents/resume maker/base/cv.pdf word for word.
// Client and internship work: no code links, no client screenshots.

export type Section = {
  // Fixed order: problem, constraints, architecture, decision (1-3), results, next.
  kind: "problem" | "constraints" | "architecture" | "decision" | "results" | "next";
  title: string;
  body: string[]; // paragraphs
  pipeline?: string[]; // architecture only: ordered stages, drawn as a diagram
  flows?: Flow[]; // architecture only: interactive diagrams (content/flows.ts), replace `pipeline` on the case study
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
  media?: { video?: string; poster?: string; image?: string };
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
    media: { image: "/assets/work/narrator.png" }, // live site, captured 2026-12-09
    stack: ["Electron", "LangGraph", "ONNX Runtime", "Cloudflare Workers", "Terraform", "GitHub Actions"],
    metrics: [
      // ₹ figures from the owner; the rest from naratorApp/paper/icme2027/MEASUREMENTS.md (2026-11-20).
      { value: "₹20", label: "per 5 min of narrated video, vs ~₹50 for competing tools" },
      { value: "86% vs 71%", label: "panels found: our on-device detector vs Claude Sonnet 5.5" },
      { value: "2.3×", label: "faster face matching on CPU after INT8 quantization" },
      { value: "12 h", label: "of narration generated end to end by the agent pipeline" },
    ],
    pipeline: ["Chapter", "Panel detector", "Vision LLM", "Narration + memory", "TTS", "Render"],
    featured: true,
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "Narrator takes a chosen illustrated story and turns it into a fully narrated video of 40 minutes or more. The videos are published on a growing YouTube channel.",
          "To do that it has to find the panels and characters, write narration that remembers the story so far, voice it, and render the final cut, with no one editing by hand.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: [
          "Every model runs on the user's machine, with or without a GPU.",
          "Renders are long, and the app must stay responsive while they run.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["Chapter", "Panel detector", "Face + bubble detector", "Vision LLM", "Narration + memory", "TTS", "Render"],
        flows: narratorFlows,
        body: [
          "The desktop app (Electron) does the work locally. Two computer-vision models trained on Kaggle find the panels, faces and speech bubbles.",
          "A vision LLM, orchestrated with LangGraph, reads the panels and writes the narration. It carries character and story memory across chapters. The app then voices the script and renders the video.",
          "A small cloud backend handles accounts and encrypted model delivery. GitHub Actions build, test and publish the Windows and macOS installers.",
        ],
      },
      {
        kind: "decision",
        title: "Run every model in worker pools",
        body: [
          "Running the models in the app's main process would freeze it during long renders.",
          "Instead every model runs on-device in worker pools, GPU-accelerated with a CPU fallback, so long renders never freeze the app.",
        ],
      },
      {
        kind: "decision",
        title: "Choose models by billed cost, not list price",
        body: [
          "A per-token list price can hide real cost. A reasoning model, for example, can bill its thinking as output tokens.",
          "So I benchmarked a dozen models on what was actually billed per video. That cut AI cost per video by 26%.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: [
          "The panel detector finds 92% of panels on unseen chapters. The face and speech-bubble detector, distilled from larger teacher models, reaches 0.97 face recall against their labels.",
          "AI cost per video is 26% lower after the model benchmark. The app ships as Windows and macOS installers, and its 40+ minute videos are published on a growing YouTube channel.",
        ],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: [
          "Re-run the model benchmark on a schedule, since prices and rankings keep moving.",
          "Train the panel detector on more chapters to close the gap on the panels it still misses.",
        ],
      },
    ],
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
      { value: "Months → days", label: "directors' breakdown work, in real-world testing" },
      { value: "~15×", label: "cheaper per script: each task routed to the cheapest model that passes evals" },
      { value: "95% / 90%", label: "recall / accuracy floor, enforced by CI eval gates" },
      { value: "15", label: "typed tools for the editing agent, guarded against prompt injection" },
    ],
    pipeline: ["Screenplay", "Scene boundaries", "Per-scene extraction", "Map-reduce summary", "Excel + call sheets"],
    featured: true,
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "A production breakdown lists every scene of a screenplay with its cast, props, wardrobe and locations, plus summaries and call sheets.",
          "Mythus AI is a desktop app that builds that breakdown for a feature-length screenplay using LLMs. In real-world testing it cut directors' breakdown work from months to days.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: [
          "Quality has a hard floor: CI evals block any change below 95% recall or 90% accuracy.",
          "A feature-length script means many LLM calls, so cost per script matters.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["Screenplay", "Scene boundaries", "Cast, props, wardrobe", "Map-reduce summary", "Excel + call sheets"],
        body: [
          "Built with Electron, FastAPI and LangGraph.",
          "LLMs find every scene boundary, fill in each scene's cast, props and wardrobe, and summarize the whole film. Scripts of 100+ scenes go through a map-reduce summarizer.",
          "The breakdown exports as Excel sheets and print-ready call sheets. A tool-calling agent queries and edits it through 15 typed tools, guarded against prompt injection.",
        ],
      },
      {
        kind: "decision",
        title: "Route each task to the cheapest model that passes evals",
        body: [
          "Sending every task to one strong model was the simple option, and the expensive one.",
          "Instead each task goes through LiteLLM to the cheapest model tier that held up in evals, with automatic fallback. That cut LLM cost about 15× per script and output tokens by 83%.",
        ],
      },
      {
        kind: "decision",
        title: "Gate every change on evals in CI",
        body: [
          "Moving tasks to cheaper models is only safe if quality is checked every time, not by spot checks.",
          "CI runs the evals and blocks any change below 95% recall or 90% accuracy.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: [
          "It found all 133 scenes on a 204-page shooting script.",
          "LLM cost dropped about 15× per script and output tokens by 83%. In real-world testing, directors' breakdown work went from months to days.",
        ],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: [
          "Grow the eval set with more screenplays and formats, so the gates cover more of what real scripts look like.",
          "Add more typed tools to the agent as people find edits they want to make in conversation.",
        ],
      },
    ],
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
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "Advengeo is a production e-commerce platform: a storefront, an admin back-office, and the REST API behind both.",
          "It takes payments through Razorpay and PayPal and ships through Shiprocket and FedEx.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: [
          "A payment can be confirmed twice: once by the gateway webhook and once by the browser. That must never produce two orders.",
          "Stock must never be oversold.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["Checkout", "Payment intent", "Webhook / browser confirm", "Idempotent finalize", "Atomic stock", "Shipping + retry"],
        body: [
          "The storefront and admin are built with Next.js. The API is Express on MongoDB.",
          "The gateway webhook is the primary confirmation and the browser confirmation is the fallback. Both call the same finalize path, which decrements stock atomically and confirms the order.",
          "Shipping runs after that, outside the payment transaction. The admin panel runs RBAC, 2FA and audit logging.",
        ],
      },
      {
        kind: "decision",
        title: "One idempotent finalize path for both gateways",
        body: [
          "Separate confirmation handlers per gateway and per route would each need their own duplicate checks.",
          "Instead Razorpay and PayPal finalize through one idempotent path, so a gateway webhook and a browser confirmation cannot produce two orders.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: [
          "The platform is live. Two payment gateways share one idempotent finalize path, and stock decrements atomically to stop overselling.",
          "The storefront also has a 3D product viewer built with React Three Fiber, using Blender-optimized models to keep pages light.",
        ],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: [
          "Add a third carrier through the same shipping interface to test how well it holds up.",
          "Add load tests that fire the webhook and the browser confirmation at the same moment, to keep the no-duplicate guarantee checked.",
        ],
      },
    ],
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
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "An outreach platform for pharma field reps. It sends personalized campaigns through the WhatsApp Cloud API and reports what happened to every message.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: [
          "Meta rate-limits the Cloud API, so a campaign of 1,000+ messages cannot go out at once.",
          "Consent and opt-out have to be handled for compliance.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["Contacts (Excel)", "Meta-synced template", "Redis queue", "Throttled batches", "Cloud API", "Webhook analytics"],
        body: [
          "A React front end over an Express and TypeScript API on MongoDB.",
          "Contacts come in through Excel bulk import and templates are synced from Meta. Messages are queued in Redis and sent in batches throttled against Meta's rate limits.",
          "Meta's delivery webhooks (sent, delivered, read, failed) become per-campaign analytics. A consent and opt-out module handles compliance.",
        ],
      },
      {
        kind: "decision",
        title: "Fall back to synchronous delivery when Redis is down",
        body: [
          "The queue depends on Redis. Failing the whole campaign when Redis is unavailable was the alternative.",
          "Instead delivery degrades to synchronous sending, so the campaign still goes out.",
        ],
      },
      {
        kind: "decision",
        title: "Batch and throttle instead of sending everything at once",
        body: [
          "Sending a whole campaign in one burst would run into Meta's rate limits. Messages go out in batches, throttled against those limits.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: [
          "It sends 1,000+ personalized messages per campaign and tracks four delivery states for each one: sent, delivered, read and failed.",
        ],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: [
          "Show per-campaign failure reasons next to the delivery states, so reps can fix bad contacts quickly.",
          "Add an alert when a campaign falls back to synchronous delivery.",
        ],
      },
    ],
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
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "Acadmate is a Next.js student portal. It pulls live attendance, marks, timetable and mess menu from the university portal into one app.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: ["It is a student project used by thousands of SRM students, and it runs at zero monthly infrastructure cost."],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["University portal", "Cloudflare Workers", "S3 + service-worker cache", "Next.js app"],
        body: [
          "Cloudflare Workers fetch the data from the university portal and serve the app. S3 and a service worker cache what can be cached.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: ["Thousands of SRM students use it, at zero monthly infrastructure cost."],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: ["Make screens work offline from the service-worker cache, so students can check their timetable without a connection."],
      },
    ],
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
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "AssignHub is an analytics platform for SRM faculty. They upload class and exam data per course and batch, spot students falling behind, and read marks distributions.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["PDF result sheet", "Import", "Per-exam, per-batch analytics", "Faculty dashboard"],
        body: [
          "Built with Next.js, MongoDB and AWS S3.",
          "Exam marks can be imported straight from PDF result sheets. The app reports pass rates and averages per exam and batch, and access is controlled in two tiers: course, then batch.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: ["It is live. Faculty get pass rates, averages and marks distributions per exam and batch, behind two-tier course and batch access control."],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: ["Flag students falling behind automatically across exams."],
      },
    ],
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
    sections: [
      {
        kind: "problem",
        title: "The problem",
        body: [
          "A legacy underwriting migration needed scanned insurance documents turned into structured, validated data.",
        ],
      },
      {
        kind: "constraints",
        title: "Constraints",
        body: [
          "The model is a local vision-language model running on Ollama.",
          "The pipeline has to run unattended across batches, and the migration schema has to stay stable whatever the model returns.",
        ],
      },
      {
        kind: "architecture",
        title: "How it works",
        pipeline: ["Scan", "OCR", "Local VLM", "JSON repair + backoff", "Zod validate", "Canonical fields"],
        body: [
          "The pipeline is a LangGraph typed state machine around the local vision-language model. It runs on Node.js and Express.",
          "Scans go through OCR preprocessing with Tesseract.js, then the model. Its output is repaired as JSON with exponential backoff, validated with Zod, and mapped to canonical fields.",
          "Batch state is persisted, and every run writes a success, failure and duration report.",
        ],
      },
      {
        kind: "decision",
        title: "Map model output to canonical fields",
        body: [
          "Writing raw model output straight into business fields would let every change in the model's output reach the migration schema.",
          "A canonical field-mapping layer keeps raw output out of the normalized fields, so the schema stayed stable whatever the model returned.",
        ],
      },
      {
        kind: "decision",
        title: "Persist batch state so restarts resume",
        body: [
          "Without saved state, a restart would reprocess completed work.",
          "With persisted batch state, restarts resume from the last processed document.",
        ],
      },
      {
        kind: "results",
        title: "Results",
        body: [
          "It has processed hundreds of documents for the legacy underwriting migration and is still in use.",
          "Per-run success, failure and duration reports make every batch auditable.",
        ],
      },
      {
        kind: "next",
        title: "What I'd do next",
        body: ["Track extraction accuracy per field across runs, so weak fields show up before they reach the migration."],
      },
    ],
  },
];

export const getWork = (slug: string) => work.find((w) => w.slug === slug);
