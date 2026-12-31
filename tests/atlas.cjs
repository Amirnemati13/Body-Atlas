// Run with Node and Playwright from the release folder. No network or server
// required. Routing through a project subpath also tests GitHub Pages URLs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const base = 'http://localhost/Body-Atlas/';
const root = path.resolve(__dirname, '..');

// Verify both the mesh and the framing, including changes too small to see
// in the default view. The browser test supplies readMotionFrame only in its
// locally served copy of the renderer.
async function verifyNeck(page, go) {
  const topics = [
    ['10A', 1, 'neckYaw'],
    ['10A', 2, 'neckPitch'],
    ['10A', 3, 'neckRoll'],
    ['10B', 1, 'neckYaw'],
    ['10B', 2, 'neckPitch'],
    ['10B', 3, 'neckPitch'],
    ['10B', 4, 'neckYaw'],
  ];
  for (const [view, topic, kind] of topics) {
    await go('?view=' + view + '&topic=' + topic);
    await page.waitForFunction((k) => window.paneroMotionAPI?.debug().kind === k, kind);
    const result = await page.evaluate(async () => {
      const slider = document.querySelector('#panero-motion-controls input');
      const play = document.querySelector('#panero-motion-controls button');
      const api = window.paneroMotionAPI;
      const change = (angle) => {
        slider.value = String(angle);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      change(0);
      const start = window.readMotionFrame();
      const top = api.read().raw.headTop[1];
      let bodyShift = 0,
        headShift = 0,
        cameraShift = 0,
        zeroShift = 0;
      function compare(neutral = false) {
        const { points, camera } = window.readMotionFrame();
        for (let i = 0; i < points.length; i += 3) {
          const x = start.points[i],
            y = start.points[i + 1];
          const delta = Math.hypot(
            points[i] - x,
            points[i + 1] - y,
            points[i + 2] - start.points[i + 2],
          );
          if (neutral) zeroShift = Math.max(zeroShift, delta);
          if (Math.abs(x) >= 0.105 || y < top - 0.31) bodyShift = Math.max(bodyShift, delta);
          if (y > top - 0.15) headShift = Math.max(headShift, delta);
        }
        camera.forEach((n, i) => {
          cameraShift = Math.max(cameraShift, Math.abs(n - start.camera[i]));
        });
      }
      for (const a of [+slider.min, +slider.min / 2, +slider.max, +slider.max / 2]) {
        change(a);
        compare();
      }
      change(0);
      compare(true);
      play.click();
      await nextFrame();
      const first = api.debug().angle;
      for (let step = 0; step < 4; step++) {
        await nextFrame();
        compare();
      }
      play.click();
      const paused = api.debug().angle;
      play.click();
      await nextFrame();
      const resumed = api.debug().angle;
      play.click();
      change(0);
      compare(true);
      return { bodyShift, headShift, cameraShift, zeroShift, first, paused, resumed };
    });
    const name = view + '/' + topic + ' ' + JSON.stringify(result);
    assert(result.bodyShift < 1e-6 && result.zeroShift < 1e-6, name);
    assert(result.cameraShift < 1e-6 && result.headShift > 0.025, name);
    assert(Math.abs(result.first) < 1e-6 && Math.abs(result.paused - result.resumed) < 1e-6, name);
  }
  console.log('Head movement isolated in all 7 neck and vision exercises, including playback');
}

async function run(fallback = false) {
  const browser = await chromium.launch({
    channel: process.env.ATLAS_BROWSER || 'chrome',
    args: [fallback ? '--disable-webgl' : '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.route('**/*', async (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      const pathname = decodeURIComponent(new URL(url).pathname.slice(new URL(base).pathname.length));
      const file = path.resolve(
        root,
        !pathname || pathname.endsWith('/') ? pathname + 'index.html' : pathname,
      );
      if (!file.startsWith(root + path.sep)) return route.abort();
      try {
        if (pathname === 'orbit-3d.js') {
          const source = require('node:fs').readFileSync(file, 'utf8');
          await route.fulfill({
            contentType: 'text/javascript',
            body:
              source +
              `
              window.readMotionFrame = () => {
                const points = [], v = le(0,0,0);
                Ue.model.traverse(mesh => {
                  if (!mesh.isMesh) return;
                  const p = mesh.geometry.attributes.position;
                  for (let i=0; i<p.count; i++) {
                    v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
                    points.push(v.x, v.y, v.z);
                  }
                });
                return { points, camera: [...Ue.camera.matrixWorld.elements, ...Ue.camera.projectionMatrix.elements] };
              };
            `,
          });
          return;
        }
        await route.fulfill({ path: file });
      } catch {
        errors.push('Missing file ' + pathname);
        await route.abort();
      }
    });
    const go = async (query = '') => {
      await page.goto(base + query);
      await page.waitForFunction(() => typeof window.atlasOpenSheet === 'function');
    };
    const click = (selector) => page.locator(selector).first().click();
    const checkURL = (key, expected) =>
      assert.equal(new URL(page.url()).searchParams.get(key), expected);
    const text = (selector) => page.locator(selector).first().textContent();
    await page.goto(base + 'sheet-02.html?lang=en&unit=cm');
    await page.waitForSelector('#leaf-code');
    checkURL('view', '02A');
    checkURL('lang', 'en');
    checkURL('unit', 'cm');
    await go();
    await page.waitForSelector('#earth[data-ready=true]');
    const frame = await page.locator('.cover-geometry').boundingBox();
    assert(Math.abs(frame.width / frame.height - 34 / 21) < 0.001);
    await click('#ratio-toggle');
    assert.equal(await page.locator('#geometry .included').count(), 8);
    await click('#series button:nth-child(6)');
    assert.equal(await page.locator('#geometry .included').count(), 6);
    assert.match(await text('#ratio-readout'), /13 ÷ 8/);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#geometry .included').count(), 7);
    await page.keyboard.press('Escape');
    await click('#earth [data-iso3=IRN]');
    await page.waitForSelector('#social-result');
    assert.equal(await page.inputValue('#social-country'), 'IRN');
    await click('[data-home]');
    await click('[data-cohort=male]');
    checkURL('sample', 'male');
    await click('.source-keys [data-country=IR]');
    await click('.source-years [data-source=iran2015]');
    assert.equal(await page.inputValue('#source'), 'iran2015');
    await page.locator('#source-dial .sheet-dial').press('End');
    checkURL('p', '95');
    await go();
    if (fallback) {
      await click('[data-find=seat]');
      await page.waitForSelector('#orbit-pose-art image');
      assert((await page.locator('#orbit-measure-active line').count()) > 0);
      assert(await page.locator('body.illustrated').count());
      assert.deepEqual(errors, []);
      console.log('Illustrations and guides work without WebGL');
      return;
    }
    await verifyNeck(page, go);
    // The tallest reference used to crop the crown and scale the depth separately.
    await go('?view=01A&source=iran2015&p=95&sample=male&unit=mm');
    await page.waitForSelector('.atlas-3d-ready');
    const fitted = await page.evaluate(() => window.atlasManualDimension.debug());
    assert.equal(new Set(fitted.calibration.factors).size, 1);
    assert.equal(Math.round(1000 * (fitted.box[1][1] - fitted.box[0][1])), 1843);
    const poseCheck = await page.evaluate(async () => {
      const api = window.paneroMotionAPI;
      const manifest = await (await fetch('atlas-poses-3d/manifest.json')).json();
      const poses = Object.keys(manifest.entries).sort();
      const seen = [];
      for (const id of [...poses, '22', '01']) {
        await api.pose(id);
        const frame = api.debug().box;
        if (!frame?.flat().every(Number.isFinite) || api.read()?.id !== id) continue;
        if (['21', '22', '23'].includes(id)) {
          const p = api.read().raw;
          if (Math.abs(p['hip.L'][1] - p['knee.L'][1]) > 0.035) continue;
        }
        seen.push(id);
      }
      const widths = [0, 40, 90].map((angle) => {
        api.apply('shoulder', angle);
        const [min, max] = api.debug().box;
        return max[0] - min[0];
      });
      api.reset();
      return { seen, expected: [...poses, '22', '01'], widths };
    });
    assert.deepEqual(poseCheck.seen, poseCheck.expected);
    const [down, halfway, raised] = poseCheck.widths;
    assert(down < halfway && halfway < raised && raised > 1.7);
    await go();
    await page.waitForSelector('#landmarks .head');
    await click('#focus-body');
    await page.waitForSelector('#body-view[open] canvas');
    await page.keyboard.press('Escape');
    await page.waitForSelector('.scene #landmarks .head');
    await click('#atlas-vit-pose');
    assert(await page.locator('#landmarks').isHidden());
    await click('#straighten');
    await click('#landmarks .head');
    checkURL('view', '06A');
    await page.goBack();
    assert(await page.locator('#home').isVisible());
    await click('#theme-toggle');
    const theme = await page.getAttribute('html', 'data-theme');
    await page.keyboard.press('/');
    assert.equal(await page.locator('#results .result').count(), 30);
    await page.fill('#query', 'ارتفاع صندلی');
    await page.keyboard.press('Enter');
    checkURL('measure', 'Popliteal Height');
    checkURL('view', '02A');
    assert.equal(await text('[data-measure-pinned] strong'), '387 mm');
    await page.waitForSelector('.atlas-3d-ready');
    await page.selectOption('#unit', 'cm');
    assert.equal(await text('[data-measure-pinned] strong'), '38.7 cm');
    await click('#save');
    await page.reload();
    await page.waitForSelector('[data-measure-pinned]');
    assert.equal(await page.getAttribute('html', 'data-theme'), theme);
    assert.equal(await page.getAttribute('#save', 'aria-pressed'), 'true');
    await click('#nav [data-library=saved]');
    assert.equal(await page.locator('#results .result').count(), 1);
    await page.keyboard.press('Escape');
    await click('#compare');
    assert.equal(await text('#compare-table tbody tr:last-child td:nth-child(3)'), '—');
    await click('#compare-table tbody tr:last-child td:last-child button');
    checkURL('source', 'iran2015');
    checkURL('p', '95');
    await go('?view=01A&source=dined&group=3&sample=male&p=50&unit=mm');
    assert.equal(await page.inputValue('#orbit-dutch-age'), '3');
    await page.selectOption('#source', 'iran2015');
    checkURL('p', '5');
    assert.equal(await page.locator('#steps button').count(), 2);
    await click('#language');
    assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
    await click('#atlas-dimension-toggle');
    assert(await page.locator('.atlas-dimension-panel').isVisible());
    await click('.dim-close');
    await click('#nav [data-library=all]');
    await page.fill('#query', 'دور کمر');
    assert((await page.locator('#results .result').count()) > 0);
    await click('.result');
    checkURL('source', 'baua');
    assert.equal(await text('[data-measure-pinned] .measure-only-label'), ' Data only');
    await click('[data-home]');
    await click('[data-path="2"]');
    await click('.category');
    await click('.result');
    assert((await page.locator('#related button').count()) > 0);
    await click('#orbit-social-toggle');
    await page.waitForSelector('#social-result');
    assert.equal(await page.locator('#social-country option').count(), 217);
    await page.selectOption('#social-country', 'JPN');
    await click('[data-social-chart=bar]');
    checkURL('country', 'JPN');
    checkURL('chart', 'bar');
    await page.reload();
    await page.waitForSelector('#social-result');
    assert.equal(await page.inputValue('#social-country'), 'JPN');
    await go('?view=09B&lang=fa&topic=4');
    assert.equal(await text('#orbit-guide h2'), 'سنجش');
    await click('[data-ol-light]:nth-of-type(2)');
    assert.equal(await text('#orbit-guide h2'), 'سنجش');
    checkURL('lamp', '1');
    await go('?view=10A&topic=5&unit=in');
    await page.waitForFunction(() =>
      document.querySelector('#panero-motion-guide').textContent.includes('in*'),
    );
    await page.selectOption('#model-unit', 'cm');
    assert((await text('#panero-motion-guide')).includes('cm*'));
    console.log(
      'Passed search, bookmarks, sharing, units, population, motion, social and lighting checks',
    );

    const codes = await page.evaluate(() =>
      ORBIT_ATLAS_DATA.cards.flatMap((card) => card.leaves.map((leaf) => leaf.code)),
    );
    for (const code of codes) {
      await page.evaluate((code) => window.atlasOpenSheet(code), code);
      if (code !== '09B') await page.waitForSelector('#orbit-poses.atlas-3d-ready');
      assert.equal(await text('#leaf-code'), code);
      const book = page.locator('#book-link');
      assert(await book.isVisible());
      const target = new URL(await book.getAttribute('href'), base);
      assert.equal(target.pathname, new URL('panero/index.html', base).pathname);
      assert.equal(target.searchParams.get('sheet'), code);
    }
    for (const width of [320, 390, 768, 820, 1024, 1366]) {
      await page.setViewportSize({ width, height: 820 });
      for (const lang of ['fa', 'en']) {
        await page.evaluate((lang) => atlasLanguage.choose(lang), lang);
        const overflow = await page.evaluate((codes) => {
          const failures = [];
          for (const code of codes) {
            atlasOpenSheet(code);
            if (document.documentElement.scrollWidth > innerWidth + 1) failures.push(code);
          }
          return failures;
        }, codes);
        assert.deepEqual(overflow, [], width + ' ' + lang + ' overflow on ' + overflow.join(','));
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await click('#menu');
    await click('#refs');
    await page.waitForSelector('.return');
    assert.equal(await page.getAttribute('html', 'data-theme'), theme);
    await click('.return');
    await page.waitForSelector('#home');
    await go('?view=01B&lang=en&sample=male&age=7&unit=cm');
    await click('#book-link');
    await page.waitForSelector('#values tbody');
    assert.equal(await page.inputValue('#sheet'), '01B');
    assert.equal(await page.inputValue('#age'), '7');
    assert.equal(await page.inputValue('#sex'), 'male');
    assert.equal(await page.inputValue('#unit'), 'cm');
    await page.fill('#query', 'Seat depth');
    assert.equal(await text('#values tbody tr td:nth-child(3)'), '33.8');
    await click('#crosslinks a[href*="view=01B"]');
    await page.waitForSelector('#leaf-code');
    checkURL('age', '7');
    checkURL('sample', 'male');
    await go('?view=01B&age=15');
    await click('#book-link');
    await page.waitForSelector('.age-note');
    await page.selectOption('#age', '9');
    assert(await page.isHidden('.age-note'));
    assert.deepEqual([...new Set(errors)], []);
    console.log('All 30 sheets, 6 widths, 2 languages, and source links passed');
  } finally {
    await browser.close();
  }
}
run()
  .then(() => run(true))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
