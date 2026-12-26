import type { Metadata } from "next";
import Arsenal from "@/components/sections/projects/Arsenal";
import PageHero from "@/components/common/PageHero";
import { profile } from "@/content";

export const metadata: Metadata = {
  title: `Projects | ${profile.name}`,
  description: `Projects built by ${profile.name}: web apps, AI tools and hardware.`,
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero kanji="武" title="Projects" lead="Weapons forged so far. Each one taught me something the last one didn't." />
      <Arsenal />
    </>
  );
}
