// A single newline separates narrative paragraphs. A blank line starts supporting evidence.
// Older proposals can also cite prompts inline, including prompts from sibling projects.
const citation =
  /(?:(?<![\w/]|issue |PR |pull request |color |colour |bug )#\d+\b|\bs-[a-f0-9]{24}\b)(?:\s*[-–—]\s*#?\d+)?/gi;
const citations = new RegExp(
  citation.source +
    '(?:(?:\\s*[,;、，]\\s*(?:and\\s+)?|\\s+(?:and|&)\\s+)' +
    citation.source +
    ')*',
  'gi',
);

export function outcomeText(decision: string) {
  const [lead, ...notes] = decision.trim().split(/\r?\n\s*\r?\n/);
  const cleaned = lead.replace(citations, '');
  if (cleaned === lead) return { text: lead, evidence: notes.join('\n\n') };
  const text = cleaned
    .replace(/\(\s*\)|\[\s*\]|（\s*）/g, '')
    .replace(/[^\S\r\n]+([.,;:!?，。；：！？])/g, '$1')
    .replace(/[^\S\r\n]+/g, ' ')
    .trim();
  return {
    text: /^[\s.,;:!?，。；：！？]*$/.test(text) ? '' : text,
    evidence: decision,
  };
}
