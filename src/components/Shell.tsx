import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { ScrollDirector } from "./ScrollDirector";
import { VisionProvider } from "./VisionContext";

/** Navigation, footer and scroll behaviour around a page. Each page renders its own, so every scroll trigger is rebuilt with it. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <VisionProvider>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <ScrollDirector />
    </VisionProvider>
  );
}
