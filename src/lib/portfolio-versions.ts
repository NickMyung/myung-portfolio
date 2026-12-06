import { portfolio } from '@/lib/portfolio';
import type { PortfolioVersion } from '@/types';

export const DEFAULT_PORTFOLIO_VERSION: PortfolioVersion = 'rsch';
export type PortfolioLinkVersion = PortfolioVersion | 'menu' | 'auto';
export type VersionSearchParams = { version?: string | string[] };

export function resolvePortfolioVersion(value?: string | string[]): PortfolioVersion {
  return DEFAULT_PORTFOLIO_VERSION;
}

export function getPresentation(version: PortfolioVersion) {
  return portfolio.presentations[version];
}

export function sectionNumber(version: PortfolioVersion, section: 'experience' | 'expertise' | 'research' | 'about') {
  const base = { experience: 2, expertise: 3, research: 4, about: 5 };
  const followsScientificContribution = section === 'research' || section === 'about';
  return String(base[section] + (version === 'rsch' && followsScientificContribution ? 1 : 0)).padStart(2, '0');
}

export function withPortfolioVersion(href: string, version: PortfolioLinkVersion) {
  const [path, hash] = href.split('#');
  const [pathname, query] = path.split('?');
  const params = new URLSearchParams(query);
  if (version === 'auto') params.delete('version');
  else params.set('version', version);
  const search = params.toString();
  return `${pathname || '/'}${search ? `?${search}` : ''}${hash ? `#${hash}` : ''}`;
}
