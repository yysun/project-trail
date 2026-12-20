// Render saved intentions and their dated citations within the selected library scope.
import { chineseScope, localLabel } from './intention-labels.ts';
import { areas } from './analysis.ts';
import {
  teamOf,
  decisionOf,
  ownersOf,
  displayTitle,
  suggestedOutcomeOf,
  type Intention,
} from './core/trail.ts';
import { trailLink } from './core/routes.ts';
import { decisionLabel } from './history.ts';
import { icon } from './icons.ts';
import { outcomeText } from './outcome-text.ts';
import {
  amount,
  type BoardStatus,
  chart,
  dateRange,
  esc,
  filters,
  projectNames,
  rowCells,
  summaryCell,
  symbols,
  timeline,
  timelineHeaders,
  timelineHeading,
  topicBlock,
} from './intention-board.ts';
import type { Overview } from './server/overview.ts';

export const decisions = {
  accept: 'Accepted',
  pause: 'Paused',
  abandon: 'Abandoned',
  reopen: 'Reopened',
};
// A reviewed analysis with an outcome replaces an imported track's label and history on the board and in print.
// The track stays in the detail view, and its recorded decisions and successors stay visible.
const reviewed = (i: Intention) => !!(i.history && !i.draft && i.proposal && i.suggestedOutcome);
function outcomeInfo(i: Intention): BoardStatus {
  if (i.history && !reviewed(i)) return { status: i.history.track.status };
  if (i.draft) return { status: 'Draft' };
  const suggestion = suggestedOutcomeOf(i);
  if (suggestion) return { status: suggestion, attribution: 'AI inferred' };
  // A decision alone doesn't establish an outcome.
  if (decisionOf(i)) return { status: '' };
  return { status: i.proposal ? 'Proposed' : 'Open' };
}
// Only the detail badge prioritizes the user's decision.
export function statusInfo(i: Intention): BoardStatus {
  const action = decisionOf(i);
  return action ? { status: decisions[action], attribution: 'By you' } : outcomeInfo(i);
}
export const statusLabel = (i: Intention) => outcomeInfo(i).status;

export function outcomeCounts(items: Intention[]) {
  const counts = new Map<string, number>();
  let unlabeled = 0;
  for (const item of items) {
    const label = statusLabel(item);
    if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
    else unlabeled++;
  }
  const entries = [...counts].sort(([a, n], [b, m]) => m - n || a.localeCompare(b));
  return { entries, unlabeled };
}
export const area = (i: Intention) =>
  i.proposal?.area ?? i.history?.track.area ?? teamOf(i)?.area ?? '';
export const category = (i: Intention) =>
  i.proposal?.category ?? i.history?.track.category ?? teamOf(i)?.category ?? 'Uncategorized';
const aspects = (items: Intention[]) => areas.filter((a) => items.some((i) => area(i) === a));
const dated = (messages: Overview['messages']) =>
  messages.flatMap((m) => (m.at === null ? [] : [m.at]));
const sessions = (messages: Overview['messages']) => new Set(messages.map((m) => m.session)).size;
// A requirement names a local calendar day. Parsing it as UTC shifts the day west of UTC.
export function requirementActivity(item: Intention, zh = false) {
  const team = teamOf(item);
  if (!team) return;
  const days = team.requirementDates ?? [];
  const times = days.flatMap((day) =>
    day === null ? [] : [new Date(day + 'T00:00:00').getTime()],
  );
  return {
    times,
    unit: 'requirement',
    counts: days.length ? amount(days.length, 'requirement', zh) : zh ? '需求' : 'Requirements',
    undated: days.length - times.length,
  };
}

function scopeDates(messages: Overview['messages'], items: Intention[]) {
  return dated(messages).concat(items.flatMap((i) => requirementActivity(i)?.times ?? []));
}

export function coverage(
  messages: Overview['messages'],
  items: Intention[] = [],
  zh = chineseScope(items),
) {
  const dates = scopeDates(messages, items);
  if (!messages.length) return dateRange(dates, zh);
  const unknown = messages.filter((m) => m.at === null).length;
  return [
    dateRange(dates, zh),
    amount(sessions(messages), 'session', zh),
    amount(messages.length, 'prompt', zh),
    unknown ? unknown + ' ' + localLabel('undated', zh) : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

function activity(item: Intention, { messages, citations }: Overview, zh: boolean) {
  const requirements = requirementActivity(item, zh);
  if (requirements) return requirements;
  const refs = citations[item.id].map((n) => messages[n]);
  const times = dated(refs);
  const counts = refs.length
    ? amount(refs.length, 'prompt', zh) + ' · ' + amount(sessions(refs), 'session', zh)
    : zh
      ? '无关联提问'
      : 'No linked prompts';
  return { times, unit: 'prompt', counts, undated: refs.length - times.length };
}

export function activityStamp(
  { times, undated, unit }: ReturnType<typeof activity>,
  daily = false,
  zh = false,
) {
  const range =
    unit === 'requirement'
      ? dateRange(times, zh) || (undated ? '' : zh ? '日期不详' : 'Undated')
      : daily
        ? ''
        : dateRange(times, zh);
  return [range, undated ? undated + ' ' + localLabel('undated', zh) : '']
    .filter(Boolean)
    .join(' · ');
}

// Compute the same bounds and activity for the board, comparisons and print.
export function promptOrder(items: Intention[], data: Overview, zh = chineseScope(items)) {
  const rows = new Map<Intention, ReturnType<typeof activity>>();
  const bounds = new Map<Intention, { first: number; last: number }>();
  for (const item of items) {
    const row = activity(item, data, zh);
    rows.set(item, row);
    let first = Number.MAX_VALUE,
      last = -Number.MAX_VALUE;
    for (const at of row.times) {
      first = Math.min(first, at);
      last = Math.max(last, at);
    }
    bounds.set(item, { first, last });
  }
  return {
    axis: timeline(scopeDates(data.messages, items), zh),
    hasRequirements: items.some((i) => teamOf(i)),
    row: (item: Intention) => rows.get(item)!,
    byFirst(a: Intention, b: Intention) {
      const left = bounds.get(a)!,
        right = bounds.get(b)!;
      return left.first - right.first || left.last - right.last;
    },
    newestFirst(a: Intention, b: Intention) {
      return bounds.get(b)!.last - bounds.get(a)!.last;
    },
  };
}

export function viewSettings() {
  return {
    aspect: 'All',
    project: '',
    outcome: '',
    query: '',
    prompts: false,
    promptQuery: '',
    compare: '',
    drafts: false,
    folded: new Map<string, boolean>(),
  };
}

function ending(
  i: Intention,
  action: ReturnType<typeof decisionOf>,
  outcome: BoardStatus,
  zh: boolean,
) {
  const track = i.history?.track;
  const current = reviewed(i);
  const narrative =
    track && !current
      ? track.outcome.conclusion
      : !i.draft && i.suggestedOutcome && i.proposal
        ? i.proposal.decision
        : '';
  const team = teamOf(i);
  const text = team?.evolution ?? team?.goal ?? outcomeText(narrative ?? '').text;
  const label = action
    ? zh
      ? '本人决定 · ' + localLabel(decisions[action], zh)
      : decisions[action] + ' by you'
    : track && (!current || track.outcome.action) && decisionLabel(track);
  const successors = track?.successors?.map((s) => s.title).join(' · ');
  // The reviewed history states what remains open in its own words.
  const open = current ? null : track?.outcome.open;
  const body = [
    ...text.split(/\r?\n/).map((paragraph) => paragraph && `<span>${esc(paragraph)}</span>`),
    successors && `<span><strong>Superseded by</strong> ${esc(successors)}</span>`,
    open && `<span><strong>Still open</strong> ${esc(open)}</span>`,
    label
      ? `<span class="decision">${esc(label)}</span>`
      : outcome.attribution &&
        `<span class="attribution">${esc(localLabel(outcome.attribution, zh))}</span>`,
  ].join('');
  return body ? `<span class="ending">${body}</span>` : '';
}

// The board and print report show the same status, summary and decision evidence.
export function rowDetails(
  i: Intention,
  members: string[],
  projectName: (id: string) => string,
  zh = false,
) {
  const owners = ownersOf(i);
  const action = decisionOf(i);
  const outcome = outcomeInfo(i);
  return {
    status: outcome.status,
    summary: i.proposal?.summary ?? i.history?.track.summary ?? teamOf(i)?.summary ?? '',
    projects: members.length > 1 || owners.length > 1 ? owners.map(projectName).join(' · ') : '',
    endingHtml: ending(i, action, outcome, zh),
  };
}

export function renderBoard(
  root: HTMLElement,
  items: Intention[],
  data: Overview,
  projectName: (id: string) => string,
  state: ReturnType<typeof viewSettings>,
  members: string[],
) {
  const { citations } = data;
  const drafts = items.filter((i) => i.draft);
  const separate = drafts.length > 0 && drafts.length < items.length;
  if (!separate) state.drafts = false;
  const list = items.filter((i) => !separate || !!i.draft === state.drafts);
  const projects = members.length > 1 ? members : [];
  const zh = chineseScope(items);
  const order = promptOrder(list, data, zh);
  const { axis } = order;
  // Preserve the single-project category sequence, then order the rows inside each category.
  if (members.length === 1) list.sort(order.newestFirst);
  if (!projects.includes(state.project)) state.project = '';
  const projectItems = list.filter((i) => !state.project || ownersOf(i).includes(state.project));
  if (state.outcome && !projectItems.some((i) => statusLabel(i) === state.outcome))
    state.outcome = '';
  const options = (values: string[], label: (v: string) => string) =>
    values.map((v) => `<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
  root.innerHTML = `<div class="pt-controls">
    <label class="search">${icon('search')}<input type="search" id="pt-search" aria-label="Search intentions" placeholder="Search intentions"></label>
    ${separate ? `<select aria-label="Analysis" id="pt-analysis"><option value="">Intentions (${items.length - drafts.length})</option><option value="drafts">Drafts (${drafts.length})</option></select>` : ''}
    ${projects.length ? `<select aria-label="Filter by project" id="pt-project"><option value="">All projects</option>${options(projects, projectName)}</select>` : ''}
    <select aria-label="Filter by outcome" id="pt-outcome"></select>
    </div><div id="pt-rows"></div>`;
  const input = root.querySelector<HTMLInputElement>('#pt-search')!;
  const outcomeSelect = root.querySelector<HTMLSelectElement>('#pt-outcome')!;
  const rows = root.querySelector<HTMLElement>('#pt-rows')!;
  const controls = root.querySelector<HTMLElement>('.pt-controls')!;
  input.value = state.query;
  function select(id: string, value: string, update: (v: string) => void) {
    const el = root.querySelector<HTMLSelectElement>('#pt-' + id);
    if (!el) return;
    el.value = value;
    el.onchange = () => {
      update(el.value);
      if (id !== 'outcome') state.aspect = 'All';
      state.folded.clear();
      renderBoard(root, items, data, projectName, state, members);
      root.querySelector<HTMLElement>('#pt-' + id)?.focus({ preventScroll: true });
    };
  }
  select('analysis', state.drafts ? 'drafts' : '', (v) => {
    state.drafts = !!v;
    state.outcome = '';
  });
  select('project', state.project, (v) => {
    state.project = v;
    state.outcome = '';
  });
  select('outcome', state.outcome, (v) => (state.outcome = v));
  const ownerNames = (i: Intention) => ownersOf(i).map(projectName).join(' · ');
  function row(i: Intention, compare = false) {
    const activity = order.row(i);
    const { times, counts, unit } = activity;
    const n = areas.findIndex((a) => a === area(i));
    const label = area(i);
    const details = rowDetails(i, members, projectName, zh);
    const stamp = activityStamp(activity, false, zh);
    const href = trailLink(i.id);
    if (compare)
      return `<a class="goal" href="${href}"><strong>${esc(displayTitle(i))}${icon('chev')}</strong><span class="sub">${stamp}</span>${projectNames(details.projects)}${summaryCell(details, zh)}${details.endingHtml}</a>`;
    const cells = rowCells(
      {
        title: displayTitle(i),
        aspect: state.aspect === 'All' ? label : '',
        counts,
        range: stamp,
        activityHtml: axis.labels.length ? chart(axis.counts(times), axis.labels, unit, zh) : '',
        ...details,
      },
      zh,
    );
    return `<a class="gridrow item" href="${href}" data-track="${n}">${cells}</a>`;
  }
  function draw() {
    const full = list.filter((i) => category(i) === state.compare);
    const branches = aspects(full);
    controls.hidden = branches.length > 1;
    if (controls.hidden) {
      full.sort(order.byFirst);
      rows.innerHTML = `<button class="link" data-back>${icon('back')}Back to intentions</button>
        <div class="topicIntro"><h2 tabindex="-1">${esc(state.compare)}</h2><span class="total">${amount(full.length, 'intention')} · ${amount(new Set(full.flatMap((i) => citations[i.id])).size, 'distinct prompt')}</span></div>
        <div class="branches" style="--cols:${branches.length}">${branches
          .map((a) => {
            const n = areas.indexOf(a);
            return `<section class="branch" data-track="${n}"><h3 class="category">${icon(symbols[n])}${localLabel(a, zh)}</h3><div class="branchGoals">${full
              .filter((i) => area(i) === a)
              .map((i) => row(i, true))
              .join('')}</div></section>`;
          })
          .join('')}</div>`;
      return;
    }
    state.compare = '';
    const query = state.query.trim().toLowerCase();
    const matches = projectItems.filter(
      (i) =>
        !query ||
        [
          displayTitle(i),
          i.proposal?.summary,
          teamOf(i)?.summary,
          teamOf(i)?.goal,
          teamOf(i)?.evolution,
          ownerNames(i),
          category(i),
          area(i),
          localLabel(area(i), zh),
          statusLabel(i),
          localLabel(statusLabel(i), zh),
          statusInfo(i).status,
          localLabel(statusInfo(i).status, zh),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
    );
    const visible = matches.filter((i) => !state.outcome || statusLabel(i) === state.outcome);
    if (!visible.some((i) => area(i) === state.aspect)) state.aspect = 'All';
    // Count the rows each option would show with the other filters still applied.
    const inAspect = (i: Intention) => state.aspect === 'All' || area(i) === state.aspect;
    const scoped = matches.filter(inAspect);
    const { entries, unlabeled } = outcomeCounts(scoped);
    if (state.outcome && !entries.some(([label]) => label === state.outcome))
      entries.push([state.outcome, 0]);
    outcomeSelect.innerHTML =
      `<option value="">${zh ? '全部结果' : 'All outcomes'} (${scoped.length - unlabeled})${unlabeled ? ' + ' + unlabeled + (zh ? ' 项未标注' : ' unlabeled') : ''}</option>` +
      entries
        .map(
          ([label, count]) =>
            `<option value="${esc(label)}">${esc(localLabel(label, zh))} (${count})</option>`,
        )
        .join('');
    outcomeSelect.value = state.outcome;
    const shown = visible.filter(inAspect);
    const groups = new Map<string, Intention[]>();
    for (const i of shown) {
      const key = category(i);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(i);
    }
    const blocks = [...groups].map(([name, group], index) => {
      if (!state.folded.has(name))
        state.folded.set(
          name,
          index > 0 && groups.size > 2 && !query && !state.project && !state.outcome,
        );
      const closed = state.folded.get(name)!;
      return topicBlock(
        'pt-' + index,
        name,
        aspects(list.filter((i) => category(i) === name)),
        group.sort(order.byFirst).map((i) => row(i)),
        closed,
        zh,
      );
    });
    const close = [...groups.keys()].some((name) => !state.folded.get(name));
    const fold = zh ? (close ? '全部收起' : '全部展开') : close ? 'Collapse all' : 'Expand all';
    rows.innerHTML =
      `<div class="aspectFilters" role="group" aria-label="Intention groups">
      ${filters(visible.map(area), state.aspect, zh)}
      ${shown.length ? `<button class="foldAll" title="${fold}" data-close="${close ? 'yes' : 'no'}">${icon('fold')}${fold}</button>` : ''}</div>` +
      (shown.length
        ? `<div class="intentionBoard pt-board ${axis.labels.length > 8 ? 'pt-dense pt-months' : axis.labels.length > 5 ? 'pt-dense' : axis.labels.length ? '' : 'pt-no-axis'}">
        <div class="gridrow pt-columns-head"><span>${timelineHeading(axis.unit, order.hasRequirements, zh)}</span>
        ${axis.labels.length ? `<span class="dates">${timelineHeaders(axis.labels)}</span>` : ''}
        <span>${localLabel('Where it stands', zh)}</span><span>${localLabel('How it evolved', zh)}</span></div>
        ${blocks.join('')}</div>`
        : '<p>No matching intentions.</p>');
  }
  input.oninput = () => {
    state.query = input.value;
    state.folded.clear();
    draw();
  };
  rows.onclick = (e) => {
    const button = e.target instanceof Element && e.target.closest('button');
    if (!button) return;
    const { group, fold, close, compare, back } = button.dataset;
    if (group) {
      state.aspect = group;
      state.folded.clear();
    }
    if (fold) state.folded.set(fold, button.getAttribute('aria-expanded') === 'true');
    if (close)
      for (const item of rows.querySelectorAll<HTMLElement>('[data-fold]'))
        state.folded.set(item.dataset.fold!, close === 'yes');
    if (compare) state.compare = compare;
    const previous = state.compare;
    if (back !== undefined) state.compare = '';
    draw();
    const focus = compare
      ? rows.querySelector('h2')
      : [...rows.querySelectorAll('button')].find((b) =>
          group
            ? b.dataset.group === group
            : fold
              ? b.dataset.fold === fold
              : close
                ? b.dataset.close
                : b.dataset.compare === previous,
        );
    focus?.focus({ preventScroll: back === undefined });
    if (compare) window.scrollTo(0, 0);
  };
  draw();
}

export function renderPrompts(
  root: HTMLElement,
  items: Intention[],
  data: Overview,
  projectName: (id: string) => string,
  state: ReturnType<typeof viewSettings>,
) {
  const related = data.messages.map((): Intention[] => []);
  for (const i of items) for (const n of data.citations[i.id]) related[n].push(i);
  root.innerHTML = `<div class="pt-controls"><label class="search">${icon('search')}<input id="pt-search" type="search" aria-label="Search source prompts" placeholder="Search prompts, projects, sessions or intentions"></label></div><div class="pt-prompts"></div>`;
  const input = root.querySelector<HTMLInputElement>('input')!;
  input.value = state.promptQuery;
  function draw() {
    state.promptQuery = input.value;
    const query = input.value.trim().toLowerCase();
    const results = data.messages.flatMap(({ project, alsoIn = [], source }, n) => {
      if (!source) return [];
      const name = [project, ...alsoIn].map(projectName).join(' · ');
      if (
        ![name, source.text, source.chat, ...related[n].map(displayTitle)]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
        return [];
      return [
        `<article class="chat"><div class="caption">${source.at === null ? 'Undated' : new Date(source.at).toLocaleString()} · ${esc(name)} · ${source.kind === 'reply' ? 'Reply' : 'Request'} · ${esc(source.chat)}</div>
      <blockquote>${esc(source.text)}</blockquote><div class="routes">${related[n].map((i) => `<a class="pt-link" href="${trailLink(i.id)}">${i.draft ? 'Draft · ' : ''}${esc(displayTitle(i))}${icon('arrow')}</a>`).join('')}</div></article>`,
      ];
    });
    root.querySelector('.pt-prompts')!.innerHTML =
      `<p>${amount(results.length, 'prompt')}</p>` + results.join('');
  }
  input.oninput = draw;
  draw();
}
