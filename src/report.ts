// Build a read-only snapshot from the board's full scope. Explicitly select display fields:
// the overview can also carry private messages when opened from Source prompts.
import { areas } from './analysis.ts';
import { decisionOf, ownersOf, titleOf, type Intention } from './core/trail.ts';
import { icon } from './icons.ts';
import {
  amount,
  chart,
  dateRange,
  esc,
  symbols,
  timeline,
  timelineHeaders,
  timelineHeading,
} from './intention-board.ts';
import { coverage, decisions, promptOrder } from './library-board.ts';
import type { Overview } from './server/overview.ts';

const areaOf = (i: Intention) =>
  areas.find((a) => a === (i.proposal?.area ?? i.history?.track.area)) ?? 'Other';
function grouped(items: Intention[], label: (i: Intention) => string) {
  const map = new Map<string, Intention[]>();
  for (const item of items) {
    const key = label(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }
  return map;
}
const topicOf = (i: Intention) =>
  i.proposal?.category ?? i.history?.track.category ?? 'Uncategorized';
const dates = (messages: Overview['messages']) =>
  messages.flatMap((m) => (m.at === null ? [] : [m.at]));
const ownerCount = (items: Intention[]) => new Set(items.flatMap(ownersOf)).size;
const aspectIndex = (name: string) => areas.findIndex((a) => a === name);

function outcome(i: Intention) {
  const action = decisionOf(i);
  if (action) return 'Your decision · ' + decisions[action];
  if (i.suggestedOutcome) return 'Suggested · ' + i.suggestedOutcome;
  if (i.history) return 'Recorded · ' + i.history.track.status;
  return i.proposal ? 'Proposed' : 'Open';
}

function narrative(i: Intention) {
  const t = i.history?.track;
  const summary = i.proposal?.summary || t?.summary;
  const history =
    i.proposal?.decision ||
    [t?.steps.map((s) => s.text).join(' '), t?.outcome.conclusion, t?.outcome.open]
      .filter(Boolean)
      .join(' ');
  const change = i.edits
    .filter((e) => e.action)
    .map(
      (e) =>
        decisions[e.action!] +
        ' · ' +
        (Number.isFinite(Date.parse(e.at)) ? dateRange([Date.parse(e.at)]) : 'Undated'),
    );
  const recorded =
    t && (decisionOf(i) || (i.suggestedOutcome && i.suggestedOutcome !== t.status))
      ? 'Curated · ' + t.status
      : '';
  return `<div class="r-outcome">${esc(outcome(i))}${recorded ? '<span>' + esc(recorded) + '</span>' : ''}</div>
    ${decisionOf(i) && i.proposal ? '<strong>Analysis' + (i.suggestedOutcome ? ' · Suggested · ' + esc(i.suggestedOutcome) : ' proposal') + '</strong>' : ''}
    ${summary ? '<p>' + esc(summary) + '</p>' : ''}
    ${history && history !== summary ? '<p class="r-history">' + esc(history) + '</p>' : ''}
    ${change.length ? '<p class="r-history">' + esc(change.join(' → ')) + '</p>' : ''}
    ${!history && !change.length ? '<p>No decision history saved.</p>' : ''}`;
}

export function reportHtml(
  name: string,
  members: string[],
  projectName: (id: string) => string,
  items: Intention[],
  data: Overview,
) {
  const list = items.filter((i) => !i.draft && !i.mergedInto);
  const drafts = items.filter((i) => i.draft && !i.mergedInto).length;
  const axis = timeline(dates(data.messages));
  const order = promptOrder(list, data);
  const aspects = ['Features', 'Exploration', 'Engineering', 'Other'].filter((a) =>
    list.some((i) => areaOf(i) === a),
  );
  const sections = aspects.map((a) => list.filter((i) => areaOf(i) === a));
  const topics = grouped(list, topicOf);
  const connected = [...topics].filter(
    ([, rows]) => ownerCount(rows) > 1 || new Set(rows.map(areaOf)).size > 1,
  );
  const metric = (n: number) => n || '–';
  const matrix = (title: string, rows: [string, Intention[]][]) => `<table class="r-matrix">
    <thead><tr><th>${title}</th>${aspects.map((a) => `<th data-track="${aspectIndex(a)}">${esc(a)}</th>`).join('')}<th>Total</th></tr></thead>
    <tbody>${rows.map(([label, entries]) => `<tr><td>${esc(label)}</td>${aspects.map((a) => `<td data-track="${aspectIndex(a)}">${metric(entries.filter((i) => areaOf(i) === a).length)}</td>`).join('')}<td>${entries.length}</td></tr>`).join('')}</tbody></table>`;
  const outcomes = [...grouped(list, outcome)].sort((a, b) => b[1].length - a[1].length);
  const suggestionsOnly = list.every((i) => i.suggestedOutcome && !decisionOf(i));
  const overview = `<div class="r-overview">
    <div class="r-kicker">ProjectTrail &nbsp; / &nbsp; ${amount(members.length, 'project')} &nbsp; / &nbsp; ${amount(list.length, 'intention')}</div>
    <h1>${esc(name)}</h1>
    <p>${esc(coverage(data.messages) || 'No saved prompts')}${drafts ? ' · ' + amount(drafts, 'alternate draft') + ' excluded' : ''}</p>
    ${
      list.length
        ? `<div class="r-counts">${aspects.map((a, j) => `<div data-track="${aspectIndex(a)}">${icon(symbols[aspectIndex(a)] ?? 'path')}${esc(a)} <strong>${sections[j].length}</strong></div>`).join('')}</div>
    <h2>${suggestionsOnly ? 'Suggested outcomes' : 'Where things stand'}</h2>
    <div class="r-breakdown">${outcomes.map(([label, entries]) => `<div><strong>${entries.length}</strong> ${esc(suggestionsOnly ? label.replace('Suggested · ', '') : label)}</div>`).join('')}</div>
    <p>Suggestions describe where a goal is headed. Only your decisions confirm acceptance.</p>`
        : '<h2>No saved intentions</h2>'
    }
    ${
      members.length > 1 || (members.length === 1 && projectName(members[0]) !== name)
        ? `<h2>Projects</h2>${matrix(
            'Project',
            members.map((id) => [projectName(id), list.filter((i) => ownersOf(i).includes(id))]),
          )}
    <p>Each project includes its shared intentions. The overall total counts each intention once.</p>`
        : ''
    }
    ${
      connected.length
        ? `<h2>Connections</h2><p>Categories spanning projects or aspects. Each number counts distinct intentions.</p>
    ${matrix('Category', connected)}`
        : ''
    }
    ${list.length && axis.labels.length ? '<p class="r-legend">Timeline circles count prompts per ' + axis.unit + '. ' + (axis.unit === 'week' ? 'Each week starts on the Monday shown. ' : '') + 'A filled circle marks the last active ' + axis.unit + '.</p>' : ''}
    </div>`;
  function entry(i: Intention) {
    const refs = data.citations[i.id].map((index) => data.messages[index]);
    const times = dates(refs);
    const sessions = new Set(refs.map((m) => m.session)).size;
    const counts = refs.length
      ? amount(refs.length, 'prompt') + ' · ' + amount(sessions, 'session')
      : 'No linked prompts';
    const undated = refs.length - times.length;
    const range = axis.unit === 'day' ? '' : dateRange(times);
    const stamp = [range, undated ? undated + ' undated' : ''].filter(Boolean).join(' · ');
    return `<tr><td>
      <div class="r-topic">${esc(topicOf(i))}</div>
      <h3>${esc(titleOf(i))}</h3>
      <div class="r-meta">${counts}</div>
      <div class="r-meta">${esc(ownersOf(i).map(projectName).join(' · '))}</div>
      </td><td class="r-activity">
      ${axis.labels.length && times.length ? chart(axis.counts(times), axis.labels) : ''}
      ${stamp ? '<div class="r-stamp">' + esc(stamp) + '</div>' : ''}
      </td><td>${narrative(i)}</td></tr>`;
  }
  function categoryRows(items: Intention[]) {
    return items.sort(order.byFirst).map(entry).join('');
  }
  return (
    overview +
    aspects
      .map(
        (
          a,
          j,
        ) => `<table class="r-section" data-dense="${axis.labels.length > 5}" style="--columns:${axis.labels.length}" data-track="${aspectIndex(a)}">
    <colgroup><col><col><col></colgroup><thead><tr><th colspan="3"><div class="r-kicker">${esc(name)} &nbsp; / &nbsp; ${amount(sections[j].length, 'intention')}</div>
    <h2>${icon(symbols[aspectIndex(a)] ?? 'path')}${esc(a)}</h2></th></tr>
    <tr><th>${timelineHeading(axis.unit)}</th><th>${axis.labels.length ? `<div class="r-axis">${timelineHeaders(axis.labels)}</div>` : 'Dates'}</th><th>Where it stands</th></tr></thead>
    <tbody>${[...grouped(sections[j], topicOf).values()].map(categoryRows).join('')}</tbody></table>`,
      )
      .join('')
  );
}
