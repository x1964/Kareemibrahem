import type { Metadata } from "next";
import { ProjectsIndex } from "@/components/sections/ProjectsIndex";
import { pageMetadata } from "@/lib/seo";

const description =
  "Selected projects by Kareem Ibrahem — client work, AI-powered products, and community platforms, each taken from idea to deployed product.";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description,
  path: "/projects",
});

export default function ProjectsPage() {
  return <ProjectsIndex />;
}
