import { portfolio } from '@/lib/portfolio';

export function getPersonalProject(id: string) {
  return portfolio.personalProjects.find((project) => project.id === id);
}

export function personalProjectHref(id: string) {
  return `/personal-projects/${id}`;
}
