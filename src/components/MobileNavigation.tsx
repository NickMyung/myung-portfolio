'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, FlaskConical, FolderOpen, Home, UserRound } from 'lucide-react';
import { portfolioNavigation } from '@/lib/menu-categories';
import styles from './ResponsiveNavigation.module.css';

const icons = { '/': Home, '/work': Briefcase, '/personal': FolderOpen, '/research': FlaskConical, '/about': UserRound };

export function MobileNavigation() {
  const pathname = usePathname();
  const active = pathname.startsWith('/projects/') ? '/work' : pathname.startsWith('/personal-projects/') ? '/personal' : pathname;

  return <nav aria-label="Mobile navigation" className={styles.bottomBar}>
    {portfolioNavigation.map(({ label, mobileLabel, href }) => {
      const Icon = icons[href];
      return <Link key={href} href={href} aria-label={label} aria-current={active === href ? (pathname === href ? 'page' : 'location') : undefined}>
        <Icon size={19} aria-hidden="true" />
        {mobileLabel}
      </Link>;
    })}
  </nav>;
}
