import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

// One place to register plugins. Every animation on the site goes through GSAP; hover and focus
// feedback stays in CSS so it is instant and works without JS.
if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export const MOTION = "(prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger };
