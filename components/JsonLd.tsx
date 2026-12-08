import { education, profile } from "@/content/profile";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.alias,
  jobTitle: profile.role,
  url: profile.site,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: education[0].school },
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.leetcode, profile.links.hackerrank],
  knowsAbout: ["Python", "TypeScript", "Go", "Node.js", "FastAPI", "AWS", "LangGraph", "LLM systems", "RAG", "System Design"],
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
    />
  );
}
