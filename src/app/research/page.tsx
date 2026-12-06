import { PortfolioCategoryPage } from '@/components/PortfolioCategoryPage';
import { AcademicService } from '@/components/AcademicService';
import { ResearchSection } from '@/components/ResearchSection';
import { withPortfolioVersion, type VersionSearchParams } from '@/lib/portfolio-versions';
import { resolveCategoryVersion } from '@/lib/comparison-routing';

export { metadata } from '@/menu/app/research/page';

export default function Page({ searchParams }: { searchParams: VersionSearchParams }) {
  const version = resolveCategoryVersion(searchParams.version);
  return <PortfolioCategoryPage category="research" version={version}>
    <AcademicService expertiseHref={withPortfolioVersion('/work#expertise', version)} />
    <ResearchSection linkVersion={version} />
  </PortfolioCategoryPage>;
}
