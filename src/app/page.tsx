import { SiteShell } from '@/menu/components/SiteShell';
import { MenuComparison } from '@/components/MenuComparison';
import { RschPage } from '@/components/RschPage';
import { Hero } from '@/components/Hero';
import type { VersionSearchParams } from '@/lib/portfolio-versions';

export default function Home({ searchParams }: { searchParams: VersionSearchParams }) {
  if (searchParams.version === 'menu') return <MenuComparison><SiteShell>
    <Hero version="rsch" menu />
  </SiteShell></MenuComparison>;
  const responsive = searchParams.version === undefined;
  return <RschPage responsive={responsive}><Hero version="rsch" responsive={responsive} /></RschPage>;
}
