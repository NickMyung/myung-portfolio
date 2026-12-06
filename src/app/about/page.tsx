import { PortfolioCategoryPage } from '@/components/PortfolioCategoryPage';
import { About } from '@/components/About';
import { ContactFooter } from '@/components/ContactFooter';
import type { VersionSearchParams } from '@/lib/portfolio-versions';
import { resolveCategoryVersion } from '@/lib/comparison-routing';

export const metadata = { title: 'Profile | Nick Soto Conde', description: 'Engineering background, education and contact details.' };

export default function Page({ searchParams }: { searchParams: VersionSearchParams }) {
  const version = resolveCategoryVersion(searchParams.version);
  return <PortfolioCategoryPage category="profile" version={version}>
    <About />
    <ContactFooter embedded />
  </PortfolioCategoryPage>;
}
