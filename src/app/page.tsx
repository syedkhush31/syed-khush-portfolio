import { hasCV } from "@/lib/cv";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Engineering from "@/components/sections/Engineering";
import Analytics from "@/components/sections/Analytics";
import Mis from "@/components/sections/Mis";
import Journey from "@/components/sections/Journey";
import Ticker from "@/components/Ticker";
import SignalField from "@/components/SignalField";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <main id="main">
      <Hero hasCV={hasCV} />
      <Ticker />
      <About />
      <Skills />
      <Engineering />
      <SignalField />
      <Analytics />
      <Mis />
      <Journey />
      <Contact hasCV={hasCV} />
    </main>
  );
}
