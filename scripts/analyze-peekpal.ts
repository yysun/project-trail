// Opt in explicitly. No model access on frontend load, build or test.
import { draftSubscription } from './subscription.ts';
import { macMessages, sampleHash } from './sample.ts';
import { readSnapshot } from './snapshot.ts';
import { saveDraft } from './local-draft.ts';

async function analyze() {
  const messages = macMessages(readSnapshot().peekpal.prompts);
  const { intentions, metrics } = await draftSubscription(messages);
  await saveDraft({
    project: 'PeekPal Mac',
    sampleSha256: sampleHash,
    generatedAt: new Date().toISOString(),
    model: metrics.model,
    intentions,
  });
  console.log(
    JSON.stringify({
      ...metrics,
      intentions: intentions.length,
      sources: new Set(intentions.flatMap((item) => item.ids)).size,
      accepted: intentions.filter((item) => item.decision.accepted !== null).length,
    }),
  );
}

analyze().catch((error) => {
  const known = [
    'Codex failed',
    'Unexpected Codex event',
    'Incomplete turn',
    'Invalid response',
    'Invalid draft evidence',
    'Invalid draft decision',
    'Invalid draft intention',
    'Unknown Mac source',
    'Missing judgment',
    'Invalid judgment',
    'Unknown goal',
    'Sample changed',
    'ChatGPT sign-in required',
    'Malformed goal',
  ];
  console.error(
    'Analysis incomplete. No draft replaced.',
    known.includes(error?.message)
      ? error.message
      : 'Check the sample, subscription and local output directory.',
  );
  process.exitCode = 1;
});
