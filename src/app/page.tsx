import CurrentWork from "@/components/sections/home/CurrentWork";
import SignatureSection from "@/components/sections/home/SignatureSection";
import FeaturedWork from "@/components/sections/home/FeaturedWork";
import Hero from "@/components/sections/home/hero/Hero";
import Jutsu from "@/components/sections/home/jutsu/Jutsu";
import Marquee from "@/components/sections/home/Marquee";
import Statement from "@/components/sections/home/Statement";

export default function Home() {
  return (
    <>
      <Hero />
      <SignatureSection />
      <Statement />
      <CurrentWork />
      <Marquee />
      <Jutsu />
      <FeaturedWork />
    </>
  );
}
