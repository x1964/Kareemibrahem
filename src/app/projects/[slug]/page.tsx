import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, getAdjacentProjects, projects } from "@/data/projects";
import { ProjectArticle } from "@/components/projects/ProjectArticle";
import { pageMetadata } from "@/lib/seo";

export const instant = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name} — Case Study`,
    description: project.description,
    path: `/projects/${project.slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { prev, next } = getAdjacentProjects(slug);

  return <ProjectArticle project={project} prev={prev} next={next} />;
}
