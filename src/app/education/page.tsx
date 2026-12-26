import type { Metadata } from "next";
import EducationPath from "@/components/sections/education/EducationPath";
import PageHero from "@/components/common/PageHero";
import { profile } from "@/content";

export const metadata: Metadata = {
  title: `Education | ${profile.name}`,
  description: `${profile.name}'s degree, certifications and competitions.`,
};

export default function EducationPage() {
  return (
    <>
      <PageHero kanji="修" title="Training" lead="The degree, the certifications and the hackathon that shaped how I build." />
      <EducationPath />
    </>
  );
}
