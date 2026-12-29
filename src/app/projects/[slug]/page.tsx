import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, getAdjacentProjects, projects } from "@/data/projects";
import { ProjectArticle } from "@/components/projects/ProjectArticle";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, projectJsonLd } from "@/lib/seo";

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
    keywords: [project.name, "case study", ...project.tech, "Kareem Ibrahem"],
    image: project.image
      ? {
          url: project.image,
          width: 1600,
          height: 900,
          alt: `${project.name} — live screenshot`,
        }
      : undefined,
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { prev, next } = getAdjacentProjects(slug);

  return (
    <>
      <JsonLd data={projectJsonLd(project)} />
      <ProjectArticle project={project} prev={prev} next={next} />
    </>
  );
}
