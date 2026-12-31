export function installAtlasDimension(api) {
  const { V, Ray, Box3 } = api,
    NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s),
    tr = (fa, en) => (window.atlasLanguage?.current === 'en' ? en : fa);
  let projecting = false,
    reference = { source: 'ansur', sample: 'female', percentile: 50, ageGroup: '4' },
    active = false,
    first = null,
    hover = null,
    dimensions = [],
    cal = null,
    signature = '',
    pointer = null,
    raf = 0,
    pending = null,
    selectedObject = null;
  const menu = $('.side-menu'),
    btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'atlas-dimension-toggle';
  btn.className = 'menu-slot atlas-dimension-trigger';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML =
    '<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 25 25 4M4 18v7h7M18 4h7v7M10 20l-3-3m7-1-3-3m7-1-3-3m7-1-3-3" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  menu.insertBefore(btn, $('#atlas-menu'));
  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('atlas-manual-dimensions');
  svg.setAttribute('hidden', '');
  const panel = document.createElement('section');
  panel.className = 'atlas-dimension-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="dim-header"><strong class="dim-title"></strong><button class="dim-close" type="button">×</button></div><div class="dim-profile" aria-live="polite"></div><div class="dim-ref" hidden><select class="dim-source" aria-label="Reference population"></select><select class="dim-sex" aria-label="Sex"></select><select class="dim-percent" aria-label="Percentile"></select></div><div class="dim-instructions" role="status"></div><div class="dim-results"></div><div class="dim-actions"><button type="button" class="dim-undo"></button><button type="button" class="dim-clear"></button></div>';
  const parent = api.canvas.parentElement;
  parent.append(svg, panel);
  // On compact screens the tool is an inline sheet control, never an overlay
  // on the model. Restore the desktop floating panel when leaving mobile.
  const compact = matchMedia('(max-width:720px)');
  function placePanel() {
    if (compact.matches) {
      const scene = $('.scene'),
        anchor = $('#orbit-intro') || $('#orbit-readout');
      if (scene && anchor && panel.parentElement !== scene) scene.insertBefore(panel, anchor);
    } else if (panel.parentElement !== parent) parent.append(panel);
  }
  compact.addEventListener('change', placePanel);
  placePanel();
  function labels() {
    refOptions();
    btn.title = tr('اندازه‌گیری دستی سه‌بعدی', '3D dimension');
    btn.setAttribute('aria-label', btn.title);
    panel.querySelector('.dim-title').textContent = tr('اندازه‌گیری سه‌بعدی', '3D DIMENSION');
    panel.querySelector('.dim-close').setAttribute('aria-label', tr('بستن ابزار', 'Close tool'));
    panel.querySelector('.dim-undo').textContent = tr('واگرد', 'Undo');
    panel.querySelector('.dim-clear').textContent = tr('پاک‌کردن', 'Clear');
    updatePanel();
  }
  const sourceOptions = {
    ansur: 'US · ANSUR II',
    dined: 'NL · DINED',
    baua: 'DE · BAuA',
    aist: 'JP · AIST',
    iran: 'IR · 2019',
    iran2015: 'IR · 2015',
  };
  function populationData(k) {
    return window.ORBIT_ATLAS_DATA.cards.flatMap((c) => c.leaves).find((l) => l.code === '01A')
      ?.sources?.[k];
  }
  function refOptions() {
    const root = panel.querySelector('.dim-ref'),
      a = root.querySelector('.dim-source'),
      b = root.querySelector('.dim-sex'),
      c = root.querySelector('.dim-percent');
    const options = (el, entries, value) => {
      el.replaceChildren(
        ...entries.map(([k, v]) => {
          const o = document.createElement('option');
          o.value = k;
          o.textContent = v;
          return o;
        }),
      );
      el.value = String(value);
    };
    options(
      a,
      Object.entries(sourceOptions).filter(([k]) => populationData(k)),
      reference.source,
    );
    options(
      b,
      [
        ['female', tr('زن', 'Female')],
        ['male', tr('مرد', 'Male')],
      ],
      reference.sample,
    );
    const ps = populationData(reference.source)?.p ?? [50];
    if (!ps.includes(reference.percentile))
      reference.percentile = ps.reduce((a, b) =>
        Math.abs(b - reference.percentile) < Math.abs(a - reference.percentile) ? b : a,
      );
    options(
      c,
      ps.map((p) => [p, 'P' + p]),
      reference.percentile,
    );
  }
  function profile(s) {
    return s.sheet.kind === 'guide'
      ? reference
      : {
          source: s.sheet.source,
          sample: s.sheet.sample,
          percentile: s.sheet.percentile,
          ageGroup: s.sheet.ageGroup,
        };
  }
  for (const name of ['source', 'sex', 'percent'])
    panel.querySelector('.dim-' + name).addEventListener('change', (e) => {
      if (name === 'source') reference.source = e.target.value;
      else if (name === 'sex') reference.sample = e.target.value;
      else reference.percentile = Number(e.target.value);
      refOptions();
      signature = '';
      api.redraw();
    });
  window.addEventListener('atlas:sheet', (e) => {
    const t = e.detail;
    if (t.kind === 'quant' && t.source && Number.isFinite(t.percentile)) {
      reference = { source: t.source, sample: t.sample, percentile: t.percentile, ageGroup: t.ageGroup };
      refOptions();
    }
  });
  function lookup(s, key) {
    const exact = s.sheet.measurements?.find((m) => m.key === key && Number.isFinite(m.mm));
    if (exact) return exact.mm;
    const { percentile: p, source, sample: sex, ageGroup } = profile(s);
    if (!Number.isFinite(p) || !source || !sex) return null;
    for (const c of window.ORBIT_ATLAS_DATA?.cards || [])
      for (const l of c.leaves || []) {
        const d = l.sources?.[source],
          idx = d?.p?.indexOf(p) ?? -1;
        if (idx < 0) continue;
        let i = d.metrics.findIndex((m) => (window.ATLAS_EN?.[m] ?? m) === key);
        if (i < 0) continue;
        const a = (source === 'dined' ? (d.ageValues?.[ageGroup] ?? d.values) : d.values)?.[sex]?.[i]?.[
          idx
        ];
        if (Number.isFinite(a) && a > 0) return a;
      }
    return null;
  }
  const range = (n) => Number.isFinite(n) && n >= 0.63 && n <= 1.6;

  // A percentile is a summary of one variable. Applying separate percentiles
  // as XYZ scale factors or bending the mesh at ruler heights deforms joints.
  // Pick one physical reference per pose and keep all other lengths proportional.
  function createCal(s) {
    const { sheet, pose: id, view } = s,
      box = view.box;
    const { percentile: p } = profile(s);
    const full = !['03', '09', '10', '10-foot', '11', '12', '13', '13-foot'].includes(id);
    const standing = ['01', '02', '14', '14-reach', '18', '18-reach', '20', '27'].includes(id);
    const pivot = new V(0, full ? box.min.y : 0, 0);
    const adaptable =
      !!view.equipment &&
      !['18', '18-reach', '11'].includes(id) &&
      !['11B', '13A', '13B', '14B', '15B'].includes(sheet.code);
    const anchors = [];
    let scale = 1,
      growth = null;

    function anchor(key, metres) {
      if (anchors.length) return;
      const mm = lookup(s, key);
      if (!mm) return;
      if (metres === undefined) {
        const ends = api.anchors(key);
        if (ends?.length !== 2) return;
        metres = ends[0].distanceTo(ends[1]);
      }
      const ratio = mm / (1000 * metres);
      if (!range(ratio)) return;
      scale = ratio;
      anchors.push(key);
    }

    if (id === '03' && sheet.growth) {
      const g = sheet.growth,
        key = s.metric?.match(/^Growth P(\d+)$/)?.[1];
      const q = key ? Number(key) : g.percent.includes(50) ? 50 : g.percent[0],
        j = g.percent.indexOf(q);
      growth = { percentile: q, rows: g.ages.map((age, i) => ({ age, mm: g.stature[i]?.[j] })) };
      if (growth.rows.some((r) => Number.isFinite(r.mm))) anchors.push('Growth stature');
    } else if (id !== '03') {
      if (id === '20') anchor('Arm Span', box.max.x - box.min.x);
      if (id === '12') {
        anchor('Total Head Height');
        anchor('Head Length');
        anchor('Head Breadth');
      }
      if (id === '13') anchor('Hand Breadth');
      if (id.endsWith('-foot')) anchor('Foot Length', box.max.z - box.min.z);
      if (['04', '05', '07', '15', '16', '21', '22', '23'].includes(id)) {
        anchor('Sitting Height');
        anchor('Erect Sitting Height');
      }
      // Bent poses and cropped parts retain the neutral mannequin's metre scale.
      anchor('Standing Stature', standing ? box.max.y - box.min.y : 1.7200338);
    }

    // Scale about the floor. Include fixed scene references (e.g. a doorway)
    // without scaling their geometry or changing the authored close-up targets.
    let fixedBounds = null;
    if (view.equipment && !adaptable) {
      fixedBounds = box.clone();
      for (const point of [fixedBounds.min, fixedBounds.max])
        point.sub(pivot).multiplyScalar(scale).add(pivot);
      fixedBounds.union(new Box3().setFromObject(view.equipment, true));
    }
    return { scale, factors: [scale, scale, scale], anchors, growth, p, pivot, adaptable, fixedBounds };
  }

  function refresh() {
    const s = api.state();
    if (!s?.view?.model || !s.pose || !s.sheet) return null;
    const sig = JSON.stringify([
      s.pose,
      s.sheet.code,
      s.sheet.guide,
      s.sheet.source,
      s.sheet.sample,
      s.sheet.percentile,
      s.sheet.ageGroup,
      s.sheet.ageIndex,
      s.pose === '03' ? s.metric : null,
      profile(s),
    ]);
    if (sig !== signature || selectedObject !== s.view.model) {
      signature = sig;
      selectedObject = s.view.model;
      cal = createCal(s);
      first = null;
      hover = null;
      dimensions = [];
      updatePanel();
    }
    return s;
  }

  // The orbit controller owns the original target. Shift the orthographic
  // window to the corresponding calibrated point, leaving camera movement,
  // close-ups and the source mesh untouched. Picking uses this same projection.
  function frame(view, calibration) {
    const { camera, controls, span, center } = view;
    const rect = api.canvas.getBoundingClientRect();
    if (!span || !rect.width || !rect.height) return;
    const aspect = rect.width / rect.height;
    const offset = new V();
    let height = span;
    if (calibration) {
      const { scale, pivot, fixedBounds } = calibration;
      const target = controls.target;
      if (fixedBounds && target.distanceToSquared(center) < 1e-8) {
        fixedBounds.getCenter(offset).sub(target);
        const size = fixedBounds.getSize(new V());
        height = Math.max(span, 1.16 * size.y, (1.16 * Math.max(size.x, size.z)) / aspect);
      } else {
        offset
          .copy(target)
          .sub(pivot)
          .multiplyScalar(scale - 1);
        height = (span * Math.max(1, scale)) / Math.min(1, aspect);
      }
      offset.applyQuaternion(camera.quaternion.clone().invert());
    }
    const halfY = height / 2,
      halfX = halfY * aspect;
    const left = offset.x - halfX,
      right = offset.x + halfX,
      top = offset.y + halfY,
      bottom = offset.y - halfY;
    if (camera.left === left && camera.right === right && camera.top === top && camera.bottom === bottom)
      return;
    Object.assign(camera, { left, right, top, bottom });
    camera.updateProjectionMatrix();
  }

  // Temporarily transform render/picking geometry while retaining original
  // coordinates for the animation and the reference rulers.
  function calibrated(s, fn) {
    if (!cal) return fn();
    const saved = [];
    function apply(obj, factor, pivot) {
      if (!obj || factor === 1) return;
      saved.push([obj, obj.scale.clone(), obj.position.clone()]);
      obj.scale.multiplyScalar(factor);
      if (pivot) obj.position.sub(pivot).multiplyScalar(factor).add(pivot);
      obj.updateMatrixWorld(true);
    }
    try {
      if (cal.growth) {
        for (const r of cal.growth.rows) {
          const o = s.view.model.getObjectByName('Age_' + String(r.age).padStart(2, '0'));
          if (o && r.mm) {
            const b = new Box3().setFromObject(o, true),
              f = r.mm / 1000 / (b.max.y - b.min.y);
            if (range(f)) apply(o, f);
          }
        }
      } else {
        apply(s.view.model, cal.scale, cal.pivot);
        if (cal.adaptable) apply(s.view.equipment, cal.scale, cal.pivot);
      }
      return fn();
    } finally {
      for (const [o, sc, po] of saved.reverse()) {
        o.scale.copy(sc);
        o.position.copy(po);
        o.updateMatrixWorld(true);
      }
    }
  }
  function getPoint(hit) {
    if (!hit) return null;
    const o = hit.object;
    if (hit.face && hit.bary) {
      const { a, b, c } = hit.face,
        w = hit.bary,
        q = new V();
      q.addScaledVector(o.getVertexPosition(a, new V()), w.x)
        .addScaledVector(o.getVertexPosition(b, new V()), w.y)
        .addScaledVector(o.getVertexPosition(c, new V()), w.z);
      return q.applyMatrix4(o.matrixWorld);
    }
    return o.localToWorld(hit.local.clone());
  }
  function pick(s, x, y) {
    const b = api.canvas.getBoundingClientRect();
    if (!b.width || !b.height) return null;
    const u = ((x - b.left) / b.width) * 2 - 1,
      v = 1 - ((y - b.top) / b.height) * 2;
    if (Math.abs(u) > 1 || Math.abs(v) > 1) return null;
    const a = new V(u, v, -1).unproject(s.view.camera),
      z = new V(u, v, 1).unproject(s.view.camera);
    const caster = { ray: new Ray(a, z.sub(a).normalize()), near: 0, far: 100, params: { Mesh: {} } };
    return calibrated(s, () => {
      let hits = [];
      for (const root of [s.view.model, s.view.equipment])
        if (root)
          root.traverse((o) => {
            if (o.isMesh && o.visible) o.raycast(caster, hits);
          });
      hits.sort((a, b) => a.distance - b.distance);
      const h = hits[0];
      if (!h) return null;
      return {
        object: h.object,
        local: h.object.worldToLocal(h.point.clone()),
        face: h.face ? { a: h.face.a, b: h.face.b, c: h.face.c } : null,
        bary: h.barycoord?.clone(),
        part: isChild(h.object, s.view.model) ? 'body' : 'context',
      };
    });
  }
  function isChild(o, r) {
    for (let x = o; x; x = x.parent) if (x === r) return true;
    return false;
  }
  function addEl(name, attrs, value) {
    const el = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (value != null) el.textContent = value;
    svg.append(el);
    return el;
  }
  const fmt = (mm) => window.orbitUnits?.format(Math.round(mm)) ?? Math.round(mm) + ' mm';
  function renderLine(a, b, i, preview = false) {
    const p = api.project(a),
      q = api.project(b),
      l = p[0],
      m = p[1],
      x = q[0],
      y = q[1];
    const d = a.distanceTo(b) * 1000,
      color = preview ? '#9dbaac' : '#ffcf65',
      cl = preview ? 'dim-preview' : 'dim-line';
    addEl('line', { x1: l, y1: m, x2: x, y2: y, stroke: color, class: cl });
    for (const [cx, cy] of [p, q]) {
      addEl('circle', { cx, cy, r: 4, fill: '#101c21', stroke: color, 'stroke-width': 1.6 });
      addEl('path', {
        d: 'M ' + (cx - 6) + ' ' + cy + ' h 12 M ' + cx + ' ' + (cy - 6) + ' v 12',
        stroke: color,
        'stroke-width': 1,
        fill: 'none',
      });
    }
    const dx = b.x - a.x,
      dy = b.y - a.y,
      dz = b.z - a.z;
    const text = '≈ ' + fmt(d);
    const tx = Math.max(45, Math.min(api.canvas.clientWidth - 45, (l + x) / 2)),
      ty = Math.max(20, (m + y) / 2 - 10);
    addEl('text', { x: tx, y: ty, 'text-anchor': 'middle', class: 'dim-number', fill: color }, text);
    return { d, dx: Math.abs(dx) * 1000, dy: Math.abs(dy) * 1000, dz: Math.abs(dz) * 1000 };
  }
  function render() {
    const s = refresh();
    if (!s) return;
    const v = s.view,
      rect = api.canvas.getBoundingClientRect();
    frame(v, cal);
    if (!active) {
      calibrated(s, () => {
        v.renderer.render(v.scene, v.camera);
        api.updateCameraData();
      });
      projecting = true;
      try {
        api.drawGuides();
      } finally {
        projecting = false;
      }
      return;
    }
    svg.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height);
    let rows = [];
    svg.replaceChildren();
    calibrated(s, () => {
      v.renderer.render(v.scene, v.camera);
      api.updateCameraData();
      api.clearGuides();
      dimensions.forEach((m, i) => {
        const a = getPoint(m.a),
          b = getPoint(m.b);
        if (a && b)
          rows.push({
            ...renderLine(a, b, i),
            part: m.a.part === 'body' && m.b.part === 'body' ? 'body' : 'context',
          });
      });
      const a = getPoint(first),
        b = getPoint(hover);
      if (a && b) renderLine(a, b, dimensions.length, true);
      else if (a || b) {
        const p = api.project(a || b);
        addEl('circle', {
          cx: p[0],
          cy: p[1],
          r: 5,
          fill: 'none',
          stroke: '#ffcf65',
          'stroke-width': 1.8,
        });
      }
    });
    const list = panel.querySelector('.dim-results');
    const last = rows.at(-1);
    if (last) {
      let desc = tr('فاصلهٔ سه‌بعدی', '3D distance') + ' ≈ ' + fmt(last.d) + ' · ' + rows.length;
      let axes = 'X ' + fmt(last.dx) + '   Y ' + fmt(last.dy) + '   Z ' + fmt(last.dz);
      const content = desc + '\n' + axes;
      if (list.dataset.content !== content) {
        list.dataset.content = content;
        list.textContent = content;
      }
    } else {
      list.dataset.content = '';
      list.textContent = '';
    }
  }
  function updatePanel() {
    if (!panel) return;
    let txt = tr('مقیاس مدل؛ بدون دادهٔ صدکی', 'Model scale; no percentile data');
    if (cal?.anchors.length) {
      const percentile = cal.growth?.percentile ?? cal.p;
      const key = cal.anchors[0],
        fa = Object.keys(window.ATLAS_EN || {}).find((label) => window.ATLAS_EN[label] === key);
      const name = cal.growth ? tr('قد در هر سن', 'stature by age') : tr(fa || 'اندازهٔ مرجع', key);
      txt = tr('مقیاس بر پایهٔ ', 'Scale based on ') + name;
      if (percentile != null)
        txt += ' · ' + tr('صدک ' + percentile.toLocaleString('fa'), 'P' + percentile);
    }
    panel.querySelector('.dim-ref').hidden = api.state()?.sheet?.kind !== 'guide';
    panel.querySelector('.dim-profile').textContent =
      txt +
      ' — ' +
      tr('فاصله‌ها از روی مدل تخمین زده می‌شوند.', 'Distances are estimates from the model.');
    panel.querySelector('.dim-instructions').textContent = first
      ? tr('نقطهٔ دوم را روی سطح انتخاب کن', 'Pick the second surface point')
      : tr('دو نقطه روی مدل انتخاب کن؛ برای چرخش بکش', 'Pick two surface points; drag to orbit');
    panel.querySelector('.dim-undo').disabled = !first && !dimensions.length;
    panel.querySelector('.dim-clear').disabled = !first && !dimensions.length;
  }
  function transformGuide(point) {
    if ((!projecting && !active) || !cal) return point;
    const v = point.clone(),
      s = api.state();
    if (cal.growth && s.sheet?.growth) {
      const i = s.sheet.ageIndex ?? 0,
        row = cal.growth.rows[i],
        o = row && s.view.model.getObjectByName('Age_' + String(row.age).padStart(2, '0'));
      if (o && row.mm) {
        const b = new Box3().setFromObject(o, true),
          f = row.mm / 1000 / (b.max.y - b.min.y);
        if (range(f)) {
          v.sub(o.position).multiplyScalar(f).add(o.position);
        }
      }
      return v;
    }
    return v.sub(cal.pivot).multiplyScalar(cal.scale).add(cal.pivot);
  }
  function enable(next) {
    if (next && !api.state()?.view?.model) return false;
    active = next;
    document.body.classList.toggle('atlas-manual-measure-mode', next);
    const rows = document.querySelector('#orbit-values');
    if (rows) {
      rows.inert = next;
      rows.setAttribute('aria-disabled', String(next));
    }
    window.dispatchEvent(new CustomEvent('atlas:manual-dimension', { detail: next }));
    if (!next && api.state()?.view) frame(api.state().view, null);
    btn.setAttribute('aria-pressed', String(next));
    svg.toggleAttribute('hidden', !next);
    panel.hidden = !next;
    api.canvas.classList.toggle('atlas-dimension-active', next);
    first = null;
    hover = null;
    dimensions = [];
    signature = '';
    selectedObject = null;
    updatePanel();
    api.redraw();
    return true;
  }
  function clear() {
    first = null;
    hover = null;
    dimensions = [];
    updatePanel();
    api.redraw();
  }
  btn.onclick = () => enable(!active);
  panel.querySelector('.dim-close').onclick = () => enable(false);
  panel.querySelector('.dim-clear').onclick = clear;
  panel.querySelector('.dim-undo').onclick = () => {
    if (first) first = null;
    else dimensions.pop();
    hover = null;
    updatePanel();
    api.redraw();
  };
  api.canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (active && e.isPrimary && e.button === 0)
        pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    },
    true,
  );
  api.canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!active) return;
      if (
        pointer &&
        pointer.id === e.pointerId &&
        Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 6
      ) {
        pointer.moved = true;
        hover = null;
        return;
      }
      if (e.pointerType === 'touch') return;
      pending = { x: e.clientX, y: e.clientY };
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          const s = refresh();
          if (active && s && pending) {
            hover = pick(s, pending.x, pending.y);
            api.redraw();
          }
        });
    },
    { passive: true },
  );
  api.canvas.addEventListener(
    'pointerup',
    (e) => {
      const p = pointer;
      pointer = null;
      if (
        !active ||
        !p ||
        p.id !== e.pointerId ||
        p.moved ||
        Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6
      )
        return;
      const s = refresh(),
        h = s && pick(s, e.clientX, e.clientY);
      if (!h) return;
      if (first) {
        dimensions.push({ a: first, b: h });
        first = null;
        hover = null;
      } else {
        first = h;
        hover = null;
      }
      updatePanel();
      api.redraw();
    },
    true,
  );
  api.canvas.addEventListener('pointercancel', () => {
    pointer = null;
  });
  api.canvas.addEventListener('pointerleave', () => {
    if (active) {
      hover = null;
      api.redraw();
    }
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (active && e.key === 'Escape') {
        e.stopImmediatePropagation();
        e.preventDefault();
        if (first) {
          first = null;
          hover = null;
          updatePanel();
          api.redraw();
        } else enable(false);
      }
    },
    true,
  );
  window.addEventListener('atlas:sheet', (e) => {
    if (e.detail.code === '09B' && active) enable(false);
    setTimeout(() => {
      btn.disabled = !api.state()?.view?.model;
    }, 400);
  });
  window.addEventListener('atlas:idle', (e) => {
    if (e.detail && active) enable(false);
  });
  window.addEventListener('atlas:social', (e) => {
    if (e.detail && active) enable(false);
  });
  window.addEventListener('atlas:language', () => {
    labels();
    if (active) api.redraw();
  });
  window.addEventListener('atlas:unit', () => {
    if (active) api.redraw();
  });
  new MutationObserver(() => {
    const ready = !!api.state()?.view?.model;
    btn.disabled = !ready;
    if (!ready && active) {
      first = null;
      hover = null;
      dimensions = [];
      svg.replaceChildren();
    }
  }).observe(api.canvas, {
    attributes: true,
    attributeFilter: ['data-atlas-pose-id', 'data-equipment', 'class'],
  });
  labels();
  btn.disabled = !api.state()?.view?.model;
  return {
    isActive: () => active,
    shouldRender: () => active || ['quant', 'age'].includes(api.state()?.sheet?.kind),
    transformGuide,
    render,
    enable,
    clear,
    debug() {
      const s = refresh();
      if (!s) return null;
      return {
        pose: s.pose,
        active,
        calibration: cal
          ? { factors: cal.factors, anchors: cal.anchors, percentile: cal.p, growth: cal.growth }
          : null,
        measurements: dimensions.length,
        box: calibrated(s, () => {
          const b = new Box3().setFromObject(s.view.model, true);
          return [b.min.toArray(), b.max.toArray()];
        }),
      };
    },
    testPick(x, y) {
      const s = refresh();
      const p = s && pick(s, x, y);
      return p ? calibrated(s, () => getPoint(p).toArray()) : null;
    },
  };
}
