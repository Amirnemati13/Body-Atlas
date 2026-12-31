(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const values = byId('orbit-values');
  const status = byId('orbit-measure-focus');
  const statusName = status.querySelector('span');
  const statusValue = status.querySelector('strong');
  const ticks = byId('orbit-measure-ticks');
  const overlay = byId('orbit-measure-active');
  const svg = 'http://www.w3.org/2000/svg';
  const manualMode = () => document.body.classList.contains('atlas-manual-measure-mode');

  // The model, SVG fallback, keyboard and search all use the same English key.
  let sheet = null;
  let rows = new Map();
  let pinned = null;
  let hover = null;
  let pose = null;
  let preview = 0;
  let baseSelection = null;
  let pendingRelease = null;
  let drawn = '';

  // Schematic landmarks in the ink bounds of the source illustrations.
  // These coordinates locate a guide. Values come from the current data row.
  const V = (x, a, b, offset = 0.1) => ['v', x, a, x, b, offset];
  const H = (a, b, y, offset = 0.1) => ['h', a, y, b, y, offset];
  const shoulderV = V(0.53, 0.172, 0.997, 0.31);
  const sitThigh = V(0.77, 0.555, 0.656, 0.18);
  const anchors = {
    1: {
      'Standing Stature': V(0.51, 0.005, 0.995, -0.16),
      'Standing Eye Height': V(0.52, 0.068, 0.995, 0.28),
      'Shoulder Height': shoulderV,
      'Standing Shoulder Height': shoulderV,
      'Axilla Height': V(0.82, 0.258, 0.995, 0.19),
      'Standing Elbow Height': V(0.22, 0.393, 0.997, 0.25),
      'Neck Height': V(0.51, 0.14, 0.995, 0.33),
      'Waist Height': V(0.53, 0.365, 0.995, -0.26),
      'Standing Hip Height': V(0.52, 0.48, 0.997, 0.19),
      'Suprasternale Height From Floor': V(0.52, 0.154, 0.995, -0.22),
      'Standing Hip Breadth': H(0.18, 0.82, 0.465, 0.08),
      'Biacromial Breadth': H(0.16, 0.84, 0.166, -0.08),
    },
    2: {
      'Chest Depth': H(0.18, 0.72, 0.275, -0.1),
      'Thorax Depth': H(0.18, 0.72, 0.275, -0.1),
    },
    4: {
      'Sitting Height': V(0.64, 0.008, 0.656, -0.09),
      'Erect Sitting Height': V(0.64, 0.008, 0.656, -0.09),
      'Seated Elbow Height': V(0.64, 0.485, 0.656, 0.09),
      'Seated Hip Breadth': H(0.03, 0.294, 0.581, 0.09),
      'Thigh Clearance Above Seat': sitThigh,
      'Thigh Height Above Seat': sitThigh,
      'Seated Thigh Thickness': sitThigh,
      'Buttock–Popliteal Length': H(0.604, 0.892, 0.652, 0.085),
      'Popliteal Height': V(0.892, 0.668, 0.991, 0.11),
    },
    5: {
      'Knee Height': V(0.48, 0.563, 0.99, 0.11),
      'Seated Knee Height': V(0.48, 0.563, 0.99, 0.11),
      'Popliteal Height': V(0.428, 0.652, 0.99, 0.12),
      'Buttock–Knee Length': H(0.07, 0.512, 0.596, 0.1),
      'Foot Length': H(0.414, 0.636, 0.985, 0.05),
      'Thigh Clearance Above Seat': V(0.32, 0.521, 0.651, 0.15),
      'Thigh Height Above Seat': V(0.32, 0.521, 0.651, 0.15),
      'Seated Thigh Thickness': V(0.32, 0.521, 0.651, 0.15),
    },
    10: {
      'Foot Length': H(0.54, 0.945, 0.86, 0.09),
      'Hand Breadth': H(0.168, 0.302, 0.722, 0.13),
    },
    12: {
      'Head Breadth': H(0.16, 0.402, 0.245, -0.08),
      'Bizygomatic Breadth': H(0.196, 0.383, 0.439, 0.07),
      'Total Head Height': V(0.293, 0.006, 0.575, -0.14),
      'Head Length': H(0.695, 0.963, 0.263, -0.1),
      'Interpupillary Distance': H(0.231, 0.342, 0.344, -0.075),
      'Ear Length': V(0.846, 0.326, 0.498, 0.074),
      'Head Circumference': ['loop', 0.178, 0.284, 0.399, 0.284, 0],
    },
    13: {
      'Hand Breadth': H(0.125, 0.52, 0.544, 0.075),
      'Hand Length': V(0.309, 0.008, 0.839, -0.13),
      'Hand Length From Wrist Crease': V(0.309, 0.008, 0.823, -0.13),
      'Palm Length': V(0.309, 0.416, 0.823, 0.18),
      'Foot Breadth': H(0.683, 0.951, 0.306, 0.045),
      'Horizontal Foot Breadth': H(0.683, 0.951, 0.306, 0.045),
      'Heel Breadth': H(0.736, 0.895, 0.882, 0.07),
      'Foot Length': V(0.822, 0.008, 0.993, 0.21),
    },
    14: {
      'Standing Stature': V(0.085, 0.007, 0.994, -0.15),
      'Shoulder Height': V(0.062, 0.207, 0.994, -0.16),
      'Standing Shoulder Height': V(0.062, 0.207, 0.994, -0.16),
      'Standing Elbow Height': V(0.061, 0.425, 0.994, -0.13),
      'Standing Fingertip Height': V(0.6, 0.623, 0.994, 0.12),
      'Standing Wrist Height': V(0.593, 0.565, 0.994, 0.12),
      'Standing Knuckle Height': V(0.593, 0.586, 0.994, 0.12),
      'Standing Fist Height': V(0.593, 0.589, 0.994, 0.12),
      'Upper Arm Length': V(0.632, 0.234, 0.436, -0.08),
      'Forward Grip Reach': H(0.618, 0.936, 0.414, -0.1),
      'Thumb-Tip Reach': H(0.618, 0.936, 0.414, -0.1),
    },
    15: {
      'Erect Sitting Height': V(0.092, 0.015, 0.678, -0.1),
      'Sitting Height': V(0.092, 0.015, 0.678, -0.1),
      'Seated Elbow Height': V(0.125, 0.467, 0.678, 0.12),
      'Seated Eye Height': V(0.134, 0.137, 0.678, -0.16),
      'Seated Shoulder Height': V(0.089, 0.266, 0.678, -0.13),
      'Buttock–Knee Length': H(0.083, 0.392, 0.641, 0.1),
      'Seated Thigh Thickness': V(0.259, 0.571, 0.671, 0.16),
      'Thigh Clearance Above Seat': V(0.259, 0.571, 0.671, 0.16),
      'Thigh Height Above Seat': V(0.259, 0.571, 0.671, 0.16),
    },
    16: {
      'Outer Shoulder Breadth': V(0.56, 0.258, 0.719, 0.09),
      'Bideltoid Breadth': V(0.56, 0.258, 0.719, 0.09),
    },
    18: {
      'Standing Stature': V(0.229, 0.076, 0.993, -0.07),
      'Standing Hip Height': V(0.229, 0.537, 0.993, 0.14),
      'Bideltoid Breadth': H(0.15, 0.315, 0.259, -0.06),
      'Outer Shoulder Breadth': H(0.15, 0.315, 0.259, -0.06),
    },
    20: {
      'Arm Span': H(0.012, 0.988, 0.225, -0.075),
    },
    21: {
      'Seated Overhead Reach': V(0.28, 0.004, 0.69, -0.105),
    },
    22: {
      'Thumb-Tip Reach': H(0.245, 0.99, 0.266, -0.07),
    },
    23: {
      'Forward Grip Reach': H(0.228, 0.975, 0.278, -0.1),
    },
    24: {
      'Forearm-to-Grip Length': H(0.21, 0.923, 0.7, 0.09),
    },
    25: {
      'Elbow-to-Fingertip Length': H(0.19, 0.985, 0.701, 0.09),
    },
    26: {
      'Shoulder-to-Elbow Length': V(0.3, 0.399, 0.744, -0.125),
      'Upper Arm Length': V(0.3, 0.399, 0.744, -0.125),
    },
    27: {
      'Upper Arm Length': V(0.4, 0.223, 0.452, -0.09),
    },
  };

  anchors[1]['Suprasternale Height'] = anchors[1]['Suprasternale Height From Floor'];

  // Switch illustrations only when a landmark is absent from the main view.
  // Never reuse another sheet's measurement value.
  const detailViews = {
    '01A': { 'Arm Span': 20, 'Bideltoid Breadth': 18 },
    '02A': { 'Seated Shoulder Height': 15 },
    '05A': {
      'Thumb-Tip Reach': 22,
      'Forearm-to-Grip Length': 24,
      'Shoulder-to-Elbow Length': 26,
      'Horizontal Foot Breadth': 13,
      'Elbow-to-Fingertip Length': 25,
    },
    '05B': {
      'Seated Eye Height': 15,
      'Sitting Height': 15,
      'Erect Sitting Height': 15,
      'Interpupillary Distance': 12,
      'Suprasternale Height': 1,
    },
    '07B': { 'Seated Overhead Reach': 21 },
    '08A': {
      'Standing Hip Breadth': 1,
      'Chest Depth': 2,
      'Thorax Depth': 2,
      'Arm Span': 20,
      'Seated Hip Breadth': 4,
      'Standing Stature': 1,
      'Upper Arm Length': 26,
    },
    '09A': { 'Chest Depth': 2, 'Thorax Depth': 2, 'Seated Knee Height': 5 },
  };

  function landmark(id, key) {
    if (id === 3 && key.startsWith('Growth P')) {
      const index = sheet.ageIndex ?? 2;
      const x = [0.09, 0.266, 0.436, 0.633, 0.822][index];
      const top = [0.566, 0.435, 0.336, 0.257, 0.18][index];
      return V(x, top, 0.991, 0.065);
    }
    return anchors[id]?.[key];
  }

  function viewFor(key) {
    const ids = baseSelection?.code === sheet.code ? baseSelection.ids : [];
    if (ids.some((id) => landmark(id, key))) return 0;
    const detail = detailViews[sheet.code]?.[key];
    if (detail && landmark(detail, key)) return detail;

    // Return from optional detail views to the complete adult or seated study.
    if (sheet.code === '01A' && landmark(1, key)) return 1;
    if (sheet.code === '07B' && landmark(15, key)) return 15;
    return null;
  }

  function element(tag, attrs, parent = overlay) {
    const node = document.createElementNS(svg, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  function line(style, x1, y1, x2, y2, parent = overlay) {
    element('line', { class: style, x1, y1, x2, y2 }, parent);
  }

  function drawTicks() {
    line('measure-rail', 0, 21, 21, 21, ticks);
    line('measure-rail', 21, 0, 21, 21, ticks);
    for (let i = 1; i < 84; i++) {
      const length = i % 4 === 0 ? 0.25 : i % 2 === 0 ? 0.17 : 0.09;
      line('measure-tick', i / 4, 21, i / 4, 21 - length, ticks);
      line('measure-tick', 21, i / 4, 21 - length, i / 4, ticks);
    }
  }

  function drawEndpoint(x, y) {
    element('circle', { class: 'measure-ring-end', cx: x, cy: y, r: 0.18 });
    element('path', {
      class: 'measure-cross-end',
      d: `M ${x - 0.15} ${y} h .30 M ${x} ${y - 0.15} v .30`,
    });
  }

  function drawDimension(box, rule, value) {
    const [axis, left, top, right, bottom, offset] = rule;
    const x1 = box.x + box.w * left;
    const x2 = box.x + box.w * right;
    const y1 = box.y + box.h * top;
    const y2 = box.y + box.h * bottom;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const clamp = (n) => Math.max(0.6, Math.min(20.4, n));
    const x = axis === 'v' ? clamp(mx + offset * 5.5) : mx;
    const y = axis === 'h' ? clamp(my + offset * 5.5) : my;

    line('measure-cad-lock', 0, y, 21, y);
    line('measure-cad-lock', x, 0, x, 21);
    if (axis === 'loop') {
      element('ellipse', {
        class: 'measure-dim measure-circumference',
        cx: mx,
        cy: my,
        rx: Math.abs(x2 - x1) / 2,
        ry: box.h * 0.078,
      });
    } else if (axis === 'v') {
      line('measure-extension', x1, y1, x, y1);
      line('measure-extension', x2, y2, x, y2);
      line('measure-dim', x, y1, x, y2);
      drawEndpoint(x, y1);
      drawEndpoint(x, y2);
    } else {
      line('measure-extension', x1, y1, x1, y);
      line('measure-extension', x2, y2, x2, y);
      line('measure-dim', x1, y, x2, y);
      drawEndpoint(x1, y);
      drawEndpoint(x2, y);
    }

    if (sheet.kind === 'age') {
      element('text', {
        class: 'atlas-growth-label-2d',
        x: Math.min(18.7, x1 + 0.85),
        y: my,
        'text-anchor': 'start',
        direction: 'ltr',
      }).textContent = value;
    }
  }

  function activeRow() {
    if (manualMode()) return null;
    const defaultKey = sheet?.kind === 'age' ? 'Growth P50' : null;
    return rows.get(hover ?? pinned ?? defaultKey);
  }

  function drawOverlay() {
    const row = activeRow();
    const box =
      row &&
      row.view !== null &&
      pose?.code === sheet.code &&
      (pose.preview || 0) === row.view &&
      pose.placement.find((item) => landmark(item.id, row.metric.key));
    const signature = box ? JSON.stringify([box, row.metric.key, row.metric.value, sheet.ageIndex]) : '';
    if (signature === drawn) return;
    drawn = signature;
    overlay.replaceChildren();
    if (box) drawDimension(box, landmark(box.id, row.metric.key), row.metric.value);
  }

  function update() {
    const selected = activeRow();
    for (const [key, row] of rows) {
      row.item.toggleAttribute('data-measure-active', selected === row);
      row.item.toggleAttribute('data-measure-pinned', pinned === key);
      row.button.setAttribute('aria-pressed', String(pinned === key));
    }
    status.hidden = !selected;
    statusName.textContent = selected?.metric.name ?? '';
    statusValue.textContent = selected?.metric.value ?? '';
    document.body.classList.toggle('orbit-dimension-lock', Boolean(selected));

    const next = selected?.view ?? 0;
    if (!manualMode() && preview !== next) {
      preview = next;
      window.dispatchEvent(new CustomEvent('atlas:measure-pose', { detail: next }));
    }
    drawOverlay();
  }

  function bindRows() {
    rows = new Map();
    const metrics = new Map(sheet.measurements.map((metric) => [metric.key, metric]));
    const badgeText = window.atlasLanguage.current === 'en' ? 'Data only' : 'فقط عدد';
    for (const item of values.querySelectorAll('li[data-measure-key]')) {
      const metric = metrics.get(item.dataset.measureKey);
      if (!metric) continue;
      const label = item.firstElementChild;
      let button = label;
      if (label.tagName !== 'BUTTON') {
        button = document.createElement('button');
        button.type = 'button';
        button.append(...label.childNodes);
        label.replaceWith(button);
      }
      button.classList.add('orbit-measure-row');
      const view = viewFor(metric.key);
      item.toggleAttribute('data-measure-only', view === null);
      button.querySelector('.measure-only-label')?.remove();
      if (view === null) {
        const badge = document.createElement('small');
        badge.className = 'measure-only-label';
        badge.textContent = ' ' + badgeText;
        button.append(badge);
      }
      const description = [metric.name, metric.value];
      if (view === null) description.push(badgeText);
      button.setAttribute('aria-label', description.join(' · '));
      rows.set(metric.key, { item, button, metric, view });
    }
  }

  const keyOf = (node) => node?.closest?.('li[data-measure-key]')?.dataset.measureKey;
  function setHover(key) {
    if (manualMode() || key === hover) return;
    hover = rows.has(key) ? key : null;
    update();
  }

  // Delegate events to the same list that the model listens to. A click on
  // the value, label or whitespace must toggle exactly one measurement.
  values.addEventListener('click', (event) => {
    const key = keyOf(event.target);
    if (manualMode() || !rows.get(key)?.item.contains(event.target)) return;
    pinned = key === pinned ? null : key;
    update();
  });
  values.addEventListener('pointerover', (event) => {
    const key = keyOf(event.target);
    if (key) setHover(key);
  });
  values.addEventListener('pointerout', (event) => {
    if (keyOf(event.target) === keyOf(event.relatedTarget)) return;
    const focused = document.activeElement;
    if (!focused?.matches(':focus-visible') || !keyOf(focused)) {
      setHover(null);
    } else if (!keyOf(event.relatedTarget) && keyOf(focused) !== hover) {
      // Restore the keyboard's selection after a temporary mouse preview.
      focused.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    }
  });
  values.addEventListener('focusin', (event) => setHover(keyOf(event.target)));
  values.addEventListener('focusout', (event) => {
    if (!keyOf(event.relatedTarget) && !values.querySelector('li:hover')) setHover(null);
  });

  // On a source change the old rows have already been removed. The bundled
  // renderer resets its own selection on a new sheet, but not on a new source.
  // Send the original row's exit/unpin events through its delegated listeners.
  function releaseModelRow(row, unpin) {
    if (!row) return;
    // The model ignores row events while the manual tool owns the canvas.
    if (manualMode()) {
      if (unpin || !pendingRelease) pendingRelease = { row, unpin };
      return;
    }
    const detached = !values.contains(row.item);
    if (detached) {
      row.item.hidden = true;
      values.append(row.item);
    }
    try {
      row.item.dispatchEvent(new PointerEvent('pointerout', { bubbles: true }));
      if (unpin) row.item.click();
    } finally {
      if (detached) row.item.remove();
    }
  }

  window.addEventListener('atlas:sheet', (event) => {
    const changed = sheet?.code !== event.detail.code;
    const previousHover = rows.get(hover);
    const previousPin = rows.get(pinned);
    sheet = event.detail;
    if (changed) {
      pendingRelease = null;
      pinned = null;
      pose = null;
      preview = 0;
    }
    hover = null;
    bindRows();
    if (!changed && previousHover) releaseModelRow(previousHover, false);
    if (pinned && !rows.has(pinned)) {
      pinned = null;
      releaseModelRow(previousPin, true);
    }
    update();
  });

  window.addEventListener('atlas:pose-selection', (event) => {
    if (!event.detail.preview) baseSelection = event.detail;
  });
  window.addEventListener('atlas:pose-placement', (event) => {
    if (event.detail && event.detail.code !== sheet?.code) return;
    pose = event.detail;
    drawOverlay();
  });
  window.addEventListener('atlas:idle', (event) => {
    if (!event.detail) return;
    sheet = pose = baseSelection = pinned = hover = pendingRelease = null;
    preview = 0;
    update();
    rows.clear();
  });
  window.addEventListener('atlas:manual-dimension', () => {
    if (manualMode()) {
      releaseModelRow(rows.get(hover), false);
    } else if (pendingRelease) {
      releaseModelRow(pendingRelease.row, pendingRelease.unpin);
      pendingRelease = null;
    }
    hover = null;
    update();
  });
  window.addEventListener('blur', () => {
    if (keyOf(document.activeElement) && document.activeElement.matches(':focus-visible')) return;
    const row = rows.get(hover);
    if (row) releaseModelRow(row, false);
    setHover(null);
  });

  // Search may arrive before either the PNG or 3D model has finished loading.
  // Select synchronously against the sheet rows. The views follow when ready.
  window.atlasFocusMeasure = (key) => {
    const row = rows.get(key);
    if (!row || document.body.classList.contains('orbit-social-mode')) return false;
    if (manualMode()) window.atlasManualDimension?.enable(false);
    row.button.focus({ preventScroll: true });
    if (pinned !== key) row.button.click();
    if (innerWidth > 800) row.item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return true;
  };

  drawTicks();
})();
