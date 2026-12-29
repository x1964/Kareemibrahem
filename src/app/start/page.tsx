import type { Metadata } from "next";
import { StartExperience } from "@/components/sections/StartExperience";
import { pageMetadata } from "@/lib/seo";

const description =
  "Tell me about your project — a few quick questions and I'll get back to you with the right approach.";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description,
  path: "/start",
});

export default function StartPage() {
  return <StartExperience />;
}
