import {
  $,
  en,
  tr,
  language,
  translate,
  number,
  leaves,
  button,
  element,
  normalize,
  metricKey,
  metrics,
  saved,
  tasks,
} from './catalog.js';
import { byId } from './categories.js';
import { icons } from './icons.js';

const categories = [...byId.values()].filter((item) => item.depth > 0);
const names = {
  all: ['همهٔ برگ‌ها', 'All sheets'],
  quant: ['اندازه‌ها', 'Measurements'],
  guide: ['راهنماها', 'Guides'],
  saved: ['نشان‌شده‌ها', 'Saved'],
  1: ['محصول', 'Product'],
  2: ['فضا و مکان', 'Space & place'],
};
const aliases = {
  '01B': 'کودک کودکان بچه رشد قد کودک سن کودک child children growth height',
  '02A': 'نشستن صندلی chair sitting',
  '02B': 'میزتحریر میزکار desk',
  '03B': 'صندلی چرخدار معلول wheelchair',
  '07B': 'کامپیوتر لپ تاپ computer laptop',
  '09B': 'روشنایی نورپردازی light lighting vision',
  '10A': 'چرخش سر joint flexibility',
  '13B': 'توالت سرویس بهداشتی toilet',
  '15A': 'مانیتور صفحه نمایش monitor',
};

const everydayNames = {
  'Waist Circumference': 'دور کمر',
  'Neck Circumference': 'دور گردن',
  'Head Circumference': 'دور سر',
  'Wrist Circumference': 'دور مچ دست',
  'Flexed Arm Circumference': 'دور بازو',
  'Flexed Forearm Circumference': 'دور ساعد',
  'Standing Stature': 'قد انسان قد بزرگسال height',
  'Arm Span': 'فاصله دو دست طول دو دست',
};
function match(text, query) {
  const input = normalize(text);
  if (input === normalize(query)) return 3;
  if (input.includes(normalize(query))) return 2;
  return query.split(/\s+/).every((word) => input.includes(normalize(word))) ? 1 : 0;
}

// Return matching rows, not just parent sheets. All source populations are indexed.
export function findResults(query, filter) {
  const path = byId.get(filter);
  const allowed = (leaf) =>
    filter === 'saved'
      ? saved.has(leaf.code)
      : path
        ? path.sheets.includes(leaf.code)
        : filter === 'quant'
          ? leaf.kind !== 'guide'
          : filter === 'guide'
            ? leaf.kind === 'guide'
            : true;
  const results = [];
  const add = (leaf, title, info, options = {}, score = 0) => {
    results.push({ code: leaf.code, title, info, options, score });
  };
  for (const leaf of leaves.filter(allowed)) {
    const { code, name, guides } = leaf;
    const title = translate(name);
    const kind =
      leaf.kind === 'guide'
        ? tr('راهنمای طراحی', 'Design guide')
        : tr('اندازه‌های بدن', 'Body dimensions');
    if (!query) {
      add(leaf, title, kind);
      continue;
    }
    const direct = Math.max(
      match(code, query),
      match(code[2] + code.slice(0, 2), query),
      match(name, query),
      match(window.ATLAS_EN[name], query),
    );
    if (direct || match(aliases[code] || '', query)) add(leaf, title, kind, {}, direct * 10 + 1);
    for (const [id, fa, eng, target, key, extra] of tasks) {
      if (code !== target) continue;
      const score = Math.max(match(fa, query), match(eng, query), match(extra, query));
      if (!score) continue;
      const row = metrics(leaf).find((label) => metricKey(label) === key);
      add(
        leaf,
        tr(fa, eng),
        tr('اندازهٔ مرتبط', 'Related measurement') + ' · ' + translate(row),
        { key, task: id },
        score * 11,
      );
    }
    for (const label of metrics(leaf)) {
      const key = metricKey(label);
      const score = Math.max(
        match(label, query),
        match(key, query),
        match(everydayNames[key] || '', query),
      );
      if (score) add(leaf, translate(label), title, { key }, score * 10);
    }
    guides?.forEach(([topic], index) => {
      const score = Math.max(match(topic, query), match(window.ATLAS_EN[topic], query));
      if (score) add(leaf, translate(topic), title, { topic: index }, score * 10);
    });
  }
  return results.sort((a, b) => b.score - a.score);
}

export function setupFinder(openSheet) {
  const modal = $('#finder'),
    query = $('#query'),
    results = $('#results'),
    facets = $('#facets');
  let filter = 'all';
  function render() {
    const path = byId.get(filter);
    const root = filter.split('.')[0];
    const group = path && path.depth > 0 ? path[language()] : tr(...names[filter]);
    $('#finder-title').textContent = group;
    query.placeholder =
      filter === 'all' || path?.depth === 0
        ? tr('جست‌وجو در ۳۰ برگ، مثلاً ارتفاع صندلی', 'Search 30 sheets, e.g. seat height')
        : tr('جست‌وجو در این بخش', 'Search in this section');
    query.setAttribute('aria-label', query.placeholder);
    for (const btn of facets.children)
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === root));
    results.replaceChildren();
    const term = query.value.trim();
    if (path && !path.depth && !term) {
      $('#matches').textContent = tr('موضوع طراحی را انتخاب کنید.', 'Choose a design task.');
      for (const item of categories.filter((node) => node.id.startsWith(root + '.'))) {
        const tile = button(null, () => choose(item.id), 'category');
        const image = element('img');
        image.src = 'cube-icons-v3/' + item.id + '.png';
        image.alt = '';
        const label = element('span', item[language()]);
        label.append(element('small', number(item.sheets.length) + tr(' برگ مرتبط', ' related sheets')));
        tile.append(image, label, arrow());
        results.append(tile);
      }
    } else {
      const matches = findResults(term, filter);
      const count = $('#matches');
      count.textContent = number(matches.length) + tr(' نتیجه', ' results');
      if (path?.depth > 0)
        count.append(button(tr('بازگشت به موضوع‌ها', 'Back to topics'), () => choose(root)));
      for (const row of matches) {
        const result = button(
          null,
          () => {
            modal.close();
            openSheet(row.code, { ...row.options, path: path?.depth > 0 ? filter : null });
          },
          'result',
        );
        const label = element('span', row.title);
        label.append(element('small', row.info));
        result.append(element('bdi', row.code), label, arrow());
        results.append(result);
      }
      if (!matches.length) {
        results.append(
          element(
            'p',
            filter === 'saved' && !term
              ? tr(
                  'برای ذخیرهٔ یک برگ، بالای آن روی نشان بزنید.',
                  'Use the bookmark at the top of a sheet to save it.',
                )
              : tr(
                  'نتیجه‌ای پیدا نشد. نام کوتاه‌تر یا کد برگ را امتحان کنید.',
                  'No results. Try a shorter name or a sheet code.',
                ),
          ),
        );
        results.append(
          button(tr('نمایش همهٔ برگ‌ها', 'Show all sheets'), () => choose('all'), 'result'),
        );
      }
    }
    icons(results);
    results.scrollTop = 0;
  }
  function arrow() {
    const icon = element('i');
    icon.dataset.icon = 'arrow';
    return icon;
  }
  function choose(next) {
    filter = byId.has(next) || Object.hasOwn(names, next) ? next : 'all';
    query.value = '';
    facets.replaceChildren(
      ...['all', 'quant', 'guide', '1', '2', 'saved'].map((key) => {
        const b = button(tr(...names[key]), () => choose(key));
        b.dataset.filter = key;
        return b;
      }),
    );
    render();
    if (!modal.open) modal.showModal();
    if (matchMedia('(pointer:fine)').matches) query.focus();
    else $('#close').focus({ preventScroll: true });
  }
  query.addEventListener('input', () => {
    if (filter === '1' || filter === '2') filter = 'all';
    render();
  });
  modal.addEventListener('keydown', (event) => {
    const buttons = [...results.querySelectorAll('button')];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === 'Enter' && event.target === query && !event.isComposing) {
      event.preventDefault();
      buttons[0]?.click();
    }
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const next = index + (event.key === 'ArrowDown' ? 1 : -1);
      (buttons[next] || query).focus();
    }
  });
  $('#close').onclick = () => modal.close();
  modal.addEventListener('click', (event) => {
    const r = modal.getBoundingClientRect();
    if (
      event.target === modal &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    )
      modal.close();
  });
  return choose;
}
