import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { FolderShowcase } from "@/components/sections/FolderShowcase";
import { Showcase } from "@/components/sections/Showcase";
import { Expertise } from "@/components/sections/Expertise";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <FolderShowcase />
      <Showcase />
      <About />
      <Expertise />
      <Journey />
      <Contact />
    </>
  );
}
