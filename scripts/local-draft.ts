import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile, unlink } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { resolveDraft, type MacDraft } from '../src/analysis.ts';
import { checkSample, macMessages, sampleHash } from './sample.ts';
import { readSnapshot } from './snapshot.ts';

export const draftPath = fileURLToPath(new URL('../.local/peekpal-mac.json', import.meta.url));

function validate(draft: MacDraft) {
  const snapshot = readSnapshot();
  checkSample(macMessages(snapshot.peekpal.prompts));
  if (
    draft.project !== 'PeekPal Mac' ||
    draft.sampleSha256 !== sampleHash ||
    !Number.isFinite(Date.parse(draft.generatedAt)) ||
    !draft.model?.trim() ||
    !Array.isArray(draft.intentions) ||
    !draft.intentions.length
  )
    throw Error('Invalid draft metadata');
  resolveDraft(draft, snapshot);
  return draft;
}

export function readDraft(path = draftPath): MacDraft | null {
  return existsSync(path) ? validate(JSON.parse(readFileSync(path, 'utf8'))) : null;
}

export async function saveDraft(draft: MacDraft, path = draftPath) {
  validate(draft);
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temporary = path + '.' + randomUUID();
  try {
    await writeFile(temporary, JSON.stringify(draft, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}
