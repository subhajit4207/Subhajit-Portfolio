import { GlowBackground } from "@/components/GlowBackground";
import { Masthead } from "@/components/Masthead";
import { Hero } from "@/components/Hero";
import { Showreel } from "@/components/Showreel";
import { Work } from "@/components/Work";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { BeforeAfter } from "@/components/BeforeAfter";
import { Process } from "@/components/Process";
import { Testimonials } from "@/components/Testimonials";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { TimelineProgress } from "@/components/TimelineProgress";
import { CursorFollower } from "@/components/CursorFollower";

/* Hero, then the showreel, the work, before/after, about, services, the
   process, reviews and the contact panel. */
export default function Home() {
  return (
    <>
      <GlowBackground />
      <Masthead />
      <main id="main" className="relative z-10">
        <Hero />
        <Showreel />
        <Work />
        <BeforeAfter />
        <About />
        <Services />
        <Process />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <TimelineProgress />
      <CursorFollower />
    </>
  );
}
