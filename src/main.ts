// Studio keeps the mounted board's filters when moving through browser history.
import { workspaceKey } from './core/routes.ts';
import { mountWorkspace } from './workspace.ts';

const root = document.getElementById('localWorkspace')!;
if (import.meta.env.DEV || import.meta.env.MODE === 'skill') {
  let unmount: (() => void) | undefined;
  function route() {
    unmount?.();
    const key = workspaceKey(location);
    // Keep personal bookmarks until the library resolves them, even if loading fails.
    if (!key && (location.hash || location.pathname === '/projects')) {
      history.replaceState(history.state, '', '/');
    }
    window.scrollTo(0, 0);
    unmount = mountWorkspace(root, key, navigate);
  }
  function navigate(path: string) {
    if (path === location.pathname && !location.hash) return;
    history.pushState(null, '', path);
    route();
  }
  root.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link || link.target || link.origin !== location.origin) return;
    event.preventDefault();
    navigate(link.pathname);
  });
  window.addEventListener('popstate', route);
  route();
} else {
  document.title = 'ProjectTrail · Static preview';
  root.innerHTML = `<main class="shell pt-empty"><h1>ProjectTrail preview</h1>
    <p>Run <code>trail open</code> to view your projects in Studio.</p></main>`;
}
