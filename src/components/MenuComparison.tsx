'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Briefcase, FlaskConical, FolderOpen, Home, UserRound } from 'lucide-react';
import { comparisonHref } from '@/lib/comparison-routing';
import { menuCategories, portfolioNavigation } from '@/lib/menu-categories';
import { MenuEnvironment, MenuLink } from '@/menu/components/MenuEnvironment';
import { navigationGroup } from '@/menu/lib/menu-navigation';
import { VersionSwitcher } from '@/components/VersionSwitcher';
import styles from './MenuComparison.module.css';

const navigationIcons: Record<string, typeof Home> = {
  '/': Home,
  [menuCategories.work.href]: Briefcase,
  [menuCategories.personal.href]: FolderOpen,
  [menuCategories.research.href]: FlaskConical,
  [menuCategories.profile.href]: UserRound,
};
const parentCategory: Record<string, string> = {
  '/contact': menuCategories.profile.href,
};

export function SectionNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const group = navigationGroup(pathname);
  const active = parentCategory[group] ?? group;

  return (
    <nav aria-label={mobile ? 'Mobile navigation' : 'Portfolio sections'} className={mobile ? styles.bottomBar : styles.desktopNav}>
      {portfolioNavigation.map(({ label, mobileLabel, href }) => {
        const Icon = navigationIcons[href];
        return (
          <MenuLink key={href} href={href} aria-label={label} aria-current={active === href ? (pathname === href ? 'page' : 'location') : undefined}>
            {mobile && <Icon size={19} aria-hidden="true" />}
            {mobile ? mobileLabel : label}
          </MenuLink>
        );
      })}
    </nav>
  );
}

export function MenuComparison({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname !== '/' && pathname !== '/about') return;

    function followMovedSection() {
      const current = new URL(window.location.href);
      const destination = comparisonHref(current, 'menu');
      if (new URL(destination, current).pathname !== current.pathname) router.replace(destination);
    }

    followMovedSection();
    window.addEventListener('hashchange', followMovedSection);
    return () => window.removeEventListener('hashchange', followMovedSection);
  }, [pathname, router]);

  return (
    <MenuEnvironment version="menu" comparison={<><SectionNavigation /><VersionSwitcher version="menu" /></>}>
      <div className={styles.layout}>
        {children}
        <SectionNavigation mobile />
      </div>
    </MenuEnvironment>
  );
}
