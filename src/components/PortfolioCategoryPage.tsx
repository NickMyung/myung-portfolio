import type { ReactNode } from 'react';
import { MenuCategoryIntro } from '@/components/MenuCategoryIntro';
import { MenuComparison } from '@/components/MenuComparison';
import { RschPage } from '@/components/RschPage';
import type { CategoryVersion } from '@/lib/comparison-routing';
import { SiteShell } from '@/menu/components/SiteShell';

export function PortfolioCategoryPage({ children, category, version }: { children: ReactNode; category?: 'work' | 'research' | 'profile'; version: CategoryVersion }) {
  if (version !== 'menu') return <RschPage category={category} responsive={version === 'auto'}>{children}</RschPage>;

  return <MenuComparison><SiteShell>
    {category && <MenuCategoryIntro category={category} />}
    {children}
  </SiteShell></MenuComparison>;
}
