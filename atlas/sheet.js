import {
  $,
  tr,
  translate,
  number,
  sources,
  cards,
  sheets,
  tasks,
  metricKey,
  resolveSource,
  emit,
  element,
  button,
  language,
} from './catalog.js';
import { byId } from './categories.js';
import { bookLinks } from '../panero/links.js';

export const sourceLabels = {
  ansur: ['آمریکا · ANSUR II', 'US · ANSUR II'],
  dined: ['هلند · DINED', 'Netherlands · DINED'],
  aist: ['ژاپن · AIST', 'Japan · AIST'],
  baua: ['آلمان · BAuA', 'Germany · BAuA'],
  iran: ['ایران · ۲۰۱۹', 'Iran · 2019'],
  iran2015: ['ایران · ۲۰۱۵', 'Iran · 2015'],
};
export const ageGroups = {
  4: ['۲۰ تا ۶۰ سال', '20–60 years'],
  1: ['۲۰ تا ۳۰ سال', '20–30 years'],
  2: ['۳۱ تا ۶۰ سال', '31–60 years'],
  3: ['۶۰ سال به بالا', '60+ years'],
};
export const units = ['mm', 'cm', 'in'];
export const preferences = {
  sample: 'female',
  source: 'ansur',
  percentile: 50,
  age: 9,
  ageGroup: '4',
  unit: 'mm',
};
try {
  const unit = sessionStorage.getItem('orbit-atlas-unit');
  if (units.includes(unit)) preferences.unit = unit;
} catch {}

function format(mm) {
  const { unit } = preferences;
  const value =
    unit === 'cm' ? (mm / 10).toFixed(1) : unit === 'in' ? (mm / 25.4).toFixed(2) : String(mm);
  return value + ' ' + unit;
}
window.orbitUnits = { format };

function populate(select, labels, value) {
  select.replaceChildren(...Object.entries(labels).map(([id, label]) => new Option(tr(...label), id)));
  select.value = value;
}
function nearest(values, value) {
  // For equal distances use the smaller of the two actual percentiles.
  return values.reduce((a, b) => (Math.abs(a - value) <= Math.abs(b - value) ? a : b));
}
function steps(options, current, select, formatter) {
  const host = $('#steps');
  host.replaceChildren(
    ...options.map((value) => {
      const b = button(formatter(value), () => {
        select(value);
        host.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      });
      b.setAttribute('aria-pressed', String(value === current));
      return b;
    }),
  );
}

function row(name, mm, key) {
  const value = Number.isFinite(mm) ? format(mm) : '—';
  const li = element('li');
  li.dataset.measureKey = key;
  li.append(element('span', name), element('strong', value));
  $('#orbit-values').append(li);
  return { name, mm, key, value };
}
function renderReadings(leaf, state, change) {
  const { sample, ageGroup, unit } = preferences;
  const age = leaf.kind === 'age';
  const source = state.source;
  const data = leaf.sources?.[source];
  const available = age ? leaf.ages : data.p;
  const requested = age ? preferences.age : preferences.percentile;
  const value = nearest(available, requested);
  const index = available.indexOf(value);

  $('#population').hidden = age;
  if (!age)
    populate(
      $('#source'),
      Object.fromEntries(Object.keys(leaf.sources).map((id) => [id, sourceLabels[id]])),
      source,
    );
  $('#orbit-age-wrap').hidden = !data?.ageValues;
  if (data?.ageValues) populate($('#orbit-dutch-age'), ageGroups, ageGroup);
  populate(
    $('#sample'),
    age
      ? { female: ['دختران', 'Girls'], male: ['پسران', 'Boys'] }
      : { female: ['زنان', 'Women'], male: ['مردان', 'Men'] },
    sample,
  );
  $('#unit').value = unit;
  $('#stop-label').textContent = age ? tr('سن به سال', 'Age in years') : tr('صدک', 'Percentile');
  steps(
    available,
    value,
    (next) => change(age ? 'age' : 'percentile', next),
    (n) => (age ? number(n) : 'P' + n),
  );
  const hint = $('#reading-hint');
  hint.textContent = age
    ? tr(
        'قد کودکان در پنج صدک، بر اساس داده‌های آمریکا (CDC).',
        'US child stature across five percentiles (CDC).',
      )
    : value !== requested
      ? tr(
          'این منبع صدک ' +
            number(requested) +
            ' را ندارد. صدک ' +
            number(value) +
            ' نمایش داده می‌شود.',
          'P' + requested + ' is unavailable. Showing P' + value + '.',
        )
      : tr(
          'برای دیدن محل اندازه‌گیری، یک ردیف را انتخاب کنید.',
          'Select a row to locate a measurement.',
        );
  const task = tasks.find(([id]) => id === state.task);
  if (task && value === requested)
    hint.textContent = tr(
      'اندازهٔ مرتبط با ' + task[1] + ' روی مدل مشخص است.',
      task[2] +
        ' is related to the highlighted body measurement. Product dimensions depend on your design.',
    );
  const detail = { sample, ageGroup, percentile: null, ageIndex: null, growth: null };
  if (age) {
    detail.ageIndex = index;
    detail.growth = { ages: leaf.ages, percent: leaf.percent, stature: leaf.values[sample], sample };
    detail.measurements = leaf.percent.map((p, i) =>
      row(tr('قد', 'Stature') + ' · P' + p, leaf.values[sample][index][i], 'Growth P' + p),
    );
  } else {
    const values = (data.ageValues?.[ageGroup] ?? data.values)[sample];
    state.percentile = value;
    detail.percentile = value;
    detail.measurements = data.metrics.map((name, i) =>
      row(translate(name), values[i][index], metricKey(name)),
    );
  }
  const caption = $('#orbit-caption');
  caption.textContent = translate(leaf.note);
  if (!age) {
    const note = element(
      'span',
      tr(
        sources[source][1],
        {
          ansur: 'ANSUR II percentiles describe a US Army sample.',
          dined: 'Estimates based on mean and standard deviation for Dutch adults.',
          aist: 'Tokyo students aged 19–29, 107 women and 110 men. This is a local sample.',
          baua: 'German scans from 2014–2019, ages 28–67. Weighted values rounded to 10 mm.',
          iran: 'Adults aged 20–64. Stature is survey-based. Other measurements are estimates.',
          iran2015: '3,720 Iranian workers. Table 2 reports only P5 and P95.',
        }[source],
      ),
    );
    note.className = 'sample-note';
    caption.append(note);
  }
  return detail;
}

function renderGuide(leaf, state, change) {
  const host = $('#topics');
  host.replaceChildren(
    ...leaf.guides.map(([name], index) => {
      const b = button(translate(name), () => {
        change('topic', index);
        host.children[index].focus({ preventScroll: true });
      });
      b.setAttribute('aria-pressed', String(index === state.topic));
      return b;
    }),
  );
  const [heading, copy] = leaf.guides[state.topic];
  const guide = $('#orbit-guide');
  guide.replaceChildren(element('h2', translate(heading)), element('p', translate(copy)));
  const note = leaf.refs
    ? tr(
        'نمونهٔ طراحی بر اساس پانرو و زلنیک. برای ضوابط جاری به منابع محلی رجوع کنید.',
        'Design example from Panero and Zelnik. Consult current local requirements.',
      )
    : tr(
        'این برگ راهنمای کیفی است و دادهٔ صدکی ندارد.',
        'This qualitative guide has no percentile data.',
      );
  $('#orbit-caption').textContent = note;
  if (leaf.refs) $('#orbit-caption').append(element('bdi', leaf.refs));
  // Lighting is an independent experiment, not the index of a study tip.
  return {
    sample: preferences.sample,
    measurements: [],
    guide: leaf.code === '09B' ? state.lamp : state.topic,
  };
}

export function createState(code, opts = {}) {
  const leaf = sheets.get(code);
  const source = resolveSource(leaf, preferences.source, opts.key);
  return {
    code,
    source,
    task: opts.task || null,
    path: byId.get(opts.path)?.sheets.includes(code) ? opts.path : null,
    topic: leaf.guides?.[opts.topic] ? Number(opts.topic) : 0,
    lamp: [0, 1, 2].includes(opts.lamp) ? opts.lamp : 0,
  };
}

function sheetButton(code, open, path) {
  const b = button(null, () => open(code, { path }));
  b.append(element('bdi', code), element('span', translate(sheets.get(code).name)));
  return b;
}

export function showSheet(state, open, change) {
  const leaf = sheets.get(state.code);
  const name = translate(leaf.name);
  const guide = leaf.kind === 'guide';
  const category = byId.get(state.path);
  const pair = cards.find((card) => card.leaves.includes(leaf)).leaves;
  $('#leaf-code').textContent = state.code;
  $('#parent').textContent = category?.[language()] ?? tr('همهٔ برگ‌ها', 'All sheets');
  $('#fig').textContent = 'FIG. ' + state.code;
  $('#orbit-title').textContent = name;
  document.title = name + ' | ' + tr('اطلس بدن', 'Body Atlas');
  $('#orbit-leaves').replaceChildren(
    ...pair.map((item) => {
      const b = sheetButton(item.code, open, category?.id);
      b.setAttribute('aria-pressed', String(item === leaf));
      b.disabled = item === leaf;
      return b;
    }),
  );
  $('#topics').hidden = $('#orbit-guide').hidden = !guide;
  $('#orbit-values').hidden = $('#data-controls').hidden = guide;
  $('#orbit-values').replaceChildren();
  const book = $('#book-link');
  const count = bookLinks[state.code];
  book.hidden = !count;
  if (count) {
    const params = new URLSearchParams({
      sheet: state.code,
      lang: language(),
      unit: preferences.unit,
    });
    if (leaf.kind === 'age') {
      params.set('sex', preferences.sample);
      params.set('fromAge', preferences.age);
      if (preferences.age >= 6 && preferences.age <= 11) params.set('age', preferences.age);
    }
    book.href = 'panero/index.html?' + params;
    book.textContent = tr(
      number(count) + ' موضوع مرتبط از کتاب پانرو و زلنیک',
      'Panero & Zelnik · ' + count + (count === 1 ? ' related entry' : ' related entries'),
    );
  }
  $('#related').replaceChildren();
  if (category) {
    const extra = category.sheets.filter((code) => !pair.some((s) => s.code === code));
    $('#related').append(
      element('h2', tr('برگ‌های مرتبط', 'Related sheets')),
      ...extra.map((code) => sheetButton(code, open, state.path)),
    );
  }

  if (!guide) $('#topics').replaceChildren();
  const detail = guide ? renderGuide(leaf, state, change) : renderReadings(leaf, state, change);
  emit('sheet', {
    code: state.code,
    name,
    kind: leaf.kind,
    source: state.source,
    guide: null,
    ...detail,
  });
}
