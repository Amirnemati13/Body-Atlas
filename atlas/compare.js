import { $, tr, number, element, button, translate, metricKey, metrics, sheets } from './catalog.js';
import { sourceLabels, ageGroups, preferences } from './sheet.js';

// Compare published values for the same key. Neither interpolate a missing
// percentile nor treat a selected group as representative of a whole country.
export function compare(state, select) {
  const leaf = sheets.get(state.code);
  const growth = leaf.kind === 'age';
  const modal = $('#comparison');
  const field = $('#compare-metric');
  const pin = $('[data-measure-pinned]')?.dataset.measureKey;
  const { sample, unit, ageGroup } = preferences;
  const selected = pin || $('[data-measure-key]').dataset.measureKey;
  const percentiles = [5, 50, 95];

  $('#compare-title').textContent = growth
    ? tr('مقایسهٔ قد در سنین مختلف', 'Stature by age')
    : tr('مقایسهٔ نمونه‌ها', 'Compare populations');
  const label = $('#sample').selectedOptions[0].text;
  $('#sample-info').textContent = label + ' · ' + unit;
  field.hidden = growth;
  field.replaceChildren(...metrics(leaf).map((name) => new Option(translate(name), metricKey(name))));
  if (!growth) field.value = selected;

  function render() {
    const table = $('#compare-table');
    const title = growth ? tr('سن به سال', 'Age in years') : tr('نمونه', 'Population');
    table.replaceChildren();
    const headers = table.createTHead().insertRow();
    for (const text of [title, ...percentiles.map((p) => 'P' + p)]) headers.append(element('th', text));
    const body = table.createTBody();
    let hasMissing = false;
    function add(name, values, points, params) {
      const line = body.insertRow();
      const rowLabel = element('th', name);
      rowLabel.scope = 'row';
      line.append(rowLabel);
      for (const p of percentiles) {
        const mm = values?.[points.indexOf(p)];
        const cell = line.insertCell();
        if (!Number.isFinite(mm)) {
          cell.textContent = '—';
          hasMissing = true;
          continue;
        }
        const value = window.orbitUnits.format(mm).split(' ')[0];
        const action = button(value, () => {
          modal.close();
          select({ ...params, percentile: p, key: growth ? 'Growth P' + p : field.value });
        });
        action.setAttribute('aria-label', name + ' · P' + p + ' · ' + value + ' ' + unit);
        cell.append(action);
      }
    }
    if (growth)
      leaf.ages.forEach((age, i) => add(number(age), leaf.values[sample][i], leaf.percent, { age }));
    else
      for (const [source, data] of Object.entries(leaf.sources)) {
        const index = data.metrics.findIndex((name) => metricKey(name) === field.value);
        if (index < 0) continue;
        const values = (data.ageValues?.[ageGroup] ?? data.values)[sample][index];
        const age = data.ageValues ? ' · ' + tr(...ageGroups[ageGroup]) : '';
        add(tr(...sourceLabels[source]) + age, values, data.p, { source });
      }
    const note = tr(
      'برای دیدن اندازه روی برگ، عدد را انتخاب کنید.',
      'Select a value to open it on the sheet.',
    );
    $('#compare-note').textContent =
      note +
      ' ' +
      (hasMissing
        ? tr('خط تیره یعنی داده‌ای برای این صدک نداریم.', 'A dash indicates an unavailable percentile.')
        : '');
  }
  field.onchange = render;
  render();
  modal.showModal();
}
