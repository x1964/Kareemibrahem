import type { Metadata } from "next";
import { ProjectsIndex } from "@/components/sections/ProjectsIndex";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected projects by Kareem Ibrahem — client work, AI-powered products, and community platforms, each taken from idea to deployed product.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return <ProjectsIndex />;
}
