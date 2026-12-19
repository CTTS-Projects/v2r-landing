import { Shell } from "@/components/Shell";
import { Hero } from "@/components/sections/Hero";
import { Future } from "@/components/sections/Future";
import { Problem } from "@/components/sections/Problem";
import { Journey } from "@/components/sections/Journey";
import { Portal } from "@/components/sections/Portal";
import { Platform } from "@/components/sections/Platform";
import { Difference } from "@/components/sections/Difference";
import { Waitlist } from "@/components/sections/Waitlist";

export default function Home() {
  return (
    <Shell>
      <Hero />
      <Future />
      <Problem />
      <Journey />
      <Portal />
      <Platform />
      <Difference />
      <Waitlist />
    </Shell>
  );
}
