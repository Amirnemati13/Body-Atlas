export const $ = (selector) => document.querySelector(selector);
export const en = () => window.atlasLanguage.current === 'en';
export const tr = (fa, eng) => (en() ? eng : fa);
export const translate = (label) => (en() ? window.ATLAS_EN[label] || label : label);
export const number = (value) => Number(value).toLocaleString(en() ? 'en' : 'fa');
export const emit = (name, detail) => window.dispatchEvent(new CustomEvent('atlas:' + name, { detail }));

export const { cards, sources } = window.ORBIT_ATLAS_DATA;
export const leaves = cards.flatMap((card) => card.leaves);
export const sheets = new Map(leaves.map((leaf) => [leaf.code, leaf]));
export const metricKey = (name) => window.ATLAS_EN[name] || name;
export const language = () => window.atlasLanguage.current;
export function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  return el;
}
export function button(label, action, className) {
  const el = element('button', label, className);
  el.type = 'button';
  el.onclick = action;
  return el;
}

const storageKey = 'body-atlas-bookmarks';
export const saved = new Set();
try {
  for (const code of JSON.parse(localStorage.getItem(storageKey) || '[]')) {
    if (sheets.has(code)) saved.add(code);
  }
} catch {}

export function toggleSaved(code) {
  if (saved.has(code)) saved.delete(code);
  else saved.add(code);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    return false;
  }
  return true;
}

// Search common design questions alongside source terminology. No body
// measurement here is a recommended dimension for a finished product.
export const tasks = [
  [
    'seat',
    'ارتفاع صندلی',
    'Seat height',
    '02A',
    'Popliteal Height',
    'ارتفاع نشیمن ارتفاع نشیمنگاه chair height',
  ],
  ['depth', 'عمق صندلی', 'Seat depth', '02A', 'Buttock–Popliteal Length', 'عمق نشیمن chair depth'],
  ['width', 'عرض صندلی', 'Seat width', '02A', 'Seated Hip Breadth', 'پهنای صندلی عرض نشیمن chair width'],
  [
    'clearance',
    'فضای زیر میز',
    'Desk clearance',
    '02B',
    'Seated Knee Height',
    'جای زانو فاصله زانو زیر میز knee clearance',
  ],
  [
    'monitor',
    'ارتفاع مانیتور',
    'Monitor height',
    '07B',
    'Seated Eye Height',
    'ارتفاع صفحه نمایش نمایشگر screen height',
  ],
  [
    'table',
    'ارتفاع میز کار',
    'Worktop height',
    '07A',
    'Standing Elbow Height',
    'میز ایستاده کانتر desk height',
  ],
  [
    'reach',
    'ارتفاع قفسه',
    'Shelf reach',
    '07B',
    'Seated Overhead Reach',
    'دسترسی قفسه نشسته shelf height',
  ],
];
export function normalize(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/ي|ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064b-\u065f\u200c\u200d\s\p{P}]/gu, '');
}
export const metrics = (leaf) => [
  ...new Set(Object.values(leaf.sources || {}).flatMap((source) => source.metrics)),
];
export function resolveSource(leaf, requested, key) {
  if (leaf.kind !== 'quant') return leaf.kind === 'age' ? 'cdc' : null;
  const choices = Object.keys(leaf.sources);
  const available = key
    ? choices.filter((id) => leaf.sources[id].metrics.some((name) => metricKey(name) === key))
    : choices;
  if (available.includes(requested)) return requested;
  if (requested?.startsWith('iran')) {
    const other = available.find((id) => id.startsWith('iran'));
    if (other) return other;
  }
  return available[0] || choices[0];
}
