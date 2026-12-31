(() => {
  'use strict';

  const tr = (fa, en) => (window.atlasLanguage.current === 'en' ? en : fa);
  const lamps = ['day', 'warm', 'neutral'];
  const labels = {
    day: ['روز · D65', 'Day · D65'],
    warm: ['نور گرم', 'Warm LED'],
    neutral: ['نور خنثی', 'Neutral LED'],
    white: ['سفید', 'White'],
    cream: ['کرم', 'Cream'],
    blue: ['آبی', 'Blue'],
    dark: ['تیره', 'Dark'],
    light: ['روشن', 'Light'],
    spectra: ['طیف', 'Spectrum'],
    vision: ['دید', 'Vision'],
    gamut: ['گسترهٔ رنگ', 'Gamut'],
  };
  let lamp = 'day';
  let paper = 'cream';
  let ink = 'dark';
  let mode = 'spectra';

  // Original CIE samples, cited under Sources below. Columns are wavelength
  // (nm), x-bar, y-bar, z-bar, D65, LED-B1 and LED-B3.
  const samples = [
    [380, 0.001368, 0.000039, 0.006450001, 49.9755, 0, 0],
    [385, 0.002236, 0.000064, 0.01054999, 52.3118, 0.01, 0],
    [390, 0.004243, 0.00012, 0.02005001, 54.6482, 0.01, 0.01],
    [395, 0.00765, 0.000217, 0.03621, 68.7015, 0.02, 0.02],
    [400, 0.01431, 0.000396, 0.06785001, 82.7549, 0.04, 0.05],
    [405, 0.02319, 0.00064, 0.1102, 87.1204, 0.07, 0.11],
    [410, 0.04351, 0.00121, 0.2074, 91.486, 0.15, 0.25],
    [415, 0.07763, 0.00218, 0.3713, 92.4589, 0.28, 0.56],
    [420, 0.13438, 0.004, 0.6456, 93.4318, 0.53, 1.2],
    [425, 0.21477, 0.0073, 1.0390501, 90.057, 0.92, 2.37],
    [430, 0.2839, 0.0116, 1.3856, 86.6823, 1.54, 4.24],
    [435, 0.3285, 0.01684, 1.62296, 95.7736, 2.52, 7.17],
    [440, 0.34828, 0.023, 1.74706, 104.865, 4.16, 12.11],
    [445, 0.34806, 0.0298, 1.7826, 110.936, 6.39, 17.7],
    [450, 0.3362, 0.038, 1.77211, 117.008, 7.89, 18.87],
    [455, 0.3187, 0.048, 1.7441, 117.41, 7.57, 14.58],
    [460, 0.2908, 0.06, 1.6692, 117.812, 6.25, 9.9],
    [465, 0.2511, 0.0739, 1.5281, 116.336, 5.16, 7.53],
    [470, 0.19536, 0.09098, 1.28764, 114.861, 4.37, 6.02],
    [475, 0.1421, 0.1126, 1.0419, 115.392, 3.84, 5.11],
    [480, 0.09564, 0.13902, 0.8129501, 115.923, 3.7, 5.17],
    [485, 0.05795001, 0.1693, 0.6162, 112.367, 3.88, 5.82],
    [490, 0.03201, 0.20802, 0.46518, 108.811, 4.26, 6.77],
    [495, 0.0147, 0.2586, 0.3533, 109.082, 4.79, 7.88],
    [500, 0.0049, 0.323, 0.272, 109.354, 5.41, 8.94],
    [505, 0.0024, 0.4073, 0.2123, 108.578, 6.05, 9.82],
    [510, 0.0093, 0.503, 0.1582, 107.802, 6.7, 10.52],
    [515, 0.0291, 0.6082, 0.1117, 106.296, 7.34, 11.06],
    [520, 0.06327, 0.71, 0.07824999, 104.79, 7.98, 11.51],
    [525, 0.1096, 0.7932, 0.05725001, 106.239, 8.64, 11.93],
    [530, 0.1655, 0.862, 0.04216, 107.689, 9.31, 12.37],
    [535, 0.2257499, 0.9148501, 0.02984, 106.047, 10.02, 12.83],
    [540, 0.2904, 0.954, 0.0203, 104.405, 10.76, 13.31],
    [545, 0.3597, 0.9803, 0.0134, 104.225, 11.53, 13.79],
    [550, 0.4334499, 0.9949501, 0.008749999, 104.046, 12.38, 14.26],
    [555, 0.5120501, 1, 0.005749999, 102.023, 13.28, 14.68],
    [560, 0.5945, 0.995, 0.0039, 100, 14.23, 15.08],
    [565, 0.6784, 0.9786, 0.002749999, 98.1671, 15.2, 15.42],
    [570, 0.7621, 0.952, 0.0021, 96.3342, 16.2, 15.72],
    [575, 0.8425, 0.9154, 0.0018, 96.0611, 17.19, 15.97],
    [580, 0.9163, 0.87, 0.001650001, 95.788, 18.14, 16.18],
    [585, 0.9786, 0.8163, 0.0014, 92.2368, 19.02, 16.37],
    [590, 1.0263, 0.757, 0.0011, 88.6856, 19.78, 16.5],
    [595, 1.0567, 0.6949, 0.001, 89.3459, 20.38, 16.55],
    [600, 1.0622, 0.631, 0.0008, 90.0062, 20.8, 16.5],
    [605, 1.0456, 0.5668, 0.0006, 89.8026, 21, 16.32],
    [610, 1.0026, 0.503, 0.00034, 89.5991, 20.97, 16],
    [615, 0.9384, 0.4412, 0.00024, 88.6489, 20.71, 15.54],
    [620, 0.8544499, 0.381, 0.00019, 87.6987, 20.23, 14.96],
    [625, 0.7514, 0.321, 0.0001, 85.4936, 19.56, 14.27],
    [630, 0.6424, 0.265, 0.00004999999, 83.2886, 18.76, 13.48],
    [635, 0.5419, 0.217, 0.00003, 83.4939, 17.82, 12.62],
    [640, 0.4479, 0.175, 0.00002, 83.6992, 16.78, 11.71],
    [645, 0.3608, 0.1382, 0.00001, 81.863, 15.66, 10.78],
    [650, 0.2835, 0.107, 0, 80.0268, 14.49, 9.85],
    [655, 0.2187, 0.0816, 0, 80.1207, 13.31, 8.93],
    [660, 0.1649, 0.061, 0, 80.2146, 12.15, 8.04],
    [665, 0.1212, 0.04458, 0, 81.2462, 11.02, 7.2],
    [670, 0.0874, 0.032, 0, 82.2778, 9.95, 6.42],
    [675, 0.0636, 0.0232, 0, 80.281, 8.93, 5.69],
    [680, 0.04677, 0.017, 0, 78.2842, 7.98, 5.02],
    [685, 0.0329, 0.01192, 0, 74.0027, 7.1, 4.42],
    [690, 0.0227, 0.00821, 0, 69.7213, 6.3, 3.88],
    [695, 0.01584, 0.005723, 0, 70.6652, 5.57, 3.39],
    [700, 0.01135916, 0.004102, 0, 71.6091, 4.89, 2.95],
    [705, 0.008110916, 0.002929, 0, 72.979, 4.26, 2.56],
    [710, 0.005790346, 0.002091, 0, 74.349, 3.72, 2.22],
    [715, 0.004109457, 0.001484, 0, 67.9765, 3.25, 1.92],
    [720, 0.002899327, 0.001047, 0, 61.604, 2.83, 1.65],
    [725, 0.00204919, 0.00074, 0, 65.7448, 2.47, 1.43],
    [730, 0.001439971, 0.00052, 0, 69.8856, 2.15, 1.23],
    [735, 0.0009999493, 0.0003611, 0, 72.4863, 1.87, 1.06],
    [740, 0.0006900786, 0.0002492, 0, 75.087, 1.63, 0.91],
    [745, 0.0004760213, 0.0001719, 0, 69.3398, 1.42, 0.78],
    [750, 0.0003323011, 0.00012, 0, 63.5927, 1.25, 0.68],
    [755, 0.0002348261, 0.0000848, 0, 55.0054, 1.1, 0.58],
    [760, 0.0001661505, 0.00006, 0, 46.4182, 0.97, 0.5],
    [765, 0.000117413, 0.0000424, 0, 56.6118, 0.86, 0.43],
    [770, 0.00008307527, 0.00003, 0, 66.8054, 0.76, 0.37],
    [775, 0.00005870652, 0.0000212, 0, 65.0941, 0.68, 0.32],
    [780, 0.00004150994, 0.00001499, 0, 63.3828, 0.61, 0.28],
  ];
  const lampColumn = { day: 4, warm: 5, neutral: 6 };
  const response = (n, center, width) => 1 / (1 + Math.exp(-(n - center) / width));
  const reflectance = {
    white: (n) => 0.87 + 0.035 * response(n, 505, 52),
    cream: (n) => 0.47 + 0.45 * response(n, 510, 42),
    blue: (n) => 0.12 + 0.52 * Math.exp(-(((n - 458) / 54) ** 2)) + 0.1 * response(n, 663, 21),
  };

  function reflectedXYZ(light, surface) {
    const column = lampColumn[light];
    const xyz = [0, 0, 0];
    let norm = 0;
    for (const row of samples) {
      const power = row[column];
      const reflected = reflectance[surface](row[0]) * power;
      norm += power * row[2];
      for (let i = 0; i < 3; i++) xyz[i] += reflected * row[i + 1];
    }
    return xyz.map((value) => value / norm);
  }

  function toSRGB([x, y, z]) {
    const channels = [
      3.24096994 * x - 1.53738318 * y - 0.49861076 * z,
      -0.96924364 * x + 1.8759675 * y + 0.04155506 * z,
      0.05563008 * x - 0.20397696 * y + 1.05697151 * z,
    ];
    return (
      '#' +
      channels
        .map((channel) => {
          const linear = Math.max(0, Math.min(1, channel));
          const encoded = linear < 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
          return Math.round(255 * encoded)
            .toString(16)
            .padStart(2, '0');
        })
        .join('')
        .toUpperCase()
    );
  }

  function luminance(hex) {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((pair) => {
        const value = parseInt(pair, 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  const stage = document.createElement('section');
  stage.id = 'orbit-light-stage';
  stage.hidden = true;
  stage.setAttribute('aria-labelledby', 'orbit-light-heading');
  stage.innerHTML = `
    <h2 id="orbit-light-heading"></h2>
    <div class="ol-swatches">
      <figure>
        <div class="ol-swatch" id="ol-paper"></div>
        <figcaption><span id="ol-paper-name"></span><code dir="ltr" id="ol-paper-hex"></code></figcaption>
      </figure>
      <figure>
        <div class="ol-swatch" id="ol-screen"></div>
        <figcaption><span id="ol-screen-name"></span><code dir="ltr" id="ol-screen-hex"></code></figcaption>
      </figure>
    </div>
    <div class="ol-chart">
      <div class="ol-chart-tabs" role="group">
        <button type="button" data-ol-mode="spectra"></button>
        <button type="button" data-ol-mode="vision"></button>
        <button type="button" data-ol-mode="gamut"></button>
      </div>
      <p id="ol-chart-label"></p>
      <div class="ol-spectrum-pane">
        <svg class="ol-plot" viewBox="0 0 386 136" direction="ltr" role="img" aria-labelledby="ol-chart-label">
          <path class="ol-grid" d="M34 10H369 M34 57H369 M34 104H369 M34 10V104 M101 10V104 M168 10V104 M235 10V104 M302 10V104 M369 10V104"/>
          <g text-anchor="middle" class="ol-x"></g>
          <g text-anchor="end" class="ol-y"></g>
          <path class="ol-incident"/><path class="ol-reflected"/><path class="ol-wave-mark"/>
          <circle class="ol-mark-light" r="3.5"/><circle class="ol-mark-reflect" r="3.5"/>
        </svg>
        <div class="ol-inspect">
          <input type="range" min="380" max="780" step="5" value="555" dir="ltr" id="ol-wave">
          <output for="ol-wave" id="ol-wave-read"></output>
        </div>
      </div>
      <div class="ol-gamut" hidden>
        <svg viewBox="0 0 386 154" direction="ltr" role="img" aria-labelledby="ol-chart-label">
          <path class="ol-grid" d="M47 9V139H197 M47 104H197 M47 69H197 M47 34H197 M82 9V139 M117 9V139 M152 9V139 M187 9V139"/>
          <text x="202" y="143">x</text><text x="32" y="15">y</text>
          <path class="ol-p3"/><path class="ol-srgb"/><circle class="ol-white" r="3"/>
          <path class="ol-p3" d="M240 45h25"/><text x="275" y="49">Display P3</text>
          <path class="ol-srgb" d="M240 76h25"/><text x="275" y="80">sRGB</text>
          <circle class="ol-white" cx="252" cy="107" r="3"/><text x="275" y="111">D65</text>
        </svg>
      </div>
    </div>`;
  document.getElementById('orbit-poses').append(stage);

  const controls = document.createElement('section');
  controls.id = 'orbit-light-controls';
  controls.hidden = true;
  controls.innerHTML = `
    <fieldset>
      <legend id="ol-light-label"></legend>
      <div class="ol-options">
        <button type="button" data-ol-light="day"></button>
        <button type="button" data-ol-light="warm"></button>
        <button type="button" data-ol-light="neutral"></button>
      </div>
    </fieldset>
    <fieldset>
      <legend id="ol-surface-label"></legend>
      <div class="ol-options">
        <button type="button" data-ol-surface="white"></button>
        <button type="button" data-ol-surface="cream"></button>
        <button type="button" data-ol-surface="blue"></button>
      </div>
    </fieldset>
    <fieldset>
      <legend id="ol-ink-label"></legend>
      <div class="ol-options">
        <button type="button" data-ol-ink="dark"></button>
        <button type="button" data-ol-ink="light"></button>
      </div>
    </fieldset>
    <div id="ol-contrast" role="status">
      <span></span><bdi dir="ltr"></bdi><strong></strong>
    </div>
    <p id="ol-insight" aria-live="polite"></p>
    <p id="ol-disclaimer"></p>
    <details>
      <summary id="ol-sources-label"></summary>
      <p id="ol-source-note"></p>
      <p dir="ltr">
        <a href="https://doi.org/10.25039/CIE.DS.xvudnb9b">CIE 1931</a> ·
        <a href="https://doi.org/10.25039/CIE.DS.hjfjmt59">D65</a> ·
        <a href="https://doi.org/10.25039/CIE.DS.vgssnyfg">LED-B1/B3</a> ·
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ·
        <a href="https://www.w3.org/TR/css-color-4/">W3C Color</a> ·
        <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">WCAG</a>
      </p>
    </details>`;
  const readout = document.getElementById('orbit-readout');
  readout.insertBefore(controls, readout.querySelector('#topics'));

  const find = (selector) => stage.querySelector(selector) || controls.querySelector(selector);
  const write = (selector, fa, en) => {
    find(selector).textContent = tr(fa, en);
  };
  const format = (n) =>
    Math.round(n).toLocaleString(window.atlasLanguage.current, { useGrouping: false });
  const plot = find('.ol-plot');
  const wave = find('#ol-wave');
  const x = (index) => 34 + (index * 335) / (samples.length - 1);
  const y = (value) => 104 - value * 94;
  const path = (fn) =>
    samples
      .map((row, index) => (index ? 'L' : 'M') + x(index).toFixed(2) + ' ' + y(fn(row)).toFixed(2))
      .join(' ');

  function drawGamut() {
    // Both CIE xy axes use the same scale so the triangles retain their shape.
    const project = ([u, v]) => [47 + u * 175, 139 - v * 175];
    const triangle = (points) => 'M' + points.map(project).join('L') + 'Z';
    find('.ol-p3').setAttribute(
      'd',
      triangle([
        [0.68, 0.32],
        [0.265, 0.69],
        [0.15, 0.06],
      ]),
    );
    find('.ol-srgb').setAttribute(
      'd',
      triangle([
        [0.64, 0.33],
        [0.3, 0.6],
        [0.15, 0.06],
      ]),
    );
    const [cx, cy] = project([0.3127, 0.329]);
    find('.ol-white').setAttribute('cx', cx);
    find('.ol-white').setAttribute('cy', cy);
  }
  drawGamut();

  const peaks = Object.fromEntries(
    lamps.map((key) => [key, Math.max(...samples.map((row) => row[lampColumn[key]]))]),
  );
  const power = (row) => (mode === 'vision' ? row[2] : row[lampColumn[lamp]] / peaks[lamp]);
  const reflected = (row) => power(row) * reflectance[paper](row[0]);

  function readWave() {
    const nm = Number(wave.value);
    const index = (nm - 380) / 5;
    const row = samples[index];
    const incident = power(row);
    const bounce = reflected(row);
    find('.ol-wave-mark').setAttribute('d', 'M' + x(index) + ' 10V104');
    for (const [selector, value] of [
      ['.ol-mark-light', incident],
      ['.ol-mark-reflect', bounce],
    ]) {
      find(selector).setAttribute('cx', x(index));
      find(selector).setAttribute('cy', y(value));
    }
    const light = format(100 * incident);
    const back = format(100 * bounce);
    const description =
      mode === 'vision'
        ? tr('حساسیت ' + light + '٪', 'Sensitivity ' + light + '%')
        : tr(
            'نور ' + light + '٪ · بازتاب ' + back + '٪',
            'Light ' + light + '% · Reflected ' + back + '%',
          );
    const caption = format(nm) + tr(' نانومتر', ' nm') + ' · ' + description;
    find('#ol-wave-read').textContent = caption;
    wave.setAttribute('aria-valuetext', caption);
  }

  function drawChart() {
    find('.ol-spectrum-pane').hidden = mode === 'gamut';
    find('.ol-gamut').hidden = mode !== 'gamut';
    if (mode === 'gamut') {
      write('#ol-chart-label', 'گسترهٔ رنگ در نمودار CIE xy', 'Display gamut · CIE xy');
      return;
    }

    find('.ol-x').innerHTML = [380, 460, 540, 620, 700, 780]
      .map((n, i) => '<text x="' + (34 + 67 * i) + '" y="125">' + format(n) + '</text>')
      .join('');
    find('.ol-y').innerHTML = [100, 50, 0]
      .map((n) => '<text x="27" y="' + (y(n / 100) + 4) + '">' + format(n) + '</text>')
      .join('');
    const vision = mode === 'vision';
    find('.ol-mark-reflect').style.display = vision ? 'none' : '';
    find('.ol-incident').setAttribute('d', path(power));
    find('.ol-reflected').setAttribute('d', vision ? '' : path(reflected));
    if (vision) write('#ol-chart-label', 'حساسیت چشم در روشنایی', 'Photopic sensitivity');
    else write('#ol-chart-label', 'نور تابیده و بازتاب کاغذ', 'Incident and reflected light');
    readWave();
  }

  function render() {
    stage.dir = controls.dir = tr('rtl', 'ltr');
    find('.ol-chart-tabs').setAttribute('aria-label', tr('نوع نمودار', 'Chart type'));
    wave.setAttribute('aria-label', tr('طول موج', 'Wavelength'));
    const display = toSRGB(reflectedXYZ('day', paper));
    const actual = toSRGB(reflectedXYZ(lamp, paper));
    const text = ink === 'dark' ? '#171C20' : '#FFFFFF';
    for (const [id, hex] of [
      ['paper', actual],
      ['screen', display],
    ]) {
      const swatch = find('#ol-' + id);
      swatch.style.backgroundColor = hex;
      swatch.style.color = text;
      swatch.textContent = tr('نمونه', 'Aa');
      find('#ol-' + id + '-hex').textContent = hex;
    }
    const a = luminance(text);
    const b = luminance(display);
    const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const passes = contrast >= 4.5;
    write('#ol-contrast span', 'کنتراست متن روی نمایشگر', 'Display text contrast');
    find('#ol-contrast bdi').textContent =
      contrast.toLocaleString(window.atlasLanguage.current, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      }) +
      ':' +
      format(1);
    find('#ol-contrast strong').textContent = passes
      ? tr('مطابق AA', 'Meets AA')
      : tr('کمتر از AA', 'Below AA');
    find('#ol-contrast').dataset.passes = String(passes);

    write('#orbit-light-heading', 'یک رنگ روی کاغذ و نمایشگر', 'One color on paper and screen');
    write('#ol-paper-name', 'کاغذ', 'Paper');
    write('#ol-screen-name', 'نمایشگر', 'Display');
    write('#ol-light-label', 'نور روی کاغذ', 'Paper illumination');
    write('#ol-surface-label', 'رنگ کاغذ', 'Paper color');
    write('#ol-ink-label', 'رنگ نوشته', 'Text color');
    if (lamp === 'day')
      write(
        '#ol-insight',
        'نور گرم را انتخاب کنید و رنگ کاغذ را با نمایشگر بسنجید.',
        'Select the warm LED to compare the paper with the display.',
      );
    else
      write(
        '#ol-insight',
        'با تغییر نور، رنگ کاغذ عوض می‌شود و رنگ نمایشگر ثابت می‌ماند.',
        'Changing the lamp affects the paper. The display stays fixed.',
      );
    write(
      '#ol-disclaimer',
      'این شبیه‌سازی آموزشی از مدل فرضی بازتاب کاغذ استفاده می‌کند.',
      'This demonstration uses a simulated paper reflectance.',
    );
    write('#ol-sources-label', 'منابع و روش محاسبه', 'Sources and method');
    write(
      '#ol-source-note',
      'طیف نور از داده‌های CIE در بازهٔ ۳۸۰ تا ۷۸۰ نانومتر با گام ۵ نانومتر گرفته شده است. خط‌چین حاصل ضرب نور تابیده در بازتاب فرضی کاغذ است. نمودار دید بر پایهٔ تابع ȳ است. نسبت کنتراست برای متن معمولی روی نمایشگر sRGB محاسبه می‌شود.',
      'CIE spectra from 380 to 780 nm in 5 nm steps. The dashed line multiplies incident light by simulated reflectance. Vision uses the ȳ function. The contrast check is for normal text on an sRGB display.',
    );

    for (const [key, value] of Object.entries({ light: lamp, surface: paper, ink, mode })) {
      const group = key === 'mode' ? stage : controls;
      for (const button of group.querySelectorAll('[data-ol-' + key + ']')) {
        const option = button.getAttribute('data-ol-' + key);
        button.textContent = tr(...labels[option]);
        button.setAttribute('aria-pressed', String(option === value));
      }
    }
    drawChart();
  }

  controls.addEventListener('click', (event) => {
    const option = event.target.closest('button')?.dataset;
    if (!option) return;
    if (option.olLight) {
      window.dispatchEvent(
        new CustomEvent('atlas:light-select', { detail: lamps.indexOf(option.olLight) }),
      );
      return;
    }
    if (option.olSurface) paper = option.olSurface;
    if (option.olInk) ink = option.olInk;
    render();
  });
  find('.ol-chart-tabs').addEventListener('click', (event) => {
    const option = event.target.closest('button')?.dataset.olMode;
    if (!option) return;
    mode = option;
    render();
  });
  wave.addEventListener('input', readWave);
  plot.addEventListener('click', (event) => {
    const box = plot.getBoundingClientRect();
    const localX = ((event.clientX - box.left) * 386) / box.width;
    const index = Math.max(0, Math.min(80, Math.round(((localX - 34) * 80) / 335)));
    wave.value = 380 + index * 5;
    readWave();
  });

  function setVisible(visible) {
    stage.hidden = controls.hidden = !visible;
    document.body.classList.toggle('orbit-lightlab-mode', visible);
  }
  window.addEventListener('atlas:sheet', (event) => {
    setVisible(event.detail.code === '09B');
    if (!stage.hidden) {
      lamp = lamps[event.detail.guide] || 'day';
      render();
    }
  });
  window.addEventListener('atlas:language', () => {
    if (!stage.hidden) render();
  });
  for (const type of ['atlas:idle', 'atlas:social']) {
    window.addEventListener(type, (event) => {
      if (event.detail) setVisible(false);
    });
  }
})();
