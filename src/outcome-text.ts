// The first paragraph is for the board. Supporting paragraphs stay on the detail page.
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
    .replace(/\s+([.,;:!?，。；：！？])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    text: /^[\s.,;:!?，。；：！？]*$/.test(text) ? '' : text,
    evidence: decision,
  };
}
