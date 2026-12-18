declare module 'virtual:project-trail-snapshot' {
  const snapshot: import('./history.ts').Snapshot;
  export default snapshot;
}
declare module 'virtual:peekpal-draft' {
  const draft: import('./analysis.ts').MacDraft | null;
  export default draft;
}
