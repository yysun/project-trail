// Read indexed conversations through Codex's local stdio protocol. Never start or resume a turn.
// Only the selected checkout and its registered worktrees are in scope.
import { spawn, execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { createInterface } from 'node:readline';

type Rpc = (method: string, params: object) => Promise<unknown>;
type RecordValue = Record<string, unknown>;
function record(value: unknown): value is RecordValue {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function rootsFor(dir: string) {
  const path = realpathSync(dir);
  const git = (cwd: string, ...args: string[]) =>
    execFileSync('git', ['-C', cwd, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
    });
  function repository(root: string) {
    const top = git(root, 'rev-parse', '--show-toplevel').replace(/\n$/, '');
    if (realpathSync(top) !== root) throw Error('Expected checkout root');
    return realpathSync(
      git(root, 'rev-parse', '--path-format=absolute', '--git-common-dir').replace(/\n$/, ''),
    );
  }
  const common = repository(path);
  const roots = new Set<string>();
  for (const field of git(path, 'worktree', 'list', '--porcelain', '-z').split('\0')) {
    if (!field.startsWith('worktree ')) continue;
    const root = field.slice(9);
    try {
      // A prunable registration may now point to a different checkout.
      if (realpathSync(root) === root && repository(root) === common) roots.add(root);
    } catch {
      /* Missing, prunable worktree. */
    }
  }
  if (!roots.has(path)) throw Error('Checkout not registered');
  return [...roots];
}

export async function readCodex(roots: string[]) {
  const child = spawn('codex', ['app-server'], {
    stdio: ['pipe', 'pipe', 'ignore'],
    timeout: 120000,
    killSignal: 'SIGKILL',
  });
  let failed = false;
  child.on('error', () => {
    failed = true;
  });
  child.stdin.on('error', () => {
    failed = true;
    child.kill();
  });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const iterator = lines[Symbol.asyncIterator]();
  let id = 0;
  const send = (message: object) => child.stdin.write(JSON.stringify(message) + '\n');
  const rpc: Rpc = async (method, params) => {
    send({ id: ++id, method, params });
    for (;;) {
      const line = await iterator.next();
      if (line.done || failed) throw Error('Codex unavailable');
      const message = JSON.parse(line.value);
      if (message.method || message.id !== id) continue;
      if (message.error) throw Error('Codex rejected ' + method);
      return message.result;
    }
  };
  try {
    await rpc('initialize', {
      clientInfo: { name: 'project_trail', version: '0.1.0' },
      capabilities: { experimentalApi: true },
    });
    send({ method: 'initialized' });
    return await inventory(roots, rpc);
  } finally {
    lines.close();
    child.stdin.end();
    child.kill();
  }
}

async function* pages(rpc: Rpc, method: string, params: object) {
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await rpc(method, { ...params, cursor });
    if (!record(page) || !Array.isArray(page.data)) throw Error('Invalid Codex page');
    for (const row of page.data) {
      if (!record(row)) throw Error('Malformed row');
      yield row;
    }
    if (page.nextCursor === null) return;
    if (typeof page.nextCursor !== 'string' || !page.nextCursor || seen.has(page.nextCursor))
      throw Error('Invalid cursor');
    seen.add((cursor = page.nextCursor));
  } while (cursor);
}

export type Evidence = {
  thread: string;
  turn: string;
  item: string;
  at: number | null;
  kind: 'request' | 'reply' | 'report';
  text: string;
};
type ProjectHistory = {
  active: number;
  archived: number;
  skipped: number;
  gaps: number;
  worktrees: number;
  messages: Evidence[];
};

export function extractCodexItem(item: RecordValue): Pick<Evidence, 'kind' | 'text'> | null {
  if (
    item.type === 'agentMessage' &&
    item.phase === 'final_answer' &&
    typeof item.text === 'string'
  ) {
    return { kind: 'report', text: item.text };
  }
  if (item.type !== 'userMessage') return null;
  if (!Array.isArray(item.content)) throw Error('No content');
  const text = item.content
    .filter((c) => record(c) && c.type === 'text' && typeof c.text === 'string')
    .map((c) => c.text)
    .join('\n')
    .trim();
  if (!text) throw Error('Non-text message');
  // Ambient UI snapshots can arrive alone or before a real request in the same item.
  // Keep the original item text for citation matching when a request is present.
  if (text.startsWith('<realtime_delegation>')) return null;
  if (
    text.startsWith('<in-app-browser-context') &&
    !/<\/in-app-browser-context>\s*## My request(?: for Codex)?:\s*\S/.test(text)
  )
    return null;
  if (
    /^<(?:environment_context|turn_aborted|permissions instructions|subagent_notification|skill)>|^# AGENTS\.md instructions/.test(
      text,
    )
  )
    return null;
  if (!text.startsWith('<send_user_message_question_reply>')) return { kind: 'request', text };
  const match = text.match(
    /^<send_user_message_question_reply>([\s\S]+)<\/send_user_message_question_reply>$/,
  );
  const replies: unknown = match && JSON.parse(match[1]);
  if (
    !Array.isArray(replies) ||
    !replies.length ||
    !replies.every((r) => record(r) && typeof r.answer === 'string' && r.answer.trim())
  )
    throw Error('Invalid reply');
  return { kind: 'reply', text: replies.map((r) => r.answer.trim()).join(' ') };
}

function eligible(row: RecordValue, roots: string[]) {
  return (
    typeof row.id === 'string' &&
    !!row.id &&
    typeof row.cwd === 'string' &&
    roots.includes(row.cwd) &&
    (row.source === 'vscode' || row.source === 'cli') &&
    row.parentThreadId === null &&
    row.attachedToThreadId === null &&
    row.ephemeral === false
  );
}

export async function inventory(roots: string[], rpc: Rpc): Promise<ProjectHistory> {
  if (!roots.length) throw Error('Missing checkout');
  const result: ProjectHistory = {
    active: 0,
    archived: 0,
    worktrees: roots.length,
    skipped: 0,
    gaps: 0,
    messages: [],
  };
  const seen = new Set<string>();
  for (const archived of [false, true]) {
    const params = {
      cwd: roots,
      currentAccountOnly: true,
      useStateDbOnly: true,
      modelProviders: [],
      archived,
      limit: 50,
    };
    for await (const row of pages(rpc, 'thread/list', params)) {
      const thread = row.id;
      if (typeof thread !== 'string' || !eligible(row, roots) || seen.has(thread)) {
        result.skipped++;
        continue;
      }
      seen.add(thread);
      const data = await rpc('thread/read', { threadId: thread, includeTurns: false });
      const detail = record(data) && data.thread;
      if (
        !record(detail) ||
        detail.id !== thread ||
        detail.cwd !== row.cwd ||
        !eligible(detail, roots) ||
        detail.threadSource !== 'user'
      ) {
        result.skipped++;
        continue;
      }
      result[archived ? 'archived' : 'active']++;
      const keys = new Set<string>();
      for await (const turn of pages(rpc, 'thread/turns/list', {
        threadId: thread,
        sortDirection: 'asc',
        itemsView: 'full',
        limit: 10,
      })) {
        if (typeof turn.id !== 'string' || !Array.isArray(turn.items) || turn.itemsView !== 'full')
          throw Error('Incomplete turn');
        for (const item of turn.items) {
          if (!record(item) || typeof item.id !== 'string') {
            result.gaps++;
            continue;
          }
          const key = JSON.stringify([turn.id, item.id]);
          if (keys.has(key)) continue;
          keys.add(key);
          try {
            const value = extractCodexItem(item);
            if (!value) continue;
            const at = typeof item.startedAtMs === 'number' ? item.startedAtMs : null;
            if (at === null) result.gaps++;
            result.messages.push({ thread, turn: turn.id, item: item.id, at, ...value });
          } catch {
            result.gaps++;
          }
        }
      }
    }
  }
  return result;
}
