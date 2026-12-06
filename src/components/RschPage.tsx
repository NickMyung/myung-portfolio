import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { MenuCategoryIntro } from '@/components/MenuCategoryIntro';
import { SectionNavigation } from '@/components/MenuComparison';
import { menuCategories } from '@/lib/menu-categories';
import styles from './RschPage.module.css';
import menuStyles from './MenuComparison.module.css';

export function RschPage({ children, category, responsive = false, className = '', footer }: { children: ReactNode; category?: 'work' | 'research' | 'profile'; responsive?: boolean; className?: string; footer?: ReactNode }) {
  const intro = category && menuCategories[category];
  const content = <>
    <Navbar version="rsch" responsive={responsive} />
    <main id="main-content" data-portfolio-version="rsch" data-rsch-view className={`${styles.view}${responsive ? ` ${styles.responsiveView}` : ''} ${className}`}>
      {responsive && category ? <MenuCategoryIntro category={category} responsive /> : intro && <section className="portfolio-hero bg-grid-pattern pb-8 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="section-title">{intro.label}</h1>
          <p className="section-description">{intro.summary}</p>
        </div>
      </section>}
      {children}
    </main>
    {footer}
    {responsive && <SectionNavigation mobile />}
  </>;
  return responsive ? <div className={`${menuStyles.layout} ${menuStyles.responsive}`}>{content}</div> : content;
}
