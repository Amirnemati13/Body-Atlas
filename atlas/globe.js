(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const C = document.querySelector('#planet'),
    pad = document.querySelector('#earth'),
    ctx = C.getContext('2d');
  const N = C.width,
    T = Math.PI * 2,
    frame = ctx.createImageData(N, N),
    pix = frame.data;
  // Obliquity shown in an ecliptic-plane view. Only longitude changes.
  const axialTilt = (23.44 * Math.PI) / 180,
    ctAxis = Math.cos(axialTilt),
    stAxis = Math.sin(axialTilt);
  let theta = 0.46,
    texture = null,
    TW = 0,
    TH = 0,
    pending = false,
    grab = null;

  const dp = new Float32Array(N * N * 4),
    inside = new Uint8Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        nx = (2 * (x + 0.5)) / N - 1,
        ny = 1 - (2 * (y + 0.5)) / N,
        q = nx * nx + ny * ny;
      if (q > 1) continue;
      inside[i] = 1;
      const nz = Math.sqrt(1 - q);
      dp.set([nx, ny, nz, Math.max(0, -0.49 * nx + 0.54 * ny + 0.68 * nz)], i * 4);
    }
  window.readAtlasGlobeView = () => ({ longitude: theta, tilt: axialTilt });
  // Both the social and survey markers share the texture's projection.
  const rad = Math.PI / 180;
  window.projectAtlasLocation = (lat, lon) => {
    const a = lat * rad;
    const d = lon * rad - theta;
    const depth = Math.cos(a) * Math.cos(d);
    if (depth < 0.05) return null;
    const east = Math.cos(a) * Math.sin(d);
    const north = Math.sin(a);
    return {
      x: 50 + 50 * (east * ctAxis + north * stAxis),
      y: 50 + 50 * (east * stAxis - north * ctAxis),
    };
  };
  function paint() {
    pending = false;
    if (!texture) return;
    const ct = Math.cos(theta),
      st = Math.sin(theta);
    for (let i = 0; i < N * N; i++) {
      if (!inside[i]) continue;
      const j = i * 4,
        x = dp[j],
        y = dp[j + 1],
        z = dp[j + 2],
        l = dp[j + 3];
      const east = x * ctAxis - y * stAxis,
        v = x * stAxis + y * ctAxis;
      const long = Math.atan2(east * ct + z * st, z * ct - east * st);
      const u = Math.min(TW - 1, Math.floor((long / T + 0.5) * TW));
      const t = Math.min(
        TH - 1,
        Math.max(0, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, v))) / Math.PI) * TH)),
      );
      const k = (t * TW + u) * 4,
        land = texture[k] / 255;
      // Diffuse lighting only: no reflections or bright rim.
      const water = 13 + 10 * l;
      const white = 216 + 30 * l;
      pix[j] = pix[j + 1] = pix[j + 2] = water * (1 - land) + white * land;
      pix[j + 3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
    window.dispatchEvent(
      new CustomEvent('atlas:globe-view', { detail: { longitude: theta, tilt: axialTilt } }),
    );
  }
  function queue() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  function rotate(delta) {
    if (Math.abs(delta) < 1e-6) return;
    theta = (theta + delta) % T;
    queue();
  }
  window.stepAtlasIdleGlobe = (delta) => {
    if (!grab) rotate(delta);
  };
  let globeSettle = 0;
  window.aimAtlasGlobe = (longitude, animate = true) => {
    if (!Number.isFinite(longitude)) return;
    if (globeSettle) cancelAnimationFrame(globeSettle);
    globeSettle = 0;
    const origin = theta,
      delta = Math.atan2(Math.sin(longitude - origin), Math.cos(longitude - origin));
    if (!animate || reduce.matches || Math.abs(delta) < 0.015) {
      theta = longitude;
      queue();
      return;
    }
    const start = performance.now();
    const step = (ts) => {
      const t = Math.min(1, (ts - start) / 520);
      theta = origin + delta * (1 - (1 - t) ** 3);
      queue();
      globeSettle = t < 1 ? requestAnimationFrame(step) : 0;
    };
    globeSettle = requestAnimationFrame(step);
  };
  // A gesture that starts over a marker may still be a drag. Keep the globe
  // anchored until the pointer moves far enough to distinguish it from a tap.
  let suppressClick = false;
  pad.addEventListener('pointerdown', (e) => {
    if (grab || e.button !== 0) return;
    suppressClick = false;
    if (globeSettle) cancelAnimationFrame(globeSettle);
    globeSettle = 0;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (!e.target.closest('button')) pad.setPointerCapture(e.pointerId);
  });
  pad.addEventListener('pointermove', (e) => {
    if (grab?.id !== e.pointerId) return;
    if (!suppressClick) {
      if (Math.hypot(grab.x - e.clientX, grab.y - e.clientY) < 5) return;
      suppressClick = true;
      pad.setPointerCapture(e.pointerId);
      pad.dataset.dragging = 'true';
    }
    const d = pad.clientWidth;
    const alongEquator = (grab.x - e.clientX) * ctAxis + (grab.y - e.clientY) * stAxis;
    rotate((alongEquator * 2.8) / d);
    grab.x = e.clientX;
    grab.y = e.clientY;
  });
  function release(e) {
    if (grab?.id !== e.pointerId) return;
    grab = null;
    delete pad.dataset.dragging;
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  pad.addEventListener('lostpointercapture', (e) => {
    if (e.target === pad) release(e);
  });
  pad.addEventListener(
    'click',
    (e) => {
      if (!suppressClick || !e.detail) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  pad.addEventListener('keydown', (e) => {
    if (e.target !== pad) return;
    const m = { ArrowLeft: 0.25, ArrowRight: -0.25 };
    if (m[e.key]) {
      e.preventDefault();
      if (globeSettle) cancelAnimationFrame(globeSettle);
      rotate(m[e.key]);
    }
  });
  const map = new Image();
  map.onload = () => {
    const b = document.createElement('canvas');
    TW = b.width = map.naturalWidth;
    TH = b.height = map.naturalHeight;
    const c = b.getContext('2d');
    c.drawImage(map, 0, 0);
    texture = c.getImageData(0, 0, TW, TH).data;
    paint();
    pad.dataset.ready = 'true';
  };
  map.onerror = () => {
    const status = document.querySelector('#status');
    status.dataset.mapError = 'true';
    status.textContent =
      window.atlasLanguage?.current === 'en'
        ? 'The Earth map could not load.'
        : 'نقشهٔ زمین بارگیری نشد.';
  };
  map.src = './land.png';

  // Share the same globe with the sheet controls. The original select remains
  // the single source of truth for availability, source changes and URLs.
  const anchor = document.createComment('Globe in home and social views');
  pad.before(anchor);
  const selectors = document.querySelector('#data-controls .selects');
  const sourceSelect = document.querySelector('#source');
  const tools = document.createElement('div');
  tools.id = 'source-locator';
  tools.innerHTML = `<div id="source-dial"></div>
    <div class="source-fields">
      <div class="source-keys" dir="ltr" role="group"></div>
      <div class="source-years" role="group" hidden></div>
    </div>`;
  selectors.before(tools);
  const dial = tools.querySelector('#source-dial');
  const fields = tools.querySelector('.source-fields');
  fields.append(selectors);
  const keys = tools.querySelector('.source-keys');
  const years = tools.querySelector('.source-years');
  const layer = document.createElement('div');
  layer.id = 'source-map-pins';
  layer.hidden = true;
  pad.append(layer);
  const tr = (fa, en) => (window.atlasLanguage.current === 'en' ? en : fa);
  const regions = [
    { code: 'US', name: 'آمریکا', ids: ['ansur', 'cdc'], lat: 39, lon: -98 },
    { code: 'NL', name: 'هلند', ids: ['dined'], lat: 52.14, lon: 5.29 },
    { code: 'DE', name: 'آلمان', ids: ['baua'], lat: 51.05, lon: 10.28 },
    { code: 'IR', name: 'ایران', ids: ['iran', 'iran2015'], lat: 32.35, lon: 54.31 },
    { code: 'JP', name: 'ژاپن', ids: ['aist'], lat: 35.68, lon: 139.69 },
  ];
  let study;
  let lastHomeLongitude;
  let iranSource = 'iran';
  function choose(id) {
    const region = regions.find((item) => item.ids.includes(id));
    if (!study || !region?.options.includes(id)) return;
    if (study.source !== id) {
      sourceSelect.value = id;
      sourceSelect.dispatchEvent(new Event('change', { bubbles: true }));
    } else window.aimAtlasGlobe(region.lon * rad);
  }
  function makeButton(host, label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    host.append(button);
    return button;
  }
  for (const region of regions) {
    const activate = () => choose(region.options.includes(iranSource) ? iranSource : region.options[0]);
    region.line = document.createElement('i');
    layer.append(region.line);
    region.pin = makeButton(layer, region.code, activate);
    region.pin.tabIndex = -1;
    region.key = makeButton(keys, region.code, activate);
    for (const b of [region.key, region.pin]) b.dataset.country = region.code;
  }
  for (const id of ['iran', 'iran2015']) {
    const year = makeButton(years, '', () => choose(id));
    year.dataset.source = id;
  }
  function positionSources() {
    if (!study) return;
    const placed = [];
    const gap = (100 * 23) / (pad.clientWidth || 120);
    // Give the selected marker first choice. When labels would overlap (e.g.
    // the Netherlands and Germany), look for the nearest open spot by trying
    // the edges of already placed labels. Keep the true point on the map.
    const selected = regions.find((r) => r.ids.includes(study.source));
    for (const region of new Set([selected, ...regions])) {
      if (!region) continue;
      const pos = window.projectAtlasLocation(region.lat, region.lon);
      const { pin, line } = region;
      line.hidden = pin.hidden = !pos || !region.options.length;
      if (pin.hidden) continue;
      const radius = 50 - gap / 2;
      const factor = Math.min(1, radius / Math.hypot(pos.x - 50, pos.y - 50));
      let x = 50 + (pos.x - 50) * factor;
      let y = 50 + (pos.y - 50) * factor;
      const clear = (x, y) => placed.every((pt) => Math.hypot(x - pt.x, y - pt.y) >= gap - 0.01);
      if (!clear(x, y)) {
        let best = Infinity;
        for (const pt of placed)
          for (let i = 0; i < 16; i++) {
            const a = (i * T) / 16;
            const px = pt.x + Math.cos(a) * gap;
            const py = pt.y + Math.sin(a) * gap;
            const distance = Math.hypot(px - pos.x, py - pos.y);
            if (distance < best && Math.hypot(px - 50, py - 50) <= radius && clear(px, py)) {
              best = distance;
              x = px;
              y = py;
            }
          }
      }
      placed.push({ x, y });
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      const distance = Math.hypot(x - pos.x, y - pos.y);
      line.hidden = distance < gap * 0.45;
      if (!line.hidden) {
        line.style.left = pos.x + '%';
        line.style.top = pos.y + '%';
        line.style.width = distance + '%';
        line.style.transform = 'rotate(' + Math.atan2(y - pos.y, x - pos.x) + 'rad)';
      }
    }
  }
  function leaveStudy() {
    if (!study) return;
    study = null;
    document.body.classList.remove('orbit-source-map');
    layer.hidden = true;
    anchor.after(pad);
    window.aimAtlasGlobe(lastHomeLongitude, false);
  }
  function renderStudy(next) {
    if (!['quant', 'age'].includes(next.kind)) return leaveStudy();
    const changed = next.source !== study?.source;
    if (!study) {
      lastHomeLongitude = theta;
      document.body.classList.add('orbit-source-map');
      layer.hidden = false;
      dial.prepend(pad);
    }
    study = next;
    if (next.source.startsWith('iran')) iranSource = next.source;
    const labels =
      next.kind === 'age'
        ? new Map([['cdc', tr('آمریکا · CDC', 'US · CDC')]])
        : new Map(Array.from(sourceSelect.options, (o) => [o.value, o.label]));
    pad.setAttribute(
      'aria-label',
      tr(
        'کره را بچرخانید و کشور پژوهش را انتخاب کنید.',
        'Rotate the globe and choose a survey country.',
      ),
    );
    keys.setAttribute('aria-label', tr('کشور پژوهش', 'Survey country'));
    keys.dir = tr('rtl', 'ltr');
    for (const region of regions) {
      region.options = region.ids.filter((id) => labels.has(id));
      const selected = region.options.includes(next.source);
      region.key.textContent = tr(region.name, region.code);
      region.key.hidden = next.kind === 'age' && !region.options.length;
      const title =
        region.options.map((id) => labels.get(id)).join(' / ') ||
        tr(region.name, region.code) +
          ' · ' +
          tr('برای این برگ داده ندارد', 'Unavailable on this sheet');
      for (const b of [region.key, region.pin]) {
        b.title = title;
        b.setAttribute('aria-label', title);
        b.setAttribute('aria-pressed', String(selected));
        b.disabled = !region.options.length;
      }
      if (selected && changed) window.aimAtlasGlobe(region.lon * rad);
    }
    years.hidden = !next.source.startsWith('iran') || !labels.has('iran') || !labels.has('iran2015');
    years.setAttribute('aria-label', tr('سال پژوهش ایران', 'Iranian survey year'));
    for (const b of years.children) {
      const id = b.dataset.source;
      b.textContent = id === 'iran' ? tr('۲۰۱۹', '2019') : tr('۲۰۱۵', '2015');
      b.setAttribute('aria-pressed', String(id === next.source));
      b.setAttribute('aria-label', labels.get(id) || id);
    }
    positionSources();
  }
  window.addEventListener('atlas:globe-view', positionSources);
  window.addEventListener('atlas:sheet', (event) => renderStudy(event.detail));
  window.addEventListener('atlas:idle', (event) => {
    if (event.detail) leaveStudy();
  });
  new ResizeObserver(positionSources).observe(pad);
})();
