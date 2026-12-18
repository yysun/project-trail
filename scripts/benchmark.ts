// Run only against the Mac snapshot. The reader and any new local chats stay outside inference.
import { macMessages } from './sample.ts';
import { readSnapshot } from './snapshot.ts';
import { extract } from './gemma.ts';
import { score } from './score.ts';

async function benchmark() {
  const { peekpal } = readSnapshot();
  const messages = macMessages(peekpal.prompts);
  if (
    messages.length !== 202 ||
    new Set(messages.map((m) => m.session)).size !== 11 ||
    messages.filter((m) => m.reply).length !== 14
  )
    throw Error('Unexpected sample');
  const { predictions, metrics, rejectedMerges } = await extract(messages, fetch, console.error);
  const ids = new Set(messages.map((m) => m.id));
  const references = peekpal.tracks
    .map((t) => ({
      title: t.title,
      ids: [...new Set(t.steps.flatMap((step) => step.ids))],
      accepted: t.outcome.action === 'accepted' ? t.outcome.prompt : 0,
    }))
    .filter((r) => r.ids.every((id) => ids.has(id)));
  if (references.length !== 25) throw Error('Unexpected reference');
  const { review, ...summary } = score(predictions, references);
  console.log(JSON.stringify({ ...metrics, rejectedMerges, ...summary }));
  for (const item of review) console.log(JSON.stringify(item));
}
benchmark().catch(() => {
  console.error(
    'Incomplete benchmark. Check the local gemma4:e4b installation, schema, time limits and snapshot. No score issued.',
  );
  process.exitCode = 1;
});
