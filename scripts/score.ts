// Score only after blind inference. Prompt overlap is a reproducible proxy, not semantic proof.
import type { Prediction } from './extraction.ts';
export type Reference = { title: string; ids: number[]; accepted: number };
export function score(predictions: Prediction[], references: Reference[]) {
  const ranked = predictions
    .flatMap(({ ids }, p) =>
      references.map((ref, r) => {
        const overlap = ids.filter((id) => ref.ids.includes(id)).length;
        return { p, r, f1: (2 * overlap) / (ids.length + ref.ids.length) };
      }),
    )
    .filter((m) => m.f1 >= 0.5)
    .sort((a, b) => b.f1 - a.f1 || a.p - b.p || a.r - b.r);
  const matches: typeof ranked = [];
  for (const pair of ranked)
    if (!matches.some((m) => m.p === pair.p || m.r === pair.r)) matches.push(pair);
  const claimed = predictions.flatMap(({ parts }, p) =>
    parts
      .filter((g) => g.accepted !== 0 || g.verified !== 0)
      .map((g) => {
        const match = matches.find((m) => m.p === p);
        const supported =
          !!match && g.ids.includes(g.accepted) && references[match.r].accepted === g.accepted;
        const citation = (n: number) => (n === 0 || g.ids.includes(n) ? n : 'invalid');
        return {
          prediction: p + 1,
          accepted: citation(g.accepted),
          verified: citation(g.verified),
          unsupportedAcceptance: g.accepted !== 0 && !supported,
        };
      }),
  );
  // Only allow familiar topic words for review. Never print generated strings or source messages.
  const vocabulary = new Set(
    references.flatMap((ref) => ref.title.toLowerCase().match(/[a-z]{3,}/g) ?? []),
  );
  const review = predictions.map(({ parts, ids }, p) => {
    const m = matches.find((m) => m.p === p);
    const tokens = new Set(parts.flatMap((g) => g.title.toLowerCase().match(/[a-z]{3,}/g) ?? []));
    const keywords = [...vocabulary].filter((token) => tokens.has(token));
    return {
      prediction: p + 1,
      reference: m ? m.r + 1 : null,
      f1: m ? Number(m.f1.toFixed(3)) : null,
      keywords,
      ids,
    };
  });
  return {
    references: references.length,
    predicted: predictions.length,
    singleSource: predictions.filter((p) => p.ids.length === 1).length,
    distinctSources: new Set(predictions.flatMap((p) => p.ids)).size,
    recovered: matches.length,
    extra: predictions.length - matches.length,
    missed: references.flatMap((_, r) => (matches.some((m) => m.r === r) ? [] : [r + 1])),
    unsupportedAcceptance: claimed.filter((c) => c.unsupportedAcceptance).length,
    missedAcceptance: references.filter(
      (ref) =>
        ref.accepted !== 0 &&
        !claimed.some((c) => !c.unsupportedAcceptance && c.accepted === ref.accepted),
    ).length,
    unsupportedVerification: claimed.filter((c) => c.verified !== 0).length,
    claimed,
    review,
  };
}
