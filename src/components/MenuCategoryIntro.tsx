'use client';

import { useEffect, useRef, useState } from 'react';
import { menuCategories } from '@/lib/menu-categories';
import styles from './ResponsiveNavigation.module.css';

export function MenuCategoryIntro({ category }: { category: Exclude<keyof typeof menuCategories, 'personal'> }) {
  const { label, summary, links } = menuCategories[category];
  const markerRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [activeHref, setActiveHref] = useState<string>();

  useEffect(() => {
    const marker = markerRef.current;
    const nav = navRef.current;
    const panel = nav?.firstElementChild;
    const main = nav?.closest('main');
    if (!marker || !nav || !panel || !main) return;

    const sections = links.filter(({ href }) => href.startsWith('#')).map(({ href }) => ({
      href,
      element: document.getElementById(href.slice(1)),
    }));
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!nav.getClientRects().length) return;
      const top = Number.parseFloat(getComputedStyle(nav).top);
      setStuck(marker.getBoundingClientRect().bottom <= top);
      const readingLine = panel.getBoundingClientRect().bottom + 16;
      const active = sections.findLast(({ element }) => element && element.getBoundingClientRect().top <= readingLine);
      setActiveHref(active?.href);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const revealFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || nav.contains(target) || !target.matches(':focus-visible')) return;
      const top = Number.parseFloat(getComputedStyle(nav).top);
      if (marker.getBoundingClientRect().bottom > top) return;
      const panelBottom = panel.getBoundingClientRect().bottom;
      if (target.getBoundingClientRect().top < panelBottom) target.scrollIntoView({ block: 'start' });
    };

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(panel);
    resize.observe(main);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    main.addEventListener('focusin', revealFocus);
    update();
    return () => {
      resize.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      main.removeEventListener('focusin', revealFocus);
    };
  }, [links]);

  return (
    <>
      <section className={`${styles.categoryIntro} bg-grid-pattern`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="section-title">{label}</h1>
          <p className="section-description">{summary}</p>
        </div>
      </section>
      <span ref={markerRef} className={styles.categoryMarker} aria-hidden="true" />
      <nav ref={navRef} aria-label={`${label} links`} className={styles.categoryNav} data-stuck={stuck || undefined}>
        <div className={styles.categoryLinks}>
          {links.map(({ label, href }) => <a key={href} href={href} aria-current={activeHref === href ? 'location' : undefined}>{label}</a>)}
        </div>
      </nav>
    </>
  );
}
