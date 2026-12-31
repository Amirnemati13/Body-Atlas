(() => {
  'use strict';

  const panel = document.getElementById('orbit-social');
  const map = document.getElementById('social-map-pins');
  const earth = document.getElementById('earth');
  const home = () => document.body.classList.contains('orbit-idle');
  const landmarks = ['IRN', 'USA', 'BRA', 'AUS', 'ZAF', 'JPN', 'GBR', 'IND', 'CAN', 'ARG'];
  const globeLabel = document.createElement('span');
  globeLabel.className = 'globe-label';
  globeLabel.hidden = true;
  globeLabel.setAttribute('aria-hidden', 'true');
  map.append(globeLabel);
  const find = (selector) => panel.querySelector(selector);
  const metricSelect = find('#social-metric');
  const status = find('#social-status');
  const plot = find('#social-plot');
  const chart = find('#social-chart');
  const tip = find('#social-tip');
  const tabs = [...panel.querySelectorAll('[data-social-chart]')];

  // Use a native, type-ahead selector as an equivalent to every pin, including
  // places in the source data that have no coordinates or share the same pixels.
  const countryField = document.createElement('label');
  countryField.innerHTML = '<span></span><select id="social-country"></select>';
  const countrySelect = countryField.querySelector('select');
  find('.social-filters').prepend(countryField);
  const unpin = document.createElement('button');
  unpin.type = 'button';
  unpin.className = 'social-country-lock';
  unpin.hidden = true;
  find('#social-place').after(unpin);

  let dataset;
  let loading;
  let active = false;
  let country = 'IRN';
  let pinned = false;
  let metricId = 'inflation';
  let chartType = 'line';
  let globe;
  let initialLongitude;
  let initialView;
  function updateLink() {
    window.dispatchEvent(new Event('atlas:country'));
  }
  const pins = new Map();

  const language = () => window.atlasLanguage.current;
  const tr = (fa, en) => (language() === 'en' ? en : fa);
  const formatYear = (year) => year.toLocaleString(language(), { useGrouping: false });
  const formatValue = (value) => value.toLocaleString(language(), { maximumFractionDigits: 2 });
  const placeName = (code) => dataset.countries[code][language()] || dataset.countries[code].en;
  const metric = () => dataset.metrics.find((item) => item.id === metricId);
  const series = (code) => metric().series[code] || [];
  const latest = (code) => series(code).at(-1);
  const measurement = (value) => formatValue(value) + ' ' + (metric()[tr('unitFa', 'unitEn')] || '');

  function read(point) {
    find('#social-value').textContent = point ? measurement(point[1]) : tr('بدون داده', 'No data');
    find('#social-date').textContent = point ? tr('سال ', 'Year ') + formatYear(point[0]) : '';
  }

  // The SVG and its pointer positions share this viewBox. Missing years are
  // dashed rather than filled in with estimated observations.
  const width = 360;
  const height = 228;
  let points = [];
  let cursor;
  let marker;
  let currentIndex = -1;

  function mark(tag, attrs, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    chart.append(node);
    return node;
  }

  function drawChart() {
    const rows = series(country);
    currentIndex = -1;
    points = [];
    chart.replaceChildren();
    tip.hidden = true;
    plot.hidden = !rows.length;
    find('.social-chart-tabs').hidden = !rows.length;
    find('#social-no-data')?.remove();
    if (!rows.length) {
      const message = document.createElement('p');
      message.id = 'social-no-data';
      message.textContent = tr(
        'برای این شاخص، کشور دیگری را انتخاب کنید.',
        'Choose another country for this indicator.',
      );
      plot.after(message);
      return;
    }

    const title = tr(
      'روند ' + metric().fa + ' در ' + placeName(country),
      metric().en + ' over time in ' + placeName(country),
    );
    chart.setAttribute('aria-label', title);
    plot.setAttribute(
      'aria-label',
      title +
        tr(
          '، با کلیدهای چپ و راست سال را تغییر دهید.',
          '. Use the left and right arrow keys to explore years.',
        ),
    );
    plot.setAttribute('role', 'group');
    plot.tabIndex = 0;
    mark('title', {}, title);

    const firstYear = rows[0][0];
    const lastYear = rows.at(-1)[0];
    const values = rows.map((point) => point[1]);
    const low = Math.min(0, ...values);
    const high = Math.max(0, ...values) || (low === 0 ? 1 : 0);
    const x = (year) =>
      lastYear === firstYear ? 200 : 64 + (272 * (year - firstYear)) / (lastYear - firstYear);
    const y = (value) => 188 - (162 * (value - low)) / (high - low);

    const middle = low < 0 && high > 0 ? 0 : (low + high) / 2;
    for (const value of [low, middle, high]) {
      const yPos = y(value);
      mark('line', {
        x1: 53,
        x2: 349,
        y1: yPos,
        y2: yPos,
        class: value === 0 ? 'social-zero' : 'social-gridline',
      });
      if (value === middle && (yPos < 42 || yPos > 172)) continue;
      mark('text', { x: 48, y: yPos + 4, 'text-anchor': 'end' }, formatValue(value));
    }
    const years = new Set([firstYear, lastYear]);
    if (lastYear - firstYear > 4) years.add(Math.round((firstYear + lastYear) / 2));
    for (const year of years)
      mark('text', { x: x(year), y: 211, 'text-anchor': 'middle' }, formatYear(year));

    points = rows.map(([year, value]) => ({ year, value, x: x(year), y: y(value) }));
    const barWidth = Math.min(17, 174 / Math.max(1, lastYear - firstYear));
    points.forEach((point, index) => {
      const last = index === points.length - 1;
      const highlight = last ? ' social-latest' : '';
      if (chartType === 'bar') {
        mark('rect', {
          x: point.x - barWidth / 2,
          y: Math.min(point.y, y(0)),
          width: barWidth,
          height: Math.max(1, Math.abs(point.y - y(0))),
          rx: 1.6,
          class: 'social-column' + highlight,
        });
      } else {
        const prev = points[index - 1];
        if (prev)
          mark('line', {
            x1: prev.x,
            y1: prev.y,
            x2: point.x,
            y2: point.y,
            class: point.year - prev.year > 1 ? 'social-trace social-gap' : 'social-trace',
          });
        mark('circle', {
          cx: point.x,
          cy: point.y,
          r: last ? 3.6 : 2.3,
          class: 'social-dot' + highlight,
        });
      }
    });
    cursor = mark('line', { class: 'social-guide', y1: 18, y2: 188, visibility: 'hidden' });
    marker = mark('circle', { class: 'social-hover-dot', r: 4.5, visibility: 'hidden' });
  }

  function showPoint(index) {
    const point = points[index];
    if (!point || currentIndex === index) return;
    currentIndex = index;
    cursor.setAttribute('x1', point.x);
    cursor.setAttribute('x2', point.x);
    cursor.setAttribute('visibility', 'visible');
    marker.setAttribute('cx', point.x);
    marker.setAttribute('cy', point.y);
    marker.setAttribute('visibility', 'visible');
    tip.textContent = formatYear(point.year) + ' · ' + measurement(point.value);
    tip.hidden = false;
    const box = chart.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half, Math.min(box.width - half, (box.width * point.x) / width)) + 'px';
    tip.style.top = Math.max(0, (box.height * point.y) / height - tip.offsetHeight - 10) + 'px';
    read([point.year, point.value]);
  }

  function clearPoint() {
    if (currentIndex < 0) return;
    currentIndex = -1;
    cursor.setAttribute('visibility', 'hidden');
    marker.setAttribute('visibility', 'hidden');
    tip.hidden = true;
    read(latest(country));
  }

  function inspectChart(event) {
    const box = chart.getBoundingClientRect();
    const x = ((event.clientX - box.left) * width) / box.width;
    if (x < 50 || x > 350) return clearPoint();
    const nearest = points.reduce(
      (best, point, index) => (Math.abs(x - point.x) < Math.abs(x - points[best].x) ? index : best),
      0,
    );
    showPoint(nearest);
  }

  plot.addEventListener('pointermove', inspectChart);
  plot.addEventListener('click', inspectChart);
  plot.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') clearPoint();
  });
  plot.addEventListener('blur', clearPoint);
  plot.addEventListener('keydown', (event) => {
    const last = points.length - 1;
    const index = currentIndex < 0 ? last : currentIndex;
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    showPoint(Math.max(0, Math.min(last, keys[event.key])));
  });

  function showCountry() {
    for (const [code, pin] of pins) {
      pin.classList.toggle('is-previewed', code === country);
      pin.classList.toggle('is-locked', code === country && pinned);
      pin.setAttribute('aria-pressed', String(code === country && pinned));
    }
    countrySelect.value = country;
    unpin.hidden = !pinned;
    find('#social-result').hidden = false;
    find('#social-place').textContent = placeName(country);
    read(latest(country));
    drawChart();
  }

  function createPin(code) {
    if (pins.has(code)) return;
    const { lat, lon } = dataset.countries[code];
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'social-pin';
    button.dataset.iso3 = code;
    button.hidden = true;
    // Avoid hundreds of keyboard stops. The native selector also covers
    // countries that are behind the globe and not currently visible.
    button.tabIndex = -1;
    map.append(button);
    pins.set(code, button);
  }

  const rad = Math.PI / 180;
  const visible = new Map();
  function positionPins() {
    if ((!active && !home()) || !dataset || !globe) return;
    globeLabel.hidden = true;
    visible.clear();
    for (const [code, pin] of pins) {
      if (!active && !landmarks.includes(code)) {
        pin.hidden = true;
        continue;
      }
      const { lat, lon } = dataset.countries[code];
      const position = window.projectAtlasLocation(lat, lon);
      pin.hidden = !position;
      if (pin.hidden) continue;
      visible.set(code, position);
      pin.style.left = position.x.toFixed(3) + '%';
      pin.style.top = position.y.toFixed(3) + '%';
    }
  }

  // Prefer the nearest projected centre when several marker hit areas overlap.
  // Latitude/longitude in this data identify points, not national borders.
  function nearest(event) {
    const target = event.target.closest('.social-pin')?.dataset.iso3;
    if (!event.detail && event.type === 'click') return target;
    const box = earth.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    let threshold = event.pointerType === 'touch' ? 15 : 10;
    let best = target;
    for (const [code, point] of visible) {
      const distance = Math.hypot(x - (point.x * box.width) / 100, y - (point.y * box.height) / 100);
      if (distance < threshold) {
        threshold = distance;
        best = code;
      }
    }
    return best;
  }
  function previewPoint(event) {
    if ((!active && !home()) || event.buttons || event.pointerType === 'touch') {
      globeLabel.hidden = true;
      return;
    }
    const code = nearest(event);
    if (!code) {
      globeLabel.hidden = true;
      return;
    }
    if (active && !pinned && country !== code) {
      country = code;
      showCountry();
    }
    const point = visible.get(code);
    globeLabel.textContent = pins.get(code).getAttribute('aria-label');
    globeLabel.hidden = false;
    const gap = (50 * globeLabel.offsetWidth) / earth.clientWidth;
    globeLabel.style.left = Math.max(gap, Math.min(100 - gap, point.x)) + '%';
    globeLabel.style.top = 'calc(' + point.y + '% - 14px)';
  }
  earth.addEventListener('pointermove', previewPoint);
  earth.addEventListener('pointerleave', () => {
    globeLabel.hidden = true;
  });
  earth.addEventListener('click', (event) => {
    if (!active && !home()) return;
    const code = nearest(event);
    if (code) {
      pinned = !active || !pinned || country !== code;
      country = code;
    }
    if (home()) {
      event.stopPropagation();
      window.dispatchEvent(new CustomEvent('atlas:globe-open', { detail: { country: code } }));
    } else if (code) {
      showCountry();
      updateLink();
    }
  });
  earth.addEventListener('keydown', (event) => {
    if (event.target !== earth || !home() || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) earth.click();
  });

  function centerCountry() {
    const { lon } = dataset.countries[country];
    if (Number.isFinite(lon)) window.aimAtlasGlobe?.(lon * rad);
  }

  function redraw() {
    const values = Object.values(metric().series)
      .map((rows) => rows.at(-1)?.[1])
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    const quantile = (p) => values[Math.round((values.length - 1) * p)] ?? 0;
    const low = quantile(0.05);
    const high = quantile(0.95);
    for (const [code, pin] of pins) {
      const row = latest(code);
      const ratio = row ? Math.max(0, Math.min(1, (row[1] - low) / (high - low || 1))) : 0;
      const color =
        'hsl(' + (193 - 30 * ratio) + ' ' + (32 + 38 * ratio) + '% ' + (45 + 25 * ratio) + '%)';
      pin.classList.toggle('is-missing', !row);
      pin.style.setProperty('--pin', row ? color : '#75838a');
      const label =
        placeName(code) +
        ' · ' +
        (row ? measurement(row[1]) + ' · ' + formatYear(row[0]) : tr('بدون داده', 'No data'));
      pin.removeAttribute('title');
      pin.setAttribute('aria-label', label);
    }
    find('#social-scale-low').textContent = formatValue(low);
    find('#social-scale-high').textContent = formatValue(high);
    find('.social-legend').title = tr(
      'طیف رنگ نقشه از صدک ۵ تا ۹۵ است.',
      'Map colors span the 5th to 95th percentiles.',
    );
    find('#social-note').textContent =
      tr(
        'با انتخاب نقطه روی نقشه، کشور را سنجاق کنید. رنگ هر نقطه آخرین مقدار ثبت‌شده را نشان می‌دهد. ',
        'Select a dot on the globe to pin its country. Colors show the latest available values. ',
      ) + (metric()[tr('noteFa', 'noteEn')] || '');
    showCountry();
    positionPins();
  }

  function sync() {
    earth.setAttribute(
      'aria-label',
      tr(
        'کره را بچرخانید و برای دیدن نمودار، یک نقطه را انتخاب کنید.',
        'Rotate the globe and select a dot to see its chart.',
      ),
    );
    panel.dir = tr('rtl', 'ltr');
    countryField.querySelector('span').textContent = tr('کشور یا منطقه', 'Country or territory');
    unpin.textContent = tr('برداشتن سنجاق ×', 'Unpin ×');
    countrySelect.disabled = metricSelect.disabled = !dataset;
    if (!dataset) {
      status.textContent = tr('در حال دریافت داده‌ها…', 'Loading data…');
      return;
    }
    status.replaceChildren();
    const names = Object.keys(dataset.countries).sort((a, b) =>
      placeName(a).localeCompare(placeName(b), language()),
    );
    countrySelect.replaceChildren(...names.map((code) => new Option(placeName(code), code)));
    metricSelect.replaceChildren(
      ...dataset.metrics.map((item) => new Option(item[language()], item.id)),
    );
    metricSelect.value = metricId;
    redraw();
  }

  async function loadData() {
    const response = await fetch('./orbit-social-data.json?v=12');
    if (!response.ok) throw new Error('Social data HTTP ' + response.status);
    const data = await response.json();
    if (!data.metrics?.length || !data.countries?.IRN) throw new Error('Invalid social dataset');
    if (data.countries.CHI) data.countries.CHI.fa ??= 'جزایر مانش';
    dataset = data;
    if (!metric()) metricId = dataset.metrics[0].id;
  }

  async function homePins() {
    if (!home()) return;
    earth.setAttribute(
      'aria-label',
      tr(
        'کرهٔ زمین، با کشیدن بچرخانید و با انتخاب یا کلید ورود، داده‌های اجتماعی را ببینید.',
        'Drag the globe to rotate. Click or press Enter to explore social data.',
      ),
    );
    if (!dataset) {
      if (navigator.connection?.saveData) return;
      loading ??= loadData();
      try {
        await loading;
      } catch {
        loading = null;
        return;
      }
    }
    if (!home()) return;
    globe = window.readAtlasGlobeView();
    for (const code of landmarks) {
      if (!dataset.countries[code]) continue;
      createPin(code);
      const pin = pins.get(code);
      if (!pin) continue;
      pin.classList.remove('is-previewed', 'is-locked', 'is-missing');
      pin.removeAttribute('aria-pressed');
      pin.setAttribute('aria-label', placeName(code));
    }
    map.hidden = false;
    positionPins();
  }

  async function openPanel() {
    if (!dataset) {
      sync();
      loading ??= loadData();
      try {
        await loading;
      } catch {
        loading = null;
        if (!active) return;
        status.textContent = tr('داده‌ها بارگیری نشدند. ', 'Could not load data. ');
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = tr('تلاش دوباره', 'Retry');
        retry.onclick = openPanel;
        status.append(retry);
        return;
      }
    }
    if (!active) return;
    Object.keys(dataset.countries).forEach(createPin);
    if (initialView) {
      const code = initialView.get('country');
      const indicator = initialView.get('metric');
      if (Object.hasOwn(dataset.countries, code)) {
        country = code;
        pinned = true;
      }
      if (dataset.metrics.some((m) => m.id === indicator)) metricId = indicator;
      if (initialView.has('chart')) chartType = initialView.get('chart') === 'bar' ? 'bar' : 'line';
      for (const tab of tabs)
        tab.setAttribute('aria-pressed', String(tab.dataset.socialChart === chartType));
      initialView = null;
    }
    sync();
    centerCountry();
    updateLink();
  }

  function unlock() {
    pinned = false;
    if (document.activeElement === unpin) countrySelect.focus();
    showCountry();
  }
  unpin.addEventListener('click', unlock);
  countrySelect.addEventListener('change', () => {
    country = countrySelect.value;
    pinned = true;
    showCountry();
    updateLink();
    centerCountry();
  });
  metricSelect.addEventListener('change', () => {
    metricId = metricSelect.value;
    redraw();
    updateLink();
  });
  for (const tab of tabs)
    tab.addEventListener('click', () => {
      chartType = tab.dataset.socialChart;
      for (const button of tabs) button.setAttribute('aria-pressed', String(button === tab));
      drawChart();
      read(latest(country));
      updateLink();
    });

  // Give inspection and unpinning priority over the global Escape shortcut.
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key !== 'Escape' ||
        !active ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return;
      if (currentIndex < 0 && !pinned) return;
      event.preventDefault();
      event.stopPropagation();
      if (currentIndex >= 0) clearPoint();
      else unlock();
    },
    true,
  );
  window.addEventListener('atlas:language', () => {
    if (active) openPanel();
    else if (home()) homePins();
  });
  window.addEventListener('atlas:idle', (e) => {
    if (e.detail) homePins();
  });
  if ('requestIdleCallback' in window) window.requestIdleCallback(homePins, { timeout: 1500 });
  else window.setTimeout(homePins, 350);
  window.addEventListener('atlas:globe-view', (event) => {
    globe = event.detail;
    positionPins();
  });
  window.addEventListener('atlas:social', (event) => {
    if (active === Boolean(event.detail)) return;
    active = Boolean(event.detail);
    panel.hidden = map.hidden = !active;
    if (active) {
      globe = window.readAtlasGlobeView?.();
      initialLongitude = globe?.longitude;
      initialView = new URL(location.href).searchParams;
      openPanel();
    } else if (Number.isFinite(initialLongitude)) {
      window.aimAtlasGlobe?.(initialLongitude);
    }
  });
})();
