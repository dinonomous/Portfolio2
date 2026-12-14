// Interactive architecture diagrams for the case studies (components/work/FlowDiagram.tsx).
// Nodes are hand-placed on a 64×100 grid (x, y = the node's centre) and walked in array order.

export type FlowMedia =
  | { kind: "image"; src: string; w: number; h: number; alt: string; caption?: string }
  | { kind: "video"; src: string; poster: string; w: number; h: number; alt: string; caption?: string; sound?: boolean };

// Bespoke explainer blocks drawn under a step's text (components/work/FlowVisuals.tsx).
export type FlowVisual = "visionInput" | "visionLanes" | "castVote" | "ttsEngines" | "llmCalls" | "shortTimeline";

export type FlowStep = {
  id: string;
  x: number;
  y: number;
  label: string; // on the node
  sub: string; // small line under the label: the model or tool
  title: string; // info pane heading
  body: string[];
  metrics: { value: string; label: string }[];
  media?: FlowMedia[];
  visuals?: FlowVisual[];
  sample?: string; // monospace snippet
  links?: { flow: string; label: string }[]; // jump to another diagram
};

export type Flow = {
  id: string;
  title: string; // tab label
  steps: FlowStep[];
  edges: { from: string; to: string; label?: string; dashed?: boolean }[];
  footnote: string;
};

const A = "/assets/work/narrator";
const vid = (name: string, alt: string, caption?: string): FlowMedia => ({
  kind: "video", src: `${A}/video/${name}.mp4`, poster: `${A}/video/${name}.webp`, w: 1280, h: 720, alt, caption,
});
const PC = "Art: Pepper&Carrot by David Revoy, CC BY 4.0.";

// Sources, all in naratorApp: paper/icme2027/MEASUREMENTS.md (2026-11-20), docs/desktop/stages/*.md, the source
// constants they name, and the app's own llm_calls ledger (paid API runs, 2026-09-28 to 2026-10-24, medians).
// The vision sheet saving (≥11%) is the owner's measurement on one chapter against one image per panel.
// Latencies are one laptop: Ryzen 7 8845HS, integrated Radeon via WebGPU.

const chapter: Flow = {
  id: "chapter",
  title: "Chapter pipeline",
  footnote: `Numbers from the project's own measurements and call ledger (Sep–Nov 2026; one laptop: Ryzen 7 8845HS, integrated GPU). ${PC} The library clip shows other series' covers.`,
  edges: [
    { from: "strip", to: "chunk" },
    { from: "chunk", to: "frame" },
    { from: "chunk", to: "cast", label: "⏸ you fix boxes" },
    { from: "cast", to: "vision", label: "⏸ you check faces" },
    { from: "cast", to: "ocr" },
    { from: "vision", to: "narration" },
    { from: "ocr", to: "narration" },
    { from: "narration", to: "resolve" },
    { from: "resolve", to: "cast", label: "next chapter", dashed: true },
    { from: "narration", to: "tts" },
    { from: "tts", to: "clean" },
    { from: "clean", to: "video" },
    { from: "tts", to: "video", label: "clean off", dashed: true },
  ],
  steps: [
    {
      id: "strip", x: 17, y: 6, label: "Chapter strip", sub: "input",
      title: "One chapter, one very tall image",
      body: [
        "Chapters come in from the library: pick a series, register its chapters, and each one arrives as a single vertical strip of art, 800 px wide. Nothing is cut, named or read yet.",
      ],
      metrics: [
        { value: "188,743 px", label: "median strip height (p90 240,200)" },
        { value: "70", label: "panels in a median chapter" },
        { value: "401", label: "chapters across 6 series in the dev library" },
      ],
      media: [
        vid("step-1-library", "Screen recording: searching a source, picking a series and registering its chapters"),
        { kind: "image", src: `${A}/strip.webp`, w: 400, h: 1100, alt: "The top of a chapter strip: panels stacked vertically with white gutters", caption: "The top of one strip" },
      ],
    },
    {
      id: "chunk", x: 17, y: 19, label: "Chunk", sub: "YOLOX-S panel detector",
      title: "Cut the strip into panels",
      body: [
        "My own YOLOX-S model, trained on Kaggle from boxes corrected in the app, slides a 4000 px window down the strip with a 2000 px stride and keeps every panel box.",
        "Then the run stops so a person can fix any box before a single paid call is made.",
      ],
      metrics: [
        { value: "86% vs 71%", label: "panels found vs Claude Sonnet 5.5 (40 held-out windows, 132 panels)" },
        { value: "0.946", label: "median IoU, vs 0.713 for Sonnet" },
        { value: "26.5 ms", label: "per window on an integrated GPU (143.7 ms on CPU)" },
        { value: "157 s", label: "median per chapter" },
      ],
      media: [vid("step-2-panels", "Screen recording: Detect panels runs and boxes appear down the strip")],
    },
    {
      id: "frame", x: 45, y: 19, label: "Frame pick", sub: "YOLOX-S frame model",
      title: "Choose what the camera holds on",
      body: [
        "A second detector, trained on video frames picked by hand, reads each panel crop and proposes the shot the video should frame.",
        "The most confident box is kept and clamped to the panel, so every clip starts from a sensible crop.",
      ],
      metrics: [
        { value: "62.6 ms", label: "per panel on WebGPU (101 ms on CPU)" },
        { value: "960×640", label: "model input" },
      ],
    },
    {
      id: "cast", x: 17, y: 33, label: "Cast ID", sub: "RF-DETR-S + ArcFace",
      title: "Find every face and know who it is",
      body: [
        "An RF-DETR-S detector finds faces, speech bubbles and free text in each panel. Every face becomes a vector, and a nearest-neighbour vote over the series' face index decides its name, so a character keeps one identity across chapters.",
        "The run pauses again so a person can check the faces. The retrieval has its own diagram.",
      ],
      metrics: [
        { value: "84.8%", label: "faces named right in the full app, 0.9% wrong" },
        { value: "65% vs 23%", label: "right from one reference photo: ArcFace vs stock CLIP" },
        { value: "2.3×", label: "faster face matching on CPU after INT8 quantization" },
        { value: "27 s", label: "re-run with cached face vectors, vs 123 s cold" },
      ],
      media: [vid("step-3-cast", "Screen recording: the Cast ID view, faces grouped and named across panels")],
      links: [{ flow: "cast", label: "Open the Cast ID retrieval diagram" }],
    },
    {
      id: "vision", x: 17, y: 47, label: "Vision LLM", sub: "parallel batch calls",
      title: "Read what happens in each panel",
      body: [
        "Panels go to a vision LLM in batches of 6, with 4 batches in flight at once (a LangGraph Send fan-out). Each batch also carries the last panel of the batch before it as context, so a scene doesn't break at the seam.",
        "Grouping a batch onto one labelled sheet, instead of one image per panel, cut tokens by at least 11% per call when measured on the same chapter against the per-panel method. Providers that bill a flat rate per image should save more (not yet measured).",
        "If more than 25% of panels fail, the stage fails rather than hand the narrator gaps it would paper over.",
      ],
      metrics: [
        { value: "≥11%", label: "fewer tokens per call with the grouped sheet" },
        { value: "$0.154", label: "per chapter (median of 27, Gemini 3.8 Flash)" },
        { value: "10.1 s", label: "per batch call, ~10.8k input tokens" },
        { value: "4×", label: "batches in flight; failed ones retried once, one at a time" },
      ],
      visuals: ["visionInput", "visionLanes"],
      sample: `// what comes back, per panel (vision_results)
{
  "scene": "…",
  "continuity": "…",
  "environment": "…",
  "characterDialogue": "Pepper: \\"Not so fast!\\"",
  "isMeaningful": true
}`,
    },
    {
      id: "ocr", x: 45, y: 47, label: "Local OCR", sub: "PP-OCRv5",
      title: "Text-only panels skip the paid model",
      body: [
        "Cast ID flags panels that are only lettering: captions, narration boxes, sound effects. Those are read on-device by PP-OCRv5 instead of going to the vision LLM.",
        "When OCR isn't sure (any line under 0.9 confidence) the panel goes to the vision model after all.",
      ],
      metrics: [
        { value: "17.1%", label: "of classified panels are text-only (1,340 of 7,838)" },
        { value: "1,094", label: "panels read locally so far" },
        { value: "83 ms", label: "text detection per panel, 6.7 ms per line read" },
      ],
    },
    {
      id: "narration", x: 17, y: 61, label: "Narration", sub: "3 LLM calls + memory",
      title: "Write, attribute, summarize",
      body: [
        "Facts are batched 20 at a time. A narrate call writes the prose from the facts, earlier chapters' memory and the character cards. A tag call assigns each sentence range to a panel with an emotion and intensity. Attribution for one batch overlaps the prose call for the next.",
        "The output is checked strictly: every segment used exactly once, in order, or the batch fails. At the end a summary call writes the chapter memory (summary, open threads, character notes) that the next chapter reads.",
      ],
      metrics: [
        { value: "12 h", label: "of narration generated end to end (8,386 panels voiced)" },
        { value: "≈$0.32", label: "all paid LLM calls per chapter (sum of each call type's median per chapter)" },
        { value: "26%", label: "lower AI cost per video after benchmarking models by billed cost" },
      ],
      visuals: ["llmCalls"],
      media: [vid("step-4-story", "Screen recording: the narration view, each panel beside its line and emotion")],
    },
    {
      id: "resolve", x: 45, y: 61, label: "Cast resolve", sub: "1 LLM call",
      title: "Name the strangers for next chapter",
      body: [
        "One text-only call at the end of narration. It reads the finished prose to decide who each unnamed face group is: name it, ignore it, or ask a person.",
        "Settled names are enrolled in the face index, so the next chapter's Cast ID recognizes them. While a question is open the run pauses, so nothing is voiced with a name someone still has to choose.",
      ],
      metrics: [
        { value: "7,918", label: "of 10,156 detected faces carry a name" },
        { value: "$0.007", label: "per chapter (median)" },
      ],
      media: [0, 1, 2, 3].map((i) => ({
        kind: "image" as const, src: `${A}/pepper-${i}.webp`, w: 320, h: 320,
        alt: `Pepper's face, match ${i + 1}`, caption: i === 0 ? "One character, matched across chapters" : undefined,
      })),
      links: [{ flow: "cast", label: "See how names flow back into the face index" }],
    },
    {
      id: "tts", x: 17, y: 74, label: "TTS", sub: "4 engines, one gate",
      title: "Voice each line, on any engine",
      body: [
        "Every engine sits behind one gate (synthesizeWaveform), so the rest of the app never knows which one spoke. Kokoro runs on the user's machine for free; ElevenLabs and OpenRouter speech models are online and billed; Sarvam is a developer override.",
        "Pacing (speed, tension, a pause before the line) is applied per emotion at voicing time, so a voice change is heard without re-narrating. Each line's measured length sets how long its panel stays on screen.",
      ],
      metrics: [
        { value: "86 s", label: "median per chapter" },
        { value: "0.8 s", label: "per 100 tokens with Kokoro on CPU" },
        { value: "8", label: "parallel voicing workers at most" },
      ],
      visuals: ["ttsEngines"],
    },
    {
      id: "clean", x: 45, y: 84, label: "Clean", sub: "LaMa inpainting · optional",
      title: "Paint the lettering out",
      body: [
        "Optional per series. The video shows the art without speech bubbles, so the lettering is masked and painted over by an anime-tuned LaMa model, in 512×512 windows with 96 px of context around each.",
        "Only the video frame is cleaned. Vision and the thumbnail keep the original, because the text is what the narrator reads.",
      ],
      metrics: [
        { value: "968 ms", label: "per 512×512 window on WebGPU (2.06 s on CPU)" },
        { value: "91 s", label: "median per chapter" },
      ],
      media: [
        { kind: "image", src: `${A}/clean-before.webp`, w: 640, h: 360, alt: "Panel with a KABOOM sound effect", caption: "Before" },
        { kind: "image", src: `${A}/clean-after.webp`, w: 640, h: 360, alt: "Same panel with the lettering painted out", caption: "After" },
      ],
    },
    {
      id: "video", x: 17, y: 94, label: "Video", sub: "FFmpeg Ken Burns",
      title: "Render the chapter",
      body: [
        "Each panel becomes a 1080p, 24 fps Ken Burns clip timed to its narration. Clips render several at a time in FFmpeg, then are joined and mixed with any sound placed in the editor.",
        "Encoding stays on CPU x264 on purpose. The per-frame zoom is the real cost; the encode adds almost nothing on top (1.71–1.80 s vs 1.74 s for the filter alone, per 5 s clip), and the hardware encoder was slower because every frame needed an upload.",
      ],
      metrics: [
        { value: "207 s", label: "median per chapter" },
        { value: "1080p", label: "at 24 fps" },
        { value: "40+ min", label: "videos, published on YouTube" },
      ],
      media: [
        vid("hero", "A rendered stretch of chapter video: panels pan and zoom over a blurred backdrop", "Rendered output"),
        vid("editor", "Screen recording: the video editor's preview and timeline", "The editor, before export"),
      ],
      links: [
        { flow: "thumbnail", label: "How the thumbnail is made" },
        { flow: "shorts", label: "How a 60 s Short is made" },
      ],
    },
  ],
};

const cast: Flow = {
  id: "cast",
  title: "Cast ID retrieval",
  footnote: `Retrieval over a face-vector index feeding a model's decision. Constants from naratorApp's cast stage; accuracy from its face bench (Nov 2026). ${PC}`,
  edges: [
    { from: "detect", to: "embed" },
    { from: "embed", to: "vote" },
    { from: "index", to: "vote" },
    { from: "vote", to: "check" },
    { from: "check", to: "cluster" },
    { from: "cluster", to: "resolve", label: "after narration" },
    { from: "resolve", to: "enrol" },
    { from: "enrol", to: "index", label: "next chapter", dashed: true },
  ],
  steps: [
    {
      id: "detect", x: 17, y: 7, label: "Detect", sub: "RF-DETR-S, 768 px",
      title: "Faces, bubbles and text in one pass",
      body: [
        "A detector I distilled from larger teacher models finds faces, speech bubbles and free text in each panel in a single forward pass. Face boxes get a 20% margin; faces under 32 px are kept but never named.",
      ],
      metrics: [
        { value: "0.97", label: "face recall against the teacher labels" },
        { value: "212 ms", label: "per panel on WebGPU (501 ms on CPU)" },
      ],
      media: [vid("step-3-cast", "Screen recording: the Cast ID view with face and bubble markers")],
    },
    {
      id: "embed", x: 17, y: 20, label: "Embed", sub: "CLIP + ArcFace",
      title: "Turn every face into a vector",
      body: [
        "A CLIP ViT-B/32 encoder, fine-tuned with an ArcFace loss on faces from the app, turns each crop into a vector. All crops of a panel go through in one batched pass: 8 crops cost a quarter of 8 single calls.",
        "Vectors are cached per panel, so a re-run against a grown gallery only repeats the naming step.",
      ],
      metrics: [
        { value: "87% vs 53%", label: "nearest reference is the right person: ArcFace vs stock CLIP" },
        { value: "82 ms", label: "per 8 faces on CPU after INT8 (189 ms FP32)" },
        { value: "27 s", label: "re-run with cached vectors, vs 123 s cold" },
      ],
    },
    {
      id: "index", x: 45, y: 20, label: "Face index", sub: "the series' gallery",
      title: "The knowledge base: every face that already has a name",
      body: [
        "Per series, an in-memory index of every named face, every reference photo, and every face a person marked as nobody. Vectors are centred against the gallery mean, and each carries a hub score.",
        "Hub scores exist because the most-drawn characters own hundreds of faces in every pose, so they turn up as everyone's nearest neighbour. Without the correction, two leads absorbed 61 of 124 faces a person later had to unassign.",
      ],
      metrics: [
        { value: "7,918", label: "named faces across the dev library" },
        { value: "4", label: "reference faces per identity, spread by farthest-point sampling" },
      ],
      media: (["pepper", "cayenne", "thyme"] as const).flatMap((n) =>
        [0, 1].map((i) => ({ kind: "image" as const, src: `${A}/${n}-${i}.webp`, w: 320, h: 320, alt: `${n} reference face ${i + 1}` })),
      ),
    },
    {
      id: "vote", x: 17, y: 34, label: "k-NN vote", sub: "retrieve, then decide",
      title: "Retrieve the neighbours, let them vote",
      body: [
        "For each new face, retrieve the 10 nearest labelled faces, ranked by CSLS (2·similarity − hub score), and let them vote. A name needs 90% of the votes. Without that majority it falls back to the centroid gap rule, and without a clear gap the face stays unnamed.",
        "It is biased to precision on purpose: an unknown costs one click later, a confidently wrong name poisons every later chapter.",
      ],
      metrics: [
        { value: "84.8%", label: "named right, 0.9% wrong (full app, face bench)" },
        { value: "k = 10", label: "neighbours, 90% share to name" },
      ],
      visuals: ["castVote"],
    },
    {
      id: "check", x: 17, y: 47, label: "Chapter check", sub: "withdraw doubtful names",
      title: "Undo names that don't fit the chapter",
      body: [
        "Once every face in the chapter is encoded, a name this run gave is withdrawn if the face looks more like its own chapter-mates than like the person it was named after. That is the newcomer the vote was forced to call somebody it knew.",
        "A name a person gave, or an earlier run gave, is never touched.",
      ],
      metrics: [{ value: "0.15", label: "slack before a name is withdrawn" }],
    },
    {
      id: "cluster", x: 17, y: 60, label: "Group", sub: "consensus + clustering",
      title: "Group the unnamed faces into people",
      body: [
        "Consensus first: where 70% of a cluster's named faces agree, and they are at least half of it, the rest of the cluster takes that name. The still-unnamed faces are then grouped by average-linkage clustering in centred space.",
        "Two faces in one panel are two people and are never merged. That rule alone lifted pair precision from 96.4% to 97.9% with no recall lost.",
      ],
      metrics: [
        { value: "97.9%", label: "pair precision on the True Beauty bench" },
        { value: "70%", label: "agreement for consensus naming" },
      ],
    },
    {
      id: "resolve", x: 17, y: 73, label: "Cast resolve", sub: "LLM decides",
      title: "An LLM names the groups, from the story",
      body: [
        "After narration, one text-only call gets each unnamed group by its tag (#3), plus only the panels that contain it: the narration, what vision saw, and who else is named there. It answers per group: name, ignore, or ask a person with 2–4 candidate names.",
        "Whether a name is new or known is decided by lookup, never by the model, and descriptors like 'the doctor' are refused as identities.",
      ],
      metrics: [
        { value: "$0.007", label: "per chapter (median)" },
        { value: "1", label: "call per chapter, none if nothing is unresolved" },
      ],
    },
    {
      id: "enrol", x: 17, y: 87, label: "Enrol", sub: "the index grows",
      title: "Add references, so next chapter knows them",
      body: [
        "A named group adds up to 4 reference faces to its character: each must look more like this person than like any rival, then they are picked for spread (one per panel, farthest from the medoid).",
        "Every naming path (a click, the model, an answered question) goes through this same function, so a model-written character is built exactly like a hand-written one.",
      ],
      metrics: [{ value: "1 of 17", label: "faces a fixed similarity floor admitted; why admission is relative" }],
    },
  ],
};

const thumbnail: Flow = {
  id: "thumbnail",
  title: "Thumbnail",
  footnote: "A LangGraph run, on demand per chapter range. Costs are medians from the app's call ledger (Sep–Oct 2026). The covers shown were generated by it for another series.",
  edges: [
    { from: "scope", to: "shortlist", label: "> 10 chapters" },
    { from: "shortlist", to: "scope", label: "narrow", dashed: true },
    { from: "scope", to: "digest", label: "≤ 10" },
    { from: "digest", to: "hook" },
    { from: "hook", to: "refs" },
    { from: "refs", to: "prompt" },
    { from: "prompt", to: "render" },
    { from: "render", to: "review" },
    { from: "review", to: "fix", label: "blocking issue" },
    { from: "fix", to: "review", label: "≤ 2 rounds", dashed: true },
    { from: "review", to: "best" },
  ],
  steps: [
    {
      id: "scope", x: 17, y: 6, label: "Scope", sub: "which chapters",
      title: "Start from the chapters being sold",
      body: ["A range of up to 10 chapters is used as is. A longer one is narrowed first, on the chapters' stored story summaries."],
      metrics: [{ value: "10", label: "chapters read in detail at most" }],
      media: [vid("step-6-thumbnail", "Screen recording: generating thumbnails for chapter ranges")],
    },
    {
      id: "shortlist", x: 45, y: 15, label: "Shortlist", sub: "loop over summaries",
      title: "Narrow 200 chapters without a 600k-token prompt",
      body: [
        "Summaries are asked about in windows of 25 (~150 tokens each), keeping the 3 strongest per window, until 10 remain. Windows run one after another, because nine calls fired together trip a free-tier rate limit.",
      ],
      metrics: [{ value: "25 → 3", label: "chapters kept per window" }],
    },
    {
      id: "digest", x: 17, y: 25, label: "Digest", sub: "30 panels per chapter",
      title: "A digest spread across each chapter",
      body: ["Each chapter contributes 30 panels sampled evenly, each as narration, what was seen, mood and emotion. Taking the first 30 would show the setup and never the climax."],
      metrics: [{ value: "30", label: "panels per chapter, spread evenly" }],
    },
    {
      id: "hook", x: 17, y: 37, label: "Pick hook", sub: "general slot",
      title: "Find the moment that sells",
      body: [
        "The model must first list each chapter's peak, then pick the hook: 2–3 drawable beats staged together, the panels that show them, and the title text.",
        "Forcing the survey first beat position bias: told only to pick, the model took a beat from the end of an 18k-token digest while a better one sat in the middle.",
      ],
      metrics: [{ value: "$0.009", label: "per call (median), ~10.7k input tokens" }],
    },
    {
      id: "refs", x: 17, y: 48, label: "Gather refs", sub: "3 panel crops",
      title: "Crop the panels the hook names",
      body: ["The hook's panel references are cropped live from the chapter image. If none resolve, the middle panel of the last chapter is used."],
      metrics: [{ value: "3", label: "reference panels" }],
    },
    {
      id: "prompt", x: 17, y: 59, label: "Write prompt", sub: "vision slot",
      title: "One image prompt, written from the art",
      body: ["A vision model looks at the crops and writes one image prompt: title-text rules, anatomy, the creator's direction, and hard safety limits last, so a direction can shape the picture but never lift them."],
      metrics: [{ value: "$0.005", label: "per call (median)" }],
    },
    {
      id: "render", x: 17, y: 70, label: "Render", sub: "Seedream 5 Pro",
      title: "Paint the 1280×720 thumbnail",
      body: ["An image model on OpenRouter paints it, with the reference crops attached. Every press uses a new random seed, so a regenerate actually changes."],
      metrics: [
        { value: "$0.051", label: "per image (median cost)" },
        { value: "89 s", label: "to paint one (median)" },
      ],
    },
    {
      id: "review", x: 17, y: 82, label: "Review", sub: "vision slot",
      title: "Check it like an editor would",
      body: ["A second vision call sees the prompt, the hook and the references next to the image, and returns a 0–10 score with issues: a person drawn twice, a wrong face, broken hands, garbled title text. A failed review never throws: the image is already paid for."],
      metrics: [{ value: "0–10", label: "score, plus blocking or minor issues" }],
    },
    {
      id: "fix", x: 45, y: 90, label: "Fix", sub: "edit, don't repaint",
      title: "Edit the image, up to twice",
      body: ["On a blocking issue the image is edited rather than repainted, then reviewed again. The run returns the best-scoring image, so a fix that made things worse is not what the creator gets."],
      metrics: [{ value: "2", label: "fix rounds at most" }],
    },
    {
      id: "best", x: 17, y: 95, label: "Best image", sub: "cover for the range",
      title: "The cover for the range",
      body: ["Each range gets its own picture, built from its own chapters, with the range label baked in as the headline."],
      metrics: [{ value: "≈$0.065", label: "hook + prompt + image medians, before review and fixes" }],
      media: [0, 1, 2].map((i) => ({
        kind: "image" as const, src: `${A}/recap-${i}.webp`, w: 960, h: 540, alt: `Generated thumbnail ${i + 1} for a chapter range`,
      })),
    },
  ],
};

const shorts: Flow = {
  id: "shorts",
  title: "Shorts",
  footnote: "Built in the app as a fixed LangGraph writer plus a word-timed renderer. Numbers from its config file. The Short shown uses art from the webtoon Raising Villains.",
  edges: [
    { from: "scope", to: "write" },
    { from: "write", to: "tag" },
    { from: "tag", to: "check" },
    { from: "check", to: "write", label: "revise ≤ 1", dashed: true },
    { from: "check", to: "voice" },
    { from: "voice", to: "align" },
    { from: "align", to: "timeline" },
    { from: "timeline", to: "captions" },
    { from: "captions", to: "render" },
    { from: "timeline", to: "render" },
  ],
  steps: [
    {
      id: "scope", x: 17, y: 6, label: "Scope", sub: "general slot",
      title: "Pick the chapters for one mini-arc",
      body: ["From the series' stored story memory, the model picks up to 8 chapters that hold one complete hook-to-payoff arc."],
      metrics: [{ value: "8", label: "chapters at most" }],
    },
    {
      id: "write", x: 17, y: 18, label: "Write", sub: "narrate slot",
      title: "Free prose first, no panel ids",
      body: ["The writer tells the story as plain prose, hook first, with no panel ids to juggle. Ids are the next call's job, so the words stay the writer's."],
      metrics: [
        { value: "160–195", label: "words in the sentences" },
        { value: "45–55 s", label: "once voiced" },
      ],
    },
    {
      id: "tag", x: 17, y: 30, label: "Tag", sub: "general slot",
      title: "Cut every sentence into shots",
      body: ["A second call cuts each sentence's words into ranges, one panel each. The ranges are then forced disjoint and complete with the same code narration uses, so no word is lost or shown twice."],
      metrics: [{ value: "1", label: "panel per word range" }],
    },
    {
      id: "check", x: 17, y: 42, label: "Check", sub: "validator",
      title: "The editor's own rules, as a gate",
      body: ["One validator, shared with the script editor: panel ids exist and aren't text-only, word count and pace are in range, cut words exist, names follow the series. A broken rule sends the script back to the writer once, with the problems listed."],
      metrics: [{ value: "1", label: "revision round" }],
    },
    {
      id: "voice", x: 17, y: 54, label: "Voice", sub: "series voice, ×1.12",
      title: "One voice pass for the whole script",
      body: ["The whole script is voiced in one pass with the series' own voice, on whichever engine it uses, a little faster than the long-video narrator. With Kokoro, sentence breaks are trimmed to about 0.3 s."],
      metrics: [{ value: "~4", label: "words a second with Kokoro (measured 4.05)" }],
    },
    {
      id: "align", x: 45, y: 54, label: "Align", sub: "CTC aligner",
      title: "Time every word",
      body: ["A local CTC aligner times each spoken word. Script words map onto them even when a dash splits a word or a number stays one."],
      metrics: [{ value: "152 ms", label: "to align 10 s of audio (INT8)" }],
    },
    {
      id: "timeline", x: 17, y: 67, label: "Timeline", sub: "cuts on words and beats",
      title: "Cut on the word, land on the beat",
      body: ["Shots start on their first word. A cut moves to the nearest music beat if one is within 0.12 s, never leaving a shot under 0.2 s, and the track is offset so its drop lands a beat before the reveal line."],
      metrics: [
        { value: "±0.12 s", label: "snap window to a beat" },
        { value: "0.2 s", label: "shortest shot" },
      ],
      visuals: ["shortTimeline"],
    },
    {
      id: "captions", x: 45, y: 80, label: "Captions", sub: "PNG overlays",
      title: "Captions drawn as images",
      body: ["1–3 words per caption, the spoken word in yellow and key words in red. Each state is drawn to a transparent PNG and overlaid, because the user's own FFmpeg may lack libass. Nothing goes in the bottom 20% or right 15%, where the platform's buttons sit."],
      metrics: [
        { value: "1–3", label: "words per caption, ≤ 14 characters" },
        { value: "84 px", label: "caption font on a 1080×1920 frame" },
      ],
    },
    {
      id: "render", x: 17, y: 93, label: "Render", sub: "1080×1920",
      title: "The vertical cut",
      body: ["The vertical render lays the shots on the word-timed timeline, burns in the captions, and ducks the music under the narration with a compressor keyed by the voice (ratio 4), which lifts again at the drop."],
      metrics: [
        { value: "9:16", label: "1080×1920 vertical" },
        { value: "+2.5 dB", label: "music lift at the drop" },
      ],
      media: [{ kind: "video", src: `${A}/video/short.mp4`, poster: `${A}/video/short.webp`, w: 540, h: 960, alt: "A Short rendered by the app: vertical panels with word-by-word captions", sound: true }],
    },
  ],
};

export const narratorFlows: Flow[] = [chapter, cast, thumbnail, shorts];
