import { $, tr, language, button } from './catalog.js';

// Coordinates are in grid units, as on the original 34 × 21 drafting board.
// Each arc joins the outside corner of one square to the next one.
const squares = [
  [13, 0, 21, 13, 21],
  [0, 8, 13, 0, 8],
  [0, 0, 8, 8, 0],
  [8, 0, 5, 13, 5],
  [10, 5, 3, 10, 8],
  [8, 6, 2, 8, 6],
  [8, 5, 1, 9, 5],
  [9, 5, 1, 10, 6],
];
const svgNS = 'http://www.w3.org/2000/svg';
function draw(parent, tag, attributes, label) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  if (label != null) el.textContent = label;
  parent.append(el);
  return el;
}
function spiral(first = 0) {
  const [, , , x, y] = squares[first - 1] ?? [0, 0, 0, 34, 0];
  return (
    'M' +
    10 * x +
    ' ' +
    10 * y +
    squares
      .slice(first)
      .map(
        ([, , side, endX, endY]) =>
          'A' + side * 10 + ' ' + side * 10 + ' 0 0 1 ' + endX * 10 + ' ' + endY * 10,
      )
      .join('')
  );
}

function board() {
  const ruler = $('.rulers');
  for (const horizontal of [true, false]) {
    const max = horizontal ? 34 : 21;
    let path = '';
    for (let n = 0; n <= max; n++) {
      const major = n % 5 === 0 || n === max;
      const tick = major ? 2.3 : 1;
      path += horizontal ? 'M' + n * 10 + ' 0v' + tick : 'M0 ' + n * 10 + 'h' + tick;
      if (major && (horizontal || (n !== 0 && n !== max))) {
        draw(
          ruler,
          'text',
          {
            x: horizontal ? n * 10 : -2.4,
            y: horizontal ? -2.5 : n * 10 + 1,
            'text-anchor': horizontal ? 'middle' : 'end',
          },
          n,
        );
      }
    }
    draw(ruler, 'path', { d: path });
  }
  for (const [x, y, side] of squares)
    draw($('.division'), 'rect', { x: x * 10, y: y * 10, width: side * 10, height: side * 10 });
  for (const node of document.querySelectorAll('.fibonacci .spiral,.fibonacci .tracer'))
    node.setAttribute('d', spiral());
}

// Project the pointer into board units. The lines indicate layout coordinates,
// so keep them off the anatomical viewer and the map while those controls are in use.
function rulerCursor() {
  const scene = $('.scene');
  const sheet = $('.fibonacci');
  const guide = draw(sheet, 'path', { class: 'ruler-cursor' });
  const pointer = matchMedia(
    '(hover:hover) and (pointer:fine) and (min-width:801px) and (prefers-reduced-motion:no-preference)',
  );
  const clear = () => guide.removeAttribute('d');
  scene.addEventListener('pointerleave', clear);
  pointer.addEventListener('change', clear);
  scene.addEventListener('pointermove', (event) => {
    if (
      !pointer.matches ||
      !document.body.classList.contains('orbit-idle') ||
      event.buttons ||
      event.target.closest('button,a,#earth,#atlas-vit-orbit,dialog')
    )
      return clear();
    const bounds = sheet.getBoundingClientRect();
    if (!bounds.width) return clear();
    const x = (340 * (event.clientX - bounds.left)) / bounds.width;
    const y = (210 * (event.clientY - bounds.top)) / bounds.height;
    if (x < 0 || x > 340 || y < 0 || y > 210) return clear();
    guide.setAttribute('d', 'M' + x + ' 0V' + y + 'H0');
  });
  window.addEventListener('atlas:idle', clear);
}

export function setupGeometry() {
  board();
  rulerCursor();
  const open = $('#ratio-toggle');
  const dialog = $('#geometry');
  const plate = $('.squares');
  const series = $('#series');
  const readout = $('#ratio-readout');
  const chart = squares.map(([x, y, side]) => {
    const node = draw(plate, 'g', {});
    draw(node, 'rect', { x: x * 10, y: y * 10, width: side * 10, height: side * 10 });
    draw(
      node,
      'text',
      { x: (x + side / 2) * 10, y: (y + side / 2) * 10, 'font-size': Math.min(side * 4.2, 17) },
      side,
    );
    return node;
  });
  let first = 0;
  const steps = squares.map(([, , side], i) => {
    const b = button(String(side), () => select(i));
    series.prepend(b);
    return b;
  });
  function select(i) {
    first = i;
    const n = squares[i][2];
    const longer = n + (squares[i + 1]?.[2] || 0);
    for (let j = 0; j < chart.length; j++) {
      chart[j].classList.toggle('included', j >= i);
      chart[j].classList.toggle('newest', j === i);
      steps[j].setAttribute('aria-pressed', String(j === i));
    }
    $('.arc-path').setAttribute('d', spiral(i));
    readout.textContent =
      longer + ' ÷ ' + n + ((longer * 1e6) % n ? ' ≈ ' : ' = ') + (longer / n).toFixed(6);
  }
  function labels() {
    steps.forEach((step, i) =>
      step.setAttribute(
        'aria-label',
        tr('مربع شمارهٔ ', 'Square ') + (steps.length - i) + ' · ' + step.textContent,
      ),
    );
    $('#home-book').href = 'panero/index.html?lang=' + language();
    $('#open-map').title = tr(
      'انتخاب کشور و مشاهدهٔ داده‌های اجتماعی',
      'Choose a country to explore social data',
    );
    for (const b of document.querySelectorAll('[data-cohort]')) {
      b.title =
        b.dataset.cohort === 'female'
          ? tr('اندازه‌های بدن زنان', 'Women’s body measurements')
          : tr('اندازه‌های بدن مردان', 'Men’s body measurements');
      b.setAttribute('aria-label', b.title);
    }
  }
  series.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    let i = first + (e.key === 'ArrowRight' ? -1 : 1);
    if (e.key === 'Home') i = steps.length - 1;
    if (e.key === 'End') i = 0;
    select(Math.max(0, Math.min(i, steps.length - 1)));
    steps[first].focus();
  };
  open.onclick = () => {
    select(0);
    dialog.showModal();
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  });
  labels();
  window.addEventListener('atlas:language', labels);
  setupFocus();
}

// Reuse the current WebGL canvas so a closer view keeps the same orbit and pose.
function setupFocus() {
  const focus = $('#focus-body');
  const viewer = document.createElement('dialog');
  const elevation = $('.elevation');
  const anchor = document.createComment('Model in its original column');
  elevation.before(anchor);
  viewer.id = 'body-view';
  document.body.append(viewer);
  function label() {
    const title = viewer.open
      ? tr('کوچک‌نمایی مدل', 'Exit expanded view')
      : tr('بزرگ‌نمایی مدل', 'Expand model');
    focus.title = title;
    focus.setAttribute('aria-label', title);
    focus.setAttribute('aria-pressed', String(viewer.open));
    viewer.setAttribute('aria-label', tr('بررسی مدل بدن', 'Inspect the figure'));
  }
  focus.onclick = () => {
    if (viewer.open) return viewer.close();
    viewer.append(elevation);
    viewer.showModal();
    label();
    focus.focus({ preventScroll: true });
  };
  viewer.onclose = () => {
    anchor.after(elevation);
    label();
    if (document.body.classList.contains('orbit-idle')) focus.focus({ preventScroll: true });
  };
  viewer.addEventListener('click', (event) => {
    if (event.target.closest('[data-sheet]') || event.target === viewer) viewer.close();
  });
  window.addEventListener('atlas:idle', () => {
    if (viewer.open) viewer.close();
  });
  window.addEventListener('atlas:language', label);
  label();
}
