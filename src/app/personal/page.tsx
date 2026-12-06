import { PortfolioCategoryPage } from '@/components/PortfolioCategoryPage';
import { PersonalProjects } from '@/components/PersonalProjects';
import type { VersionSearchParams } from '@/lib/portfolio-versions';
import { resolveCategoryVersion } from '@/lib/comparison-routing';

export { metadata } from '@/menu/app/personal/page';

export default function Page({ searchParams }: { searchParams: VersionSearchParams }) {
  const version = resolveCategoryVersion(searchParams.version);
  return <PortfolioCategoryPage version={version}><PersonalProjects version={version} asPage /></PortfolioCategoryPage>;
}
