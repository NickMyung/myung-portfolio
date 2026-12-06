'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, ChevronDown, Mail, Menu, X, Github, Linkedin } from 'lucide-react';
import { portfolio } from '@/lib/portfolio';
import type { PortfolioVersion } from '@/types';
import { DEFAULT_PORTFOLIO_VERSION, withPortfolioVersion } from '@/lib/portfolio-versions';
import { VersionSwitcher } from '@/components/VersionSwitcher';
import { menuCategories, portfolioNavigation } from '@/lib/menu-categories';
import { comparisonHref, rschSectionHref } from '@/lib/comparison-routing';

const rschGroups = [
  { label: 'Home', links: [{ label: 'Home', href: '#top' }] },
  menuCategories.work,
  { label: menuCategories.personal.label, links: [{ label: 'Personal Projects', href: '#personal-projects' }] },
  menuCategories.research,
  menuCategories.profile,
];

const panels: Record<string, { heading: string; links: { label: string; href: string }[] }[]> = {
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

const rschViewSelector = 'main[data-rsch-view]';

export const Navbar: React.FC<{ version?: PortfolioVersion; responsive?: boolean }> = ({ version = DEFAULT_PORTFOLIO_VERSION, responsive = false }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>();
  const [openPanel, setOpenPanel] = useState<string>();
  const panelRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const panelTrigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenPanel(undefined);
  }, [version, pathname]);

  useEffect(() => {
    if (version !== 'rsch' || (pathname !== '/' && pathname !== '/about')) return;
    const redirectLegacySection = () => {
      const current = new URL(window.location.href);
      const destination = comparisonHref(current, responsive ? 'auto' : 'rsch');
      if (new URL(destination, current).pathname !== current.pathname) router.replace(destination);
    };
    redirectLegacySection();
    window.addEventListener('hashchange', redirectLegacySection);
    return () => window.removeEventListener('hashchange', redirectLegacySection);
  }, [pathname, responsive, router, version]);

  useEffect(() => {
    if (!mobileMenuOpen && !openPanel) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setOpenPanel(undefined);
        const trigger = openPanel ? panelTrigger.current : null;
        (trigger?.isConnected ? trigger : document.getElementById('navigation-toggle'))?.focus();
      }
    };
    const handleOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
        setOpenPanel(undefined);
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', handleOutside);
    };
  }, [mobileMenuOpen, openPanel]);

  useEffect(() => {
    if (openPanel) panelRef.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [openPanel]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (version !== 'rsch' || !document.querySelector(rschViewSelector)) return;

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
  }, [version, pathname]);

  const activeGroup = rschGroups.find(({ links }) => links.some(({ href }) => href === activeSection))
    ?? portfolioNavigation.find(({ href }) => href === pathname);
  const openCategory = portfolioNavigation.find(({ label }) => label === openPanel);
  const linkVersion = responsive ? 'auto' : version;
  const sectionHref = (hash: string) => version === 'rsch' ? rschSectionHref(hash, responsive ? 'auto' : 'rsch') : withPortfolioVersion(`/${hash}`, version);

  const jumpToSection = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (version !== 'rsch' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const { hash, href } = event.currentTarget;
    setOpenPanel(undefined);
    if (event.currentTarget.pathname !== window.location.pathname || !document.querySelector(rschViewSelector)) return;
    const target = document.getElementById(hash.slice(1));
    if (hash && !target) return;

    event.preventDefault();
    const previous = window.location.href;
    if (previous !== href) {
      window.history.pushState(null, '', href);
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: previous, newURL: href }));
    }
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  };

  function closePanel() {
    setOpenPanel(undefined);
    const trigger = panelTrigger.current;
    (trigger?.isConnected ? trigger : document.getElementById('navigation-toggle'))?.focus();
  }

  function togglePanel(name: string, trigger: HTMLButtonElement) {
    panelTrigger.current = trigger;
    setMobileMenuOpen(false);
    setOpenPanel(openPanel === name ? undefined : name);
  }

  const navLinks = version === 'rsch' ? portfolioNavigation.map(({ label, mobileLabel, anchor }) => ({ name: label, mobileName: mobileLabel, href: sectionHref(anchor) })) : [
    { name: 'Projects', href: '/#projects' },
    { name: 'Personal', href: '/#personal-projects' },
    { name: 'Experience', href: '/#experience' },
    { name: 'Research', href: '/#research' },
    { name: 'Profile', href: '/#about' },
  ].map((link) => ({ ...link, mobileName: link.name, href: withPortfolioVersion(link.href, version) }));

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
          <div className={`hidden ${responsive ? 'md:flex' : 'xl:flex'} shrink-0 items-center space-x-1 whitespace-nowrap font-mono text-xs`}>
            {navLinks.map((link) => version === 'rsch' && panels[link.name] ? (
              <button
                key={link.name}
                type="button"
                aria-expanded={openPanel === link.name}
                aria-controls="rsch-category-panel"
                onClick={(event) => togglePanel(link.name, event.currentTarget)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-slate-900/60 hover:text-cyan-300 ${openPanel === link.name || activeGroup?.label === link.name ? 'text-cyan-200' : 'text-slate-300'}`}
              >
                {link.name}<ChevronDown className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : (
              <Link
                key={link.name}
                href={link.href}
                onClick={jumpToSection}
                className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Action: Social Icons & Contact */}
          <div className={`hidden ${responsive ? 'xl:flex' : 'sm:flex'} items-center space-x-3 font-mono text-xs`}>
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

          {/* Mobile Menu Button */}
          {!responsive && <div className="xl:hidden flex items-center">
            <button
              id="navigation-toggle"
              type="button"
              onClick={() => {
                if (openPanel) setOpenPanel(undefined);
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div id="mobile-navigation" className="xl:hidden px-4 pt-2 pb-6 bg-[#0b1021] border-b border-slate-800 space-y-1 font-mono text-xs">
          {navLinks.map((link) => version === 'rsch' && panels[link.name] ? (
            <button
              key={link.name}
              type="button"
              aria-expanded={false}
              aria-controls="rsch-category-panel"
              onClick={(event) => togglePanel(link.name, event.currentTarget)}
              className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
            >
              {link.mobileName}<ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              key={link.name}
              href={link.href}
              onClick={(event) => {
                setMobileMenuOpen(false);
                jumpToSection(event);
              }}
              className="block px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400"
            >
              {link.mobileName}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <div className="flex space-x-2">
              <a
                href="https://github.com/NickMyung"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-900 text-slate-300"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/nick-soto-conde/"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-900 text-slate-300"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
            <Link
              href={sectionHref('#contact')}
              onClick={(event) => {
                setMobileMenuOpen(false);
                jumpToSection(event);
              }}
              className="px-4 py-2 rounded-xl font-bold bg-cyan-500 text-black text-xs"
            >
              Contact Me
            </Link>
          </div>
        </div>
      )}
      {!responsive && <VersionSwitcher version={version} />}
      {version === 'rsch' && (
        <nav ref={panelRef} id="rsch-category-panel" aria-label={`${openPanel ?? 'Category'} sections`} hidden={!openPanel} className={`absolute inset-x-0 top-full max-h-[calc(100dvh-8.5rem)] overflow-y-auto border-y border-slate-700 bg-[#0b1220] shadow-xl ${responsive && openPanel ? 'hidden md:block' : ''}`}>
          {openPanel && openCategory && <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                <Link href={withPortfolioVersion(openCategory.href, linkVersion)} onClick={jumpToSection} className="inline-flex min-h-11 items-center gap-2 rounded-md hover:text-cyan-300">
                  {openCategory.label}<ArrowRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                </Link>
              </h2>
              <button type="button" aria-label={`Close ${openPanel} sections`} onClick={closePanel} className="grid h-11 w-11 place-items-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 sm:divide-x sm:divide-slate-700">
              {panels[openPanel].map(({ heading, links }) => <div key={heading} className="border-t border-slate-800 pt-3 sm:border-t-0 sm:pt-0 sm:[&:not(:first-child)]:pl-6">
                <h3 className="mb-1 px-2 text-xs font-medium uppercase tracking-wider text-slate-400">{heading}</h3>
                {links.map(({ label, href }) => <Link
                  key={href}
                  href={sectionHref(href)}
                  onClick={jumpToSection}
                  aria-current={href === activeSection ? 'location' : undefined}
                  className="flex min-h-11 items-center rounded-lg px-2 py-1.5 text-sm text-slate-200 hover:bg-slate-800 hover:text-white aria-[current=location]:bg-cyan-950/60 aria-[current=location]:text-cyan-200"
                >{label}</Link>)}
              </div>)}
            </div>
          </div>}
        </nav>
      )}
    </nav>
  );
};
