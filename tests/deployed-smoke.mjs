/**
 * Deployed smoke test — runs against the REAL deployed URL, not localhost.
 *
 * Catches proxy / routing / SSL / Content-Type issues that localhost tests miss.
 * Zero dependencies (plain Node + fetch), so it runs anywhere with `npm run test:e2e:deployed`.
 *
 * Env vars:
 *   DEPLOY_URL                        Base URL to test (default: production custom domain).
 *                                     Use the www address: the bare domain redirects to it.
 *   VERCEL_AUTOMATION_BYPASS_SECRET   Optional. If the deployment has Vercel Deployment
 *                                     Protection on, set this to the "Protection Bypass for
 *                                     Automation" secret so the test can reach protected routes.
 *
 * Examples:
 *   DEPLOY_URL=https://www.haringeybahai.org.uk npm run test:e2e:deployed
 *   DEPLOY_URL=https://<preview>.vercel.app VERCEL_AUTOMATION_BYPASS_SECRET=xxx npm run test:e2e:deployed
 */

const BASE = (process.env.DEPLOY_URL || 'https://www.haringeybahai.org.uk').replace(/\/$/, '');
const BYPASS = process.env.VERCEL_AUTOMATION_BYPASS_SECRET || '';

const headers = BYPASS ? { 'x-vercel-protection-bypass': BYPASS } : {};

let passed = 0;
let failed = 0;
const ok = (m) => { console.log('  ✅ ' + m); passed++; };
const bad = (m) => { console.log('  ❌ ' + m); failed++; };

async function get(path, { redirect = 'manual' } = {}) {
  const res = await fetch(BASE + path, { headers, redirect });
  const body = await res.text();
  return { status: res.status, ctype: res.headers.get('content-type') || '', location: res.headers.get('location') || '', body };
}

// Content-Type must be the expected type and never the octet-stream fallback.
function assertType(label, r, expected) {
  if (r.ctype.includes('application/octet-stream')) return bad(`${label}: Content-Type is application/octet-stream (misconfigured)`);
  if (!r.ctype.includes(expected)) return bad(`${label}: Content-Type "${r.ctype}" (expected ${expected})`);
  ok(`${label}: ${expected} [${r.status}]`);
}

async function main() {
  console.log(`Deployed smoke test → ${BASE}${BYPASS ? ' (with bypass)' : ''}\n`);

  // 1. Home page loads and is THIS app (not Grafana / another service).
  console.log('1. Public site identity');
  const home = await get('/');
  assertType('/', home, 'text/html');
  /Haringey Bahá|Haringey Baháʼí|Baháʼí Community/i.test(home.body)
    ? ok('/ contains Haringey Baháʼí branding (correct app)')
    : bad('/ does not contain expected branding (wrong app served?)');

  // 2. Public calendar feed.
  console.log('2. Public calendar feed');
  const pub = await get('/events.ics', { redirect: 'follow' });
  assertType('/events.ics', pub, 'text/calendar');
  pub.body.startsWith('BEGIN:VCALENDAR') ? ok('/events.ics is a valid VCALENDAR') : bad('/events.ics is not a VCALENDAR');

  // 3. Key routes load as HTML and show content from src/content.
  console.log('3. Key routes and content');
  pub.body.includes('SUMMARY:Prayer & Meditation')
    ? ok('/events.ics lists the recurring Prayer & Meditation event')
    : bad('/events.ics has no Prayer & Meditation event (content missing?)');
  const routes = [
    ['/events', 'Community Events'],
    ['/events/ba7012be-ff93-46d7-a50a-3565a9c8c144', 'Quaker Meeting Hall'],
    ['/devotional/prayers', 'Is there any Remover of difficulties'],
    ['/devotional/prayers/321fdc83-f5d1-4a12-a2c9-cb51031e89fb', 'Is there any Remover of difficulties'],
    ['/study', 'Baháʼí Reference Library'],
    ['/news', 'News'],
    ['/about', 'Bah'],
    ['/contact', 'Contact'],
  ];
  for (const [path, expected] of routes) {
    const r = await get(path, { redirect: 'follow' });
    if (r.status !== 200) { bad(`${path} returned ${r.status}`); continue; }
    assertType(path, r, 'text/html');
    r.body.includes(expected)
      ? ok(`${path} contains "${expected}"`)
      : bad(`${path} does not contain "${expected}"`);
  }

  // 4. The members' area was removed (2026-12-30). Its routes must be gone,
  //    not left behind as a login form or an open feed.
  console.log('4. Members area is removed');
  for (const path of ['/members/login', '/members/events', '/members/feed/not-a-real-token.ics']) {
    const res = await get(path, { redirect: 'follow' });
    res.status === 404
      ? ok(`${path} returns 404`)
      : bad(`${path} still answers (status ${res.status})`);
  }

  console.log(`\n${failed ? '❌' : '✅'} ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error('Smoke test error:', e.message); process.exit(1); });
