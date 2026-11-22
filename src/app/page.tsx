import { VisionProvider } from "@/components/VisionContext";
import { Nav } from "@/components/Nav";
import { ScrollDirector } from "@/components/ScrollDirector";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { Journey } from "@/components/sections/Journey";
import { Portal } from "@/components/sections/Portal";
import { Platform } from "@/components/sections/Platform";
import { Audiences } from "@/components/sections/Audiences";
import { Difference } from "@/components/sections/Difference";
import { Manifesto } from "@/components/sections/Manifesto";
import { Waitlist } from "@/components/sections/Waitlist";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <VisionProvider>
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <Journey />
        <Portal />
        <Platform />
        <Audiences />
        <Difference />
        <Manifesto />
        <Waitlist />
      </main>
      <Footer />
      <ScrollDirector />
    </VisionProvider>
  );
}
