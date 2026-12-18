import type { Comparison } from './history.ts';
const paths: Record<string, string> = {
  plus: '<path d="M12 4v16M4 12h16"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  grip: '<path stroke-width="3" d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  accepted: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  withdrawn: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  paused: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6m4-6v6"/>',
  unknown: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/>',
  fold: '<path d="m7 3 5 5 5-5M7 21l5-5 5 5"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.4 7.6-2.7 6.1-6.1 2.7 2.7-6.1Z"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  folder:
    '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/><path d="M3 9h18"/>',
  path: '<path d="M6 6h10a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h10"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="18" r="2"/>',
  message:
    '<path d="M21 14a3 3 0 0 1-3 3H9l-6 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3zM7 8h10M7 12h6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  open: '<path d="M6 18 18 6M7 6h11v11"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
};
// The library holds references to the eight source projects. Folders never own evidence.
export const projects: Record<string, [string, string, string]> = {
  Original: [
    'agent-world',
    '#7653c6',
    '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10 8l-4 7m8-7 4 7M8 18h8"/>',
  ],
  Skill: [
    'agent-world-skill',
    '#3768cb',
    '<path d="M10 3c0 6 2 8 8 9-6 1-8 3-8 9-1-6-3-8-8-9 5-1 7-3 8-9Zm9-1v6m-3-3h6"/>',
  ],
  Runner: [
    'agent-world-runner',
    '#148c82',
    '<path d="m5 6 6 6-6 6m8 0h6"/><path d="M2 3h20v18H2z" stroke-width="1.2"/>',
  ],
  Runtime: [
    'llm-runtime',
    '#c37828',
    '<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  ],
  'Agent CLI': ['agent-cli', '#455675', '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>'],
  Catalog: [
    'awesome-agent-world',
    '#bc5271',
    '<path d="M12 2 15 8.4 22 9.4l-5 5L18 21l-6-3-6 3 1-6.6-5-5L9 8.4Z"/>',
  ],
  Mac: [
    'peeky-pal',
    '#148967',
    '<rect x="2" y="3" width="20" height="14" rx="3"/><path d="M8 21h8m-4-4v4M7 10h2l2-3 2 6 2-3h2"/>',
  ],
  Server: [
    'peekpal',
    '#3773ba',
    '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.1M7 17.5h.1M12 6h5m-5 11h5"/>',
  ],
};

// Keep old bookmarks tied to the original projects even if the catalog is reordered.
const legacyProjects = new Map([
  ['p-0', 'Original'],
  ['p-1', 'Skill'],
  ['p-2', 'Runner'],
  ['p-3', 'Runtime'],
  ['p-4', 'Agent CLI'],
  ['p-5', 'Catalog'],
  ['0', 'Mac'],
  ['1', 'Server'],
]);
export const projectRoute = (key: string) => projects[key][0];
export function canonicalRoute(route: string) {
  const key = legacyProjects.get(route);
  return key ? projectRoute(key) : route;
}

// One topic per intention. The quotes below are prompt IDs in aspect order.
// Each workspace uses its own evidence and independently scoped comparisons.
export const comparisons: Record<string, Comparison>[] = [
  {
    Storytelling: {
      note: 'You asked for a project story that could explain what changed. The app can write and reuse session stories. Whether intentions make a better starting point is still open.',
      quotes: [120, 74, 223],
    },
    'Session monitoring': {
      note: 'The grid can show eight real chats at once. Which chats it can show depends on local discovery and when the reader refreshes its list.',
      quotes: [null, 84, 217],
    },
    'Intention tracking': {
      note: 'The benchmark request asked for both a count and a task list. That split explains why the prototype lets you accept one result and leave another open.',
      quotes: [234, 275, null],
    },
    'Desktop companion': {
      note: 'The cat motivated the move to Swift. When you paused the pet, the Mac implementation continued.',
      quotes: [null, 10, 5],
    },
  },
  {
    Storytelling: {
      note: 'A reader wanted to see active work at a glance. The server now publishes project stories, and the writer starts with chat evidence to reduce the wait.',
      quotes: [162, 181, 200],
    },
    'Session monitoring': {
      note: 'The earlier terminal showed conversations and edits. The current watcher detects changes for story generation. It does not provide the old transcript or edit counter.',
      quotes: [205, 146, 194],
    },
  },
];
export const combinedTopics: Record<string, Comparison> = {
  Storytelling: {
    quotes: [120, 138, 200],
    note: 'The Mac app summarized local sessions. You moved the second-monitor design into peekpal, where the server began publishing stories. The display still needs a live connection.',
  },
  'Session monitoring': {
    quotes: [205, 84, 194],
    note: 'The Mac grid and the server watcher use local session evidence. The server changed from publishing transcripts to sending project stories.',
  },
};
for (const [k, [, , svg]] of Object.entries(projects)) paths[k] = svg;
export const icon = (name: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
export const art = (k: string) =>
  `<span class="tileArt" style="--tile:${projects[k][1]}" aria-hidden="true">${icon(k)}</span>`;
