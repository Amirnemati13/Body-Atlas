// Exercise the offline page, including the tables available on small screens.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const data = require('../panero/reference.json');
const folder = path.resolve(__dirname, '../panero');
async function main() {
  const browser = await chromium.launch({ channel: process.env.ATLAS_BROWSER || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1250, height: 850 } });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto(pathToFileURL(path.join(folder, 'index.html')).href);
    const select = (id, v) => page.selectOption('#' + id, v);
    const cell = (n, i) => page.locator('tbody tr').nth(n).locator('td').nth(i).textContent();
    assert.equal(await page.locator('tbody tr').count(), 10);
    assert.equal(await cell(0, 1), '۶۴۱');
    await select('age', '11');
    await select('sex', 'male');
    assert.equal(await cell(0, 1), '۷۵۴');
    await page.click('#language');
    assert.equal(await cell(5, 1), '373');
    await select('unit', 'cm');
    assert.equal(await cell(5, 1), '37.3');
    await select('unit', 'in');
    assert.equal(await cell(5, 1), '14.69');
    assert.equal(await cell(9, 1), '36.6 kg');
    await page.fill('#query', '۷H');
    assert.equal(await page.locator('tbody tr').count(), 1);
    assert.equal(await cell(0, 1), '14.69');
    await page.fill('#query', 'پشت زانو');
    assert.equal(await page.locator('tbody tr').count(), 2);
    await page.fill('#query', '۳۵۷');
    assert.equal(await page.textContent('#heading'), 'Workstation with visitor seating');
    await select('unit', 'mm');
    assert.equal((await cell(3, 1)).replace(/\s/g, ''), '2286–3200.4');
    await page.fill('#query', '___missing___');
    assert(await page.isVisible('#empty'));
    await page.click('#clear');
    await page.click('[data-id=forearm]');
    assert(await page.isHidden('#unit'));
    assert.equal(await cell(0, 1), '90°');
    const theme = await page.getAttribute('html', 'data-theme');
    await page.click('#theme-toggle');
    assert.notEqual(await page.getAttribute('html', 'data-theme'), theme);
    await page.reload();
    assert.equal(await cell(0, 1), '90°');
    assert.equal(await page.getAttribute('html', 'lang'), 'en');
    assert.notEqual(await page.getAttribute('html', 'data-theme'), theme);
    const problems = await page.evaluate(() => {
      const result = [];
      const select = document.querySelector('#sheet');
      for (const o of select.options) {
        select.value = o.value;
        select.dispatchEvent(new Event('change'));
        if (document.querySelector('#detail').hidden || !document.querySelector('tbody tr'))
          result.push(o.value);
      }
      select.value = '';
      select.dispatchEvent(new Event('change'));
      return result;
    });
    assert.deepEqual(problems, []);
    assert.equal(await page.locator('#sheet option').count(), Object.keys(data.sheets).length + 1);
    for (const width of [320, 390, 768, 820, 1150]) {
      await page.setViewportSize({ width, height: 760 });
      for (const lang of ['fa', 'en']) {
        await page.click('#language');
        await page.evaluate(() => document.fonts.ready);
        const problems = await page.evaluate(() => {
          const result = [];
          const jump = document.querySelector('#jump');
          for (const o of jump.options) {
            jump.value = o.value;
            jump.dispatchEvent(new Event('change'));
            const table = document.querySelector('table');
            if (
              !table.tBodies[0].rows.length ||
              document.documentElement.scrollWidth > innerWidth + 1 ||
              table.scrollWidth > table.parentNode.clientWidth + 2
            )
              result.push(o.value);
          }
          return result;
        });
        assert.deepEqual(problems, [], lang + ' at ' + width + ' ' + problems.join(','));
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      'Offline reference passed for all sheets, tables, both languages, unit conversions, search and five viewport widths.',
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
