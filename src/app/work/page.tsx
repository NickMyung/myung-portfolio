import { PortfolioCategoryPage } from '@/components/PortfolioCategoryPage';
import { Expertise } from '@/components/Expertise';
import { ExperienceTimeline } from '@/components/ExperienceTimeline';
import { ProjectsShowcase } from '@/components/ProjectsShowcase';
import type { VersionSearchParams } from '@/lib/portfolio-versions';
import { resolveCategoryVersion } from '@/lib/comparison-routing';

export { metadata } from '@/menu/app/work/page';

export default function Page({ searchParams }: { searchParams: VersionSearchParams }) {
  const version = resolveCategoryVersion(searchParams.version);
  return <PortfolioCategoryPage category="work" version={version}>
    <ProjectsShowcase linkVersion={version} />
    <ExperienceTimeline linkVersion={version} />
    <Expertise linkVersion={version} />
  </PortfolioCategoryPage>;
}
