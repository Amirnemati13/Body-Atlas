(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const data = JSON.parse($('#book').textContent);
  const { sheets, metrics, cases, sources, review } = data;
  const query = new URL(location.href).searchParams;
  const local = location.protocol === 'file:';
  const groups = {
    school: ['کودکان ۶ تا ۱۱ سال', 'Children aged 6–11'],
    3: ['بدن در حالت نشسته و ایستاده', 'Sitting and standing dimensions'],
    4: ['دسترسی دست', 'Functional reach'],
    6: ['وضعیت بدن هنگام کار', 'Working postures'],
    8: ['سر، دست و پا', 'Head, hands and feet'],
  };
  const sections = {
    body: ['اندازه‌های بدن', 'Body measurements'],
    motion: ['حرکت مفاصل', 'Joint motion'],
    seat: ['نشیمن', 'Seating'],
    home: ['خانه', 'Residential'],
    office: ['محیط کار', 'Workplace'],
    public: ['خدمات و فروشگاه', 'Public facilities'],
    movement: ['عبور و دسترسی', 'Circulation'],
    vision: ['دید و نمایشگر', 'Vision and displays'],
  };
  const signs = {
    min: ['حداقل', 'Minimum'],
    max: ['حداکثر', 'Maximum'],
    range: ['بازه', 'Range'],
    'approx-range': ['بازهٔ تقریبی', 'Approx. range'],
    over: ['بیش از', 'Over'],
    approx: ['حدود', 'Approx.'],
    example: ['در نمونه', 'Example'],
    preferred: ['پیشنهاد کتاب', 'Book preference'],
  };
  const unique = (items) => [...new Set(items)];
  const valid = (key, options) => (options.includes(query.get(key)) ? query.get(key) : options[0]);
  let en = query.get('lang') === 'en';
  let unit = valid('unit', ['mm', 'cm', 'in']);
  let age = valid('age', ['6', '7', '8', '9', '10', '11']);
  let sex = valid('sex', ['female', 'male']);
  let filter = valid('sheet', ['', ...Object.keys(sheets)]);
  let current = query.get('id');
  let fromAge = valid('fromAge', ['', ...data.metadata.growthSheetAges.map(String)]);
  const sharedAge = () => data.metadata.growthSheetAges.includes(Number(age));
  let items = [];
  const tr = (fa, eng) => (en ? eng : fa);
  const label = (x) => tr(x.fa, x.en);
  const pair = (x) => tr(...x);
  const num = (v) =>
    Number(v).toLocaleString(en ? 'en' : 'fa', { useGrouping: false, maximumFractionDigits: 2 });
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u064b-\u065f\u200c\u200f]/g, '')
      .replace(/[يى]/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[۰-۹]/g, (n) => n.charCodeAt(0) - 1776)
      .replace(/[٠-٩]/g, (n) => n.charCodeAt(0) - 1632)
      .replace(/[\s.\-–‌]+/g, '');
  const text = (selector, value) => ($(selector).textContent = value);
  function element(tag, content, cls) {
    const el = document.createElement(tag);
    if (content != null) el.textContent = content;
    if (cls) el.className = cls;
    return el;
  }
  function options(selector, choices, value, name) {
    const select = $(selector);
    select.setAttribute('aria-label', name);
    select.replaceChildren(...choices.map(([id, txt]) => new Option(txt, id)));
    select.value = value;
  }
  function atlasURL(code) {
    const url = new URL(
      local ? 'https://amirnemati13.github.io/Body-Atlas/' : '../',
      location.href,
    );
    if (code) {
      url.searchParams.set('view', code);
      url.searchParams.set('unit', unit);
      if (code === '01B') {
        url.searchParams.set('sample', sex);
        if (sharedAge() || fromAge) url.searchParams.set('age', sharedAge() ? age : fromAge);
      }
    }
    if (en) url.searchParams.set('lang', 'en');
    return url.href;
  }
  function save() {
    const url = new URL(location.href);
    url.search = '';
    for (const [k, v] of Object.entries({
      lang: en ? 'en' : '',
      sheet: filter,
      id: current,
      q: $('#query').value,
      unit,
      age,
      sex,
      fromAge,
    })) {
      if (v) url.searchParams.set(k, v);
    }
    try {
      history.replaceState(null, '', url);
    } catch {}
  }
  function init() {
    const root = document.documentElement;
    root.lang = tr('fa', 'en');
    root.dir = tr('rtl', 'ltr');
    document.querySelectorAll('[data-en]').forEach((el) => {
      el.dataset.fa ??= el.textContent;
      el.textContent = label(el.dataset);
    });
    document.title = $('h1').textContent + ' | ' + tr('اطلس بدن', 'Body Atlas');
    $('#atlas-home').href = atlasURL();
    const toggle = $('#language');
    toggle.lang = tr('en', 'fa');
    toggle.textContent = tr('EN', 'فا');
    toggle.setAttribute('aria-label', tr('English', 'فارسی'));
    window.dispatchEvent(new Event('atlas:language'));
    const angles = cases.filter((c) => c.section === 'motion').length;
    text(
      '#overview',
      tr(
        num(metrics.length) +
          ' اندازهٔ بدن، ' +
          num(angles) +
          ' گروه حرکت و ' +
          num(cases.length - angles) +
          ' نمونهٔ طراحی از کتاب «ابعاد انسان و فضای داخلی»',
        num(metrics.length) +
          ' body measurements, ' +
          num(angles) +
          ' movement groups and ' +
          num(cases.length - angles) +
          ' design examples',
      ),
    );
    $('#query').placeholder = tr('نام اندازه، کد برگ یا صفحهٔ PDF', 'Measurement, sheet or PDF page');
    $('#query').setAttribute('aria-label', $('#query').placeholder);
    const linked = unique([...metrics, ...cases].flatMap((m) => m.sheets)).sort();
    if (!linked.includes(filter)) filter = '';
    options(
      '#sheet',
      [
        ['', tr('همهٔ برگ‌های مرتبط', 'All linked sheets')],
        ...linked.map((code) => [code, code + ' · ' + label(sheets[code])]),
      ],
      filter,
      tr('برگ اطلس', 'Atlas sheet'),
    );
    options(
      '#unit',
      [
        ['mm', tr('میلی‌متر', 'Millimetres')],
        ['cm', tr('سانتی‌متر', 'Centimetres')],
        ['in', tr('اینچ', 'Inches')],
      ],
      unit,
      tr('واحد طول', 'Length unit'),
    );
    options(
      '#age',
      [6, 7, 8, 9, 10, 11].map((a) => [a, num(a) + tr(' سال', ' years')]),
      age,
      tr('سن', 'Age'),
    );
    options(
      '#sex',
      [
        ['female', tr('دختران', 'Girls')],
        ['male', tr('پسران', 'Boys')],
      ],
      sex,
      tr('گروه', 'Group'),
    );
    $('#notes ul').replaceChildren(
      ...review.map((note) => {
        const li = element('li');
        li.append(element('bdi', 'PDF ' + note.pages.join(', ') + ' · ' + note.ref), ' ' + label(note));
        return li;
      }),
    );
    render();
  }
  function find() {
    const words = $('#query').value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const match = (m, extra) => {
      if (filter && !m.sheets.includes(filter)) return false;
      const s = normalize(
        [
          m.fa,
          m.en,
          m.id,
          ...m.sheets,
          ...m.sheets.flatMap((k) => [sheets[k].fa, sheets[k].en]),
          ...extra,
        ].join(' '),
      );
      return words.every((w) => s.includes(w));
    };
    const body = [];
    for (const key of ['school', '3', '4', '6', '8']) {
      const rows = metrics.filter(
        (m) =>
          (m.source === 'school' ? 'school' : m.table[0]) === key &&
          match(m, [
            m.table,
            m.page,
            m.application?.fa,
            m.application?.en,
            ...groups[key],
            sources[m.source].fa,
            sources[m.source].en,
          ]),
      );
      if (rows.length)
        body.push({
          id: 'table-' + key,
          section: 'body',
          rows,
          title: pair(groups[key]),
          pages: unique(rows.map((m) => m.page)).sort((a, b) => a - b),
          sheets: unique(rows.flatMap((m) => m.sheets)),
        });
    }
    const scenarios = cases
      .filter((c) =>
        match(c, [
          ...c.pages,
          ...sections[c.section],
          c.condition.fa,
          c.condition.en,
          ...c.dimensions.flatMap((d) => [d.fa, d.en]),
        ]),
      )
      .map((c) => ({ ...c, title: label(c) }));
    return Object.keys(sections).flatMap((section) =>
      [...body, ...scenarios].filter((m) => m.section === section),
    );
  }
  function render() {
    items = find();
    if (!items.some((o) => o.id === current)) current = items[0]?.id;
    const count = items.reduce((n, item) => n + (item.rows?.length || 1), 0);
    text(
      '#summary',
      tr(
        num(count) + ' موضوع در ' + num(items.length) + ' جدول',
        num(count) + ' entries in ' + num(items.length) + ' tables',
      ),
    );
    $('#clear').hidden = !filter && !$('#query').value;
    const list = $('#results');
    const scroll = list.scrollTop;
    list.replaceChildren();
    options(
      '#jump',
      items.map((m) => [m.id, m.title]),
      current,
      tr('انتخاب جدول', 'Select table'),
    );
    $('#jump').hidden = !items.length;
    $('#detail').hidden = !items.length;
    $('#empty').hidden = !!items.length;
    let section;
    for (const item of items) {
      if (item.section !== section) {
        section = item.section;
        list.append(element('h3', pair(sections[section])));
      }
      const b = element('button');
      b.type = 'button';
      b.dataset.id = item.id;
      b.append(
        element('span', item.title),
        element(
          'bdi',
          item.pages.length > 1 && item.rows
            ? item.pages[0] + '–' + item.pages.at(-1)
            : item.pages.at(-1),
        ),
      );
      b.onclick = () => choose(item.id);
      list.append(b);
    }
    list.scrollTop = scroll;
    choose(current);
    const active = list.querySelector('[aria-pressed=true]');
    if (
      active &&
      (active.offsetTop < scroll || active.offsetTop + active.offsetHeight > scroll + list.clientHeight)
    )
      list.scrollTop = Math.max(0, active.offsetTop - 42);
  }
  function choose(id) {
    current = id;
    $('#jump').value = id || '';
    for (const b of document.querySelectorAll('#results button'))
      b.setAttribute('aria-pressed', String(b.dataset.id === id));
    save();
    const item = items.find((o) => o.id === id);
    if (!item) return;
    const { rows } = item;
    const school = id === 'table-school';
    const motion = item.section === 'motion';
    const degreeOnly = !rows && item.dimensions.every((d) => d.unit === 'deg');
    $('#sample').hidden = !school;
    $('#unit').hidden = degreeOnly || !!rows?.every((m) => m.unit === 'kg');
    text('#heading', item.title);
    const type = rows
      ? tr('اندازهٔ بدن', 'Body measurement')
      : motion
        ? tr('حرکت مفصل در شکل کتاب', 'Joint motion diagram')
        : tr('نمونهٔ تاریخی طراحی', 'Historical design example');
    $('#kind').replaceChildren(type, element('bdi', 'PDF ' + item.pages.join(' · ')));
    text(
      '#condition',
      rows
        ? school
          ? label(sources.school)
          : tr(
              'صدک‌های ثبت‌شده در گروه‌های تاریخی کتاب. گروه هر ردیف زیر جدول آمده است.',
              'Reported percentiles from the book’s historical samples. Sources are listed below.',
            )
        : label(item.condition),
    );
    $('#values').replaceChildren();
    if (school && fromAge && (+fromAge < 6 || +fromAge > 11)) {
      $('#values').append(
        element(
          'p',
          tr(
            'برای سن ' +
              num(fromAge) +
              ' سال در این جدول داده‌ای وجود ندارد. اعداد زیر مربوط به سن انتخاب‌شده در همین صفحه‌اند.',
            'Age ' +
              fromAge +
              ' is outside this survey. The values below use the age selected on this page.',
          ),
          'age-note',
        ),
      );
    }
    if (rows) drawBody(rows, school);
    else drawCase(item, motion);
    text(
      '#guide',
      rows
        ? tr(
            'صدک ۵ یعنی حدود ۵ درصد از همان گروه، اندازه‌ای برابر یا کوچک‌تر داشته‌اند. از اندازهٔ بدن به‌تنهایی نمی‌توان اندازهٔ محصول را تعیین کرد.',
            'At P5, roughly 5% of that group measured at or below this value. Product sizing requires more than a body measurement.',
          )
        : motion
          ? tr(
              'این زاویه‌ها از شکل‌های تاریخی کتاب گرفته شده‌اند و دامنهٔ بالینی فرد را تعیین نمی‌کنند.',
              'These historical figure values do not establish an individual’s clinical range.',
            )
          : tr(
              'این مثال به شرایط شکل کتاب مربوط است. برای اجرای پروژه، ضوابط روز محل و مشخصات واقعی تجهیزات را بررسی کنید.',
              'These figures describe the book’s example. Check local requirements and actual equipment before use.',
            ),
    );
    const cross = $('#crosslinks');
    cross.replaceChildren(element('span', tr('برگ‌های مرتبط', 'Linked sheets')));
    for (const code of item.sheets) {
      const link = element('a');
      link.href = atlasURL(code);
      link.append(element('bdi', code), ' ' + label(sheets[code]));
      if (code === '01B' && !sharedAge()) link.append(tr(' (سن‌های دیگر)', ' (other ages)'));
      cross.append(link);
    }
  }

  function table(headers) {
    const t = element('table');
    t.setAttribute('aria-labelledby', 'heading');
    const head = t.createTHead().insertRow();
    for (const name of headers) {
      const th = element('th', name);
      th.scope = 'col';
      head.append(th);
    }
    $('#values').append(t);
    return t.createTBody();
  }
  function row(body, title, ref, values, hint) {
    const r = body.insertRow();
    const th = element('th');
    th.scope = 'row';
    th.append(title);
    if (hint) th.append(element('small', label(hint)));
    if (ref) th.append(element('bdi', ref));
    r.append(th);
    for (const v of values) r.insertCell().append(typeof v === 'string' ? v : element('bdi', v.number));
  }
  const length = (mm) => num(mm / { mm: 1, cm: 10, in: 25.4 }[unit]);
  function drawBody(rows, school) {
    const group = tr('گروه', 'Group');
    const refs = unique(rows.map((m) => m.source));
    const body = table([
      tr('اندازه', 'Measurement'),
      ...(school ? [] : [group]),
      ...rows[0].percentiles.map((p) => tr('صدک ' + num(p), 'P' + p)),
    ]);
    for (const m of rows) {
      for (const s of m.samples) {
        if (school && (s.age !== Number(age) || s.sex !== sex)) continue;
        const ref =
          m.table +
          ' · PDF ' +
          m.page +
          (refs.length > 1 ? ' [' + (refs.indexOf(m.source) + 1) + ']' : '');
        row(
          body,
          label(m),
          ref,
          [
            ...(school ? [] : [s.sex === 'male' ? tr('مردان', 'Men') : tr('زنان', 'Women')]),
            ...s[m.unit].map((v) => ({ number: m.unit === 'kg' ? num(v) + ' kg' : length(v) })),
          ],
          m.application,
        );
      }
    }
    if (school) {
      $('#values').append(
        element(
          'p',
          tr(
            'متن زیر هر اندازه، کاربرد پیشنهادی اطلس است. سن‌های مشترک با برگ قد کودکان فقط ۷ و ۹ سال‌اند.',
            'The note under each measure suggests a design use. Only ages 7 and 9 overlap with the atlas stature sheet.',
          ),
          'credit',
        ),
      );
    }
    if (!school)
      refs.forEach((key, i) => {
        const p = element('p', null, 'credit');
        if (refs.length > 1) p.append(element('bdi', '[' + (i + 1) + ']'), ' ');
        p.append(label(sources[key]), ' ', element('bdi', 'PDF ' + sources[key].pages.join(', ')));
        $('#values').append(p);
      });
  }
  function drawCase(item, motion) {
    const t = table([tr('اندازه', 'Dimension'), tr('نوع', 'Type'), tr('مقدار', 'Value')]);
    for (const d of item.dimensions) {
      const degree = d.unit === 'deg';
      const values = degree || unit === 'in' ? d.original.map(num) : d.mm.map(length);
      const ref = { figure: tr('شکل', 'Diagram'), text: tr('متن کتاب', 'Book text') }[d.mark] || d.mark;
      row(t, label(d), ref, [
        motion ? tr('شکل کتاب', 'Diagram') : pair(signs[d.kind]),
        { number: values.join(' – ') + (degree ? '°' : '') },
      ]);
    }
  }
  $('#query').value = query.get('q') || '';
  $('#query').oninput = render;
  $('#sheet').onchange = (e) => {
    filter = e.target.value;
    current = null;
    render();
  };
  $('#clear').onclick = () => {
    filter = '';
    $('#sheet').value = '';
    $('#query').value = '';
    current = null;
    render();
    $('#query').focus();
  };
  $('#jump').onchange = (e) => choose(e.target.value);
  $('#unit').onchange = (e) => {
    unit = e.target.value;
    choose(current);
  };
  $('#age').onchange = (e) => {
    age = e.target.value;
    fromAge = '';
    choose(current);
  };
  $('#sex').onchange = (e) => {
    sex = e.target.value;
    choose(current);
  };
  $('#language').onclick = () => {
    en = !en;
    init();
  };
  init();
})();
