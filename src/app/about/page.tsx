import type { Metadata } from "next";
import PageHero from "@/components/common/PageHero";
import Profile from "@/components/sections/about/Profile";
import { profile } from "@/content";

export const metadata: Metadata = {
  title: `About | ${profile.name}`,
  description: `About ${profile.name}: background and way of working.`,
};

export default function AboutPage() {
  return (
    <>
      <PageHero kanji="人" title="About" lead={profile.tagline} />
      <Profile />
    </>
  );
}
