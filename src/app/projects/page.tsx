import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { ProjectsIndex } from "@/components/sections/ProjectsIndex";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, projectsJsonLd } from "@/lib/seo";

const description =
  "Selected projects by Kareem Ibrahem — client work, AI-powered products, and community platforms, each taken from idea to deployed product.";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description,
  path: "/projects",
  keywords: [
    "Kareem Ibrahem projects",
    "portfolio",
    "case studies",
    "Next.js",
    "React",
    "SaaS",
    "AI products",
    "Egypt developer",
  ],
});

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={projectsJsonLd(projects)} />
      <ProjectsIndex />
    </>
  );
}
