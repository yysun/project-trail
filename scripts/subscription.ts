// Opt-in remote benchmark. Only the pinned Mac sample may leave via the ChatGPT-authenticated CLI.
// Never inherit API keys, endpoint overrides, project instructions or a previous conversation.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { groupProject } from './project-wide.ts';
import { runExtraction, type Message, type Generate } from './extraction.ts';

const model = 'gpt-6.3-astra';
const sampleHash = 'b8144fc9835f551e86768f5546340640a30985c98fd644b5e1550ad3cc42f96a';
export function checkSample(messages: Message[]) {
  if (createHash('sha256').update(JSON.stringify(messages)).digest('hex') !== sampleHash)
    throw new Error('Sample changed');
}

const disabled = [
  'shell_tool',
  'unified_exec',
  'hooks',
  'apps',
  'plugins',
  'memories',
  'multi_agent',
  'multi_agent_v2',
  'code_mode_host',
];
const args = [
  '-a',
  'never',
  'exec',
  '--ignore-user-config',
  '--ephemeral',
  '--sandbox',
  'read-only',
  '--skip-git-repo-check',
  '--model',
  model,
  '-c',
  'forced_login_method="chatgpt"',
  '-c',
  'model_provider="openai"',
  '-c',
  'model_reasoning_effort="low"',
  '-c',
  'web_search="disabled"',
  ...disabled.flatMap((name) => ['--disable', name]),
  '--color',
  'never',
  '--json',
  '--output-schema',
  'output.json',
  '-',
];

async function cli(command: string[], signal: AbortSignal, input?: string, schema?: object) {
  const cwd = await mkdtemp(join(tmpdir(), 'trail-subscription-'));
  try {
    if (schema) await writeFile(join(cwd, 'output.json'), JSON.stringify(schema), { mode: 0o600 });
    const env = { PATH: process.env.PATH, HOME: process.env.HOME };
    return await new Promise<string>((resolve, reject) => {
      const child = execFile(
        'codex',
        command,
        { cwd, env, signal, killSignal: 'SIGKILL', maxBuffer: 1024 * 1024, encoding: 'utf8' },
        (error, stdout, stderr) => {
          if (error) reject(Error('Codex failed'));
          else resolve(input === undefined ? stdout + stderr : stdout);
        },
      );
      child.stdin?.on('error', () => {
        child.kill('SIGKILL');
        reject(Error('Codex input failed'));
      });
      child.stdin?.end(input);
    });
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}

export function checkLogin(output: string) {
  if (!/^Logged in using ChatGPT$/m.test(output)) throw Error('ChatGPT sign-in required');
}

// Only one completed, tool-free turn is usable. The disabled Code Mode host warns before the turn.
export function readTurn(stdout: string) {
  let state = 'new',
    answer: string | undefined;
  for (const line of stdout.trim().split('\n')) {
    const { type, item } = JSON.parse(line);
    if (state === 'new' && type === 'thread.started') state = 'ready';
    else if (
      state === 'ready' &&
      type === 'item.completed' &&
      item?.type === 'error' &&
      item.message?.startsWith('Code Mode is unavailable because code-mode host is disabled.')
    )
      continue;
    else if (state === 'ready' && type === 'turn.started') state = 'running';
    else if (state === 'running' && type === 'item.completed' && item?.type === 'reasoning')
      continue;
    else if (
      state === 'running' &&
      type === 'item.completed' &&
      item?.type === 'agent_message' &&
      typeof item.text === 'string'
    ) {
      answer = item.text;
      state = 'answered';
    } else if (state === 'answered' && type === 'turn.completed') state = 'done';
    else throw Error('Unexpected Codex event');
  }
  if (state !== 'done' || !answer) throw Error('Incomplete turn');
  const data = JSON.parse(answer);
  if (!Array.isArray(data?.rows) || Object.keys(data).length !== 1) throw Error('Invalid response');
  return data.rows as unknown[];
}

async function prepare(deadline: AbortSignal): Promise<Generate> {
  checkLogin(
    await cli(['login', 'status'], AbortSignal.any([deadline, AbortSignal.timeout(10000)])),
  );
  return async (instructions, content, format, signal) => {
    const stdout = await cli(args, signal, instructions + '\n\n' + content, format);
    return readTurn(stdout);
  };
}

export async function subscription(messages: Message[]) {
  checkSample(messages);
  return runExtraction(messages, model, prepare, console.error);
}

export async function projectSubscription(messages: Message[]) {
  checkSample(messages);
  return groupProject(messages, model, prepare);
}
