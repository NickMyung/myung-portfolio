import { portfolio } from '@/lib/portfolio';
import type { PortfolioLinkVersion } from '@/lib/portfolio-versions';
import { rschSectionHref } from '@/lib/comparison-routing';

export function getPersonalProject(id: string) {
  return portfolio.personalProjects.find((project) => project.id === id);
}

export function personalProjectHref(id: string, version?: PortfolioLinkVersion) {
  return `/personal-projects/${id}${version && version !== 'auto' ? `?version=${version}` : ''}`;
}

export function personalProjectsReturnHref(version?: 'v3' | 'rsch' | 'auto') {
  if (version === 'rsch' || version === 'auto') return rschSectionHref('#personal-projects', version);
  return `/${version ? `?version=${version}` : ''}#personal-projects`;
}
