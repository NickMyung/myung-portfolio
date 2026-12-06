const sectionRoutes: Record<string, string> = {
  '#projects': '/work',
  '#projects-data': '/work',
  '#projects-software': '/work',
  '#projects-robotics': '/work',
  '#experience': '/work',
  '#expertise': '/work',
  '#personal-projects': '/personal',
  '#academic-service': '/research',
  '#research': '/research',
  '#publications': '/research',
  '#simulator': '/research',
  '#about': '/about',
  '#education': '/about',
  '#contact': '/about',
};

export function sectionHref(hash: string) {
  return `${sectionRoutes[hash] ?? '/'}${hash}`;
}

export function legacySectionDestination(url: URL) {
  if (url.pathname !== '/' && !(url.pathname === '/about' && url.hash === '#experience')) return;
  const pathname = sectionRoutes[url.hash];
  if (pathname) return `${pathname}${url.search}${url.hash}`;
}
