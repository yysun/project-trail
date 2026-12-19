// Render saved intentions and their dated citations within the selected library scope.
import { areas } from './analysis.ts';
import { decisionOf, ownersOf, titleOf, type Intention } from './core/trail.ts';
import { trailLink } from './core/routes.ts';
import { decisionLabel } from './history.ts';
import { icon } from './icons.ts';
import {
  amount,
  badge,
  chart,
  dateRange,
  esc,
  filters,
  rowCells,
  symbols,
  timeline,
  topicBlock,
} from './intention-board.ts';
import type { Overview } from './server/overview.ts';

export const decisions = {
  accept: 'Accepted',
  pause: 'Paused',
  abandon: 'Abandoned',
  reopen: 'Reopened',
};
export function statusLabel(i: Intention) {
  const action = decisionOf(i);
  return action
    ? decisions[action]
    : (i.history?.track.status ??
        (i.draft ? 'Draft' : (i.suggestedOutcome ?? (i.proposal ? 'Proposed' : 'Open'))));
}
const area = (i: Intention) => i.proposal?.area ?? i.history?.track.area ?? '';
const category = (i: Intention) =>
  i.proposal?.category ?? i.history?.track.category ?? 'Uncategorized';
const aspects = (items: Intention[]) => areas.filter((a) => items.some((i) => area(i) === a));
const dated = (messages: Overview['messages']) =>
  messages.flatMap((m) => (m.at === null ? [] : [m.at]));
const sessions = (messages: Overview['messages']) => new Set(messages.map((m) => m.session)).size;
export function coverage(messages: Overview['messages']) {
  if (!messages.length) return '';
  const dates = dated(messages);
  const unknown = messages.length - dates.length;
  return [
    dateRange(dates),
    amount(sessions(messages), 'session'),
    amount(messages.length, 'prompt'),
    unknown ? unknown + ' undated' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

// Derive bounds once per scope. Citations can arrive out of order and include undated prompts.
export function promptOrder(items: Intention[], { messages, citations }: Overview) {
  const bounds = new Map<Intention, { first: number; last: number }>();
  for (const item of items) {
    let first = Number.MAX_VALUE,
      last = -Number.MAX_VALUE;
    for (const n of citations[item.id]) {
      const at = messages[n].at;
      if (at === null) continue;
      first = Math.min(first, at);
      last = Math.max(last, at);
    }
    bounds.set(item, { first, last });
  }
  return {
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

function ending(i: Intention) {
  const track = i.history?.track;
  const action = decisionOf(i);
  if (!track && !action) {
    if (i.draft || !i.suggestedOutcome || !i.proposal) return '';
    return `<span class="ending"><span class="decision">Suggested outcome</span><span>${esc(i.proposal.decision)}</span></span>`;
  }
  const label = action ? decisions[action] + ' by you' : decisionLabel(track!);
  const successors = track?.successors?.map((s) => s.title).join(' · ');
  const gap = successors ? 'Superseded by ' + successors : track?.outcome.open;
  return `<span class="ending"><span class="decision">${esc(label)}</span>${gap ? '<span>' + esc(gap) + '</span>' : ''}</span>`;
}

export function renderBoard(
  root: HTMLElement,
  items: Intention[],
  data: Overview,
  projectName: (id: string) => string,
  state: ReturnType<typeof viewSettings>,
  members: string[],
) {
  const { messages, citations } = data;
  const axis = timeline(dated(messages));
  const drafts = items.filter((i) => i.draft);
  const separate = drafts.length > 0 && drafts.length < items.length;
  if (!separate) state.drafts = false;
  const list = items.filter((i) => !separate || !!i.draft === state.drafts);
  const projects = members.length > 1 ? members : [];
  const order = promptOrder(list, data);
  // Preserve the single-project category sequence, then order the rows inside each category.
  if (members.length === 1) list.sort(order.newestFirst);
  if (!projects.includes(state.project)) state.project = '';
  const projectItems = list.filter((i) => !state.project || ownersOf(i).includes(state.project));
  const outcomes = [...new Set(projectItems.map(statusLabel))];
  if (!outcomes.includes(state.outcome)) state.outcome = '';
  const options = (values: string[], label: (v: string) => string) =>
    values.map((v) => `<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
  root.innerHTML = `<div class="pt-controls">
    <label class="search">${icon('search')}<input type="search" id="pt-search" aria-label="Search intentions" placeholder="Search intentions"></label>
    ${separate ? `<select aria-label="Analysis" id="pt-analysis"><option value="">Intentions (${items.length - drafts.length})</option><option value="drafts">Drafts (${drafts.length})</option></select>` : ''}
    ${projects.length ? `<select aria-label="Filter by project" id="pt-project"><option value="">All projects</option>${options(projects, projectName)}</select>` : ''}
    <select aria-label="Filter by outcome" id="pt-outcome"><option value="">All outcomes (${projectItems.length})</option>${options(outcomes, (v) => v + ' (' + projectItems.filter((i) => statusLabel(i) === v).length + ')')}</select>
    </div><div id="pt-rows"></div>`;
  const input = root.querySelector<HTMLInputElement>('#pt-search')!;
  const rows = root.querySelector<HTMLElement>('#pt-rows')!;
  const controls = root.querySelector<HTMLElement>('.pt-controls')!;
  input.value = state.query;
  function select(id: string, value: string, update: (v: string) => void) {
    const el = root.querySelector<HTMLSelectElement>('#pt-' + id);
    if (!el) return;
    el.value = value;
    el.onchange = () => {
      update(el.value);
      state.aspect = 'All';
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
    const refs = citations[i.id].map((n) => messages[n]);
    const times = dated(refs);
    const n = areas.findIndex((a) => a === area(i));
    const label = area(i);
    const summary = i.proposal?.summary ?? i.history?.track.summary ?? '';
    const status = statusLabel(i);
    const range = dateRange(times);
    const undated = refs.length - times.length;
    const stamp = [range, undated ? undated + ' undated' : ''].filter(Boolean).join(' · ');
    const end = ending(i);
    const href = trailLink(i.id);
    if (compare)
      return `<a class="goal" href="${href}">${badge(status)}<strong>${esc(titleOf(i))}${icon('chev')}</strong><span class="sub">${stamp}</span><span class="resultText">${esc(summary)}</span>${end}</a>`;
    const cells = rowCells({
      title: titleOf(i),
      aspect: state.aspect === 'All' ? label : '',
      counts: refs.length
        ? amount(refs.length, 'prompt') + ' · ' + amount(sessions(refs), 'session')
        : 'No linked prompts',
      range: stamp,
      activityHtml: axis.labels.length ? chart(axis.counts(times), axis.labels) : '',
      status,
      summary,
      projects: projects.length || ownersOf(i).length > 1 ? ownerNames(i) : '',
      endingHtml: end,
    });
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
            return `<section class="branch" data-track="${n}"><h3 class="category">${icon(symbols[n])}${a}</h3><div class="branchGoals">${full
              .filter((i) => area(i) === a)
              .map((i) => row(i, true))
              .join('')}</div></section>`;
          })
          .join('')}</div>`;
      return;
    }
    state.compare = '';
    const query = state.query.trim().toLowerCase();
    const visible = projectItems.filter(
      (i) =>
        (!state.outcome || statusLabel(i) === state.outcome) &&
        [titleOf(i), i.proposal?.summary, ownerNames(i), category(i), area(i), statusLabel(i)]
          .join(' ')
          .toLowerCase()
          .includes(query),
    );
    if (!visible.some((i) => area(i) === state.aspect)) state.aspect = 'All';
    const shown = visible.filter((i) => state.aspect === 'All' || area(i) === state.aspect);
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
      );
    });
    const close = [...groups.keys()].some((name) => !state.folded.get(name));
    const fold = close ? 'Collapse all' : 'Expand all';
    rows.innerHTML =
      `<div class="aspectFilters" role="group" aria-label="Intention groups">
      ${filters(visible.map(area), state.aspect)}
      ${shown.length ? `<button class="foldAll" title="${fold}" data-close="${close ? 'yes' : 'no'}">${icon('fold')}${fold}</button>` : ''}</div>` +
      (shown.length
        ? `<div class="intentionBoard pt-board ${axis.labels.length ? '' : 'pt-no-axis'}">
        <div class="gridrow pt-columns-head"><span>Intention ${axis.unit ? ' · Prompts by ' + axis.unit : ''}</span>
        ${axis.labels.length ? `<span class="dates">${axis.labels.map((label) => `<span>${label.replace(/ (\d{4})$/, '<small>$1</small>')}</span>`).join('')}</span>` : ''}
        <span>Where it stands</span><span>Your decision &amp; remaining gaps</span></div>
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
        ![name, source.text, source.chat, ...related[n].map(titleOf)]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
        return [];
      return [
        `<article class="chat"><div class="caption">${source.at === null ? 'Undated' : new Date(source.at).toLocaleString()} · ${esc(name)} · ${source.kind === 'reply' ? 'Reply' : 'Request'} · ${esc(source.chat)}</div>
      <blockquote>${esc(source.text)}</blockquote><div class="routes">${related[n].map((i) => `<a class="pt-link" href="${trailLink(i.id)}">${i.draft ? 'Draft · ' : ''}${esc(titleOf(i))}${icon('arrow')}</a>`).join('')}</div></article>`,
      ];
    });
    root.querySelector('.pt-prompts')!.innerHTML =
      `<p>${amount(results.length, 'prompt')}</p>` + results.join('');
  }
  input.oninput = draw;
  draw();
}
