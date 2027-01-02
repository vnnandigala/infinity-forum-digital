// Run against this build only. External requests (including all form posts)
// are intercepted so these fixtures cannot become production submissions.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const { BASE, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, CHROME } = process.env;
const origin = 'http://127.0.0.1:4173';
const endpoint = VITE_SUPABASE_URL + '/rest/v1/contact_submissions';
const browser = await chromium.launch({ executablePath: CHROME });
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(8000);
  const errors = [];
  const posts = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin && ['GET','HEAD'].includes(req.method())) return route.continue();
    if (url.origin + url.pathname === endpoint && req.method() === 'POST') {
      const data = req.postDataJSON();
      posts.push({ keyOK: req.headers().apikey === VITE_SUPABASE_PUBLISHABLE_KEY,
        data: Array.isArray(data) ? data[0] : data });
      return route.fulfill({status: 201, headers: {'access-control-allow-origin': '*'}, body: ''});
    }
    return route.abort();
  });

  for (const path of ['', 'about', 'media', 'event', 'terms', 'investment-presentation',
    'infinity-investment-101', 'contact', 'rsvp', 'apply']) {
    const res = await page.goto(origin + BASE + (path ? path + '/' : ''), {waitUntil: 'domcontentloaded'});
    assert.equal(res.status(), 200);
    await page.locator('#root > *').first().waitFor({state:'attached'});
    const body = await page.locator('#root').innerText();
    assert.ok(body.trim().length > 10 && !/Oops! Page not found/i.test(body), path);
    console.log('Rendered', path || '/');
    if (!['contact','rsvp','apply'].includes(path)) continue;

    const fill = (id, value) => page.locator('form #' + id).fill(value);
    await fill('email', 'smoke@example.invalid');
    await fill(path === 'apply' ? 'fullName' : 'name', 'Test Member');
    if (path === 'contact') await fill('message', 'Contact form check');
    if (path === 'apply') {
      await fill('phone', '2025550100');
      for (const id of ['company', 'position', 'experience', 'interests', 'motivation', 'adjectives', 'qualities'])
        await fill(id, 'Test field ' + id);
      await page.locator('#netWorth').selectOption('Below-2M');
      await page.locator('#female').click();
      await page.locator('#assets-yes').click();
      await page.locator('#agreeToTerms').click();
    }
    const success = {contact: 'Message Sent Successfully!', rsvp:'RSVP Confirmed!', apply:'Application Submitted Successfully!'};
    await page.locator('form button[type=submit]').click();
    await page.getByText(success[path], {exact:true}).first().waitFor();
    const post = posts.at(-1);
    assert.ok(post.keyOK);
    assert.equal(post.data.form_type, path === 'apply' ? 'application' : path);
    assert.equal(post.data.email, 'smoke@example.invalid');
    if (path === 'rsvp') assert.equal(post.data.message, null);
    if (path === 'apply') assert.equal(post.data.motivation, 'Test field motivation');
    console.log('Verified simulated submission', path);
  }
  assert.equal(posts.length, 3);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
