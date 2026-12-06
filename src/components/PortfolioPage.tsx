import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { MenuCategoryIntro } from '@/components/MenuCategoryIntro';
import { MobileNavigation } from '@/components/MobileNavigation';
import styles from './PortfolioPage.module.css';
import navigationStyles from './ResponsiveNavigation.module.css';

export function PortfolioPage({ children, category, className = '', footer }: { children: ReactNode; category?: 'work' | 'research' | 'profile'; className?: string; footer?: ReactNode }) {
  return <div className={navigationStyles.layout}>
    <Navbar />
    <main id="main-content" className={`${styles.view} ${className}`}>
      {category && <MenuCategoryIntro category={category} />}
      {children}
    </main>
    {footer}
    <MobileNavigation />
  </div>;
}
