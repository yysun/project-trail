// Studio owns the default routes. The example snapshot and its browser state load on demand.
import { workspaceKey } from './core/routes.ts';
import { mountWorkspace } from './workspace.ts';

const root = document.getElementById('localWorkspace')!;
const header = document.querySelector<HTMLElement>('body > header')!;
let unmount: (() => void) | undefined;
let examples: typeof import('./examples.ts') | undefined;
let navigation = 0;

async function route() {
  const visit = ++navigation;
  unmount?.();
  unmount = undefined;
  examples?.hideExamples();
  header.hidden = true;
  root.hidden = false;
  window.scrollTo(0, 0);
  const key = workspaceKey(location.hash.slice(1));
  if (key !== null) {
    if (import.meta.env.DEV) unmount = mountWorkspace(root, key);
    else {
      document.title = 'ProjectTrail · Static preview';
      root.innerHTML = `<main class="shell pt-empty"><h1>ProjectTrail preview</h1>
        <p>Run <code>trail open</code> to view your projects in Studio.</p>
        <a class="pt-link" href="#examples">Browse examples →</a></main>`;
    }
    return;
  }
  root.textContent = 'Loading examples…';
  try {
    examples ??= await import('./examples.ts');
    if (navigation !== visit) return;
    root.replaceChildren();
    root.hidden = true;
    header.hidden = false;
    examples.renderRoute();
  } catch {
    if (navigation !== visit) return;
    root.hidden = false;
    root.innerHTML =
      '<p class="shell">Could not open examples. <a href="#projects">Return to Projects</a></p>';
  }
}
window.addEventListener('hashchange', route);
void route();
