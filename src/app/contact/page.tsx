import { ContactFooter } from '@/components/ContactFooter';
import { MenuComparison } from '@/components/MenuComparison';
import { SiteShell } from '@/menu/components/SiteShell';
import { redirect } from 'next/navigation';
import { resolveCategoryVersion, rschSectionHref } from '@/lib/comparison-routing';
import type { VersionSearchParams } from '@/lib/portfolio-versions';

export { metadata } from '@/menu/app/contact/page';

export default function Page({ searchParams }: { searchParams: VersionSearchParams }) {
  const version = resolveCategoryVersion(searchParams.version);
  if (version !== 'menu') redirect(rschSectionHref('#contact', version));
  return <MenuComparison><SiteShell><ContactFooter asPage /></SiteShell></MenuComparison>;
}
