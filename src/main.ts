// Route private development views separately from the standalone sample library.
import { mountWorkspace } from './workspace.ts';
import { namedRoutes } from './core/routes.ts';
import { enableDragging } from './drag.ts';
import snapshot from 'virtual:project-trail-snapshot';
import { createHistory, decisionLabel, type Track, type Group } from './history.ts';
import {
  icon,
  art,
  projects,
  comparisons,
  combinedTopics,
  projectRoute,
  canonicalRoute,
} from './catalog.ts';
function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error('Missing element #' + id);
  return el as T;
}
const workspaceControl = $<HTMLSelectElement>('workspace');
const filterControl = $<HTMLSelectElement>('filter');
const sessionControl = $<HTMLSelectElement>('session');
const projectControl = $<HTMLSelectElement>('project');
const outcomeMenuControl = $<HTMLSelectElement>('outcomeMenu');
const editorControl = $<HTMLDialogElement>('editor');
const groupNameControl = $<HTMLInputElement>('groupName');
const queryControl = $<HTMLInputElement>('query');
const findProjectControl = $<HTMLInputElement>('findProject');
const saveGroupControl = $<HTMLButtonElement>('saveGroup');
const { world } = snapshot;
const {
  prompts,
  sessions,
  tracks,
  context,
  allIds,
  related,
  server,
  sourceOf,
  owners,
  forMembers,
  scope,
  replacements,
  display,
  publisher,
} = createHistory(snapshot);

type Visit = { index: number; source: number | null; top?: number; expanded?: boolean[] };

document
  .querySelectorAll<HTMLElement>('[data-icon]')
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon!)));
const dot = '<b aria-hidden="true">·</b>';
const category = (t: { icon: string; name: string }) =>
  `<span class="category"><span class="symbol">${icon(t.icon)}</span>${t.name}</span>`;
const escapeText = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const areas = ['Exploration', 'Features', 'Engineering'];
const symbols = ['compass', 'layers', 'code'];
const areaOf = (t: Track) => areas.indexOf(t.area);
const amount = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
const sessionCount = (ids: number[]) => new Set(ids.map((id) => prompts[id][0])).size;
const sub = (ids: number[]) =>
  amount(ids.length, 'prompt') + ' · ' + amount(sessionCount(ids), 'session');
const panel = $<HTMLDialogElement>('panel');
let group = 'Features',
  ids: number[],
  goals: Track[],
  columns: number[][],
  selection: number | null = null,
  trail: Visit[] = [],
  promptMode = false;
// A project filter selects complete histories. Each source retains its actual workspace.
const worldView = () => workspace().members.every((k) => awKeys.includes(k));
const outcomes = ['Survived', 'Changed direction', 'Superseded', 'Abandoned', 'Unresolved'];
const toneFor = (status: string) =>
  ['alive', 'moved', 'replaced', 'ended', 'pending'][outcomes.indexOf(status)];
const shortDate = (stamp: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(stamp.slice(0, 10) + 'T12:00:00'),
  );
let fate = '',
  project = '';
function projectList(t: Track) {
  return (
    '<span class="projectList">' +
    owners(t)
      .map((p) => `<span title="${world.projects[p]}">${p}</span>`)
      .join('') +
    '</span>'
  );
}
function worldControls() {
  const scope = goals.filter((t) => !project || owners(t).includes(project));
  const matches = scope.filter((t) => !fate || t.status === fate);
  outcomeMenuControl.replaceChildren();
  projectControl.classList.toggle('activeFilter', !!project);
  outcomeMenuControl.className = fate ? 'activeFilter ' + toneFor(fate) : '';
  for (const s of ['', ...outcomes]) {
    const n = scope.filter((t) => !s || t.status === s).length;
    const option = new Option((s || 'All outcomes') + ' (' + n + ')', s, false, s === fate);
    option.disabled = !n;
    outcomeMenuControl.add(option);
  }
  $('scopeText').textContent =
    worldView() && !isExact(workspace().members, awKeys)
      ? 'Full histories include evidence from related projects.'
      : '';
  return matches;
}
function loadWorld() {
  goals = tracks.filter((t) => t.projects);
  ids = allIds.filter((id) => prompts[id][4]);
  $('meta').innerHTML =
    `Oct 2025 – Dec 2026 ${dot} 6 projects ${dot} ${amount(sessionCount(ids), 'session')} ${dot} ${ids.length} selected prompts`;
  const featured = goals[0],
    q = featured.outcome.prompt;
  $('pivot').innerHTML =
    `<button data-open="${featured.index}" data-source="${q}" aria-haspopup="dialog">Trace decision ${icon('arrow')}</button>`;
  $('pivot').querySelector('button')!.title = prompts[q][2];
  projectControl.replaceChildren(new Option('All projects', ''));
  for (const [p, name] of Object.entries(world.projects)) projectControl.add(new Option(name, p));
  group = 'All';
  fate = '';
  project = '';
}
outcomeMenuControl.onchange = () => {
  fate = outcomeMenuControl.value;
  group = 'All';
  renderRows();
};
projectControl.onchange = () => {
  project = projectControl.value;
  group = 'All';
  fate = '';
  renderRows();
};
function worldAbout() {
  present(
    '',
    'Agent World · Project group',
    `<h2 id="heading" tabindex="-1">How to read this group</h2>
  <p>These ${goals.length} histories trace product decisions across six projects. The snapshot uses ${ids.length} selected prompts and replies in ${sessionCount(ids)} local chats. It covers October 2025 through December 15, 2026.</p>
  <h3>What happened to each intention?</h3>
  <p><strong>Survived</strong> means the capability or goal continues in a current project. <strong>Changed direction</strong> means the approach or responsibility changed substantially. <strong>Superseded</strong> links a retired requirement to the newer intention that replaced it. A change of approach within one ongoing intention stays under Changed direction. <strong>Abandoned</strong> requires an explicit stop or removal of that specific work with no direct successor in the record. <strong>Unresolved</strong> marks a question or failure with no confirmed answer in this record.</p>
  <p>Each row has one primary outcome. A surviving capability can still have an open question. Only an explicit response to a delivered result counts as acceptance. A direction, issue report or removal decision does not imply approval of the implementation.</p>
  <h3>Six projects, including earlier names</h3>
  <p>${Object.entries(world.projects)
    .map(([k, v]) => '<b>' + k + '</b> · ' + v)
    .join('<br>')}</p>
  <p>Original includes its worktrees. Skill includes agent-world-codex-skill-poc. Runner includes llm-router, renamed on Dec 11. The router script once in Skill was copied into Runner. There is no separate project count for the script.</p>
  <h3>How filters work</h3>
  <p>A project selects intentions with prompts or delivery evidence there. Each timeline keeps its other projects. Across aspects opens the whole category. Source prompts searches the full selection by project, session, wording and intention. Select View prompts in a history to narrow it to that intention.</p>
  <h3>Evidence and limits</h3>
  <p>The histories are curated. The quotes come from local user messages and clarification answers. Session numbers identify chats in this snapshot. Times are in Toronto. Formatting and file links are simplified. An ellipsis marks omitted material. Related prompts can support several intentions.</p>
  <p>Delivery evidence uses local repository documentation, commits and recorded reports. No tests were rerun on the other projects. This view contains real user text and stays local. Only the folder layout is saved. No new chats are read.</p>`,
  );
}
function successorNote(t: Track) {
  if (!t.projects) return '';

  const items = replacements(t);
  if (!items.length) return '';
  return `<section class="replacement" aria-label="Linked intentions"><h3>${t.successors?.length ? 'Superseded by' : 'Replaces'}</h3>
    ${items
      .map(
        ({
          target,
          link,
        }) => `<button aria-label="Open linked intention · ${target.title}" data-open="${target.index}"><span>${target.title}</span>${icon('arrow')}</button>
    <p>${link.reason}</p><div class="caption">${caption(link.prompt)}</div>`,
      )
      .join('')}</section>`;
}

const folded = new Map<string, boolean>();
let topic: string | null = null,
  returnPosition = 0;
const keyFor = (name: string) =>
  [workspaceControl.value, group, name, ...(combined() ? [project, fate] : [])].join('/');
const inCategory = (name: string) => goals.filter((t) => t.category === name);
const aspectsOf = (list: Track[]) => areas.filter((a) => list.some((t) => t.area === a));
const categoryNames = (list: Track[]) =>
  [...new Set(list.map((t) => t.category))].sort(
    (a, b) => Number(b === 'Storytelling') - Number(a === 'Storytelling'),
  );
function badge(t: Track) {
  if (t.projects) return `<span class="status ${toneFor(t.status)}">${t.status}</span>`;
  const tone = ['In app', 'In server', 'Decided'].includes(t.status)
    ? 'delivered'
    : ['Prototype', 'Trial'].includes(t.status)
      ? 'testing'
      : ['Partial', 'Open'].includes(t.status)
        ? 'uncertain'
        : '';
  return `<span class="status ${tone}">${t.status}</span>`;
}
// Direct user decisions are independent of delivery status.
function decisionMark(t: Track) {
  const kind = t.outcome.action || 'unknown';
  const label = decisionLabel(t);
  if (kind === 'chosen' || kind === 'kept' || kind === 'reported' || kind === 'retired')
    return `<span class="decision">${icon(kind === 'retired' ? 'withdrawn' : kind === 'reported' ? 'info' : 'arrow')}${label}</span>`;
  return `<span class="decision ${kind}">${icon(kind)}${label}</span>`;
}
function remaining(t: Track) {
  return t.outcome.open || 'Nothing remains open for this request.';
}
function ending(t: Track) {
  if (t.successors)
    return `<span class="ending"><span class="decision">${icon('arrow')} Superseded by</span><span>${t.successors.map((s) => s.title).join(' · ')}</span></span>`;
  if (t.projects)
    return `<span class="ending">${decisionMark(t)}<span>${t.outcome.open || t.outcome.response}</span></span>`;
  return `<span class="ending">${decisionMark(t)}<span>${remaining(t)}</span></span>`;
}
function outcomeView(t: Track) {
  const { prompt, response, open, action } = t.outcome;
  const label = action === 'paused' ? 'Left on hold' : open ? 'Still open' : 'Resolved';
  return `<section class="resolution" aria-label="Outcome">
    <div class="delivery">
      <h3>What was delivered</h3><p>${t.summary}</p>
      <details class="evidenceNote"><summary>Delivery evidence</summary>
      <p>${t.evidence}</p><div class="caption">${t.source}</div></details>
    </div>
    <div class="response">
      <h3>Your decision</h3>${decisionMark(t)}
      <p>${response}</p>
      <details class="receipt" ${action ? 'open' : ''}><summary>${action ? 'Your words' : 'Relevant prompt'} · ${caption(prompt, false)}</summary>
      <blockquote>${escapeText(prompts[prompt][2])}</blockquote><div class="caption">${sessions[prompts[prompt][0]]}</div></details>
    </div>
    ${t.successors ? '' : `<div class="unresolved ${open ? '' : 'settled'}"><h3>${label}</h3><p>${remaining(t)}</p></div>`}
    ${t.projects && action !== 'accepted' ? '<p class="caption">No explicit acceptance of the delivered result recorded.</p>' : ''}
  </section>`;
}
function activity(t: Track) {
  const counts = columns.map((c) => t.ids.filter((id) => c.includes(id)).length);
  const first = counts.findIndex(Boolean),
    last = counts.findLastIndex(Boolean);
  return (
    `<span class="chart"><span class="axis" style="left:${((first + 0.5) * 100) / 3}%;right:${((2.5 - last) * 100) / 3}%"></span>` +
    counts
      .map(
        (n, i) =>
          `<span class="cell"><em class="${!n ? 'empty' : i === last ? 'latest' : ''}" aria-label="${periods()[i]} · ${amount(n, 'prompt')}">${n || ''}</em></span>`,
      )
      .join('') +
    '</span>'
  );
}
function periods() {
  return workspace().members[0] === 'Mac'
    ? ['Dec 15', 'Dec 16', 'Dec 17']
    : ['15–17h', '17–20h', '20–22h'];
}
function changeScope() {
  const aw = combined();
  $('pivot').hidden = true;
  document.body.classList.toggle('world', aw);
  $('worldControls').hidden = !aw;
  $('pageTitle').textContent = workspace().name;
  document.title = workspace().name + ' · ProjectTrail';
  filterControl.options[filterControl.options.length - 1].hidden = worldView();
  if (aw) loadCombined();
  else {
    const other = workspace().members[0] === 'Server';
    ids = allIds.filter((id) => !prompts[id][4] && server(id) === other);
    goals = tracks
      .filter((t) => !t.projects && server(t.ids[0]) === other)
      .sort((a, b) => prompts[b.ids.at(-1)!][1].localeCompare(prompts[a.ids.at(-1)!][1]));
    const period = (id: number) => {
      const stamp = prompts[id][1];
      return other
        ? stamp < '16 17'
          ? 0
          : stamp < '16 20'
            ? 1
            : 2
        : Number(stamp.slice(0, 2)) - 15;
    };
    columns = [0, 1, 2].map((i) => ids.filter((id) => period(id) === i));
    $('meta').innerHTML =
      `${other ? 'Dec 16' : 'Dec 15–17'}, 2026 ${dot} ${amount(sessionCount(ids), 'session')} ${dot} ${amount(ids.length, 'prompt')}`;
    group = 'Features';
  }
  sessionControl.replaceChildren(new Option('All sessions', ''));
  new Set(ids.map((id) => prompts[id][0])).forEach((n) =>
    sessionControl.add(new Option(sessions[n], String(n))),
  );
  topic = null;
  clearSearch();
  show(promptMode);
}
function intentionRow(t: Track) {
  const area = areaOf(t);
  return `<button class="gridrow item" data-track="${area}" data-open="${t.index}" aria-haspopup="dialog">
    <span><strong class="name">${t.title}</strong><span class="sub">${group === 'All' ? '<span>' + icon(symbols[area]) + t.area + '</span>' : ''}<span>${sub(t.ids)}</span></span></span>
    ${combined() ? combinedProjectList(t) : activity(t)}
    <span class="now">${badge(t)}<span>${t.summary}</span></span>
    ${ending(t)}
    ${icon('chev').replace('<svg', '<svg class="chev"')}</button>`;
}
function categoryBlock(name: string, index: number, names: string[], visible = goals) {
  const all = inCategory(name),
    members = visible
      .filter((t) => t.category === name)
      .filter((t) => group === 'All' || t.area === group);
  const aspects = aspectsOf(all);
  const key = keyFor(name);
  if (!folded.has(key))
    folded.set(key, index !== 0 && names.length > 2 && (!combined() || (!project && !fate)));
  const closed = folded.get(key);
  const icons = aspects
    .map(
      (a) =>
        `<span data-track="${areas.indexOf(a)}" aria-hidden="true">${icon(symbols[areas.indexOf(a)])}</span>`,
    )
    .join('');
  const link =
    aspects.length > 1
      ? `<button class="compareLink" data-compare="${name}" aria-label="Compare ${name} across ${aspects.length} aspects" title="${aspects.join(' · ')}">
    <span class="connected">${icons}</span><span><span class="across">Across </span>${aspects.length} aspects</span>${icon('arrow')}</button>`
      : '';
  return `<section class="topic" aria-labelledby="topic-${index}">
    <div class="topicBar"><h2 id="topic-${index}"><button class="disclose" aria-expanded="${!closed}" aria-controls="list-${index}" data-fold="${name}">
      ${icon('chev')}<span>${name}</span><span class="units">${members.length}</span></button></h2>${link}</div>
    <div id="list-${index}" ${closed ? 'hidden' : ''}>${members.map(intentionRow).join('')}</div></section>`;
}
function refreshFoldAction() {
  const anyOpen = $('rows').querySelector<HTMLElement>('[aria-expanded=true]');
  const label = anyOpen ? 'Collapse all' : 'Expand all';
  $('foldAll').innerHTML = icon('fold') + label;
  $('foldAll').title = label;
  $('foldAll').dataset.close = anyOpen ? 'yes' : 'no';
}
function setFold(button: HTMLElement, closed: boolean) {
  folded.set(keyFor(button.dataset.fold!), closed);
  button.setAttribute('aria-expanded', String(!closed));
  $<HTMLElement>(button.getAttribute('aria-controls')!).hidden = closed;
}
function renderRows() {
  $('grouped').hidden = topic !== null;
  $('comparison').hidden = topic === null;
  if (topic !== null) {
    renderComparison();
    return;
  }
  $('comparison').replaceChildren();
  const visible = combined() ? worldControls() : goals;
  const shown = visible.filter((t) => group === 'All' || t.area === group);
  $('filters').innerHTML =
    ['All', 'Features', 'Engineering', 'Exploration']
      .map((a) => {
        const n = areas.indexOf(a),
          count = visible.filter((t) => a === 'All' || t.area === a).length;
        return `<button ${count ? '' : 'disabled'} data-group="${a}" data-track="${n}" aria-pressed="${a === group}">${n === -1 ? '' : icon(symbols[n])}${a} <span>${count}</span></button>`;
      })
      .join('') + '<button id="foldAll"></button>';
  $('columns').innerHTML = combined()
    ? '<span>Intention</span><span>Projects involved</span><span>Outcome &amp; delivery</span><span>Your decision &amp; remaining gaps</span>'
    : `<span>Intention <small>· Prompts by ${workspace().members[0] === 'Mac' ? 'day' : 'time'}</small></span><span class="dates">${periods()
        .map((p) => '<span>' + p + '</span>')
        .join(
          '',
        )}</span><span>What was delivered</span><span>Your decision &amp; remaining gaps</span>`;
  $('rows').innerHTML = categoryNames(shown)
    .map((name, i, names) => categoryBlock(name, i, names, visible))
    .join('');
  refreshFoldAction();
  $('foot').textContent = combined()
    ? 'Open an intention for its dated evidence, delivery and decision. Shared histories are counted once.'
    : 'The filled circle marks the latest prompt. An unrecorded decision leaves acceptance unknown.';
}
function renderComparison() {
  if (!topic) return;
  const list = inCategory(topic);
  const aspects = aspectsOf(list);
  const info = comparisonInfo(list, topic);
  const unique = [...new Set(list.flatMap((t) => t.ids))];
  const shared = unique.filter(
    (id) => aspectsOf(list.filter((t) => t.ids.includes(id))).length > 1,
  );
  const branches = aspects
    .map((area) => {
      const n = areas.indexOf(area),
        members = list.filter((t) => t.area === area);
      const quote = info.quotes[n];
      const match = members.find((t) => quote != null && t.ids.includes(quote)) ?? members[0];
      const id = quote != null && match.ids.includes(quote) ? quote : match.outcome.prompt;
      return `<section class="branch" data-track="${n}">
      <h3>${category({ name: area, icon: symbols[n] })}<span class="units">${members.length}</span></h3>
      <button class="excerpt" data-open="${match.index}" data-source="${id}" aria-haspopup="dialog">
        <span class="caption">${caption(id)} ${icon('open')}</span>
        <span>“${escapeText(prompts[id][2])}”</span>
      </button>
      <div class="branchGoals">${members
        .map(
          (t) => `<button class="goal" data-open="${t.index}" aria-haspopup="dialog">
        ${badge(t)}<strong>${t.title}${icon('chev')}</strong>${combined() ? combinedProjectList(t) : ''}<span class="resultText">${t.summary}</span>${ending(t)}</button>`,
        )
        .join('')}</div>
    </section>`;
    })
    .join('');
  $('comparison').innerHTML =
    `<button class="link" id="backToList">${icon('back')} Back to ${group === 'All' ? 'all intentions' : group}</button>
    <div class="topicIntro"><div><h2 id="topicHeading" tabindex="-1">${topic}</h2>
    <p>${info.note}</p>${combined() ? '<p class="caption">Full category · All projects in this view</p>' : ''}</div><div class="total">${amount(list.length, 'intention')} · ${amount(unique.length, 'distinct prompt')}</div></div>
    <div class="branches" style="--cols:${aspects.length}">${branches}</div>
    ${
      shared.length
        ? `<details class="shared"><summary>${amount(shared.length, 'prompt')} linked to multiple aspects</summary>
      ${ids
        .filter((id) => shared.includes(id))
        .map((id) => original(id, null, null, list))
        .join('')}</details>`
        : ''
    }`;
  $('foot').textContent =
    'Select a quote to see the original request in its history. Shared prompts count once in the total.';
}
function route(i: number, id: number) {
  const t = tracks[i];
  return `<button data-open="${i}" data-source="${id}" class="link" data-track="${areaOf(t)}">${icon(symbols[areaOf(t)])}${t.title} ${icon('arrow')}</button>`;
}
function caption(id: number, session = true) {
  const [n, stamp, , reply] = prompts[id];
  if (prompts[id][4])
    return (
      shortDate(stamp) +
      ' · ' +
      stamp.slice(11) +
      (session ? ' · ' + sessions[n] : '') +
      (reply ? ' · Clarification' : '')
    );
  return (
    'Dec ' +
    stamp.replace(' ', ' · ') +
    (session ? ' · ' + sessions[n] : '') +
    (reply ? ' · Clarification' : '')
  );
}
function original(
  id: number,
  active: number | null = null,
  selected: number | null = null,
  within: Track[] | null = null,
) {
  const linked = related[id].filter((i) => i !== active && (!within || within.includes(tracks[i])));
  return `<div class="${active === null ? 'quote' : 'original'}${selected === id ? ' selected' : ''}">
    <div class="caption">${caption(id, active !== null)}${selected === id ? ' · Selected' : ''}</div>
    <div><blockquote>${escapeText(prompts[id][2])}</blockquote>
    ${linked.length ? '<div class="routes">' + linked.map((i) => route(i, id)).join('') + '</div>' : ''}
    ${context[id] ? '<span class="context">Context · ' + context[id] + '</span>' : ''}</div></div>`;
}
function clearSearch() {
  selection = null;
  queryControl.value = '';
  filterControl.value = '';
  sessionControl.value = '';
}
function renderLibrary() {
  const scope = filterControl.value,
    session = sessionControl.value;
  const normalize = (s: string) => s.toLowerCase().replaceAll('’', "'").replace(/\s+/g, ' ').trim();
  const query = normalize(queryControl.value);
  const selected = selection === null ? undefined : tracks[selection];
  const pool = selected?.ids.some((i) => !ids.includes(i))
    ? allIds.filter((i) => ids.includes(i) || selected.ids.includes(i))
    : ids;
  const found = pool.filter((id) => {
    const [n] = prompts[id];
    return (
      (session === '' || n === Number(session)) &&
      (selection === null || related[id].includes(selection)) &&
      (scope === '' ||
        (scope === 'context' ? context[id] : related[id].some((i) => tracks[i].area === scope))) &&
      normalize(
        [
          prompts[id][2],
          sessions[n],
          projects[sourceOf(id)][0],
          ...related[id].flatMap((i) => [tracks[i].title, tracks[i].category]),
        ].join(' '),
      ).includes(query)
    );
  });
  $('count').textContent = `${found.length} of ${pool.length} prompts · Toronto time`;
  $('trackTitle').hidden = selection === null;
  $('trackTitle').innerHTML =
    selection === null
      ? ''
      : `<strong>${tracks[selection].title}</strong><button class="icon" data-reset aria-label="Remove intention filter">${icon('x')}</button>`;
  const ordered = [
    ...new Set(
      found
        .slice()
        .reverse()
        .map((id) => prompts[id][0]),
    ),
  ];
  $('results').innerHTML =
    ordered
      .map((n) => {
        const examples = found.filter((id) => prompts[id][0] === n);
        return `<section class="chat"><h2>${combined() && !prompts[examples[0]][4] ? projects[sourceOf(examples[0])][0] + ' · ' : ''}${sessions[n]}</h2><p class="caption">${amount(examples.length, 'prompt')}</p>${examples.map((id) => original(id)).join('')}</section>`;
      })
      .join('') ||
    '<div>No matches. <button class="link" data-clear>Clear all filters</button></div>';
  $('foot').textContent = combined()
    ? 'Search the local snapshot by repository, wording or intention. Times shown in Toronto time.'
    : 'Includes clarification replies and follow-ups. Context messages stay searchable without creating a new goal.';
}
function show(library: boolean) {
  promptMode = library;
  $('overview').hidden = library;
  $('library').hidden = !library;
  $<HTMLButtonElement>('showOverview').setAttribute('aria-pressed', String(!library));
  $<HTMLButtonElement>('showLibrary').setAttribute('aria-pressed', String(library));
  if (library) renderLibrary();
  else renderRows();
}
function present(i: number | string, heading: string, html: string, nav?: string) {
  panel.dataset.track = String(i);
  $('label').innerHTML = heading;
  $('detail').innerHTML = html;
  $('historyNav').hidden = !nav;
  $('historyNav').innerHTML = nav || '';
  if (!panel.open) panel.showModal();
  else $('heading')?.focus({ preventScroll: true });
  $('detail').scrollTop = 0;
}
function openGoal(index: number, source: number | null, restore?: Visit) {
  const t = tracks[index],
    a = areaOf(t);
  const chapters = t.steps
    .map((s) => {
      const days = [...new Set(s.ids.map((id) => prompts[id][1].slice(0, 2)))];
      const chats = [...new Set(s.ids.map((id) => sessions[prompts[id][0]]))];
      const when = t.projects
        ? shortDate(prompts[s.ids[0]][1])
        : 'Dec ' + days[0] + (days.length > 1 ? '–' + days.at(-1) : '');
      const expanded = source != null ? s.ids.includes(source) : s.ids.length === 1;
      return `<section class="chapter"><div class="caption">${when} · ${chats.join(' / ')}</div>
      <h3>${s.text}</h3><details ${expanded ? 'open' : ''}>
        <summary>${amount(s.ids.length, 'prompt')}</summary>
        ${s.ids.map((id) => original(id, index, source)).join('')}</details></section>`;
    })
    .join('');
  present(
    a,
    category({ name: t.area, icon: symbols[a] }) + badge(t),
    `<h2 id="heading" tabindex="-1">${t.title}</h2>${combined() ? combinedProjectList(t) : ''}${successorNote(t)}${handoff(t)}${outcomeView(t)}
    <h3 class="evolution">How it changed</h3><div class="history">${chapters}</div>
    <section class="closeout"><h3>Where it ended</h3><p>${t.outcome.conclusion}</p>
    <button class="toOutcome" data-outcome>${decisionMark(t)}<span>View outcome ${icon('up')}</span></button></section>`,
    `<button class="link" data-return>${icon('back')}${trail.length > 1 ? 'Previous intention' : promptMode ? 'Source prompts' : topic || 'Intentions'}</button>
    <button class="link" data-view="${index}">View ${amount(t.ids.length, 'prompt')} ${icon('arrow')}</button>`,
  );
  if (restore?.expanded && restore.top !== undefined) {
    $('detail')
      .querySelectorAll('details')
      .forEach((d, i) => (d.open = restore.expanded![i]));
    $('detail').scrollTop = restore.top;
  } else if (source != null)
    $('detail').querySelector<HTMLElement>('.selected')?.scrollIntoView({ block: 'center' });
}
function about() {
  if (isExact(workspace().members, awKeys)) {
    worldAbout();
    return;
  }
  if (combined()) {
    combinedAbout();
    return;
  }
  const replies = ids.filter((id) => prompts[id][3]).length,
    other = ids.filter((id) => context[id]).length;
  present(
    '',
    'ProjectTrail · Local snapshot',
    `<h2 id="heading" tabindex="-1">How to read this view</h2>
    <p>One row follows one outcome that can advance, stall or be dropped independently. Each has a primary aspect. Open a row to see the decisions, evidence and original messages.</p>
    <h3>Reading an outcome</h3>
    <p>The result describes the app, experiment or prototype. Acceptance needs an explicit response about that result. A plan, a test run or silence leaves acceptance unrecorded. Pausing and withdrawing are decisions in their own right.</p>
    <p>Open a row to check the evidence and the relevant message. Open questions are interpretations of the remaining gaps. They do not create tasks or require you to approve anything.</p>
    <h3>Categories across aspects</h3>
    <p>Expand a category to see its intentions in this aspect. Choose Across to compare the same subject in other aspects. Categories are grouped by hand. Each goal appears once. The comparison counts each distinct prompt once, even when it links to several goals.</p>
    <h3>Two PeekPal workspaces</h3>
    <p>The Mac app and design work in peeky-pal includes 202 messages across 11 chats. The story server in peekpal has 66 messages across four chats. Switch workspaces at the top. The local snapshot ends at 19:25 Toronto time on Dec 17, 2026. Six follow-ups in the intention tracking chat extend that discussion to 19:56.</p>
    <h3>What counted here</h3>
    <p>${ids.length - replies} ordinary messages and ${replies} clarification replies make up this view. Of these, ${other} are context only. Search for them in Source prompts. Session titles are shortened.</p>
    <p>Each circle counts distinct messages in that period. Lines join mentions of the same goal. A filled dot marks the last mention, regardless of whether the work was finished. Multiple goals can share a prompt.</p>
    <h3>What was interpreted</h3>
    <p>Grouping and progress are editorial judgments based on requests, app guides, delivery records and agent reports. Prototype results describe examples. They do not imply release or user acceptance.</p>
    <h3>Local data</h3>
    <p>This file includes user text from indexed top-level local chats, including quoted material. Attachments, local link destinations, generated instructions and tool traffic are excluded. The page has no live connection or model calls. Review before sharing.</p>`,
  );
}
filterControl.options[0].text = 'All aspects';
[...areas, 'Context only'].forEach((a) =>
  filterControl.add(new Option(a, a === 'Context only' ? 'context' : a)),
);

$<HTMLButtonElement>('about').onclick = about;
$<HTMLButtonElement>('close').onclick = () => panel.close();
queryControl.oninput = renderLibrary;
sessionControl.onchange = renderLibrary;
filterControl.onchange = () => {
  selection = null;
  renderLibrary();
};
$<HTMLButtonElement>('showOverview').onclick = () => show(false);
$<HTMLButtonElement>('showLibrary').onclick = () => show(true);
panel.onclose = () => {
  trail = [];
};
panel.onclick = (e) => {
  if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close();
};
document.addEventListener('click', (event) => {
  const button = event.target instanceof Element && event.target.closest('button');
  if (!button) return;
  const { group: area, open, source, view, reset, clear, return: goBack } = button.dataset;
  if (button.hasAttribute('data-outcome')) {
    $('detail').scrollTop = 0;
    $('heading')?.focus({ preventScroll: true });
  } else if (button.dataset.fold) {
    setFold(button, button.getAttribute('aria-expanded') === 'true');
    refreshFoldAction();
  } else if (button.id === 'foldAll') {
    const close = button.dataset.close === 'yes';
    $('rows')
      .querySelectorAll<HTMLElement>('[data-fold]')
      .forEach((b) => setFold(b, close));
    refreshFoldAction();
  } else if (button.dataset.compare) {
    returnPosition = window.scrollY;
    topic = button.dataset.compare;
    renderRows();
    window.scrollTo(0, 0);
    $('topicHeading')?.focus({ preventScroll: true });
  } else if (button.id === 'backToList') {
    const previous = topic;
    topic = null;
    renderRows();
    window.scrollTo(0, returnPosition);
    $('rows')
      .querySelector<HTMLElement>(`[data-compare="${previous}"]`)
      ?.focus({ preventScroll: true });
  } else if (area) {
    group = area;
    renderRows();
    $('filters').querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
  } else if (open != null) {
    if (!panel.open) trail = [];
    if (trail.length)
      Object.assign(trail.at(-1)!, {
        top: $('detail').scrollTop,
        expanded: [...$('detail').querySelectorAll('details')].map((d) => d.open),
      });
    const next = { index: Number(open), source: source == null ? null : Number(source) };
    trail.push(next);
    openGoal(next.index, next.source);
  } else if (goBack != null) {
    trail.pop();
    if (trail.length) {
      const prev = trail.at(-1)!;
      openGoal(prev.index, prev.source, prev);
    } else panel.close();
  } else if (view != null) {
    panel.close();
    clearSearch();
    selection = Number(view);
    show(true);
    window.scrollTo(0, 0);
    queryControl?.focus({ preventScroll: true });
  } else if (reset != null || clear != null) {
    selection = null;
    if (clear != null) clearSearch();
    renderLibrary();
    queryControl.focus();
  }
});
const keys = Object.keys(projects),
  awKeys = Object.keys(world.projects),
  ppKeys = ['Mac', 'Server'];
const builtins = [
  { id: 'aw', name: 'Agent World', members: keys.filter((k) => awKeys.includes(k)) },
  { id: 'pp', name: 'PeekPal', members: ppKeys },
];
const storageKey = 'peekpal.project-groups.v1';
let folders: Group[] = structuredClone(builtins),
  localOnly = false,
  previous: Group[] | null = null,
  timer: ReturnType<typeof setTimeout>,
  editing: string | null = null,
  active: Group | null = null;
function workspace() {
  if (!active) throw new Error('Select a project or group first');
  return active;
}
const validGroup = (g: Group) =>
  g &&
  typeof g.name === 'string' &&
  g.name.trim() &&
  g.name.length <= 55 &&
  typeof g.id === 'string' &&
  /^[a-z0-9-]+$/.test(g.id) &&
  Array.isArray(g.members) &&
  g.members.length >= 2 &&
  g.members.every((p) => keys.includes(p)) &&
  new Set(g.members).size === g.members.length;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
  if (
    Array.isArray(saved) &&
    saved.every(validGroup) &&
    new Set(saved.map((g) => g.id)).size === saved.length
  )
    folders = saved;
} catch {
  localOnly = true;
}
const isExact = (list: string[], target: string[]) =>
  list.length === target.length && target.every((k) => list.includes(k));

const groupById = (id: string | null) => folders.find((g) => g.id === id);
let groupRoutes = namedRoutes('group', folders);
function loadOptions() {
  const menu = workspaceControl;
  menu.replaceChildren();
  const batch = (title: string) => {
    const node = document.createElement('optgroup');
    node.label = title;
    menu.append(node);
    return node;
  };
  if (folders.length) {
    const gs = batch('Groups');
    folders.forEach((g) => gs.append(new Option(g.name, groupRoutes.paths.get(g.id))));
  }
  const ps = batch('Projects');
  keys.forEach((k) =>
    ps.append(
      new Option(
        k === 'Mac' ? 'Mac app & design' : k === 'Server' ? 'Story server' : projects[k][0],
        projectRoute(k),
      ),
    ),
  );
}
function folderCard(g: Group) {
  const list = forMembers(g.members),
    n = list.length;
  const stats = isExact(g.members, awKeys)
    ? [
        ['pending', list.filter((t) => t.status === 'Unresolved').length + ' unresolved'],
        ['replaced', list.filter((t) => t.successors).length + ' superseded'],
      ]
    : isExact(g.members, ppKeys)
      ? [
          ['alive', '25 Mac app'],
          ['moved', '9 story server'],
        ]
      : [
          ['moved', amount(aspectsOf(list).length, 'aspect')],
          ['alive', categoryNames(list).length + ' categories'],
        ];
  return `<article data-folder="${g.id}" class="folder" data-drop-label="Add to group">
    <button class="folderMain" data-dest="${groupRoutes.paths.get(g.id)}">
      <span class="mosaic ${g.members.length === 2 ? 'pair' : ''}" style="--tile:${projects[g.members[0]][1]}">${g.members.map(art).join('')}</span>
      <span class="folderInfo"><strong>${escapeText(g.name)} ${icon('chev')}</strong>
      <span>${amount(g.members.length, 'project')} · ${amount(n, 'intention')}</span>
      <span class="folderStat">${stats.map(([tone, label]) => `<span class="${tone}">${label}</span>`).join('')}</span></span>
    </button>
    <button class="icon folderEdit" data-edit="${g.id}" aria-label="Edit group ${escapeText(g.name).replaceAll('"', '&quot;')}" title="Edit group">${icon('more')}</button></article>`;
}
function drawHome() {
  const query = findProjectControl.value.toLowerCase().trim();
  const hit = (k: string) => projects[k][0].includes(query) || k.toLowerCase().includes(query);
  const matches = folders.filter(
    (g) => g.name.toLowerCase().includes(query) || g.members.some(hit),
  );
  const visible = keys.filter(
    (k) =>
      hit(k) || matches.some((g) => g.name.toLowerCase().includes(query) && g.members.includes(k)),
  );
  $('folderCount').textContent = String(matches.length);
  $('projectCount').textContent = String(visible.length);
  $('homeMeta').textContent =
    keys.length + ' projects · ' + amount(folders.length, 'group') + ' · Local snapshot';
  $('localNote').textContent =
    (localOnly ? 'Groups last until you reload.' : 'Groups are saved in this browser.') +
    ' A project can belong to multiple groups.';
  $('folders').innerHTML =
    matches.map(folderCard).join('') ||
    `<p class="emptyHome">${query ? 'No matching groups.' : 'Drag two projects together to make a group.'}</p>`;
  $('tiles').innerHTML =
    visible
      .map((k) => {
        const own = allIds.filter((id) => sourceOf(id) === k);
        return `<button class="repoCard" data-key="${k}" data-dest="${projectRoute(k)}" aria-describedby="dragHelp" data-drop-label="Create group">
      <span class="repoTitle">${art(k)}<span class="grip" title="Drag to group">${icon('grip')}</span></span>
      <strong>${projects[k][0]}</strong><span class="repoData">${sub(own)}</span></button>`;
      })
      .join('') || '<p class="emptyHome">No matching projects.</p>';
}
function notify(message: string, undo: Group[] | null = null) {
  clearTimeout(timer);
  previous = undo;
  $('noticeText').textContent = message;
  $('notice').hidden = false;
  $<HTMLButtonElement>('revert').hidden = !undo;
  timer = setTimeout(() => ($('notice').hidden = true), 6500);
}
function commitGroups(next: Group[], info: string, allowUndo = true) {
  const old = folders;
  folders = next;
  groupRoutes = namedRoutes('group', folders);
  folded.clear();
  try {
    localStorage.setItem(storageKey, JSON.stringify(folders));
    localOnly = false;
  } catch {
    localOnly = true;
  }
  findProjectControl.value = '';
  drawHome();
  loadOptions();
  notify(info, allowUndo ? old : null);
}
$<HTMLButtonElement>('revert').onclick = () => {
  if (previous) commitGroups(previous, 'Group change undone', false);
};
function validateGroup() {
  const n = $('members').querySelectorAll<HTMLInputElement>(':checked').length,
    name = groupNameControl.value.trim();
  const duplicate = folders.some(
    (g) => g.id !== editing && g.name.toLowerCase() === name.toLowerCase(),
  );
  saveGroupControl.disabled = n < 2 || !name || duplicate;
  $('editHint').textContent = duplicate
    ? 'Choose a different group name.'
    : n < 2
      ? 'Choose at least two projects.'
      : n + ' projects selected. Original projects stay in your library.';
}
function editGroup(id: string | null = null, chosen: string[] = []) {
  editing = id;
  const g = groupById(id),
    picked = g ? g.members : chosen;
  $('editHeading').textContent = g ? 'Edit group' : 'New group';
  saveGroupControl.textContent = g ? 'Save changes' : 'Create group';
  $<HTMLButtonElement>('ungroup').hidden = !g;
  let suggestion = chosen.length
    ? isExact(chosen, ppKeys)
      ? 'PeekPal'
      : chosen.every((k) => awKeys.includes(k))
        ? 'Agent World'
        : 'New group'
    : '';
  let number = 1,
    base = suggestion;
  while (folders.some((g) => g.name.toLowerCase() === suggestion.toLowerCase()))
    suggestion = base + ' ' + ++number;
  groupNameControl.value = g ? g.name : suggestion;
  $('members').innerHTML = keys
    .map(
      (k) =>
        `<label class="member">${art(k)}${projects[k][0]}<input type="checkbox" value="${k}" ${picked.includes(k) ? 'checked' : ''}></label>`,
    )
    .join('');
  validateGroup();
  $('notice').hidden = true;
  editorControl.showModal();
  groupNameControl.select();
}
$<HTMLFormElement>('editForm').oninput = validateGroup;
$<HTMLFormElement>('editForm').onsubmit = (e) => {
  e.preventDefault();
  validateGroup();
  if (saveGroupControl.disabled) return;
  const members = [...$('members').querySelectorAll<HTMLInputElement>(':checked')].map(
    (el) => el.value,
  );
  const g = { id: editing || 'custom-' + Date.now(), name: groupNameControl.value.trim(), members };
  editorControl.close();
  commitGroups(
    editing ? folders.map((f) => (f.id === editing ? g : f)) : [...folders, g],
    g.name + (editing ? ' updated' : ' created'),
  );
  $('folders')
    .querySelector<HTMLElement>('[data-folder="' + g.id + '"] button')
    ?.focus();
};
$<HTMLButtonElement>('exitEditor').onclick = $<HTMLButtonElement>('cancelEdit').onclick = () =>
  editorControl.close();
$<HTMLButtonElement>('ungroup').onclick = () => {
  const g = groupById(editing);
  if (!g) return;
  editorControl.close();
  commitGroups(
    folders.filter((f) => f.id !== editing),
    g.name + ' ungrouped',
  );
};
$<HTMLButtonElement>('createGroup').onclick = () => editGroup();
findProjectControl.oninput = drawHome;
function dropProject(k: string, target: HTMLElement) {
  const id = target.dataset.folder;
  if (!id) {
    editGroup(null, [target.dataset.key!, k]);
    return;
  }
  const g = groupById(id);
  if (!g) return;
  if (g.members.includes(k)) {
    notify(projects[k][0] + ' is already in ' + g.name);
    return;
  }
  commitGroups(
    folders.map((f) => (f === g ? { ...g, members: [...g.members, k] } : f)),
    'Added ' + projects[k][0] + ' to ' + g.name,
  );
}
const isDragging = enableDragging($('tiles'), dropProject);
$('home').addEventListener('click', (e) => {
  if (isDragging()) return;
  if (!(e.target instanceof Element)) return;
  const button = e.target.closest('button');
  if (button?.dataset.edit) editGroup(button.dataset.edit);
  if (button?.dataset.dest) navigate(button.dataset.dest);
});
const combined = () =>
  !!active && (active.members.length > 1 || !ppKeys.includes(active.members[0]));
const routeScope = (id: string) => {
  if (id.startsWith('group/')) return groupById(groupRoutes.ids.get(id) ?? null);
  const p = keys.find((k) => projectRoute(k) === id);
  return p ? { id, name: projects[p][0], members: [p] } : null;
};
function navigate(id: string) {
  const hash = '#' + id;
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}
let unmount: (() => void) | undefined;
function renderRoute() {
  unmount?.();
  unmount = undefined;
  if (panel.open) panel.close();
  if (editorControl.open) editorControl.close();
  $('notice').hidden = true;
  const route = location.hash.slice(1);
  const groupId = route.startsWith('g-') ? route.slice(2) : groupRoutes.ids.get(route);
  const id = groupId ? (groupRoutes.paths.get(groupId) ?? route) : canonicalRoute(route);
  if (id !== route) history.replaceState(history.state, '', '#' + id);
  const local = import.meta.env.DEV && (!id || id === 'trail' || id.startsWith('trail/'));
  $('localLink').hidden = !import.meta.env.DEV;
  $('localWorkspace').hidden = !local;
  document.querySelector('body > header')!.toggleAttribute('hidden', local);
  if (local) {
    active = null;
    document.body.classList.remove('world');
    $('home').hidden = $('analysisPage').hidden = true;
    unmount = mountWorkspace($('localWorkspace'), id.slice(6));
    window.scrollTo(0, 0);
    return;
  }
  active = routeScope(id) ?? null;
  $('brandSep').hidden = !active;
  $('home').hidden = !!active;
  $('analysisPage').hidden = !active;
  $<HTMLButtonElement>('projectsLink').hidden = !active;
  $('routeLabel').hidden = !active;
  $<HTMLButtonElement>('about').hidden = !active;
  $('viewSwitch').hidden = !active;
  if (active) {
    workspaceControl.value = id;
    promptMode = false;
    changeScope();
  } else {
    document.body.classList.remove('world');
    document.title = 'Projects · ProjectTrail';
    drawHome();
  }
  window.scrollTo(0, 0);
}
$<HTMLButtonElement>('projectsLink').onclick = () => navigate('projects');
workspaceControl.onchange = () => navigate(workspaceControl.value);
window.addEventListener('hashchange', renderRoute);
function loadCombined() {
  const list = workspace().members;
  const aw = worldView(),
    peek = isExact(list, ppKeys);
  if (aw && isExact(list, awKeys)) loadWorld();
  else {
    ({ goals, ids } = scope(list));
    group = 'All';
    fate = '';
    project = '';
    $('meta').innerHTML =
      `${amount(list.length, 'project')} ${dot} ${amount(sessionCount(ids), 'session')} ${dot} ${ids.length} ${peek ? '' : 'selected '}prompts`;
    $('pivot').replaceChildren();
    if (peek)
      $('pivot').innerHTML =
        `<button data-open="${display.index}">Trace handoff ${icon('arrow')}</button>`;
    projectControl.replaceChildren(new Option('All projects', ''));
    if (peek) $('pivot').querySelector('button')!.title = prompts[display.outcome.prompt][2];
    list.forEach((k) => projectControl.add(new Option(projects[k][0], k)));
  }
  $('pivot').hidden = !$('pivot').childElementCount;
  projectControl.hidden = list.length === 1;
  outcomeMenuControl.hidden = !aw;
  $('groupInfo').hidden = aw;
  $('groupInfo').textContent = peek
    ? '25 Mac app intentions and 9 story server intentions'
    : 'Combined histories · Shared intentions count once';
  if (!peek && !isExact(list, awKeys)) {
    $('scopeText').textContent = '';
    $('groupInfo').textContent = 'Full histories include evidence from related projects.';
  }
  $('pageTitle').textContent = workspace().name;
  document.title = workspace().name + ' · ProjectTrail';
}
function combinedProjectList(t: Track) {
  if (t.projects) return projectList(t);
  return '<span class="projectList"><span>' + projects[sourceOf(t.ids[0])][0] + '</span></span>';
}
function handoff(t: Track) {
  if (
    !combined() ||
    (t !== display && t !== publisher) ||
    !ppKeys.every((k) => workspace().members.includes(k))
  )
    return '';
  const next = t === display;
  const dest = next ? publisher : display;
  return `<section class="replacement"><h3>${next ? 'Continued in peekpal' : 'Started in peeky-pal'}</h3>
    <button data-open="${dest.index}">${dest.title} ${icon('arrow')}</button>
    <p>You moved the second-monitor design into a new repository. The server now delivers stories. Connecting the display to its live feed remains open.</p></section>`;
}
function comparisonInfo(list: Track[], topic: string) {
  if (!combined()) return comparisons[workspace().members[0] === 'Mac' ? 0 : 1][topic];
  const family = list[0].projects;
  const hasBoth = ppKeys.every((k) => workspace().members.includes(k));
  const info = family
    ? world.topics[topic]
    : hasBoth
      ? combinedTopics[topic] || comparisons[0][topic] || comparisons[1][topic]
      : comparisons[workspace().members.includes('Mac') ? 0 : 1][topic];
  return {
    note: info.note,
    quotes: areas.map((a, i) => {
      const subset = list.filter((t) => t.area === a);
      const q = info.quotes[i];
      return q != null && subset.some((t) => t.ids.includes(q)) ? q : subset[0]?.outcome.prompt;
    }),
  };
}
function combinedAbout() {
  present(
    '',
    'ProjectTrail · Project library',
    `<h2 id="heading" tabindex="-1">${escapeText(workspace().name)}</h2>
    <p>${workspace()
      .members.map((k) => projects[k][0])
      .join(' · ')}</p>
    <h3>Combined intentions</h3>
    <p>Each intention appears once, with its full evidence from the snapshot. A shared history may include a decision from outside this group. Filtering projects keeps the full timeline. Comparing a category includes all its aspects in this group.</p>
    <p>The two PeekPal workspaces contain 202 Mac app and 66 server messages. The Agent World histories use 107 selected messages across six projects. Status labels reflect the original project records. Acceptance requires an explicit decision on a delivered result.</p>
    <h3>Local snapshot</h3>
    <p>Grouping combines existing histories without a new model call. Only folder names and project membership are saved in this browser. Ungrouping leaves every project and conversation intact. The file contains real prompt text. Review before sharing.</p>`,
  );
}
loadOptions();
renderRoute();
