const { test } = require('node:test');
const assert = require('node:assert/strict');
const data = require('../portfolio_data.json');

const base = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:3000';
const views = {
  '/': ['top'],
  '/work': ['projects', 'experience', 'expertise'],
  '/personal': ['personal-projects'],
  '/research': ['academic-service', 'research', 'publications'],
  '/about': ['about', 'education', 'contact'],
};

async function page(path) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  return response.text();
}

function main(html) {
  return html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
}

for (const [path, sections] of Object.entries(views)) {
  test(`${path} has one responsive view with its own sections`, async () => {
    const html = await page(path);
    const content = main(html);
    assert.equal((html.match(/id="main-content"/g) ?? []).length, 1);
    assert.equal((content.match(/<h1(?:\s|>)/g) ?? []).length, 1);
    assert.match(html, /aria-label="Mobile navigation"/);
    assert.match(html, /aria-label="Main Navigation"/);
    const ids = Array.from(content.matchAll(/<section id="([^"]+)"/g), ([, id]) => id);
    const categorySections = Object.values(views).flat();
    assert.deepEqual(ids.filter(id => categorySections.includes(id)), sections);
  });
}

test('navigation and case URLs stay canonical across viewport sizes', async () => {
  const home = await page('/');
  assert.equal((main(home).match(/class="hero-area group /g) ?? []).length, 4);
  const header = home.split('<main')[0];
  const names = Array.from(header.matchAll(/>(Home|Work|Personal Projects|Research|Profile)(?:<\/a>|<svg)/g), ([, label]) => label);
  assert.deepEqual(names, ['Home', 'Work', 'Personal Projects', 'Research', 'Profile']);
  for (const path of Object.keys(views)) {
    const response = await page(path);
    assert.doesNotMatch(response, /href="\/[^"]*[?&]version=/);
    assert.doesNotMatch(response, /name="portfolio-version"/);
  }
});

test('all professional cases link back to their area and the simulator remains reachable', async () => {
  for (const project of data.projects) {
    const html = await page(`/projects/${project.id}`);
    const back = project.business ? `/work#projects-${project.category}` : '/work#projects';
    assert.ok(html.includes(`href="${back}"`), project.id);
    assert.match(html, /aria-label="Mobile navigation"/);
    assert.doesNotMatch(html, /href="\/[^"]*[?&]version=/);
  }
  assert.ok((await page('/projects/hip-exoskeleton-kinematics')).includes('href="/research#simulator"'));
  assert.ok((await page('/research')).includes('href="/work#expertise"'));
});

test('personal studies preserve their collection return link and draft status', async () => {
  const html = await page('/personal-projects/kpop-role-atlas');
  assert.match(html, /does not report a collected dataset/);
  assert.ok(html.includes('href="/personal#personal-projects"'));
});

test('contact redirects to Profile and an unknown case returns 404', async () => {
  const response = await fetch(new URL('/contact', base), { redirect: 'manual' });
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get('location'), base).hash, '#contact');
  assert.equal(new URL(response.headers.get('location'), base).pathname, '/about');
  for (const path of ['/projects/not-a-project', '/personal-projects/not-a-project']) {
    assert.equal((await fetch(new URL(path, base))).status, 404);
  }
});
