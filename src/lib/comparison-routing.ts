export type ComparisonVersion = 'rsch' | 'menu';
export type CategoryVersion = ComparisonVersion | 'auto';
const sections: Record<string,string> = {projects:'/work','projects-data':'/work','projects-software':'/work','projects-robotics':'/work',expertise:'/work','academic-service':'/research',research:'/research',publications:'/research',simulator:'/research','personal-projects':'/personal',experience:'/work',about:'/about',education:'/about',contact:'/contact'};

export function rschSectionHref(hash: string, version: 'rsch' | 'auto' = 'rsch') {
  return comparisonHref(new URL(`/${hash}`, 'https://portfolio.local'), version);
}

export function comparisonHref(current:URL,next:CategoryVersion){
 const url=new URL(current.href);
 if(url.pathname==='/')url.pathname=sections[url.hash.slice(1)]||'/';
 if(url.pathname==='/about'&&url.hash==='#experience')url.pathname='/work';
 if(next!=='menu'&&url.pathname==='/contact'){
  url.pathname='/about';
  url.hash='#contact';
 }
 if(next==='auto')url.searchParams.delete('version');
 else url.searchParams.set('version',next);
 return `${url.pathname}${url.search}${url.hash}`;
}

export function resolveCategoryVersion(version?: string | string[]): CategoryVersion {
  if (version === undefined) return 'auto';
  return version === 'rsch' ? 'rsch' : 'menu';
}
