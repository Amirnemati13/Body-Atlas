import { $, tr, number, sheets } from './catalog.js';

// The map occupies the inner 76% of this dial. All its pins and drag gestures
// stay available through the hole inside the 270° arc.
const limit = 135;
const angleAt = (i, count) => (count <= 1 ? 0 : limit * ((2 * i) / (count - 1) - 1));
function point(angle, radius) {
  const a = (angle * Math.PI) / 180;
  return [(100 + radius * Math.sin(a)).toFixed(2), (100 - radius * Math.cos(a)).toFixed(2)].join(' ');
}
function arc(end) {
  if (end <= -limit) return '';
  return `M${point(-limit, 88)} A88 88 0 ${end > 45 ? 1 : 0} 1 ${point(end, 88)}`;
}
function ticks(count) {
  const divisions = (count - 1) * 8;
  return Array.from({ length: divisions + 1 }, (_, i) => {
    const a = angleAt(i, divisions + 1);
    return `M${point(a, i % 8 ? 94 : 81)} L${point(a, 98)}`;
  }).join(' ');
}

export function setupDial(change) {
  const topics = $('#topics');
  const group = document.createElement('div');
  group.className = 'topic-dial-group';
  topics.before(group);
  group.append(topics);
  group.hidden = true;

  const dial = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dial.setAttribute('class', 'sheet-dial');
  dial.setAttribute('viewBox', '0 0 200 200');
  dial.setAttribute('tabindex', '0');
  dial.setAttribute('role', 'slider');
  dial.setAttribute('dir', 'ltr');
  dial.innerHTML = `
    <title></title>
    <path class="dial-track" d="${arc(limit)}"/>
    <path class="dial-progress"/>
    <path class="dial-ticks"/>
    <g class="dial-marker">
      <circle cx="100" cy="12" r="9"/>
      <circle cx="100" cy="12" r="3.5"/>
    </g>
    <text x="100" text-anchor="middle" dominant-baseline="central"/>
    <path class="dial-touch" d="${arc(limit)}"/>
  `;
  const label = dial.querySelector('text');
  let values = [],
    index = 0,
    key,
    host,
    pointer;

  function refresh({ detail }) {
    const leaf = sheets.get(detail.code);
    const guide = leaf.kind === 'guide';
    const age = leaf.kind === 'age';
    const parent = guide ? group : $('#source-dial');
    group.hidden = !guide;
    if (!parent) return;
    // Keep the same SVG during a drag, even as the sheet redraws its buttons.
    if (parent !== dial.parentElement) parent.prepend(dial);
    host = guide ? topics : $('#steps');
    key = guide ? 'topic' : age ? 'age' : 'percentile';
    values = guide ? leaf.guides.map((_, i) => i) : age ? leaf.ages : leaf.sources[detail.source].p;
    // The lighting sheet has a separate lamp selector. Its pressed topic,
    // like the pressed age/percentile, is the source of truth for this control.
    index = Array.from(host.children).findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    if (dial.toggleAttribute('hidden', index < 0 || values.length < 2)) return;
    const name = guide ? tr('موضوع', 'Topic') : $('#stop-label').textContent;
    const current = values[index];
    const value = guide
      ? host.children[index].textContent
      : age
        ? number(current) + tr(' سال', ' years')
        : name + ' ' + number(current);
    const angle = angleAt(index, values.length);
    dial.setAttribute('aria-label', name);
    dial.setAttribute('aria-controls', guide ? 'orbit-guide' : 'orbit-values');
    dial.setAttribute('aria-valuemin', guide ? 1 : values[0]);
    dial.setAttribute('aria-valuemax', guide ? values.length : values.at(-1));
    dial.setAttribute('aria-valuenow', guide ? index + 1 : current);
    dial.setAttribute('aria-valuetext', value);
    dial.querySelector('title').textContent = tr(
      'برای انتخاب ' + name + ' نشانگر را بچرخانید یا از کلیدهای جهت استفاده کنید.',
      'Select ' + name.toLowerCase() + ' by dragging or using the arrow keys.',
    );
    dial.querySelector('.dial-ticks').setAttribute('d', ticks(values.length));
    dial.querySelector('.dial-progress').setAttribute('d', arc(angle));
    dial.querySelector('.dial-marker').setAttribute('transform', 'rotate(' + angle + ' 100 100)');
    label.setAttribute('y', guide ? 100 : 189);
    label.setAttribute('direction', age ? tr('rtl', 'ltr') : 'ltr');
    label.textContent = guide
      ? index + 1 + '/' + values.length
      : age
        ? number(current) + tr(' سال', ' yr')
        : 'P' + current;
  }
  function select(next) {
    if (next === index || next < 0 || next >= values.length) return;
    if (change) change(key, values[next]);
    else {
      host.children[next].click();
      dial.focus({ preventScroll: true });
    }
  }
  function seek(event) {
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) < rect.width * 0.15) return;
    const a = (Math.atan2(x, -y) * 180) / Math.PI;
    // Stop at the two ends of the scale rather than wrapping across the gap.
    if (event.type === 'pointermove' && Math.abs(a) > limit + 8) return;
    const clamped = Math.max(-limit, Math.min(limit, a));
    select(Math.round(((clamped + limit) / (limit * 2)) * (values.length - 1)));
  }
  dial.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || pointer != null) return;
    event.preventDefault();
    dial.focus({ preventScroll: true });
    pointer = event.pointerId;
    dial.setPointerCapture(pointer);
    seek(event);
  });
  dial.addEventListener('pointermove', (event) => {
    if (event.pointerId === pointer) seek(event);
  });
  dial.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId === pointer) pointer = null;
  });
  dial.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: values.length - 1,
    }[event.key];
    if (!Number.isInteger(step)) return;
    event.preventDefault();
    select(step);
  });
  let lastWheel = -Infinity;
  dial.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel < 90) return;
      lastWheel = event.timeStamp;
      select(index - Math.sign(event.deltaY));
    },
    { passive: false },
  );
  window.addEventListener('atlas:sheet', refresh);
}
