import EnsoSection from "@/components/site/EnsoSection";
import FeaturedWork from "@/components/site/FeaturedWork";
import Hero from "@/components/site/Hero";
import Jutsu from "@/components/site/Jutsu";
import Marquee from "@/components/site/Marquee";
import Statement from "@/components/site/Statement";

export default function Home() {
  return (
    <>
      <Hero />
      <EnsoSection />
      <Statement />
      <Marquee />
      <Jutsu />
      <FeaturedWork />
    </>
  );
}
