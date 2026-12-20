// Local Claude Code transcripts mix human prompts, generated events and tool output under "user".
// Read only project sessions and corroborate commands and answers within the same transcript.
import { createReadStream, lstatSync, readdirSync, realpathSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { record, requireThat, text } from '../src/core/trail.ts';
import type { Evidence } from './codex.ts';

type Row = Record<string, unknown>;
function inCheckout(root: string, cwd: unknown) {
  if (cwd === root) return true;
  if (typeof cwd !== 'string' || !cwd.startsWith(root + sep) || resolve(cwd) !== cwd) return false;
  // A session can cd into a subdirectory. Reject symlinks, missing folders and nested repos.
  for (let dir = cwd; dir !== root; dir = dirname(dir)) {
    if (
      !lstatSync(dir, { throwIfNoEntry: false })?.isDirectory() ||
      lstatSync(join(dir, '.git'), { throwIfNoEntry: false })
    )
      return false;
  }
  return true;
}

function transcript(review: boolean) {
  const commands = new Map<string, number>();
  const questions = new Set<string>();
  return (r: Row): { kind: Evidence['kind']; values: string[] } | undefined => {
    if (r.type === 'queue-operation') {
      if (typeof r.content === 'string' && r.content.startsWith('/')) {
        const n = commands.get(r.content) ?? 0;
        if (r.operation === 'enqueue') commands.set(r.content, n + 1);
        if (r.operation === 'remove') commands.delete(r.content);
      }
      return;
    }
    if (r.type !== 'user' && r.type !== 'assistant') return;
    const content = record(r.message).content;
    const blocks = Array.isArray(content) ? content.map(record) : [];
    if (r.type === 'assistant') {
      for (const b of blocks)
        if (b.type === 'tool_use' && b.name === 'AskUserQuestion') questions.add(text(b.id));
      // Only visible reply text belongs in the transient conversation. Exclude tool and thinking blocks.
      if (!review) return;
      const reply =
        typeof content === 'string'
          ? content
          : blocks
              .filter((b) => b.type === 'text' && typeof b.text === 'string')
              .map((b) => b.text)
              .join('\n');
      if (reply.trim()) return { kind: 'report', values: [reply] };
      return;
    }
    const tool = blocks.find((b) => b.type === 'tool_result');
    if (tool) {
      if (tool.is_error || !questions.has(text(tool.tool_use_id))) return;
      requireThat(blocks.length === 1, 'Mixed result');
      const result = record(r.toolUseResult);
      const answers = record(result.answers);
      requireThat(
        Array.isArray(result.questions) && result.questions.length > 0,
        'Missing questions',
      );
      return {
        kind: 'reply',
        values: result.questions.map((q) =>
          text(answers[text(record(q).question, 1000000)], 1000000),
        ),
      };
    }
    const origin = r.origin == null ? null : record(r.origin).kind;
    if (origin === 'task-notification' || origin === 'peer') return;
    const value = text(
      typeof content === 'string'
        ? content
        : blocks
            .filter((b) => b.type === 'text')
            .map((b) => text(b.text, 1000000))
            .join('\n'),
      1000000,
    );
    if (
      /^<(?:bash-input|bash-stdout|bash-stderr|local-command-stdout|local-command-caveat|task-notification|system-reminder|agent-message|command-name)>|^\[Request interrupted by user/.test(
        value,
      )
    )
      return;
    if (value.startsWith('<command-message>')) {
      const name = value.match(/<command-name>(\/[^<\s]+)<\/command-name>/)?.[1];
      const args = value.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1].trim();
      if (!args) return;
      const line = name + ' ' + args;
      const count = commands.get(line) ?? 0;
      requireThat(name && count, 'Unconfirmed command');
      commands.set(line, count - 1);
      return { kind: 'request', values: [line] };
    }
    requireThat(origin === 'human', 'Unknown origin');
    return { kind: 'request', values: [value] };
  };
}

export async function readClaude(
  roots: string[],
  base = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects'),
  review = false,
) {
  // Distinguish an absent transcript store from a valid store with no matching sessions.
  requireThat(
    lstatSync(base, { throwIfNoEntry: false })?.isDirectory(),
    'Claude Code history unavailable',
  );
  const result = { sessions: 0, skipped: 0, gaps: 0, messages: [] as Evidence[] };
  const seen = new Map<string, Evidence>();
  const folderFor = (root: string) => join(base, root.replace(/[^a-zA-Z0-9]/g, '-'));
  const dirs = new Set(roots.map(folderFor));
  for (const dir of dirs) {
    const folder = lstatSync(dir, { throwIfNoEntry: false });
    if (!folder) continue;
    requireThat(
      folder.isDirectory() && realpathSync(dir) === dir,
      'Unsafe Claude project directory',
    );
    for (const file of readdirSync(dir, { withFileTypes: true })) {
      if (!file.name.endsWith('.jsonl')) continue;
      if (!file.isFile()) {
        result.skipped++;
        continue;
      }
      const session = basename(file.name, '.jsonl');
      const extract = transcript(review);
      let root: string | undefined;
      const input = createReadStream(join(dir, file.name), { encoding: 'utf8' });
      try {
        for await (const line of createInterface({ input, crlfDelay: Infinity })) {
          if (!line.trim()) continue;
          let r: Row;
          try {
            r = record(JSON.parse(line));
          } catch {
            result.gaps++;
            continue;
          }
          if (r.isSidechain || r.isMeta || r.isCompactSummary) continue;
          if (r.sessionId !== session) {
            if (r.type === 'user') result.gaps++;
            continue;
          }
          if (!root && r.cwd !== undefined) {
            // Folder encoding is lossy. Require the original checkout path in the transcript.
            root = roots.find((path) => path === r.cwd && folderFor(path) === dir);
            if (!root) break;
            result.sessions++;
          }
          if (r.type === 'assistant' && (!root || !inCheckout(root, r.cwd))) continue;
          if (r.type === 'queue-operation' && r.cwd !== undefined && r.cwd !== root) continue;
          let parsed, turn;
          try {
            parsed = extract(r);
            if (!parsed) continue;
            turn = text(r.uuid);
          } catch {
            result.gaps++;
            continue;
          }
          if (!root || !inCheckout(root, r.cwd)) {
            result.gaps++;
            continue;
          }
          const { kind, values } = parsed;
          const at = typeof r.timestamp === 'string' ? Date.parse(r.timestamp) : NaN;
          if (!Number.isFinite(at)) result.gaps++;
          for (const [i, value] of values.entries()) {
            const entry: Evidence = {
              thread: 'claude:' + session,
              turn,
              item: String(i),
              at: Number.isFinite(at) ? at : null,
              kind,
              text: value,
            };
            const key = JSON.stringify([session, entry.turn, i]);
            const old = seen.get(key);
            if (old) {
              requireThat(
                old.text === value && old.kind === entry.kind,
                'Conflicting Claude evidence',
              );
              continue;
            }
            seen.set(key, entry);
            result.messages.push(entry);
          }
        }
      } finally {
        input.destroy();
      }
      if (!root) result.skipped++;
    }
  }
  return result;
}
