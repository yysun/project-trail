// Shared controls use fixed SVG paths without loading example projects.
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
export const icon = (name: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
