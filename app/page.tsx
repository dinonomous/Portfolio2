import { IntroGate } from "@/components/home/IntroGate";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { Bento } from "@/components/home/Bento";
import { Work } from "@/components/home/Work";
import { Skills } from "@/components/home/Skills";
import { Recognition } from "@/components/home/Recognition";
import { Experience } from "@/components/home/Experience";
import { Contact, Footer } from "@/components/home/Contact";
import { Cursor } from "@/components/home/Cursor";

export default function Home() {
  return (
    <>
      <IntroGate />
      <Header />
      <main id="main">
        <Hero />
        <Bento />
        <Work />
        <Skills />
        <Recognition />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}
