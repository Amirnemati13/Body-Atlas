import { setupDial } from './dial.js';
import { setupGeometry } from './proportion.js';
import { compare } from './compare.js';
import { icons } from './icons.js';
import {
  $,
  en,
  tr,
  language,
  sheets,
  emit,
  element,
  button,
  saved,
  toggleSaved,
  tasks,
} from './catalog.js';
import { setupFinder } from './finder.js';
import { showSheet, createState, preferences, units } from './sheet.js';

let current = null;
let mode = 'home';
let toastTimer;
const openFinder = setupFinder(openSheet);
const vit = $('#atlas-vit-orbit');
const social = $('#orbit-social-toggle');
const manual = () => window.atlasManualDimension;
icons();
setupGeometry();
setupDial(change);
$('#fig').after($('#orbit-measure-focus'));
$('#model-unit').onchange = (event) => change('unit', event.target.value);

const toolbar = $('#atlas-3d-toolbar');
// Pose files define their own camera direction for the first button.
const primaryView = toolbar.querySelector('[data-view=angle]');
function nameDefaultView() {
  const label = tr('نمای اصلی', 'Default view');
  if (primaryView.getAttribute('aria-label') !== label) primaryView.setAttribute('aria-label', label);
}
new MutationObserver(nameDefaultView).observe(primaryView, {
  attributes: true,
  attributeFilter: ['aria-label'],
});
nameDefaultView();
$('.figure-tools').prepend(toolbar);
function placeTools() {
  const panel = $('.atlas-dimension-panel');
  if (panel && innerWidth > 720) $('.elevation').append(panel);
}
placeTools();
matchMedia('(max-width:720px)').addEventListener('change', placeTools);
$('#comparison .icon').onclick = () => $('#comparison').close();
$('#compare').onclick = () =>
  compare(current, (choice) => {
    if (choice.source) {
      preferences.source = choice.source;
      preferences.percentile = choice.percentile;
    } else preferences.age = choice.age;
    openSheet(current.code, { key: choice.key, path: current.path });
  });

function notify(text) {
  const notice = $('#notice');
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (notice.hidden = true), 2900);
}
function menu(show) {
  $('#nav').classList.toggle('open', show);
  $('#menu').setAttribute('aria-expanded', String(show));
}
function updateLandmarks() {
  const { orbitYaw, orbitTilt, posePhase, orbitZoom } = vit.dataset;
  $('#landmarks').hidden = !(
    Math.abs(orbitYaw) < 0.8 &&
    Math.abs(orbitTilt) < 0.8 &&
    +posePhase === 0 &&
    +orbitZoom === 1
  );
}
new MutationObserver(updateLandmarks).observe(vit, { attributes: true });
updateLandmarks();
$('#straighten').onclick = () => {
  vit.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
  if ($('#atlas-vit-pose').getAttribute('aria-pressed') === 'true') $('#atlas-vit-pose').click();
};
new MutationObserver(() => {
  if (!$('#orbit-poses').classList.contains('atlas-3d-ready') && manual()?.isActive())
    manual().enable(false);
}).observe($('#orbit-poses'), { attributes: true, attributeFilter: ['class'] });

function savedButton() {
  if (!current) return;
  const isSaved = saved.has(current.code);
  const label = isSaved ? tr('حذف نشان', 'Remove bookmark') : tr('نشان کردن برگ', 'Save sheet');
  const control = $('#save');
  control.title = label;
  control.setAttribute('aria-label', label);
  control.setAttribute('aria-pressed', String(isSaved));
}
function languageUI() {
  document.documentElement.dir = en() ? 'ltr' : 'rtl';
  $('#language').lang = en() ? 'fa' : 'en';
  $('#language').textContent = en() ? 'فا' : 'EN';
  $('#language').setAttribute('aria-label', en() ? 'فارسی' : 'English');
  $('#refs').href = 'sources.html?lang=' + language();
  $('#query').dir = en() ? 'ltr' : 'rtl';
  for (const el of document.querySelectorAll('.icon[aria-label]'))
    el.title = el.getAttribute('aria-label');
  const shortcuts = [
    ['01A', 'اندازه‌های بدن', 'Body dimensions'],
    ['01B', 'رشد کودکان', 'Child growth'],
    ['07B', 'کار نشسته', 'Seated work'],
    ['09B', 'نور و رنگ', 'Light & color'],
  ];
  $('#shortcut-list').replaceChildren(
    ...shortcuts.map(([code, fa, english]) => {
      const b = button(null, () => openSheet(code));
      b.append(element('bdi', code), element('span', tr(fa, english)));
      return b;
    }),
  );
}

function setMode(next) {
  const previous = mode;
  mode = next;
  if (next !== 'sheet') current = null;
  menu(false);
  if ($('#finder').open) $('#finder').close();
  if (previous === 'social' && next !== 'social') emit('social', false);
  document.body.classList.toggle('orbit-idle', next === 'home');
  document.body.classList.toggle('orbit-social-mode', next === 'social');
  $('#home').hidden = next !== 'home';
  $('#orbit-readout').hidden = next !== 'sheet';
  $('#workspace-head').hidden = next === 'home';
  $('#save').hidden = next !== 'sheet';
  $('#workspace-head').classList.toggle('context', next === 'social');
  for (const selector of ['.home-link', '#orbit-social-toggle', '#nav [data-library=all]'])
    $(selector).removeAttribute('aria-current');
  $(
    next === 'home'
      ? '.home-link'
      : next === 'social'
        ? '#orbit-social-toggle'
        : '#nav [data-library=all]',
  ).setAttribute('aria-current', 'page');
  if (previous !== next) {
    if (previous === 'sheet' || next === 'home') emit('idle', true);
    if (next !== 'home') emit('idle', false);
    if (next === 'social') emit('social', true);
  }
  window.scrollTo(0, 0);
}
function draw() {
  if (mode === 'sheet') {
    $('#model-unit').value = preferences.unit;
    showSheet(current, openSheet, change);
    savedButton();
  } else if (mode === 'home') {
    $('#fig').textContent = 'FIG. 01';
    document.title = tr('اطلس بدن | مقیاس بدن', 'Body Atlas | Human scale');
  } else {
    $('#fig').textContent = 'GLOBE';
    $('#leaf-code').textContent = tr('داده‌های اجتماعی', 'Social data');
    document.title = tr('داده‌های اجتماعی | اطلس بدن', 'Social data | Body Atlas');
  }
}

// Every public link contains real data identifiers, never translated labels or DOM indices.
function urlForView() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  const q = url.searchParams;
  if (en()) q.set('lang', 'en');
  if (mode === 'social') {
    q.set('view', '10');
    const country = $('#social-country').value;
    const metric = $('#social-metric').value;
    if (country && metric) {
      q.set('country', country);
      q.set('metric', metric);
      q.set('chart', $('[data-social-chart][aria-pressed=true]').dataset.socialChart);
    } else {
      const pending = new URL(location.href).searchParams;
      for (const key of ['country', 'metric', 'chart'])
        if (pending.has(key)) q.set(key, pending.get(key));
    }
  }
  if (!current) return url;
  const { code, topic, lamp, path, source, task } = current;
  const leaf = sheets.get(code);
  q.set('view', code);
  if (path) q.set('path', path);
  if (leaf.kind === 'guide') {
    if (topic) q.set('topic', topic + 1);
    if (preferences.unit !== 'mm' && code !== '09B') q.set('unit', preferences.unit);
    if (lamp) q.set('lamp', lamp);
  } else {
    if (leaf.kind === 'quant') {
      q.set('source', source);
      q.set('p', current.percentile);
      if (source === 'dined') q.set('group', preferences.ageGroup);
    } else q.set('age', preferences.age);
    q.set('sample', preferences.sample);
    q.set('unit', preferences.unit);
    const pinned = $('[data-measure-pinned]');
    if (pinned) q.set('measure', pinned.dataset.measureKey);
    if (task && pinned && tasks.some((t) => t[0] === task && t[4] === pinned.dataset.measureKey))
      q.set('task', task);
  }
  return url;
}
function syncURL(push = false) {
  const url = urlForView();
  if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](null, '', url);
}
function openSheet(code, options = {}, push = true) {
  if (!sheets.has(code)) return false;
  if (manual()?.isActive()) manual().enable(false);
  setMode('sheet');
  current = createState(code, options);
  draw();
  if (options.key) window.atlasFocusMeasure(options.key);
  else {
    const pinned = $('[data-measure-pinned] button');
    if (pinned) pinned.click();
  }
  syncURL(push);
  return true;
}
function openMode(next, push = true) {
  setMode(next);
  draw();
  syncURL(push);
}
function change(key, value) {
  if (!current) return;
  if (['lamp', 'topic'].includes(key)) current[key] = value;
  else preferences[key] = value;
  if (key === 'source') {
    current.source = value;
    current.task = null;
  }
  if (key === 'unit') {
    try {
      sessionStorage.setItem('orbit-atlas-unit', value);
    } catch {}
  }
  draw();
  if (key === 'unit') emit('unit');
  syncURL();
}
function readLocation() {
  const q = new URL(location.href).searchParams;
  let view = (q.get('view') || '').toUpperCase();
  if (view === '10' || view === 'SOCIAL') return openMode('social', false);
  if (/^\d{2}$/.test(view)) view += 'A';
  if (/^[AB]\d{2}$/.test(view)) view = view.slice(1) + view[0];
  if (!sheets.has(view)) {
    openMode('home', false);
    if (q.get('shared') === '1') openFinder('all');
    return;
  }
  const leaf = sheets.get(view);
  if (leaf.sources && Object.hasOwn(leaf.sources, q.get('source'))) preferences.source = q.get('source');
  if (['male', 'female'].includes(q.get('sample'))) preferences.sample = q.get('sample');
  if (units.includes(q.get('unit'))) preferences.unit = q.get('unit');
  if (['1', '2', '3', '4'].includes(q.get('group'))) preferences.ageGroup = q.get('group');
  if (leaf.ages?.includes(+q.get('age'))) preferences.age = +q.get('age');
  if (+q.get('p') > 0 && +q.get('p') <= 100) preferences.percentile = +q.get('p');
  openSheet(
    view,
    {
      topic: Number(q.get('topic')) - 1,
      lamp: Number(q.get('lamp')),
      path: q.get('path'),
      key: q.get('measure'),
      task: q.get('task'),
    },
    false,
  );
}
window.addEventListener('popstate', () => {
  const lang = new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'fa';
  readLocation();
  window.atlasLanguage.choose(lang);
});
window.addEventListener('atlas:country', () => {
  if (mode === 'social') syncURL();
});
window.addEventListener('atlas:light-select', (e) => change('lamp', e.detail));
window.addEventListener('atlas:language', () => {
  languageUI();
  draw();
  syncURL();
});
for (const [selector, key] of Object.entries({
  '#source': 'source',
  '#sample': 'sample',
  '#orbit-dutch-age': 'ageGroup',
  '#unit': 'unit',
})) {
  $(selector).onchange = (event) => change(key, event.target.value);
}
$('#language').onclick = () => window.atlasLanguage.choose(en() ? 'fa' : 'en');
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
$('#parent').onclick = () => openFinder(current?.path || 'all');
social.onclick = () => openMode(mode === 'social' ? 'home' : 'social');
const showMap = () => {
  if (mode !== 'home') return;
  openMode('social');
  $('#earth').focus({ preventScroll: true });
};
$('#open-map').onclick = showMap;
window.addEventListener('atlas:globe-open', showMap);
$('#save').onclick = () => {
  const persisted = toggleSaved(current.code);
  savedButton();
  notify(
    !persisted
      ? tr('ذخیره فقط در این صفحه ممکن است.', 'Saved only until reload.')
      : saved.has(current.code)
        ? tr('به نشان‌شده‌ها اضافه شد.', 'Sheet saved.')
        : tr('نشان حذف شد.', 'Bookmark removed.'),
  );
};
$('#share').onclick = async () => {
  syncURL();
  try {
    await navigator.clipboard.writeText(location.href);
    notify(tr('پیوند کپی شد.', 'Link copied.'));
  } catch {
    window.prompt(tr('پیوند این صفحه را کپی کنید.', 'Copy this link.'), location.href);
  }
};

document.addEventListener('click', (event) => {
  const target = event.target.closest('a,button');
  if (!event.target.closest('#menu')) menu(false);
  if (!target || event.defaultPrevented || event.ctrlKey || event.metaKey) return;
  const data = target.dataset;
  if (target.hasAttribute('data-home')) {
    event.preventDefault();
    openMode('home');
  } else if (data.library || data.path) openFinder(data.library || data.path);
  else if (data.find) {
    const [task, , , code, key] = tasks.find((item) => item[0] === data.find);
    openSheet(code, { task, key });
  } else if (data.cohort) {
    preferences.sample = data.cohort;
    openSheet('01A');
  } else if (data.sheet) {
    const key = {
      head: 'Head Length',
      shoulder: 'Shoulder Height',
      hand: 'Hand Length',
      knee: 'Popliteal Height',
    }[target.className];
    openSheet(data.sheet, { key });
  } else if (event.isTrusted && target.closest('#orbit-values') && current) {
    if (current.task) {
      current.task = null;
      $('#reading-hint').textContent = tr(
        'برای دیدن محل اندازه‌گیری، یک ردیف را انتخاب کنید.',
        'Select a row to locate a measurement.',
      );
    }
    syncURL();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || $('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey)
    return;
  if (event.key === 'Escape') {
    if ($('#nav').classList.contains('open')) menu(false);
    else if (mode !== 'home') openMode('home');
  } else if (event.key === '/' && !event.target.matches('input,select,textarea')) {
    event.preventDefault();
    openFinder('all');
  }
});
window.atlasOpenSheet = openSheet;
window.atlasOpenSocial = () => openMode('social');
languageUI();
readLocation();
