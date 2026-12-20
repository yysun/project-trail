// Only explicit history reads and scoped review collect local chats. Review never imports replies.
import { basename } from 'node:path';
import { realpathSync, statSync } from 'node:fs';
import {
  byId,
  citationIds,
  sourcesFor,
  change,
  decisionOf,
  propose,
  record,
  register,
  requireThat,
  scoped,
  select,
  suggestedOutcomeOf,
  displayTitle,
  TrailError,
  type Intention,
  type Source,
} from '../core/trail.ts';
import { readState, update } from '../core/store.ts';
import { workspaceRoutes } from '../core/routes.ts';
import { importAnalysis } from '../core/import-analysis.ts';
import { importSample, ingest } from '../core/evidence.ts';
import { readProject } from '../../scripts/history.ts';
import { linkedFolders } from '../core/history-links.ts';
import { analysisDelta } from './delta.ts';
import { messageId, uniqueSources } from '../core/deduplicate.ts';
import { discoverProjects, withActivity } from '../server/discovery.ts';
import { linkHistory } from '../server/history-links.ts';
import { openStudio } from './open.ts';

const help = `ProjectTrail • personal library in ~/.project-trail (or TRAIL_HOME)
trail project add PATH [NAME] | project list | project import-peekpal
trail project import-analysis CHECKOUT_PARENT (empty library only)
trail project link-history < links.json
trail group list | group create NAME [PROJECT...] | group rename GROUP NAME
trail group add GROUP PROJECT... | group remove GROUP PROJECT... | group ungroup GROUP
trail history read PROJECT | history list PROJECT
trail intention list [PROJECT|GROUP] | intention show ID
trail intention create PROJECT TITLE [SOURCE...] | intention edit ID < edit.json
trail intention rename ID TITLE | intention accept|pause|abandon|reopen ID [NOTE]
trail intention merge KEEP OTHER | intention split ID TITLE SOURCE...
trail intention apply PROJECT < proposals.json
trail open [PROJECT|GROUP|INTENTION]
History read imports available local Codex and Claude Code user text independently.
Check providers for unavailable sources. Keep output private.
Open reuses the library's local server or starts it. Other commands work offline.
Use exact project/group names or IDs. JSON writes require revision.`;

async function input() {
  let data = '';
  process.stdin.setEncoding('utf8');
  for await (const part of process.stdin) {
    data += part;
    requireThat(data.length <= 2_000_000, 'Input too large');
  }
  try {
    return record(JSON.parse(data));
  } catch {
    throw new TrailError('Expected one JSON object on stdin');
  }
}
function folder(dir: string) {
  const path = realpathSync(dir);
  requireThat(statSync(path).isDirectory(), 'Select a project directory');
  return path;
}
// Sort the returned view only. Retain source order for ties and unknown timestamps.
function timeline(sources: Source[]) {
  return sources.toSorted((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity));
}
function brief(i: Intention) {
  const suggestedOutcome = suggestedOutcomeOf(i);
  return {
    id: i.id,
    project: i.project,
    title: displayTitle(i),
    action: decisionOf(i) ?? null,
    ...(suggestedOutcome ? { suggestedOutcome } : {}),
    sources: citationIds(i).size,
    ...(i.history
      ? { curatedStatus: i.history.track.status, owners: i.history.owners }
      : i.draft
        ? { draft: true }
        : {}),
  };
}
export async function run(args: string[]) {
  const [noun, verb, ...parts] = args;
  if (!noun || ['help', '-h', '--help'].includes(noun)) return help;
  const s = readState(),
    revision = s.revision;
  const project = (key: string) => select(s.projects, key);
  const group = (key: string) => select(s.groups, key);
  const scope = (key: string) => select([...s.projects, ...s.groups], key).id;
  const [first, second, ...rest] = parts;
  const count = (min: number, max = min) =>
    requireThat(parts.length >= min && parts.length <= max, 'Invalid arguments. See trail help.');
  const edit = (op: object) => update(revision, (state) => change(state, op));
  if (noun === 'open') {
    count(0);
    const id = !verb ? '' : s.intentions.some((i) => i.id === verb) ? verb : scope(verb);
    return openStudio(workspaceRoutes(s).link(id));
  }
  if (noun === '--delta') return analysisDelta(s, scope(verb), parts);
  // Internal skill read. Preserve turn order within each chat, including messages without dates.
  if (noun === '--review-context') {
    const p = project(verb);
    requireThat(p.path && folder(p.path) === p.path, 'Select a registered project folder');
    const linked = linkedFolders(s, p.path);
    const { messages, stats } = await readProject(p.path, linked, true);
    requireThat(
      readState().revision === revision &&
        JSON.stringify(linked) === JSON.stringify(linkedFolders(s, p.path)),
      'Workspace or historical folders changed. Refresh and retry.',
    );
    return {
      revision,
      project: p.id,
      providers: stats.providers,
      messages: messages
        .filter((m) => !parts.length || parts.includes(m.thread))
        .map((m) => ({
          chat: m.thread,
          turn: m.turn,
          item: m.item,
          at: m.at,
          text: m.text,
          ...(m.kind === 'report'
            ? { role: 'assistant' }
            : { role: 'user', kind: m.kind, id: messageId(m) }),
        })),
    };
  }
  switch (noun + ' ' + verb) {
    case 'project list':
      count(0);
      return {
        revision,
        projects: s.projects.map(({ sources, ...p }) => ({
          ...p,
          messages: uniqueSources(sources).length,
        })),
      };
    case 'project add': {
      count(1, 2);
      const path = folder(first);
      return update(revision, (state) => register(state, second ?? basename(path), path).id);
    }
    case 'project link-history': {
      count(0);
      const data = await input();
      requireThat(data.revision === revision, 'Workspace changed. Refresh and retry.');
      const inventory = await withActivity(await discoverProjects());
      return update(revision, (state) => linkHistory(state, inventory, data.links, true));
    }
    case 'project import-analysis':
      count(1);
      return update(revision, (state) => importAnalysis(state, folder(first)));
    case 'project import-peekpal':
      count(0);
      return update(revision, importSample);
    case 'group list':
      count(0);
      return { revision, groups: s.groups };
    case 'group create':
      count(1, Infinity);
      return edit({
        type: 'group',
        name: first,
        members: parts.slice(1).map((k) => project(k).id),
      });
    case 'group rename':
      count(2);
      return edit({ ...group(first), type: 'group', name: second });
    case 'group ungroup':
      count(1);
      return edit({ type: 'ungroup', id: group(first).id });
    case 'group add':
    case 'group remove': {
      count(2, Infinity);
      const g = group(first);
      const members = new Set(g.members);
      for (const k of parts.slice(1)) {
        const id = project(k).id;
        if (verb === 'add') members.add(id);
        else requireThat(members.delete(id), 'Project is not in group');
      }
      return edit({ ...g, type: 'group', members: [...members] });
    }
    case 'history read':
    case 'history list': {
      count(1);
      const p = project(first);
      if (verb === 'list')
        return { revision, project: p.id, sources: timeline(uniqueSources(p.sources)) };
      requireThat(p.path && folder(p.path) === p.path, 'Select a registered project folder');
      const linked = linkedFolders(s, p.path);
      const result = await readProject(p.path, linked);
      requireThat(
        JSON.stringify(linked) === JSON.stringify(linkedFolders(s, p.path)),
        'Historical folders changed. Refresh and retry.',
      );
      requireThat(result.messages.length <= 20000, 'History exceeds the local import limit');
      const saved = update(revision, (state) =>
        ingest(byId(state.projects, p.id), result.messages),
      );
      const current = readState();
      return {
        revision: current.revision,
        project: p.id,
        ...saved.result,
        gaps: result.stats.gaps,
        skipped: result.stats.skipped,
        providers: result.stats.providers,
        sources: timeline(uniqueSources(byId(current.projects, p.id).sources)),
      };
    }
    case 'intention list':
      count(0, 1);
      return {
        revision,
        intentions: scoped(s, first === undefined ? undefined : scope(first)).map(brief),
      };
    case 'intention show': {
      count(1);
      const i = byId(s.intentions, first);
      return {
        revision,
        intention: i,
        current: brief(i),
        merged: s.intentions.filter((child) => child.mergedInto === i.id).map(brief),
        sources: sourcesFor(s, i),
      };
    }
    case 'intention apply': {
      count(1);
      const p = project(first),
        data = await input();
      requireThat(data.revision === revision, 'Workspace changed. Refresh and retry.');
      return update(revision, (state) =>
        propose(state, byId(state.projects, p.id), data.intentions),
      );
    }
    case 'intention create':
      count(2, Infinity);
      return edit({ type: 'create', project: project(first).id, title: second, ids: rest });
    case 'intention edit': {
      count(1);
      const data = await input();
      requireThat(data.revision === revision, 'Workspace changed. Refresh and retry.');
      return edit({
        type: 'edit',
        id: first,
        title: data.title,
        action: data.action,
        note: data.note,
        team: data.team,
      });
    }
    case 'intention rename':
      count(2);
      return edit({ type: 'edit', id: first, title: second });
    case 'intention accept':
    case 'intention pause':
    case 'intention abandon':
    case 'intention reopen':
      count(1, 2);
      return edit({ type: 'edit', id: first, action: verb, note: second });
    case 'intention merge':
      count(2);
      return edit({ type: 'merge', id: first, other: second });
    case 'intention split':
      count(3, Infinity);
      return edit({ type: 'split', id: first, title: second, ids: rest });
    default:
      throw new TrailError('Unknown command. See trail help.');
  }
}
