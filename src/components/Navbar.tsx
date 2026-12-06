'use client';

import React, { useCallback, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, ChevronDown, Mail, X, Github, Linkedin } from 'lucide-react';
import { portfolio } from '@/lib/portfolio';
import { menuCategories, portfolioNavigation } from '@/lib/menu-categories';
import { legacySectionDestination, sectionHref } from '@/lib/portfolio-routing';
import styles from './ResponsiveNavigation.module.css';

const rschGroups = [
  { label: 'Home', links: [{ label: 'Home', href: '#top' }] },
  menuCategories.work,
  { label: menuCategories.personal.label, links: [{ label: 'Personal Projects', href: '#personal-projects' }] },
  menuCategories.research,
  menuCategories.profile,
];

const panels: Record<string, { heading: string; links: readonly { label: string; href: string }[] }[]> = {
  Work: [
    { heading: 'Projects', links: [menuCategories.work.links[0], { label: 'Data & Automation', href: '#projects-data' }, { label: 'Full-Stack', href: '#projects-software' }, { label: 'Robotics R&D', href: '#projects-robotics' }] },
    { heading: 'Career', links: menuCategories.work.links.slice(1) },
  ],
  Research: [
    { heading: 'Scientific work', links: [menuCategories.research.links[0], menuCategories.research.links[2]] },
    { heading: 'Robotics', links: [menuCategories.research.links[1], { label: 'Interactive simulator', href: '#simulator' }] },
  ],
  Profile: [
    { heading: 'Background', links: [{ label: 'About', href: '#about' }, { label: 'Education', href: '#education' }] },
    { heading: 'Contact', links: [menuCategories.profile.links[1]] },
  ],
};

const panelMotion = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
type PanelSelection = { name: string; closing?: boolean; next?: string; destination?: string };

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>();
  const [selection, setSelection] = useState<PanelSelection>();
  const openPanel = selection?.name;
  const closing = Boolean(selection?.closing);
  const panelRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const panelTrigger = useRef<HTMLButtonElement | null>(null);

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href);
    if (url.pathname !== window.location.pathname) {
      router.push(`${url.pathname}${url.search}${url.hash}`);
      return;
    }

    const previous = window.location.href;
    if (previous !== url.href) {
      window.history.pushState(null, '', url.href);
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: previous, newURL: url.href }));
    }
    const target = document.getElementById(url.hash.slice(1));
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [router]);

  const requestClose = useCallback((next?: string, destination?: string) => {
    if (openPanel && window.matchMedia(panelMotion).matches) {
      setSelection({ name: openPanel, closing: true, next, destination });
    } else {
      setSelection(next ? { name: next } : undefined);
      if (destination) navigate(destination);
    }
  }, [navigate, openPanel]);

  const finishClose = useCallback(() => {
    if (!selection?.closing) return;
    setSelection(selection.next ? { name: selection.next } : undefined);
    if (selection.destination) navigate(selection.destination);
  }, [navigate, selection]);

  useEffect(() => {
    setSelection(undefined);
  }, [pathname]);

  useEffect(() => {
    const redirectLegacySection = () => {
      const destination = legacySectionDestination(new URL(window.location.href));
      if (destination) router.replace(destination);
    };
    redirectLegacySection();
    window.addEventListener('hashchange', redirectLegacySection);
    return () => window.removeEventListener('hashchange', redirectLegacySection);
  }, [pathname, router]);

  useEffect(() => {
    if (!openPanel) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose();
        panelTrigger.current?.focus();
      }
    };
    const handleOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        requestClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', handleOutside);
    };
  }, [openPanel, requestClose]);

  useEffect(() => {
    if (!panelRef.current) return;
    panelRef.current.inert = closing;
    if (!closing && openPanel) panelRef.current.querySelector('a')?.focus({ preventScroll: true });
  }, [closing, openPanel]);

  useEffect(() => {
    if (!closing) return;
    const motion = window.matchMedia(panelMotion);
    const onMotionChange = () => {
      if (!motion.matches) finishClose();
    };
    onMotionChange();
    motion.addEventListener('change', onMotionChange);
    return () => motion.removeEventListener('change', onMotionChange);
  }, [closing, finishClose]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = rschGroups.flatMap(({ links }) => links.map(({ href }) => ({
      href,
      target: document.getElementById(href.slice(1)),
    })));
    let frame = 0;
    const update = () => {
      frame = 0;
      const readingLine = (headerRef.current?.getBoundingClientRect().bottom ?? 136) + 28;
      const current = sections.findLast(({ target }) => target && target.getBoundingClientRect().top <= readingLine);
      setActiveSection(current?.href);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
    };
  }, [pathname]);

  const activeGroup = rschGroups.find(({ links }) => links.some(({ href }) => href === activeSection))
    ?? portfolioNavigation.find(({ href }) => href === pathname);

  const jumpToSection = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const { hash, href, pathname: destinationPath } = event.currentTarget;
    if (!openPanel && (destinationPath !== pathname || (hash && !document.getElementById(hash.slice(1))))) return;
    event.preventDefault();
    requestClose(undefined, href);
  };

  function closePanel() {
    requestClose();
    panelTrigger.current?.focus();
  }

  function togglePanel(name: string, trigger: HTMLButtonElement) {
    panelTrigger.current = trigger;
    requestClose(openPanel === name ? undefined : name);
  }

  function renderPanel(name: string) {
    const category = portfolioNavigation.find(({ label }) => label === name);
    if (!category) return null;

    return <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-7">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">
          <Link href={category.href} onClick={jumpToSection} className={`${styles.categoryTitle} inline-flex min-h-11 items-center gap-2 rounded-md hover:text-cyan-300`}>
            {category.label}<ArrowRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          </Link>
        </h2>
        <button type="button" aria-label={`Close ${name} sections`} onClick={closePanel} className="grid h-11 w-11 place-items-center rounded-lg text-slate-300 hover:bg-[#2c4059] hover:text-white">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 sm:divide-x sm:divide-slate-700">
        {panels[name].map(({ heading, links }) => <div key={heading} className="border-t border-slate-800 pt-3 sm:border-t-0 sm:pt-0 sm:[&:not(:first-child)]:pl-6">
          <h3 className="mb-1 px-2 text-xs font-medium uppercase tracking-wider text-slate-400">{heading}</h3>
          {links.map(({ label, href }) => <Link
            key={href}
            href={sectionHref(href)}
            onClick={jumpToSection}
            aria-current={href === activeSection ? 'location' : undefined}
            className="flex min-h-11 items-center rounded-lg px-2 py-1.5 text-sm text-slate-200 hover:bg-[#2c4059] hover:text-white aria-[current=location]:bg-[#24334b] aria-[current=location]:text-cyan-200"
          >{label}</Link>)}
        </div>)}
      </div>
    </div>;
  }

  return (
    <nav
      ref={headerRef}
      aria-label="Main Navigation"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#070a12]/95 backdrop-blur-md border-b border-slate-800 shadow-xl'
          : 'bg-[#070a12]/95 backdrop-blur-md border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo / Identity */}
          <Link
            href={sectionHref('#top')}
            onClick={jumpToSection}
            className="flex items-center space-x-3 group focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-lg p-1"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-[1.5px] transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-[#070a12] rounded-[10px] flex items-center justify-center">
                <span className="font-mono font-bold text-cyan-400 text-sm">NS</span>
              </div>
            </div>
            <div>
              <div className="font-bold text-slate-100 tracking-tight text-sm sm:text-base flex items-center gap-2">
                <span>{portfolio.profile.name}</span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">{portfolio.profile.headline}</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex shrink-0 items-center space-x-1 whitespace-nowrap font-mono text-xs">
            {portfolioNavigation.map(({ label, anchor }) => panels[label] ? (
              <button
                key={label}
                type="button"
                aria-expanded={openPanel === label && !closing}
                aria-controls="rsch-category-panel"
                onClick={(event) => togglePanel(label, event.currentTarget)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-slate-900/60 hover:text-cyan-300 ${openPanel === label || activeGroup?.label === label ? 'text-cyan-200' : 'text-slate-300'}`}
              >
                {label}<ChevronDown className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : (
              <Link
                key={label}
                href={sectionHref(anchor)}
                onClick={jumpToSection}
                className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right Action: Social Icons & Contact */}
          <div className="hidden xl:flex items-center space-x-3 font-mono text-xs">
            <a
              href="https://github.com/NickMyung"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Profile"
              className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <Github className="w-4 h-4" />
            </a>

            <a
              href="https://www.linkedin.com/in/nick-soto-conde/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn Profile"
              className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <Linkedin className="w-4 h-4" />
            </a>

            <Link
              href={sectionHref('#contact')}
              onClick={jumpToSection}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition-all shadow-md shadow-cyan-500/20 active:scale-95 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact</span>
            </Link>
          </div>

        </div>
      </div>
      <div className="absolute inset-x-0 top-full hidden md:block">
        <nav
          key={openPanel ?? 'closed'}
          ref={panelRef}
          id="rsch-category-panel"
          aria-label={`${openPanel ?? 'Category'} sections`}
          hidden={!openPanel}
          aria-hidden={closing || undefined}
          className={`${styles.panelSurface} relative z-10 ${openPanel ? styles.categoryPanel : ''} ${closing ? styles.panelClosing : ''}`}
          onAnimationEnd={(event) => {
            if (closing && event.target === event.currentTarget) finishClose();
          }}
        >
          {openPanel && renderPanel(openPanel)}
        </nav>
      </div>
    </nav>
  );
}
