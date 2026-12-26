import type { Metadata } from "next";
import Missions from "@/components/site/Missions";
import PageHero from "@/components/site/PageHero";
import Profile from "@/components/site/Profile";
import { profile } from "@/content";

export const metadata: Metadata = {
  title: `About | ${profile.name}`,
  description: `About ${profile.name}: background, way of working and experience.`,
};

export default function AboutPage() {
  return (
    <>
      <PageHero kanji="人" title="About" lead={profile.tagline} />
      <Profile />
      <Missions />
    </>
  );
}
