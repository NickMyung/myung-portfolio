const {test}=require('node:test');
const assert=require('node:assert/strict');
const base=process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:3072';
async function page(path){const res=await fetch(new URL(path,base));assert.equal(res.status,200,path);return res.text();}
for(const version of ['rsch','menu']){
 test(version+': selector offers RSCH and MENU with a dedicated home view',async()=>{const html=await page('/?version='+version);const main=html.split('<main')[1].split('</main>')[0];assert.equal((main.match(/class="hero-area group /g)||[]).length,4);for(const value of ['rsch','menu'])assert.ok(html.includes('value="'+value+'"'));assert.ok(!html.includes('value="v3"'));for(const id of ['experience','academic-service','publications'])assert.ok(!main.includes(`id="${id}"`));});
 test(version+': professional case keeps the right layout and return destination',async()=>{const html=await page('/projects/hip-exoskeleton-kinematics?version='+version);assert.ok(html.includes(`href="/work?version=${version}#projects"`));assert.ok(html.includes(version==='menu'?'data-portfolio-layout="menu"':'data-portfolio-version="rsch"'));});
 test(version+': personal concept keeps its collection return link',async()=>{const html=await page('/personal-projects/kpop-role-atlas?version='+version);assert.ok(html.includes('does not report a collected dataset'));assert.ok(html.includes(`href="/personal?version=${version}#personal-projects"`));});
}
test('default, old V3 and unknown comparison requests fall back to RSCH',async()=>{for(const path of ['/','/?version=v3','/?version=unknown'])assert.ok((await page(path)).includes('data-portfolio-version="rsch"'));});
test('public routes offer responsive navigation and keep internal links free of version parameters', async () => {
  for (const path of ['/', '/work', '/research', '/about', '/personal', '/projects/hip-exoskeleton-kinematics', '/personal-projects/kpop-role-atlas']) {
    const html = await page(path);
    assert.match(html, /aria-label="Mobile navigation"/);
    assert.doesNotMatch(html, /name="portfolio-version"/);
    assert.doesNotMatch(html, /href="\/[^"]*\?version=/);
    assert.equal((html.match(/id="main-content"/g) ?? []).length, 1);
  }
});
test('RSCH follows MENU category order with independently routed section groups', async () => {
  const html = await page('/?version=rsch');
  const nav = html.split('<main')[0];
  const navLabels = Array.from(nav.matchAll(/>(Home|Work|Personal Projects|Research|Profile)(?:<\/a>|<svg)/g), ([, label]) => label);
  assert.deepEqual(navLabels, ['Home', 'Work', 'Personal Projects', 'Research', 'Profile']);
  const groups = {
    '/work': ['projects', 'experience', 'expertise'],
    '/personal': ['personal-projects'],
    '/research': ['academic-service', 'research', 'publications'],
    '/about': ['about', 'education', 'contact'],
  };
  const sectionPattern = /<section id="(projects|experience|expertise|personal-projects|academic-service|research|publications|about|education|contact)"/g;
  for (const [path, expected] of Object.entries(groups)) {
    const view = await page(`${path}?version=rsch`);
    assert.match(view, /data-rsch-view/);
    assert.deepEqual(Array.from(view.matchAll(sectionPattern), ([, id]) => id), expected, path);
  }
});
test('unknown project returns 404',async()=>assert.equal((await fetch(new URL('/personal-projects/not-a-project',base))).status,404));
