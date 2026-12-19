// Drafts reference an independently supplied, pinned snapshot by digest and source IDs.
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile, unlink } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { resolveDraft, type MacDraft } from '../src/analysis.ts';
import { macMessages, sampleDigest } from './sample.ts';
import { readSnapshot } from './snapshot.ts';

// Legacy imports run from the original checkout. Private drafts never travel with the skill.
export const draftPath =
  import.meta.env?.MODE === 'skill'
    ? resolve('.local/peekpal-mac.json')
    : fileURLToPath(new URL('../.local/peekpal-mac.json', import.meta.url));

function validate(draft: MacDraft, snapshot = readSnapshot()) {
  if (
    draft.project !== 'PeekPal Mac' ||
    draft.sampleSha256 !== sampleDigest(macMessages(snapshot.peekpal.prompts)) ||
    !Number.isFinite(Date.parse(draft.generatedAt)) ||
    !draft.model?.trim() ||
    !Array.isArray(draft.intentions) ||
    !draft.intentions.length
  )
    throw Error('Invalid draft metadata');
  resolveDraft(draft, snapshot);
  return draft;
}

export function readDraft(
  path = draftPath,
  snapshot?: ReturnType<typeof readSnapshot>,
): MacDraft | null {
  return existsSync(path) ? validate(JSON.parse(readFileSync(path, 'utf8')), snapshot) : null;
}

export async function saveDraft(
  draft: MacDraft,
  path = draftPath,
  snapshot?: ReturnType<typeof readSnapshot>,
) {
  validate(draft, snapshot);
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temporary = path + '.' + randomUUID();
  try {
    await writeFile(temporary, JSON.stringify(draft, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}
