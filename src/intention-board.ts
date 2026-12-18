// Shared presentation for the saved library and the read-only examples.
import { areas } from './analysis.ts';
import { icon } from './icons.ts';

export const symbols = ['compass', 'layers', 'code'];
export const amount = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
export const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const outcomes = ['Survived', 'Changed direction', 'Superseded', 'Abandoned', 'Unresolved'];
export const toneFor = (status: string) =>
  ['alive', 'moved', 'replaced', 'ended', 'pending'][outcomes.indexOf(status)] ?? '';

export function badge(status: string) {
  const tone =
    toneFor(status) ||
    (['In app', 'In server', 'Decided', 'Accepted'].includes(status)
      ? 'delivered'
      : ['Prototype', 'Trial', 'Reopened'].includes(status)
        ? 'testing'
        : ['Partial', 'Open', 'Paused'].includes(status)
          ? 'uncertain'
          : '');
  return `<span class="status ${tone}">${esc(status)}</span>`;
}

export function filters(aspects: string[], selected: string) {
  return ['All', 'Features', 'Engineering', 'Exploration']
    .map((a) => {
      const n = areas.findIndex((area) => area === a);
      const count = aspects.filter((area) => a === 'All' || area === a).length;
      return `<button ${count ? '' : 'disabled'} data-group="${a}" data-track="${n}" aria-pressed="${a === selected}">${n === -1 ? '' : icon(symbols[n])}${a} <span>${count}</span></button>`;
    })
    .join('');
}

export function topicBlock(
  prefix: string,
  name: string,
  aspects: string[],
  rows: string[],
  closed: boolean,
) {
  const icons = aspects
    .map((a) => {
      const n = areas.findIndex((area) => area === a);
      return `<span data-track="${n}" aria-hidden="true">${icon(symbols[n])}</span>`;
    })
    .join('');
  const label = esc(name);
  const link =
    aspects.length > 1
      ? `<button class="compareLink" data-compare="${label}" aria-label="Compare ${label} across ${aspects.length} aspects" title="${esc(aspects.join(' · '))}">
    <span class="connected">${icons}</span><span><span class="across">Across </span>${aspects.length} aspects</span>${icon('arrow')}</button>`
      : '';
  return `<section class="topic" aria-labelledby="topic-${prefix}">
    <div class="topicBar"><h2 id="topic-${prefix}"><button class="disclose" aria-expanded="${!closed}" aria-controls="list-${prefix}" data-fold="${label}">
      ${icon('chev')}<span>${label}</span><span class="units">${rows.length}</span></button></h2>${link}</div>
    <div id="list-${prefix}" ${closed ? 'hidden' : ''}>${rows.join('')}</div></section>`;
}

export function chart(counts: number[], labels: string[]) {
  const first = counts.findIndex(Boolean),
    last = counts.findLastIndex(Boolean);
  const axis =
    last > first
      ? `<span class="axis" style="left:${((first + 0.5) * 100) / counts.length}%;right:${((counts.length - 0.5 - last) * 100) / counts.length}%"></span>`
      : '';
  return (
    `<span class="chart" style="--periods:${counts.length}">${axis}` +
    counts
      .map((n, i) => {
        const label = esc(labels[i]) + ' · ' + amount(n, 'prompt');
        return `<span class="cell"><em class="${!n ? 'empty' : i === last ? 'latest' : ''}" title="${label}" aria-label="${label}">${n || ''}</em></span>`;
      })
      .join('') +
    '</span>'
  );
}

const calendar = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
export function dateRange(dates: number[]) {
  if (!dates.length) return '';
  let first = dates[0],
    last = first;
  for (const at of dates) {
    first = Math.min(first, at);
    last = Math.max(last, at);
  }
  return calendar.formatRange(first, last);
}

// Keep one axis for the entire selection, even while searching or filtering aspects.
// Group by calendar periods in the same local time zone as source message details.
export function timeline(dates: number[]) {
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });
  const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const sorted = [...new Set(dates)].sort((a, b) => a - b).map((at) => new Date(at));
  const sameYear = sorted[0]?.getFullYear() === sorted.at(-1)?.getFullYear();
  const units = {
    day: (d: Date) => (sameYear ? day : calendar).format(d),
    month: (d: Date) => month.format(d),
    quarter: (d: Date) => 'Q' + (Math.floor(d.getMonth() / 3) + 1) + ' ' + d.getFullYear(),
    year: (d: Date) => String(d.getFullYear()),
  };
  for (const [unit, label] of Object.entries(units)) {
    const labels = [...new Set(sorted.map(label))];
    if (!labels.length || labels.length > 5) continue;
    return {
      unit,
      labels,
      counts: (times: number[]) => {
        const bins = labels.map(() => 0);
        for (const at of times) bins[labels.indexOf(label(new Date(at)))]++;
        return bins;
      },
    };
  }
  // Very long histories keep their exact row ranges instead of crowding the axis.
  return { unit: '', labels: [], counts: () => [] };
}

// The examples open a dialog and Studio uses a durable link. Both expose the same row.
export function rowCells(row: {
  title: string;
  aspect: string;
  counts: string;
  range: string;
  activityHtml: string;
  status: string;
  summary: string;
  projects?: string;
  endingHtml: string;
}) {
  const n = areas.findIndex((a) => a === row.aspect);
  const aspect = row.aspect
    ? `<span>${n >= 0 ? icon(symbols[n]) : ''}${esc(row.aspect)}</span>`
    : '';
  return `<span><strong class="name">${esc(row.title)}</strong>
    <span class="sub">${aspect}<span>${esc(row.counts)}</span></span>
    ${row.range ? '<span class="sub">' + esc(row.range) + '</span>' : ''}</span>
    ${row.activityHtml}
    <span class="now">${badge(row.status)}<span>${esc(row.summary)}</span>${row.projects ? '<span class="sub">' + esc(row.projects) + '</span>' : ''}</span>
    ${row.endingHtml || '<span class="ending"></span>'}
    ${icon('chev').replace('<svg', '<svg class="chev"')}`;
}
