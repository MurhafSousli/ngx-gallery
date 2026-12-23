/** A 400x300 viewport over a 2000x1000 content, without scrollbars like the slider (headed browsers have classic scrollbars) */
export function createScroller(): HTMLElement {
  const el: HTMLElement = document.createElement('div');
  el.style.cssText =
    'position: relative; width: 400px; height: 300px; overflow: auto; scrollbar-width: none; scroll-behavior: smooth';
  el.innerHTML = '<div style="width: 2000px; height: 1000px"></div>';
  document.body.appendChild(el);
  return el;
}

export function nextFrame(): Promise<void> {
  return new Promise<void>((resolve: () => void) => requestAnimationFrame(() => resolve()));
}
