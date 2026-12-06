import { PortfolioPage } from '@/components/PortfolioPage';
import { Expertise } from '@/components/Expertise';
import { ExperienceTimeline } from '@/components/ExperienceTimeline';
import { ProjectsShowcase } from '@/components/ProjectsShowcase';

export const metadata = { title: 'Work | Nick Soto Conde', description: 'Professional projects, career experience and technical capabilities.' };

export default function Page() {
  return <PortfolioPage category="work">
    <ProjectsShowcase />
    <ExperienceTimeline />
    <Expertise />
  </PortfolioPage>;
}
