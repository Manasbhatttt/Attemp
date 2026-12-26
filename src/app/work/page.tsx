import type { Metadata } from "next";
import PageHero from "@/components/common/PageHero";
import Missions from "@/components/sections/work/Missions";
import { profile } from "@/content";

export const metadata: Metadata = {
  title: `Work | ${profile.name}`,
  description: `${profile.name}'s work experience: current role, internships and leadership positions.`,
};

export default function WorkPage() {
  return (
    <>
      <PageHero kanji="任" title="Missions" lead="Where I have worked, led and trained, newest first." />
      <Missions />
    </>
  );
}
