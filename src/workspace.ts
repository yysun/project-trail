// The local view owns no durable state. Pin edits to the revision the user actually saw.
import { chineseScope, localLabel } from './intention-labels.ts';
import { amount, dateRange, esc, statusText } from './intention-board.ts';
import {
  coverage,
  activityStamp,
  requirementActivity,
  decisions,
  renderBoard,
  renderPrompts,
  statusInfo,
  viewSettings,
} from './library-board.ts';
import type { Overview } from './server/overview.ts';
import { decisionLabel } from './history.ts';
import { enableDragging } from './drag.ts';
import { icon } from './icons.ts';
import { trailLink, workspaceRoutes } from './core/routes.ts';
import {
  actions,
  decisionOf,
  ownersOf,
  titleOf,
  teamOf,
  displayTitle,
  type Group,
  type Intention,
  type Project,
  type Source,
} from './core/trail.ts';
import type { Activity } from './server/activity.ts';
import { reportHtml } from './report.ts';
import { outcomeText } from './outcome-text.ts';
import './workspace.css';
import './report.css';

type HistoryFolder = {
  id: string;
  name: string;
  providers: (keyof Activity)[];
  activity?: Activity;
  linked: boolean;
  target?: string;
};
type View = {
  revision: number;
  projects: (Pick<Project, 'id' | 'name'> & {
    linked?: number;
    parent?: string;
    providers?: (keyof Activity)[];
    activity?: Activity;
  })[];
  discovery?: {
    workspace: string;
    token: string;
    partial: string[];
    archived: HistoryFolder[];
    targets: string[];
    historical: Activity;
  };
  groups: Group[];
  intentions: Intention[];
  sources: Source[];
  overview?: Overview;
};
const status = (i: Intention) => {
  const a = decisionOf(i);
  return `<span class="pt-status" data-action="${a ?? ''}">${esc(statusText(statusInfo(i), chineseScope([i])))}</span>`;
};
async function api(query: string, body?: object) {
  const response = await fetch('/api/trail' + query, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Project-Trail': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data;
}
function inferredOutcome(outcome: string, zh: boolean) {
  return (
    '<small>' + esc(statusText({ status: outcome, attribution: 'AI inferred' }, zh)) + '</small>'
  );
}
function evolutionHeading(outcome?: string, zh = false) {
  return `<strong>${localLabel('How it evolved', zh)}</strong>${outcome ? ' ' + inferredOutcome(outcome, zh) : ''}`;
}
function suggestionDetail(decision: string) {
  const { text, evidence } = outcomeText(decision);
  return (
    (text ? '<p>' + esc(text) + '</p>' : '') +
    (evidence
      ? '<details><summary>Supporting evidence</summary><p>' + esc(evidence) + '</p></details>'
      : '')
  );
}

function historyDetail(i: Intention, s: View) {
  if (!i.history) return '';
  const { track: t, owners } = i.history;
  const successors = (t.successors ?? []).map((next) => {
    const target = s.intentions.find((other) => other.history?.track.title === next.title);
    return target
      ? `<a href="${trailLink(target.id)}">Replaced by ${esc(titleOf(target))}</a><p>${esc(next.reason)}</p>`
      : '';
  });
  const previous = s.intentions.flatMap((other) =>
    (other.history?.track.successors ?? [])
      .filter((next) => next.title === t.title)
      .map(
        (next) =>
          `<a href="${trailLink(other.id)}">Replaces ${esc(titleOf(other))}</a><p>${esc(next.reason)}</p>`,
      ),
  );
  const stepDates = (ids: number[]) =>
    dateRange(
      s.sources.flatMap((src) => (src.at !== null && ids.includes(Number(src.id)) ? [src.at] : [])),
    );
  return `<h2>Curated history</h2><article><small>${esc(owners.map((id) => s.projects.find((p) => p.id === id)!.name).join(' · '))}</small>
    <p>${esc(t.summary)}</p><strong>${esc(decisionLabel(t))} · ${esc(t.status)}</strong>
    <p>${esc(t.outcome.conclusion)}</p><p>${esc(t.outcome.response)}</p>
    ${t.outcome.open ? `<strong>Still open</strong><p>${esc(t.outcome.open)}</p>` : ''}
    <small>Decision source · ${t.outcome.prompt}</small>${successors.join('')}${previous.join('')}</article>
    <h2>How it changed</h2>${t.steps.map((step) => `<article><small>${stepDates(step.ids)}</small><p>${esc(step.text)}</p><small>Sources · ${esc(step.ids.join(', '))}</small></article>`).join('')}
    <h2>Evidence</h2><article><p>${esc(t.evidence)}</p><small>${esc(t.source)}</small></article>`;
}
function totals(items: Intention[]) {
  const drafts = items.filter((i) => i.draft).length;
  return (
    amount(items.length - drafts, 'intention') + (drafts ? ' · ' + amount(drafts, 'draft') : '')
  );
}
function detail(i: Intention, s: View) {
  const v = i.proposal;
  const team = teamOf(i);
  const zh = chineseScope([i]);
  const activity = requirementActivity(i, zh);
  const sources = s.sources
    .map(
      (src) => `<article>
 <small>${src.kind === 'reply' ? 'Reply' : 'Request'} · ${esc(src.id)}${src.at === null ? ' · Undated' : ' · ' + new Date(src.at).toLocaleString()}
 ${src.id === v?.source ? ' · Decision source' : ''}${src.id === v?.accepted ? ' · Suggested acceptance' : ''}</small>
 <p>${esc(src.text)}</p>${src.context ? '<p>' + esc(src.context) + '</p>' : ''}<small>Chat · ${esc(src.chat)}</small></article>`,
    )
    .join('');
  const edits = i.edits
    .slice()
    .reverse()
    .map(
      (e) => `<article><small>${new Date(e.at).toLocaleString()}</small>
 ${e.action ? '<strong>' + decisions[e.action] + '</strong>' : ''}${e.title ? '<p>' + esc(e.title) + '</p>' : ''}${e.note ? '<p>' + esc(e.note) + '</p>' : ''}
 ${e.reviewed ? `<details><summary>Proposal at the time</summary><strong>${esc(e.reviewed.title)}</strong><p>${esc(e.reviewed.summary)}</p>${e.reviewedOutcome ? evolutionHeading(e.reviewedOutcome, zh) : ''}<p>${esc(e.reviewed.decision)}</p><small>Source · ${esc(e.reviewed.source)}</small></details>` : ''}</article>`,
    )
    .join('');
  const relations = s.intentions.filter(
    (other) =>
      other.mergedInto === i.id ||
      i.mergedInto === other.id ||
      i.splitFrom === other.id ||
      other.splitFrom === i.id,
  );
  return `<div class="pt-detail">
 ${relations.map((other) => `<a href="${trailLink(other.id)}">${i.mergedInto === other.id ? 'Merged into' : other.mergedInto === i.id ? 'Merged from' : i.splitFrom === other.id ? 'Split from' : 'Split out'} · ${esc(titleOf(other))}</a>`).join('')}
 <div class="pt-columns">
 <div>${team ? `<article><small>${esc(localLabel(team.area, zh))} · ${esc(team.category)} · ${activity!.counts} · ${activityStamp(activity!, false, zh)}</small><p>${esc(team.goal)}</p><h2>${localLabel('Where it stands', zh)}</h2>${team.outcome && decisionOf(i) ? inferredOutcome(team.outcome, zh) : ''}<p>${esc(team.summary)}</p>${team.evolution ? `<h2>${localLabel('How it evolved', zh)}</h2><p>${esc(team.evolution)}</p>` : ''}</article>` : historyDetail(i, s)}${
   v &&
   (!i.history ||
     v.decision !== i.history.track.outcome.conclusion ||
     v.title !== i.history.track.title ||
     v.summary !== i.history.track.summary)
     ? `<h2>${i.draft ? 'Saved analysis draft' : 'Analysis proposal'}</h2><article><small>${esc(localLabel(v.area, zh))} · ${esc(v.category)}</small>
 ${titleOf(i) !== v.title ? '<strong>' + esc(v.title) + '</strong>' : ''}<p>${esc(v.summary)}</p>${i.suggestedOutcome ? evolutionHeading(statusInfo(i).attribution === 'AI inferred' ? undefined : i.suggestedOutcome, zh) : '<strong>Suggested decision</strong>'}${i.suggestedOutcome ? suggestionDetail(v.decision) : '<p>' + esc(v.decision) + '</p>'}
 <small>Source · ${esc(v.source)}${v.accepted ? ' · Possible acceptance in ' + esc(v.accepted) : ' · No acceptance cited'}</small></article>`
     : ''
 }
 <h2>Your changes</h2>${edits || '<p>No decisions or edits yet.</p>'}</div>
 <div><h2>Source messages · ${s.sources.length}</h2>${sources || '<p>No linked messages.</p>'}</div>
 </div></div>`;
}

const discovered = (id: string) => id.startsWith('found-');
function distinguish(data: View, showFolder = true) {
  const counts = new Map<string, number>();
  for (const { name } of data.projects) {
    const k = name.toLowerCase();
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return {
    ...data,
    projects: data.projects.map((p) =>
      counts.get(p.name.toLowerCase()) === 1
        ? p
        : {
            ...p,
            name:
              p.name + ' · ' + (showFolder && p.parent ? p.parent + ' · ' : '') + p.id.slice(-6),
          },
    ),
  };
}

// Returning from an intention restores the originating group and its filters.
let lastBoard: { key: string; name: string; settings: ReturnType<typeof viewSettings> } | undefined;
export function mountWorkspace(root: HTMLElement, key: string, navigate: (path: string) => void) {
  let disposed = false,
    loading = false,
    revision = -1,
    discoveryToken = '',
    query = '';
  const home = !key;
  if (home) lastBoard = undefined;
  let settings = viewSettings();
  let promptsLoaded = false;
  let drag: AbortController | undefined;
  document.title = (home ? 'Projects' : 'Library') + ' · ProjectTrail';
  const mark = `<svg class="mark" viewBox="0 0 36 36" aria-hidden="true" stroke-width="4.8">
            <path stroke="#8358db" d="M4 11C13 11 12 4 20 4H31" />
            <path stroke="#16a589" d="M4 19C17 19 16 11 23 11H31" />
            <path stroke="#ee903a" d="M4 27C20 27 19 18 26 18H31" /></svg>`;
  root.innerHTML = `<header><div class="shell bar"><a class="brand" href="/">${mark}ProjectTrail</a><nav class="pt-scope" hidden></nav><div class="pt-links">${home ? '<a class="pt-link" href="/intentions">All intentions</a>' : ''}</div></div></header>
 <div class="shell ${home ? 'projectHome' : 'pt-layout'}"><main><p role="status"></p><div id="pt-content">Loading workspace…</div></main></div><dialog aria-labelledby="pt-editor"></dialog>`;
  const nav = root.querySelector('nav')!,
    content = root.querySelector<HTMLElement>('#pt-content')!,
    dialog = root.querySelector('dialog')!,
    notice = root.querySelector<HTMLElement>('[role=status]')!;
  const button = (name: string, fn: () => void) => {
    const b = root.querySelector<HTMLButtonElement>('#pt-' + name);
    if (b) b.onclick = fn;
  };
  async function editGroup(s: View, group?: Group) {
    try {
      const data: View = await api('?discover');
      if (disposed || dialog.open) return;
      if (data.revision !== s.revision)
        throw Error('Workspace changed. Retry with the latest version.');
      editor(distinguish(data), 'group', group);
    } catch (e) {
      notice.textContent = (e as Error).message;
    }
  }
  function editor(
    s: View,
    mode: 'group' | 'create' | 'edit',
    group?: Group,
    item?: Intention,
    selected = group?.members ?? [],
  ) {
    const isGroup = mode === 'group';
    const title = item ? titleOf(item) : isGroup ? (group?.name ?? '') : '';
    const heading = isGroup
      ? group
        ? 'Edit group'
        : 'Add group'
      : item
        ? 'Edit intention'
        : 'New intention';
    const choices =
      group && !isGroup ? s.projects.filter((p) => group.members.includes(p.id)) : s.projects;
    dialog.innerHTML = `<form><div class="between"><h2 id="pt-editor">${heading}</h2><button type="button" aria-label="Close" id="pt-close">${icon('x')}</button></div>
    ${mode === 'create' ? `<label>Project<select required name="project">${choices.map((p) => `<option value="${p.id}" ${key === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>` : ''}
    <label>${isGroup ? 'Group name' : 'Title'}<input required name="title" maxlength="${isGroup ? 80 : 200}" value="${esc(title)}"></label>
    ${
      isGroup
        ? `${s.projects.length > 10 ? '<input type="search" id="pt-members" placeholder="Find projects" aria-label="Find projects">' : ''}
        <fieldset><legend>Projects</legend>${
          s.projects
            .slice()
            .sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)))
            .map(
              (p) =>
                `<label><input type="checkbox" name="member" value="${p.id}" ${selected.includes(p.id) ? 'checked' : ''}>${esc(p.name)}${discovered(p.id) ? ` <small>${esc(p.providers!.join(' · '))}</small>` : ''}</label>`,
            )
            .join('') || '<p>No projects available yet.</p>'
        }</fieldset>
        ${s.projects.some((p) => discovered(p.id)) ? '<small>Saving adds selected new projects to your library. No chats are imported.</small>' : ''}`
        : `${item ? `<label>Decision<select name="decision"><option value="">Keep current decision</option>${actions.map((a) => `<option value="${a}">${a[0].toUpperCase() + a.slice(1)}</option>`).join('')}</select></label>` : ''}
    <label>Note<textarea name="note" rows="4" maxlength="2000"></textarea></label>`
    }
    <p role="alert"></p><div class="between"><button type="button" id="pt-cancel">Cancel</button><button class="primary">Save</button></div>
    ${isGroup && group ? '<button type="button" id="pt-remove">Remove group and keep projects</button>' : ''}</form>`;
    button('close', () => dialog.close());
    button('cancel', () => dialog.close());
    const form = dialog.querySelector('form')!;
    const find = form.querySelector<HTMLInputElement>('#pt-members');
    if (find)
      find.oninput = () => {
        for (const label of form.querySelectorAll<HTMLLabelElement>('fieldset label'))
          label.hidden = !label.textContent.toLowerCase().includes(find.value.trim().toLowerCase());
      };
    let pending = false;
    async function save(operation: object, remove = false) {
      if (pending) return;
      pending = true;
      try {
        const { result } = await api('', { revision: s.revision, operation });
        if (disposed) return;
        dialog.close();
        if (!home && (remove || result !== key)) navigate(trailLink(remove ? '' : result));
      } catch (e) {
        dialog.querySelector('[role=alert]')!.textContent = (e as Error).message;
      } finally {
        pending = false;
      }
    }
    button('remove', () => void save({ type: 'ungroup', id: group?.id }, true));
    form.onsubmit = (event) => {
      event.preventDefault();
      const values = new FormData(form),
        name = String(values.get('title')).trim(),
        note = String(values.get('note') ?? '').trim() || undefined;
      if (isGroup) void save({ type: mode, id: group?.id, name, members: values.getAll('member') });
      else if (item)
        void save({
          type: mode,
          id: item.id,
          title: name === title ? undefined : name,
          note,
          action: values.get('decision') || undefined,
        });
      else void save({ type: mode, title: name, note, project: values.get('project') });
    };
    dialog.showModal();
    form.querySelector<HTMLInputElement>('input[name=title]')!.focus();
  }
  function linkEditor(s: View, folder: HistoryFolder) {
    const targets = s.projects
      .filter((p) => s.discovery!.targets.includes(p.id))
      .sort((a, b) => a.name.localeCompare(b.name));
    const action = folder.linked ? 'Unlink folder' : 'Link to project';
    dialog.innerHTML = `<form><div class="between"><h2 id="pt-editor">${action}</h2><button type="button" aria-label="Close" id="pt-close">${icon('x')}</button></div>
    <strong>${esc(folder.name)}</strong>
    ${
      folder.linked
        ? '<p>Future history reads will exclude this folder. Existing citations and decisions stay in the library.</p>'
        : `<label>Current project<select required name="target"><option value="">Select a project</option>${targets.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
      <p>Combine counts and include this folder in future history reads. This saves the link without importing chats.</p>`
    }
    <p role="alert"></p><div class="between"><button type="button" id="pt-cancel">Cancel</button><button class="primary">${folder.linked ? 'Unlink' : 'Save link'}</button></div></form>`;
    button('close', () => dialog.close());
    button('cancel', () => dialog.close());
    const form = dialog.querySelector('form')!;
    form.onsubmit = async (event) => {
      event.preventDefault();
      const submit = form.querySelector<HTMLButtonElement>('.primary')!;
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        await api('', {
          revision: s.revision,
          operation: {
            type: folder.linked ? 'unlink-history' : 'link-history',
            from: folder.id,
            to: new FormData(form).get('target'),
          },
        });
        if (!disposed && form.isConnected) dialog.close();
      } catch (e) {
        form.querySelector('[role=alert]')!.textContent = (e as Error).message;
      } finally {
        submit.disabled = false;
      }
    };
    dialog.showModal();
  }
  function render(data: View) {
    const { resolve, link } = workspaceRoutes({
      groups: data.groups,
      projects: data.projects.filter((p) => !discovered(p.id)),
    });
    key = resolve(key);
    const s = distinguish(data);
    if (discovered(key)) {
      if (location.hash || location.pathname !== link(key))
        history.replaceState(history.state, '', link(key));
      const p = s.projects.find((p) => p.id === key);
      nav.hidden = false;
      nav.innerHTML = `<a href="/">${icon('back')}Projects</a>`;
      content.innerHTML = p
        ? `<small>${esc(p.providers!.join(' · '))}</small><div class="pt-top"><h1>${esc(p.name)}</h1><button class="primary" id="pt-add-group">${icon('plus')}Add group</button></div>
      <div class="pt-empty">${icon('path')}<h2>No intentions yet</h2><p>Add this project to a group or run this command in the project folder to start tracking it.</p><code>trail project add .</code></div>`
        : '<p>This folder has moved or joined the library. Return to Projects.</p>';
      button('add-group', () => editor(s, 'group', undefined, undefined, [key]));
      return;
    }
    if (home) {
      drag?.abort();
      drag = new AbortController();
      const search = content.querySelector<HTMLInputElement>('#pt-find');
      const focused = search && document.activeElement === search;
      const wasOpen = content.querySelector<HTMLDetailsElement>('#pt-history')?.open;
      content.innerHTML = projectsHome(s, link);
      const historyPanel = content.querySelector<HTMLDetailsElement>('#pt-history');
      if (historyPanel) {
        historyPanel.open = !!wasOpen;
        for (const b of historyPanel.querySelectorAll<HTMLButtonElement>('[data-archive]')) {
          b.onclick = () =>
            linkEditor(
              s,
              s.discovery!.archived.find((f) => f.id === b.dataset.archive)!,
            );
        }
      }
      button('add-group', () => editor(s, 'group'));
      const input = content.querySelector<HTMLInputElement>('#pt-find');
      if (!input) return;
      const searchKey = 'project-trail.projects.search.' + s.discovery!.workspace;
      if (!search) {
        try {
          query = localStorage.getItem(searchKey) ?? '';
        } catch {
          /* Browser storage disabled. */
        }
      }
      input.value = query;
      if (focused) {
        input.focus();
        input.setSelectionRange(search.selectionStart, search.selectionEnd);
      }
      const tiles = content.querySelector<HTMLElement>('.projectTiles')!;
      const folders = content.querySelector<HTMLElement>('.projectFolders')!;
      const filter = () => {
        query = input.value;
        const match = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase());
        const ids = new Set(
          s.projects
            .filter((p) => match([p.name, ...(p.providers ?? [])].join(' ')))
            .map((p) => p.id),
        );
        if (historyPanel) {
          let any = false;
          const matchedTargets = new Set(ids);
          for (const row of historyPanel.querySelectorAll<HTMLElement>('[data-history]')) {
            const folder = s.discovery!.archived.find((f) => f.id === row.dataset.history)!;
            row.hidden =
              !match([folder.name, ...folder.providers].join(' ')) &&
              !(folder.target && matchedTargets.has(folder.target));
            if (!row.hidden) {
              any = true;
              if (folder.target) ids.add(folder.target);
            }
          }
          historyPanel.hidden = !any;
          if (query.trim() && any && !ids.size) historyPanel.open = true;
          for (const section of historyPanel.querySelectorAll('section'))
            section.hidden = !section.querySelector('[data-history]:not([hidden])');
        }
        const groups = s.groups.filter((g) => match(g.name) || g.members.some((id) => ids.has(id)));
        for (const g of groups) if (match(g.name)) for (const id of g.members) ids.add(id);
        for (const card of tiles.querySelectorAll<HTMLElement>('[data-key]'))
          card.hidden = !ids.has(card.dataset.key!);
        for (const card of folders.querySelectorAll<HTMLElement>('[data-folder]'))
          card.hidden = !groups.some((g) => g.id === card.dataset.folder);
        tiles.querySelector<HTMLElement>('.emptyHome')!.hidden = !!ids.size;
        folders.querySelector<HTMLElement>('.emptyHome')!.hidden = !!groups.length;
        content.querySelector('#pt-folders')!.textContent = String(groups.length);
        content.querySelector('#pt-tiles')!.textContent = String(ids.size);
      };
      input.oninput = () => {
        filter();
        try {
          if (query) localStorage.setItem(searchKey, query);
          else localStorage.removeItem(searchKey);
        } catch {
          /* Filtering still works without browser storage. */
        }
      };
      filter();
      const dragging = enableDragging(
        tiles,
        (id, target) => {
          const g = s.groups.find((g) => g.id === target.dataset.folder);
          editor(s, 'group', g, undefined, [...(g?.members ?? [target.dataset.key!]), id]);
        },
        drag.signal,
      );
      content.onclick = (event) => {
        if (!(event.target instanceof Element) || dragging()) return;
        const edit = event.target.closest<HTMLElement>('[data-edit]')?.dataset.edit;
        if (edit)
          editor(
            s,
            'group',
            s.groups.find((g) => g.id === edit),
          );
        const dest = event.target.closest<HTMLElement>('[data-dest]')?.dataset.dest;
        if (dest) navigate(dest);
      };
      return;
    }
    const all = key === 'intentions';
    const item = s.intentions.find((i) => i.id === key);
    const project = s.projects.find((p) => p.id === (item?.project ?? key));
    const group = s.groups.find((g) => g.id === key);
    const scope = group ?? project;
    const name = scope?.name ?? 'All intentions';
    const projectName = (id: string) => s.projects.find((p) => p.id === id)!.name;
    const menu = (entries: { id: string; name: string }[]) =>
      entries.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    nav.hidden = false;
    nav.innerHTML = `<span class="sep">/</span><a class="pt-link" href="/">Projects</a><span class="sep">/</span>
    <span class="repo">${icon(group ? 'folder' : 'layers')}<select aria-label="Project or group"><option value="intentions">All intentions</option>
    <optgroup label="Groups">${menu(s.groups)}</optgroup><optgroup label="Projects">${menu(s.projects)}</optgroup></select></span>
    <button id="pt-add-group" aria-label="Add group" title="Add group">${icon('plus')}</button>`;
    const picker = nav.querySelector('select')!;
    picker.value = scope?.id ?? key;
    picker.onchange = () => navigate(link(picker.value));
    button('add-group', () => void editGroup(s));
    if (key && !all && !scope) {
      content.textContent = 'This view is no longer available. Choose another project or group.';
      return;
    }
    if (key && (location.hash || location.pathname !== link(key))) {
      history.replaceState(history.state, '', link(key));
    }
    document.title = (item ? titleOf(item) : name) + ' · ProjectTrail';
    if (item) {
      const back =
        lastBoard &&
        (lastBoard.key === 'intentions' ||
          [...s.groups, ...s.projects].some((p) => p.id === lastBoard!.key))
          ? lastBoard
          : { key: item.project, name };
      content.innerHTML = `<a class="pt-link" href="${link(back.key)}">${icon('back')}${esc(back.name)}</a>
       <div class="pt-top"><h1>${esc(displayTitle(item))}</h1>${item.mergedInto ? '' : '<button class="primary" id="pt-edit">Edit intention</button>'}</div>${status(item)}${detail(item, s)}`;
      button('edit', () => editor(s, 'edit', undefined, item));
      return;
    }
    const items = s.intentions.filter(
      (i) =>
        !i.mergedInto &&
        (all || ownersOf(i).some((id) => id === key || group?.members.includes(id))),
    );
    const members = group?.members ?? (project ? [project.id] : s.projects.map((p) => p.id));
    const count = members.length;
    if (lastBoard?.key === key) settings = lastBoard.settings;
    lastBoard = { key, name, settings };
    const focused = document.activeElement?.id === 'pt-search';
    if (!s.overview)
      throw Error('This server does not provide the intention overview. Restart Studio.');
    const summary = coverage(s.overview.messages, items);
    const prompts = promptsLoaded && settings.prompts && !!s.overview.messages.length;
    content.innerHTML = `<div class="pt-top"><h1>${esc(name)}</h1>
      ${s.overview.messages.length ? `<div class="switch"><button id="pt-goals" aria-pressed="${!prompts}">${icon('path')}Intentions</button><button id="pt-prompts" aria-pressed="${prompts}">${icon('message')}Source prompts</button></div>` : ''}
      ${scope ? '<button id="pt-export">Export PDF</button>' : ''}
      ${group ? '<button id="pt-edit-group">Edit group</button>' : ''}
      ${count ? `<button class="primary" id="pt-add">${icon('plus')}New intention</button>` : ''}</div>
      <p class="pt-meta">${[amount(count, 'project'), totals(items), summary].filter(Boolean).join(' · ')}</p>
      <div id="pt-browser"></div>`;
    button('export', () => {
      const projects = distinguish(data, false).projects;
      const label = (id: string) => projects.find((p) => p.id === id)!.name;
      const title = group?.name ?? label(key);
      const preview = document.createElement('section');
      preview.id = 'pt-report';
      const scroll = window.scrollY;
      const previous = document.title;
      preview.innerHTML = `<div class="r-tools"><button id="pt-return">${icon('back')}Back to board</button><span>Full scope · Source prompts excluded</span><button class="primary" id="pt-print">Print / Save as PDF</button></div>
        ${reportHtml(title, members, label, items, s.overview!)}`;
      // Remove the private board from the printable document independently of CSS.
      const board = [...root.childNodes];
      root.replaceChildren(preview);
      document.title = title + ' - Project intentions';
      button('print', () => window.print());
      button('return', () => {
        root.replaceChildren(...board);
        document.title = previous;
        root.querySelector<HTMLElement>('#pt-export')?.focus({ preventScroll: true });
        window.scrollTo(0, scroll);
        void refresh();
      });
      window.scrollTo(0, 0);
      preview.querySelector<HTMLElement>('#pt-print')!.focus();
    });
    button('edit-group', () => void editGroup(s, group));
    button('add', () => editor(s, 'create', group));
    button('goals', () => {
      settings.prompts = false;
      render(data);
    });
    button('prompts', () => {
      settings.prompts = true;
      if (promptsLoaded) render(data);
      else void refresh();
    });
    const browser = content.querySelector<HTMLElement>('#pt-browser')!;
    if (prompts) renderPrompts(browser, items, s.overview, projectName, settings);
    else if (items.length) renderBoard(browser, items, s.overview, projectName, settings, members);
    else
      browser.innerHTML = `<div class="pt-empty">${icon('path')}<h2>${!s.projects.length ? 'Start with a project' : count ? 'No intentions yet' : 'This group is empty'}</h2>
   ${!s.projects.length ? '<p>Run this command in the folder you want to track.</p><code>trail project add .</code>' : count ? 'Add an intention here or ask Codex to analyze this project.' : 'Edit the group to add projects.'}</div>`;
    if (focused) content.querySelector<HTMLInputElement>('#pt-search')?.focus();
  }
  async function refresh() {
    if (loading || disposed || root.querySelector('#pt-report')) return;
    loading = true;
    try {
      const includeText = settings.prompts || promptsLoaded;
      const params = new URLSearchParams({
        revision: String(includeText && !promptsLoaded ? -1 : revision),
      });
      if (home || discovered(key)) params.set('discover', discoveryToken);
      else if (key.startsWith('i-')) params.set('intention', key);
      else {
        params.set('scope', key);
        if (includeText) params.set('prompts', '1');
      }
      const data = await api('?' + params);
      if (disposed || root.querySelector('#pt-report')) return;
      notice.textContent = '';
      if (data.revision === revision && !data.discovery && !data.overview) return;
      if (dialog.open) {
        if (data.revision === revision) return;
        dialog.querySelector('[role=alert]')!.textContent =
          'Workspace changed. Copy your edits, then cancel to review the latest version.';
        return;
      }
      promptsLoaded = includeText;
      render(data);
      revision = data.revision;
      if (settings.prompts && !promptsLoaded) queueMicrotask(() => void refresh());
      discoveryToken = data.discovery?.token ?? '';
    } catch (e) {
      if (!disposed) {
        if (revision < 0) content.textContent = '';
        notice.textContent = 'Could not load the library. ' + (e as Error).message;
      }
    } finally {
      loading = false;
    }
  }
  dialog.onclose = () => void refresh();
  void refresh();
  const timer = setInterval(() => void refresh(), 2000);
  return () => {
    disposed = true;
    drag?.abort();
    clearInterval(timer);
    dialog.close();
    root.replaceChildren();
  };
}
function activityRows(p: Pick<View['projects'][number], 'providers' | 'activity'>) {
  if (!p.providers?.length) return '<span class="pt-activity">No local history found</span>';
  const rows = p.providers.map((name) => {
    const counts = p.activity?.[name];
    const total =
      counts === undefined
        ? 'Counting…'
        : counts === null
          ? 'Unavailable'
          : amount(counts.messages, 'message') + ' · ' + amount(counts.chats, 'chat');
    return `<span class="pt-source"><span>${esc(name)}</span><span>${total}</span></span>`;
  });
  return `<span class="pt-activity">${rows.join('')}</span>`;
}
function historicalPanel(s: View) {
  const data = s.discovery;
  if (!data?.archived.length) return '';
  const available = data.archived.filter((f) => f.activity);
  const messages = Object.values(data.historical).reduce((n, c) => n + (c?.messages ?? 0), 0);
  const section = (linked: boolean) => {
    const rows = data.archived.filter((f) => f.linked === linked);
    if (!rows.length) return '';
    return `<section><h2>${linked ? 'Linked folders' : 'Archived projects'}</h2>${rows
      .map((f) => {
        const target = s.projects.find((p) => p.id === f.target);
        const label = data.archived.some((other) => other.id !== f.id && other.name === f.name)
          ? f.name + ' · ' + f.id.slice(-6)
          : f.name;
        return `<div class="pt-history-row" data-history="${f.id}"><div><strong>${esc(label)}</strong>
        ${linked ? `<small>${f.activity && target ? 'Linked to ' + esc(target.name) : 'Link inactive'}</small>` : ''}</div>
        ${f.activity ? activityRows(f) : '<small>History unavailable</small>'}
        <button data-archive="${f.id}" ${!linked && !data.targets.length ? 'disabled' : ''}>${linked ? 'Unlink' : 'Link to project'}</button></div>`;
      })
      .join('')}</section>`;
  };
  return `<details id="pt-history"><summary>${amount(available.length, 'historical folder')} · ${amount(messages, 'human message')} · ${data.archived.filter((f) => !f.linked).length} archived</summary>${section(false)}${section(true)}</details>`;
}
function projectsHome(s: View, link: (id: string) => string) {
  const projects = new Map(s.projects.map((p) => [p.id, p]));
  const colors = ['#7653c6', '#3768cb', '#148967', '#b86a1c', '#b55172'];
  const art = (id: string) => {
    const name = projects.get(id)!.name;
    const initials = name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .filter((_, index, parts) => index === 0 || index === parts.length - 1)
      .map((part) => Array.from(part)[0])
      .join('')
      .toUpperCase();
    const color = colors[id.charCodeAt(id.length - 1) % colors.length];
    return `<span class="tileArt" style="--tile:${color}" aria-hidden="true">${esc(initials || '·')}</span>`;
  };
  const empty = !s.projects.length && !s.groups.length && !s.discovery?.archived.length;
  const coverage = s.discovery;
  const header = `<div class="homeTitle"><div><h1>Projects</h1><p class="homeMeta">${amount(s.projects.length, 'project')} · ${amount(s.groups.length, 'group')}</p></div>
    <div class="homeTools">${empty ? '' : `<label class="search">${icon('search')}<input id="pt-find" type="search" aria-label="Search projects and groups" placeholder="Search projects"></label>`}
    <button class="primary" id="pt-add-group">${icon('plus')}Add group</button></div></div>
    ${coverage?.partial.length ? `<p class="homeMeta">Some ${esc(coverage.partial.join(' and '))} data could not be read.</p>` : ''}`;
  if (empty)
    return `${header}<div class="pt-empty">${icon('folder')}<h2>No local projects found</h2><p>Run this command in the folder you want to track.</p><code>trail project add .</code></div>`;
  return `${header}
    ${historicalPanel(s)}
    <section><div class="homeLine"><h2>Groups</h2><span class="units" id="pt-folders"></span></div>
    <div class="projectFolders">${s.groups
      .map((g) => {
        const items = s.intentions.filter(
          (i) => !i.mergedInto && ownersOf(i).some((id) => g.members.includes(id)),
        );
        return `<article class="folder" data-folder="${g.id}" data-drop-label="Add to group">
      <button class="folderMain" data-dest="${link(g.id)}"><span class="mosaic ${g.members.length <= 4 ? 'pair' : ''}" style="--tile:#7653c6">${g.members.slice(0, 9).map(art).join('') || icon('folder')}</span>
      <span class="folderInfo"><strong>${esc(g.name)}${icon('chev')}</strong><span>${amount(g.members.length, 'project')} · ${totals(items)}</span></span></button>
      <button class="icon folderEdit" data-edit="${g.id}" aria-label="Edit group ${esc(g.name)}">${icon('more')}</button></article>`;
      })
      .join(
        '',
      )}<p class="emptyHome">${s.groups.length ? 'No matching groups.' : 'Create a group to follow related projects together.'}</p></div></section>
    <section><div class="homeLine"><h2>All projects</h2><span class="units" id="pt-tiles"></span></div>
    ${s.projects.length > 1 ? `<p class="dragHelp">${icon('grip')}Drag a project onto another project or group to edit membership.</p>` : ''}
    <p class="pt-count-note">Counts include only human messages and the chats that contain them.</p>
    <div class="projectTiles">${s.projects
      .map((p) => {
        const items = s.intentions.filter((i) => !i.mergedInto && ownersOf(i).includes(p.id));

        return `<button class="repoCard${items.length ? ' has-intentions' : ''}" data-key="${p.id}" data-dest="${link(p.id)}" data-drop-label="Create group">
      <span class="repoTitle">${art(p.id)}<span class="grip">${icon('grip')}</span></span>
      <strong>${esc(p.name)}</strong>${activityRows(p)}
      ${p.linked ? `<small>Includes ${amount(p.linked, 'historical folder')}</small>` : ''}
      <span class="pt-badge${items.length ? ' detected' : ''}">${items.length ? totals(items) : 'No intentions'}</span></button>`;
      })
      .join('')}
      <p class="emptyHome">No matching projects.</p></div></section>`;
}
