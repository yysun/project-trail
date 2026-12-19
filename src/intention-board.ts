// Presentation and calendar periods for saved intentions.
import { areas } from './analysis.ts';
import { outcomes } from './core/trail.ts';
import { icon } from './icons.ts';

export const symbols = ['compass', 'layers', 'code'];
export const amount = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
export const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export { outcomes };
export const toneFor = (status: string) =>
  ['alive', 'moved', 'replaced', 'ended', 'pending'][outcomes.findIndex((v) => v === status)] ?? '';

export type BoardStatus = { status: string; attribution?: 'AI inferred' | 'By you' };
export const statusText = ({ status, attribution }: BoardStatus) =>
  attribution ? status + ' · ' + attribution : status;

function badge(status: string) {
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

export function chart(counts: number[], labels: string[], unit = 'prompt') {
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
        const label = esc(labels[i]) + ' · ' + amount(n, unit);
        return `<span class="cell"><em class="${!n ? 'empty' : i === last ? 'latest' : ''}"${n >= 1000 ? ' data-wide' : ''} title="${label}" aria-label="${label}">${n || ''}</em></span>`;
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

// Calendar boundaries use local dates, including across clock changes. Only build
// enough boundaries to decide whether a scale fits, even for very long histories.
export function timeline(dates: number[]) {
  if (!dates.length) return { unit: '', labels: [] as string[], counts: () => [] as number[] };
  const defaultLimit = 8;
  const first = new Date(dates.reduce((a, b) => Math.min(a, b)));
  const last = new Date(dates.reduce((a, b) => Math.max(a, b)));
  const y = first.getFullYear(),
    m = first.getMonth(),
    day = first.getDate();
  const monday = day - ((first.getDay() + 6) % 7);
  const years = Math.ceil((last.getFullYear() - y + 1) / defaultLimit);
  // The numeric Date constructor silently adds 1900 to years below 100.
  function boundary(year: number, month: number, date: number) {
    const start = new Date(first);
    start.setFullYear(year, month, date);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  const scales: [string, (n: number) => Date][] = [
    ['day', (n) => boundary(y, m, day + n)],
    ['week', (n) => boundary(y, m, monday + 7 * n)],
    ['month', (n) => boundary(y, m + n, 1)],
    ['quarter', (n) => boundary(y, m - (m % 3) + 3 * n, 1)],
    [years === 1 ? 'year' : 'year range', (n) => boundary(y + n * years, 0, 1)],
  ];
  for (const [unit, start] of scales) {
    // Keep a full year readable month by month without changing the other scales.
    const limit = unit === 'month' ? 12 : defaultLimit;
    if (start(limit) <= last) continue;
    const starts: Date[] = [];
    for (let n = 0; n < limit; n++) {
      const boundary = start(n);
      if (boundary > last) break;
      starts.push(boundary);
    }
    const crossYear = starts[0].getFullYear() !== last.getFullYear();
    const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
    const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });
    const labels = starts.map((d) => {
      const year = d.getFullYear();
      if (unit === 'day' || unit === 'week') return (crossYear ? calendar : shortDate).format(d);
      if (unit === 'month') return month.format(d);
      if (unit === 'quarter') return 'Q' + (Math.floor(d.getMonth() / 3) + 1) + ' ' + year;
      const end = Math.min(year + years - 1, last.getFullYear());
      return year === end ? String(year) : year + '–' + end;
    });
    return {
      unit,
      labels,
      counts: (times: number[]) => {
        const bins = starts.map(() => 0);
        for (const at of times) bins[starts.findLastIndex((d) => d.getTime() <= at)]++;
        return bins;
      },
    };
  }
  throw Error('Could not determine timeline scale');
}

export function timelineHeaders(labels: string[]) {
  return labels
    .map((label, index) => {
      // Long monthly axes repeat the year only at January. Tooltips keep the full date.
      if (labels.length > 8 && index && !label.startsWith('Jan '))
        return '<span>' + esc(label.split(' ')[0]) + '</span>';
      const text = esc(label)
        .replace(/,? (\d{4})$/, '<small>$1</small>')
        .replace(/–(\d{4})$/, '–<small>$1</small>');
      return '<span>' + (labels.length > 5 ? text.replace(' ', '<br>') : text) + '</span>';
    })
    .join('');
}

export const timelineHeading = (unit: string, hasRequirements = false) =>
  unit
    ? 'Intention · ' +
      (hasRequirements ? 'Evidence' : 'Prompts') +
      ' by ' +
      unit +
      (unit === 'week' ? ' (Mon)' : '')
    : 'Intention';

type Summary = {
  status: string;
  summary: string;
};

export function projectNames(projects: string) {
  return projects ? `<span class="project-names">${esc(projects)}</span>` : '';
}

export function summaryCell(row: Summary) {
  const text = row.summary ? '<span>' + esc(row.summary) + '</span>' : '';
  return `<span class="now">${text}${row.status ? badge(row.status) : ''}</span>`;
}

export function rowCells(
  row: Summary & {
    title: string;
    projects: string;
    aspect: string;
    counts: string;
    range: string;
    activityHtml: string;
    endingHtml: string;
  },
) {
  const n = areas.findIndex((a) => a === row.aspect);
  const aspect = row.aspect
    ? `<span>${n >= 0 ? icon(symbols[n]) : ''}${esc(row.aspect)}</span>`
    : '';
  return `<span class="intention-info"><strong class="name">${esc(row.title)}</strong>
    <span class="sub">${aspect}<span>${esc(row.counts)}</span></span>
    ${row.range ? '<span class="sub">' + esc(row.range) + '</span>' : ''}
    ${projectNames(row.projects)}</span>
    ${row.activityHtml}
    ${summaryCell(row)}
    ${row.endingHtml || '<span class="ending"></span>'}
    ${icon('chev').replace('<svg', '<svg class="chev"')}`;
}
