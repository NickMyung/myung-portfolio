import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortfolioPage } from '@/components/PortfolioPage';
import { ContactFooter } from '@/components/ContactFooter';
import { PersonalProjectStudy } from '@/components/PersonalProjectStudy';
import { portfolio } from '@/lib/portfolio';
import { getPersonalProject } from '@/lib/personal-projects';

export function generateStaticParams() {
  return portfolio.personalProjects.map(({ id }) => ({ id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const project = getPersonalProject(params.id);
  return project ? { title: `${project.title} | ${portfolio.profile.name}`, description: project.summary } : { title: 'Project not found' };
}

export default function PersonalProjectPage({ params }: { params: { id: string } }) {
  const project = getPersonalProject(params.id);
  if (!project) notFound();
  return <PortfolioPage className="portfolio-case mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8" footer={<ContactFooter />}>
    <PersonalProjectStudy project={project} />
  </PortfolioPage>;
}
