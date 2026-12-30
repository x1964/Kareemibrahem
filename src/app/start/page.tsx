import type { Metadata } from "next";
import { StartExperience } from "@/components/sections/StartExperience";
import { pageMetadata } from "@/lib/seo";

const description =
  "Contact Kareem Ibrahem and start your project — answer a few quick questions about your idea and get a tailored approach.";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Start a project",
  description,
  path: "/start",
  keywords: [
    "contact Kareem Ibrahem",
    "hire full-stack developer",
    "start a project",
    "Next.js developer",
    "React developer",
    "web app development",
    "Kareem Ibrahem",
    "Egypt",
  ],
});

export default function StartPage() {
  return <StartExperience />;
}
