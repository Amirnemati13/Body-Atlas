// Validate reference.json and refresh the offline viewer, sheet counts and spreadsheet exports.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../panero');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const data = JSON.parse(read('reference.json'));
const { metadata, sources, metrics, cases, sheets, review } = data;
const checking = process.argv.includes('--check');
const files = new Map();
global.window = global;
require('../atlas-en');
require('../atlas-data');
require('../panero-sheet-data');
const leaves = ORBIT_ATLAS_DATA.cards.flatMap((c) => c.leaves);
assert.deepEqual(metadata.growthSheetAges, leaves.find((l) => l.code === '01B').ages);
assert.deepEqual(
  sheets,
  Object.fromEntries(leaves.map((l) => [l.code, { fa: l.name, en: ATLAS_EN[l.name] }])),
);

function unique(values) {
  assert.equal(new Set(values).size, values.length, values.join(', '));
}
function bilingual(o) {
  assert(o.fa && o.en && /[آ-ی]/.test(o.fa), JSON.stringify(o));
}
function pages(a) {
  assert(a.length && a.every((n) => Number.isInteger(n) && n >= 1 && n <= metadata.pdfPages));
  unique(a);
}
function ascending(a) {
  assert(a.length && a.every((x, i) => Number.isFinite(x) && x >= 0 && (!i || a[i - 1] < x)), String(a));
}
function csv(name, rows) {
  const escape = (value) => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  assert(rows.every((r) => r.length === rows[0].length));
  files.set(name, '\uFEFF' + rows.map((row) => row.map(escape).join(',')).join('\r\n') + '\r\n');
}
const all = [...metrics, ...cases];
unique(all.map((m) => m.id));
for (const m of all) {
  bilingual(m);
  unique(m.sheets);
  assert(m.sheets.length && m.sheets.every((s) => sheets[s]), m.id);
}
for (const source of Object.values(sources)) {
  bilingual(source);
  pages(source.pages);
}
for (const note of review) {
  bilingual(note);
  pages(note.pages);
}
const body = [
  [
    'metric_id',
    'label_fa',
    'label_en',
    'source',
    'sample_fa',
    'sample_en',
    'sex',
    'age_years',
    'percentile',
    'printed_cm',
    'mm',
    'printed_kg',
    'table',
    'pdf_page',
    'source_pdf_pages',
    'sheets',
    'publication',
    'atlas_application_fa',
    'atlas_application_en',
  ],
];
const book = metadata.authors.join(' & ') + ', ' + metadata.title + ' (' + metadata.firstPublished + ')';
unique(metrics.map((m) => m.table));
for (const m of metrics) {
  const source = sources[m.source];
  pages([m.page]);
  assert(source);
  assert(!['4C', '4E'].includes(m.table));
  if (m.application) bilingual(m.application);
  const child = m.source === 'school';
  assert.deepEqual(m.percentiles, child ? [5, 50, 95] : [5, 95]);
  const maleOnly = ['posture', 'extremity'].includes(m.source);
  const groups = (maleOnly ? ['male'] : ['male', 'female']).flatMap((sex) =>
    (child ? [6, 7, 8, 9, 10, 11] : ['']).map((age) => sex + age),
  );
  assert.deepEqual(m.samples.map((s) => s.sex + (s.age ?? '')).sort(), groups.sort(), m.id);
  for (const s of m.samples) {
    const mass = m.table === '7A';
    assert.equal(m.unit, mass ? 'kg' : 'mm');
    assert(!Object.hasOwn(s, mass ? 'mm' : 'kg'));
    const values = s[m.unit];
    assert.equal(values.length, m.percentiles.length);
    ascending(values);
    values.forEach((v, i) => {
      assert((mass || Number.isInteger(v)) && v > 0);
      body.push([
        m.id,
        m.fa,
        m.en,
        m.source,
        source.fa,
        source.en,
        s.sex,
        s.age,
        m.percentiles[i],
        mass ? '' : v / 10,
        mass ? '' : v,
        mass ? v : '',
        m.table,
        m.page,
        source.pages.join(' '),
        m.sheets.join(' '),
        book,
        m.application?.fa,
        m.application?.en,
      ]);
    });
  }
}
const design = [
  [
    'case_id',
    'section',
    'title_fa',
    'title_en',
    'condition_fa',
    'condition_en',
    'dimension_id',
    'dimension_fa',
    'dimension_en',
    'kind',
    'original_unit',
    'value_1',
    'value_2',
    'mm_1',
    'mm_2',
    'figure_mark',
    'pdf_pages',
    'sheets',
    'publication',
    'scope',
  ],
];
for (const c of cases) {
  bilingual(c.condition);
  pages(c.pages);
  unique(c.dimensions.map((d) => d.id));
  assert(c.dimensions.length > 0);
  for (const d of c.dimensions) {
    bilingual(d);
    assert(
      ['range', 'approx-range', 'approx', 'example', 'min', 'max', 'over', 'preferred'].includes(d.kind),
    );
    assert.equal(d.original.length, d.kind.endsWith('range') ? 2 : 1);
    ascending(d.original);
    if (d.unit === 'in')
      assert.deepEqual(
        d.mm,
        d.original.map((v) => Number((v * 25.4).toFixed(6))),
      );
    else {
      assert.equal(d.unit, 'deg');
      assert(!d.mm);
    }
    design.push([
      c.id,
      c.section,
      c.fa,
      c.en,
      c.condition.fa,
      c.condition.en,
      d.id,
      d.fa,
      d.en,
      d.kind,
      d.unit,
      d.original[0],
      d.original[1],
      d.mm?.[0],
      d.mm?.[1],
      d.mark,
      c.pages.join(' '),
      c.sheets.join(' '),
      book,
      'Historical example only',
    ]);
  }
}
csv('anthropometry.csv', body);
csv('design.csv', design);
const coverage = [
  [
    'sheet',
    'title_fa',
    'title_en',
    'metrics',
    'percentile_values',
    'cases',
    'design_dimensions',
    'linked_ids',
  ],
];
const counts = {};
for (const [code, label] of Object.entries(sheets)) {
  const here = (m) => m.sheets.includes(code);
  const ms = metrics.filter(here),
    cs = cases.filter(here);
  const n = ms.reduce((a, m) => a + m.samples.length * m.percentiles.length, 0);
  const k = cs.reduce((a, c) => a + c.dimensions.length, 0);
  coverage.push([
    code,
    label.fa,
    label.en,
    ms.length,
    n,
    cs.length,
    k,
    all
      .filter(here)
      .map((m) => m.id)
      .join(' '),
  ]);
  if (n + k) counts[code] = ms.length + cs.length;
}
csv('coverage.csv', coverage);
files.set(
  'links.js',
  '// Generated by scripts/panero.cjs from reference.json\nexport const bookLinks = ' +
    JSON.stringify(counts, null, 2) +
    ';\n',
);
// Embed the data so the catalogue also opens with file:// and no running server.
const pattern = /(<script id="book" type="application\/json">)[\s\S]*?(<\/script>)/;
const html = read('index.html');
assert(pattern.test(html));
files.set(
  'index.html',
  html.replace(
    pattern,
    (_, start, end) => start + JSON.stringify(data).replaceAll('<', '\\u003c') + end,
  ),
);
for (const [name, content] of files) {
  if (checking)
    assert(
      read(name).replace(/\r\n/g, '\n') === content.replace(/\r\n/g, '\n'),
      name + ' is stale. Run node scripts/panero.cjs',
    );
  else fs.writeFileSync(path.join(root, name), content);
}
console.log(
  JSON.stringify({
    metrics: metrics.length,
    percentileValues: body.length - 1,
    cases: cases.length,
    designDimensions: design.length - 1,
    sheetsLinked: Object.keys(counts).length,
    unlinked: Object.keys(sheets).filter((s) => !counts[s]),
  }),
);
