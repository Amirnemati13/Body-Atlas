(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    tr = (a, b) => (window.atlasLanguage.current === 'en' ? b : a);
  const readout = $('#orbit-readout'),
    caption = $('#orbit-caption');
  let last = null,
    meta = null,
    raf = 0,
    playing = false,
    lastFrame = null,
    phase = null,
    mode = null,
    slider = null;
  const supplemental = document.createElement('details');
  supplemental.id = 'panero-context-detail';
  supplemental.hidden = true;
  const sum = document.createElement('summary');
  sum.textContent = 'کاربرد طراحی';
  const body = document.createElement('p');
  supplemental.append(sum, body);
  caption.after(supplemental);
  const controls = document.createElement('div');
  controls.id = 'panero-motion-controls';
  controls.hidden = true;
  readout.insertBefore(controls, document.getElementById('orbit-guide'));
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  overlay.id = 'panero-motion-guide';
  overlay.setAttribute('aria-hidden', 'true');
  $('#atlas-3d').append(overlay);
  const motion = {
    '10A': [
      {
        kind: 'neckYaw',
        min: -55,
        max: 55,
        init: 0,
        view: 'head',
        title: ['چرخش سر', 'Head rotation'],
        pose: '01',
      },
      {
        kind: 'neckPitch',
        min: -50,
        max: 40,
        init: 0,
        view: 'side',
        title: ['خم شدن سر', 'Head flexion'],
        pose: '01',
      },
      {
        kind: 'neckRoll',
        min: -40,
        max: 40,
        init: 0,
        view: 'front',
        title: ['خم شدن جانبی', 'Lateral bending'],
        pose: '01',
      },
      {
        kind: 'elbow',
        min: 0,
        max: 145,
        init: 0,
        view: 'side',
        title: ['زاویهٔ خم‌شدن آرنج', 'Elbow flexion'],
        pose: '01',
      },
      {
        kind: 'kneeSeat',
        min: 0,
        max: 90,
        init: 90,
        view: 'side',
        title: ['نمایش ۰ تا ۹۰° از دامنهٔ تاریخی زانو', 'Illustrative 0–90° of knee motion'],
        pose: '04',
      },
      {
        kind: 'wrist',
        min: -65,
        max: 70,
        init: 0,
        view: 'wrist',
        title: ['خم شدن مچ دست', 'Wrist motion'],
        pose: '22',
      },
      {
        kind: 'ankle',
        min: -20,
        max: 35,
        init: 0,
        view: 'foot',
        title: ['زاویهٔ مچ پا', 'Ankle motion'],
        pose: '01',
      },
      null,
      {
        kind: 'shoulder',
        min: 0,
        max: 90,
        init: 0,
        view: 'front',
        title: ['باز شدن بازو', 'Shoulder abduction'],
        pose: '01',
      },
    ],
    '10B': [
      {
        kind: 'neckYaw',
        min: -45,
        max: 45,
        init: 0,
        view: 'vision',
        title: ['چرخش بدون فشار سر', 'Comfortable head rotation'],
        pose: '01',
        vision: 'horizontal',
      },
      {
        kind: 'neckPitch',
        min: -30,
        max: 30,
        init: 0,
        view: 'side',
        title: ['حرکت عمودی سر', 'Vertical head movement'],
        pose: '01',
        vision: 'standing',
      },
      {
        kind: 'neckPitch',
        min: -30,
        max: 30,
        init: 0,
        view: 'side',
        title: ['حرکت سر در نشستن', 'Vertical movement while seated'],
        pose: '04',
        vision: 'seated',
      },
      {
        kind: 'neckYaw',
        min: -45,
        max: 45,
        init: 0,
        view: 'vision',
        title: ['چرخش سر و خط دید', 'Head turn and line of sight'],
        pose: '01',
        vision: 'reading',
      },
    ],
    '11A': [
      {
        kind: 'kneeSeat',
        min: 0,
        max: 90,
        init: 90,
        view: 'side',
        title: ['زاویهٔ زانو نسبت به پای کشیده', 'Knee angle from extension'],
        pose: '04',
      },
      {
        kind: 'kneeSeat',
        min: 0,
        max: 90,
        init: 0,
        view: 'side',
        title: ['باز شدن زانو و پیشروی پا', 'Knee extension and foot projection'],
        pose: '04',
      },
    ],
  };
  const ns = 'http://www.w3.org/2000/svg';
  function el(tag, ats, txt) {
    const o = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(ats)) o.setAttribute(k, v);
    if (txt != null) o.textContent = txt;
    overlay.append(o);
    return o;
  }
  const line = (a, b, cl = 'panero-motion-line') =>
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: cl });
  const label = (a, s) =>
    el('text', { x: a[0], y: a[1], class: 'panero-motion-text', 'text-anchor': 'middle' }, s);
  function rot(v, c, axis, deg) {
    let [x, y, z] = v.map((q, j) => q - c[j]),
      a = (deg * Math.PI) / 180,
      C = Math.cos(a),
      S = Math.sin(a);
    let q =
      axis === 'x'
        ? [x, y * C - z * S, y * S + z * C]
        : axis === 'y'
          ? [x * C + z * S, y, -x * S + z * C]
          : [x * C - y * S, x * S + y * C, z];
    return q.map((n, j) => n + c[j]);
  }
  function redraw(deg) {
    if (!mode) return;
    const d = window.paneroMotionAPI?.read();
    if (!d || d.id !== mode.pose || d.code !== last?.code) {
      overlay.replaceChildren();
      return;
    }
    overlay.replaceChildren();
    overlay.setAttribute('viewBox', '0 0 ' + d.width + ' ' + d.height);
    const P = d.project,
      p = d.raw;
    if (mode.kind.startsWith('neck') && p.headTop) {
      const c = [0, p.headTop[1] - 0.245, p.headTop[2] - 0.028],
        base = [c[0], c[1] + 0.23, c[2]],
        axis = mode.kind === 'neckYaw' ? 'y' : mode.kind === 'neckPitch' ? 'x' : 'z';
      const v = mode.kind === 'neckYaw' ? [c[0], c[1] + 0.16, c[2] + 0.28] : base;
      const q = rot(v, c, axis, deg);
      const cp = P(c),
        a = P(v),
        b = P(q);
      line(cp, a, 'panero-motion-dashed');
      line(cp, b);
      el('circle', { cx: cp[0], cy: cp[1], r: 4, class: 'panero-motion-joint' });
      label(
        [Math.max(35, Math.min(d.width - 35, b[0] + 24)), Math.max(20, b[1] - 12)],
        Math.round(deg) + '°',
      );
      if (mode.vision) {
        const gaze = mode.vision === 'standing' ? -10 : mode.vision === 'seated' ? -15 : 0,
          eye = [c[0], c[1] + 0.155, c[2] + 0.075],
          ep = rot(eye, c, axis, deg);
        if (mode.vision === 'horizontal' || mode.vision === 'reading') {
          const cone = mode.vision === 'reading' ? 20 : 60,
            pts = [ep];
          for (let a = -cone; a <= cone; a += 4) {
            const th = ((a + deg) * Math.PI) / 180;
            pts.push([ep[0] + 0.75 * Math.sin(th), ep[1], ep[2] + 0.75 * Math.cos(th)]);
          }
          el('polygon', { points: pts.map((v) => P(v).join(',')).join(' '), class: 'panero-cone' });
          const th = (deg * Math.PI) / 180;
          line(P(ep), P([ep[0] + 0.78 * Math.sin(th), ep[1], ep[2] + 0.78 * Math.cos(th)]));
          label(
            [Math.min(d.width - 50, P(pts[pts.length - 1])[0] + 12), Math.max(20, P(ep)[1] - 21)],
            '±' + cone + '°',
          );
        } else {
          const th = ((gaze - deg) * Math.PI) / 180,
            end = [ep[0], ep[1] + 0.75 * Math.sin(th), ep[2] + 0.75 * Math.cos(th)];
          line(P(ep), P([ep[0], ep[1], ep[2] + 0.75]), 'panero-motion-dashed');
          line(P(ep), P(end));
          const b = P(end);
          label(
            [Math.max(30, Math.min(d.width - 35, b[0])), Math.max(15, b[1] - 12)],
            Math.round(gaze - deg) + '°',
          );
        }
      }
    } else if (mode.kind === 'elbow' && p['elbow.L'] && p['wrist.L']) {
      const c = p['elbow.L'],
        a = P(p['wrist.L']),
        b = P(rot(p['wrist.L'], c, 'x', -deg));
      line(P(c), a, 'panero-motion-dashed');
      line(P(c), b);
      label([b[0] + 22, b[1] - 10], Math.round(deg) + '°');
    } else if (mode.kind === 'wrist' && p['wrist.R'] && p['fingertip.R']) {
      const c = p['wrist.R'],
        tip = p['fingertip.R'],
        a = P(tip),
        b = P(rot(tip, c, 'x', deg));
      line(P(c), a, 'panero-motion-dashed');
      line(P(c), b);
      label([b[0] + 15, b[1] - 10], Math.round(deg) + '°');
    } else if (mode.kind === 'ankle' && p['ankle.L'] && p['toe.L']) {
      const c = p['ankle.L'],
        a = P(p['toe.L']),
        b = P(rot(p['toe.L'], c, 'x', deg));
      line(P(c), a, 'panero-motion-dashed');
      line(P(c), b);
      label([b[0] + 15, b[1] - 10], Math.round(deg) + '°');
    } else if (mode.kind === 'shoulder' && p['shoulder.L'] && p['elbow.L']) {
      const c = p['shoulder.L'],
        a = P(p['elbow.L']),
        b = P(rot(p['elbow.L'], c, 'z', deg));
      line(P(c), a, 'panero-motion-dashed');
      line(P(c), b);
      label([b[0] + 15, b[1] - 10], Math.round(deg) + '°');
    } else if (mode.kind === 'kneeSeat' && p['knee.L'] && p['ankle.L']) {
      const c = p['knee.L'],
        a = P(p['ankle.L']),
        q = rot(p['ankle.L'], c, 'x', -(90 - deg)),
        b = P(q);
      line(P(c), a, 'panero-motion-dashed');
      line(P(c), b);
      line(P(p['hip.L']), P(c));
      label([b[0] + 15, b[1] - 10], Math.round(deg) + '°');
      const tip = p['toe.L'];
      if (tip) {
        const out = rot(tip, c, 'x', -(90 - deg));
        const x = P([c[0], d.floor, c[2]]),
          y = P([out[0], d.floor, out[2]]);
        line(x, y, 'panero-motion-dashed');
        label(
          [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2 - 10],
          window.orbitUnits.format(Math.round(Math.abs(out[2] - c[2]) * 1000)) + '*',
        );
      }
    }
  }
  function update(deg) {
    if (!mode) return;
    const result = window.paneroMotionAPI?.apply(mode.kind, deg);
    redraw(deg);
    if (slider) {
      slider.value = deg;
      const o = controls.querySelector('output');
      if (o) o.textContent = Math.round(deg) + '°';
    }
    return result;
  }
  function loop(t) {
    if (!playing || !mode) {
      raf = 0;
      return;
    }
    const period = 5000;
    if (phase === null) {
      // Begin on the displayed angle, including after dragging or pausing.
      const progress = (Number(slider.value) - mode.min) / (mode.max - mode.min);
      phase = Math.acos(1 - 2 * progress) / (2 * Math.PI);
    }
    if (lastFrame !== null) phase = (phase + (t - lastFrame) / period) % 1;
    lastFrame = t;
    const v = mode.min + (mode.max - mode.min) * (0.5 - 0.5 * Math.cos(2 * Math.PI * phase));
    update(v);
    raf = requestAnimationFrame(loop);
  }
  function pause() {
    playing = false;
    lastFrame = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function clear() {
    pause();
    phase = null;
    mode = null;
    controls.hidden = true;
    overlay.replaceChildren();
    window.paneroMotionAPI?.reset();
  }
  function activatePose() {
    if (!mode || mode.ready) return;
    const api = window.paneroMotionAPI;
    const pose = api?.read();
    if (pose?.id !== mode.pose || pose.code !== last?.code) return;
    mode.ready = true;
    api.camera(mode.view);
    slider.disabled = false;
    controls.querySelector('button').disabled = false;
    update(Number(slider.value));
  }
  function render() {
    if (!last) return;
    const c = last.code;
    meta = window.PANERO_NOTES[c];
    supplemental.hidden = !meta;
    sum.textContent = tr('کاربرد طراحی', 'Design application');
    body.textContent = meta ? tr(meta.fa, meta.en) : '';
    const m = motion[c]?.[last.guide ?? 0],
      key = c + '|' + (last.guide ?? 0);
    if (!m) {
      clear();
      return;
    }
    if (mode?.key === key) {
      if (slider) redraw(Number(slider.value));
      return;
    }
    clear();
    mode = { ...m, key };
    controls.hidden = false;
    controls.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = tr(...mode.title);
    const range = document.createElement('input');
    range.type = 'range';
    range.disabled = true;
    range.min = m.min;
    range.max = m.max;
    range.step = 1;
    range.value = m.init;
    range.dir = 'ltr';
    range.setAttribute('aria-label', title.textContent);
    slider = range;
    const output = document.createElement('output');
    output.textContent = m.init + '°';
    output.dir = 'ltr';
    const play = document.createElement('button');
    play.type = 'button';
    play.disabled = true;
    play.textContent = tr('پخش حرکت', 'Play motion');
    play.onclick = () => {
      if (playing) {
        pause();
        play.textContent = tr('پخش حرکت', 'Play motion');
      } else {
        playing = true;
        raf = requestAnimationFrame(loop);
        play.textContent = tr('توقف', 'Pause');
      }
    };
    range.oninput = () => {
      pause();
      phase = null;
      play.textContent = tr('پخش حرکت', 'Play motion');
      update(Number(range.value));
    };
    const foot = document.createElement('small');
    foot.textContent = motionNote();
    controls.append(title, range, output, play, foot);
    // A switch between two exercises can reuse the already-loaded pose.
    requestAnimationFrame(activatePose);
  }
  window.addEventListener('atlas:sheet', (e) => {
    last = e.detail;
    render();
  });
  window.addEventListener('atlas:idle', (e) => {
    if (e.detail) {
      last = null;
      supplemental.hidden = true;
      clear();
    }
  });
  window.addEventListener('atlas:language', () => {
    if (last && mode) {
      controls.querySelector('strong').textContent = tr(...mode.title);
      slider.setAttribute('aria-label', tr(...mode.title));
      controls.querySelector('button').textContent = playing
        ? tr('توقف', 'Pause')
        : tr('پخش حرکت', 'Play motion');
      controls.querySelector('small').textContent = motionNote();
    }
  });
  window.addEventListener('atlas:social', (e) => {
    if (e.detail) {
      clear();
      supplemental.hidden = true;
    }
  });
  window.addEventListener('panero:motion-ready', () => {
    if (last) {
      mode = null;
      render();
    }
  });
  function motionNote() {
    return tr(
      'حرکت مدل شماتیک است. ستاره فاصلهٔ روی مدل را مشخص می‌کند.',
      'Motion is illustrative. An asterisk marks a distance on the model.',
    );
  }
  function reproject() {
    if (mode && slider && !playing) redraw(Number(slider.value));
  }
  const canvas = document.getElementById('atlas-3d-canvas');
  // An uncached model can arrive long after the controls have been built.
  new MutationObserver(activatePose).observe(canvas, {
    attributes: true,
    attributeFilter: ['data-atlas-pose-id'],
  });
  new MutationObserver(reproject).observe(canvas, {
    attributes: true,
    attributeFilter: ['data-orbit-yaw', 'data-orbit-tilt', 'data-orbit-zoom'],
  });
  new ResizeObserver(reproject).observe(canvas);
  window.addEventListener('atlas:unit', reproject);
})();
