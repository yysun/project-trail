// Share pointer behavior between libraries. The visible card supplies its own drag preview.
export function enableDragging(
  tiles: HTMLElement,
  dropProject: (key: string, target: HTMLElement) => void,
  signal?: AbortSignal,
) {
  // Mouse drags start anywhere on a tile. A touch grip keeps normal vertical scrolling available.
  type Drag = {
    node: HTMLElement;
    id: number;
    x0: number;
    y0: number;
    x: number;
    y: number;
    copy?: HTMLElement;
    target?: HTMLElement | null;
    edge: number;
    since: number;
    frame?: number;
  };
  let drag: Drag | null = null,
    blockClick = false;
  function pointTarget() {
    const d = drag;
    if (!d) return;
    const card = document
      .elementFromPoint(d.x, d.y)
      ?.closest<HTMLElement>('[data-folder],[data-key]');
    const next = card === d.node ? null : card;
    if (d.target !== next) {
      d.target?.classList.remove('dropTarget');
      d.target = next;
      next?.classList.add('dropTarget');
    }
  }
  function scrollDrag() {
    if (!drag?.copy) return;
    // Scroll only after the pointer heads toward an edge and stays there.
    const edge =
      drag.y < 50 && drag.y < drag.y0 - 8
        ? -1
        : drag.y > innerHeight - 50 && drag.y > drag.y0 + 8
          ? 1
          : 0;
    if (edge !== drag.edge) {
      drag.edge = edge;
      drag.since = performance.now();
    }
    const dy = performance.now() - drag.since > 150 ? edge * 10 : 0;
    if (dy) {
      window.scrollBy(0, dy);
      pointTarget();
    }
    drag.frame = requestAnimationFrame(scrollDrag);
  }
  tiles.onpointerdown = (e) => {
    if (!(e.target instanceof Element)) return;
    const node = e.target.closest<HTMLElement>('[data-key]');
    if (
      !node ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.pointerType === 'touch' && !e.target.closest('.grip,.tileArt'))
    )
      return;
    blockClick = false;
    drag = {
      node,
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      edge: 0,
      since: 0,
    };
    node.setPointerCapture(e.pointerId);
  };
  document.addEventListener(
    'pointermove',
    (e) => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      d.x = e.clientX;
      d.y = e.clientY;
      if (!d.copy) {
        if (Math.hypot(d.x - d.x0, d.y - d.y0) < 7) return;
        blockClick = true;
        d.node.classList.add('ghostSource');
        document.body.classList.add('moving');
        d.copy = document.createElement('div');
        d.copy.className = 'dragCopy';
        d.copy.setAttribute('aria-hidden', 'true');
        d.copy.append(
          d.node.querySelector('.tileArt')!.cloneNode(true),
          d.node.querySelector('strong')!.textContent ?? '',
        );
        document.body.append(d.copy);
        scrollDrag();
      }
      d.copy.style.left = d.x + 'px';
      d.copy.style.top = d.y + 'px';
      pointTarget();
    },
    { signal },
  );
  function endDrag(e?: PointerEvent, drop = false) {
    if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
    if (drop && e && drag.copy) {
      drag.x = e.clientX;
      drag.y = e.clientY;
      pointTarget();
    }
    const d = drag;
    drag = null;
    if (d.frame !== undefined) cancelAnimationFrame(d.frame);
    d.node.classList.remove('ghostSource');
    d.target?.classList.remove('dropTarget');
    d.copy?.remove();
    document.body.classList.remove('moving');
    if (d.node.hasPointerCapture(d.id)) d.node.releasePointerCapture(d.id);
    if (drop && d.target && d.copy) dropProject(d.node.dataset.key!, d.target);
    setTimeout(() => (blockClick = false), 0);
  }
  document.addEventListener('pointerup', (e) => endDrag(e, true), { signal });
  document.addEventListener('pointercancel', (e) => endDrag(e), { signal });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') endDrag();
    },
    { signal },
  );
  window.addEventListener('blur', () => endDrag(), { signal });
  signal?.addEventListener('abort', () => endDrag(), { once: true });
  return () => blockClick;
}
