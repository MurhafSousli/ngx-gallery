// Styled by `_view-transition.scss`
const HERO: string = 'g-hero';

function setName(el: HTMLElement | null | undefined, name: string | null): void {
  if (!el) return;
  if (name) {
    el.style.setProperty('view-transition-name', name);
    // Not nested in a clipping ancestor group, e.g. the grid of the thumbnail it comes from
    el.style.setProperty('view-transition-group', 'none');
  } else {
    el.style.removeProperty('view-transition-name');
    el.style.removeProperty('view-transition-group');
  }
}

/**
 * Starts a view transition scoped to `scope` where element-scoped transitions are supported, otherwise on the document.
 * A scoped transition pauses the rendering of the scope only, and does not cover the page outside of it.
 */
export function startViewTransition(
  doc: Document,
  scope: Element | null | undefined,
  update: () => Promise<void>
): ViewTransition {
  const el = scope as
    (Element & { startViewTransition?: (update: () => Promise<void>) => ViewTransition }) | null | undefined;
  return typeof el?.startViewTransition === 'function'
    ? el.startViewTransition(update)
    : doc.startViewTransition(update);
}

/** Whether view transitions are supported, and the user did not ask for reduced motion. */
export function canTransition(doc: Document): boolean {
  return (
    typeof doc.startViewTransition === 'function' &&
    !doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Resolves with the element `find` returns once it is on screen, or after `timeout`.
 * The new state of a transition is captured once its update is done, so the target should be rendered and in place by then.
 */
export function whenVisible(
  doc: Document,
  find: () => HTMLElement | null,
  timeout: number = 200
): Promise<HTMLElement | null> {
  const win: Window | null = doc.defaultView;
  const start: number = performance.now();

  return new Promise<HTMLElement | null>((resolve: (el: HTMLElement | null) => void) => {
    const check = (): void => {
      const el: HTMLElement | null = find();
      const rect: DOMRect | undefined = el?.getBoundingClientRect();
      const visible: boolean =
        !!rect &&
        rect.width > 0 &&
        rect.right > 0 &&
        rect.left < (win?.innerWidth ?? 0) &&
        rect.bottom > 0 &&
        rect.top < (win?.innerHeight ?? 0);

      if (visible || performance.now() - start > timeout) {
        resolve(el);
      } else {
        // Rendering is paused while the update of a transition runs, so animation frames do not fire
        setTimeout(check, 16);
      }
    };
    check();
  });
}

/**
 * Resolves when the image of the element is decoded, or after `timeout`.
 * Rendering is paused while it waits, so the timeout is short. Until the image loads, the morph shows the origin.
 */
export function imageReady(el: Element | null | undefined, timeout: number = 100): Promise<void> {
  const img: HTMLImageElement | null = el instanceof HTMLImageElement ? el : (el?.querySelector('img') ?? null);
  if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
  return Promise.race([
    img.decode().catch(() => undefined),
    new Promise<void>((resolve: () => void) => setTimeout(resolve, timeout))
  ]);
}

/** Renders the `content-visibility: auto` ancestors of the element, returns a function that restores them */
function renderSkipped(el: HTMLElement | null | undefined): () => void {
  const forced: HTMLElement[] = [];
  for (let node: HTMLElement | null | undefined = el; node; node = node.parentElement) {
    if (getComputedStyle(node).contentVisibility === 'auto') {
      node.style.setProperty('content-visibility', 'visible');
      forced.push(node);
    }
  }
  return () => forced.forEach((node: HTMLElement) => node.style.removeProperty('content-visibility'));
}

function naturalRatio(el: HTMLElement | null | undefined): number | undefined {
  return el instanceof HTMLImageElement && el.naturalWidth && el.naturalHeight
    ? el.naturalWidth / el.naturalHeight
    : undefined;
}

function maxSize(value: string, available: number): number {
  if (value.endsWith('px')) return Math.min(parseFloat(value), available);
  if (value.endsWith('%')) return (available * parseFloat(value)) / 100;
  return available;
}

/**
 * Sizes a `contain` image to the photo it shows, so the morph starts or ends on the photo, not on its letterbox bars.
 * Returns a function that restores the image size.
 */
export function fitImage(el: HTMLElement | null | undefined, ratio: number | undefined = naturalRatio(el)): () => void {
  const parent: HTMLElement | null | undefined = el?.parentElement;
  if (!(el instanceof HTMLImageElement) || !parent || !ratio) return () => undefined;

  const style: CSSStyleDeclaration = getComputedStyle(el);
  if (style.objectFit !== 'contain' && style.objectFit !== 'scale-down') return () => undefined;

  let width: number;
  let height: number;
  if (el.naturalWidth) {
    // The photo is contained in the image box, which may already be smaller than its parent (e.g. `width: auto`)
    width = el.clientWidth;
    height = el.clientHeight;
  } else {
    const box: CSSStyleDeclaration = getComputedStyle(parent);
    width = maxSize(style.maxWidth, parent.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight));
    height = maxSize(style.maxHeight, parent.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom));
  }
  if (style.objectFit === 'scale-down' && el.naturalWidth) {
    width = Math.min(width, el.naturalWidth);
    height = Math.min(height, el.naturalHeight);
  }
  width = Math.min(width, height * ratio);
  if (width <= 0) return () => undefined;

  const previous: [string, string] = [el.style.width, el.style.height];
  el.style.width = `${width}px`;
  el.style.height = `${width / ratio}px`;
  return () => ([el.style.width, el.style.height] = previous);
}

export interface MorphOptions {
  /** Elements to keep above the morph, e.g. the navigation and the counter. Called before and after the update. */
  layers?: () => Iterable<Element>;
  /** Aspect ratio of the target image while it is not loaded, it defaults to the ratio of the origin image. */
  ratio?: number;
  /** Element to scope the transition to, it must contain `from` and the target. It defaults to the document. */
  scope?: Element;
  onSkip?: () => void;
  /** Called after the browser has created the transition animations. */
  onReady?: () => void;
}

/**
 * Runs `update` in a view transition that morphs `from` into the element `update` returns.
 * `update` runs once the old state is captured. Without support, it just runs.
 */
export async function morphTransition(
  doc: Document,
  from: HTMLElement | null | undefined,
  update: () => Promise<HTMLElement | null | undefined>,
  { layers, ratio = naturalRatio(from), scope, onSkip, onReady }: MorphOptions = {}
): Promise<void> {
  if (!from || !canTransition(doc)) {
    await update();
    onSkip?.();
    return;
  }

  let to: HTMLElement | null | undefined;
  let restoreTo: () => void = () => undefined;
  let restoreSkipped: () => void = () => undefined;
  const restoreOriginVisibility = renderSkipped(from);
  const restoreFrom: () => void = fitImage(from);
  const named: Set<HTMLElement> = new Set<HTMLElement>();
  // The morph is drawn above the page, named layers are raised above it by `_view-transition.scss`
  const nameLayers = (): void => {
    const name = (el: Element): void => {
      if (!(el instanceof HTMLElement) || named.has(el)) return;
      // `display: contents` has no box, so a name on it captures nothing (e.g. the host of `gallery-nav`). The style read does not repaint
      if (getComputedStyle(el).display === 'contents') {
        Array.from(el.children).forEach(name);
        return;
      }
      setName(el, `g-layer-${named.size}`);
      el.style.setProperty('view-transition-class', 'g-layer');
      named.add(el);
    };
    for (const el of layers?.() ?? []) {
      name(el);
    }
  };
  setName(from, HERO);
  nameLayers();

  try {
    const transition = startViewTransition(doc, scope, async () => {
      setName(from, null);
      restoreFrom();
      to = await update();
      // A slide that just scrolled into view is still skipped by `content-visibility: auto` while rendering is paused
      restoreSkipped = renderSkipped(to);
      restoreTo = fitImage(to, naturalRatio(to) ?? ratio);
      setName(to, HERO);
      nameLayers();
    });
    const ready = transition.ready.then(
      () => {
        onReady?.();
        if (!onSkip || scope) return;
        // The page can transition without capturing both ends of the image morph.
        const captured = doc.getAnimations().some(animation => {
          const effect = animation.effect as KeyframeEffect | null;
          return effect?.target === doc.documentElement && effect.pseudoElement === `::view-transition-group(${HERO})`;
        });
        if (!captured) {
          transition.skipTransition();
          onSkip();
        }
      },
      () => transition.updateCallbackDone.then(onSkip)
    );
    await Promise.all([transition.finished, ready]);
  } finally {
    setName(from, null);
    setName(to, null);
    restoreFrom();
    restoreOriginVisibility();
    restoreTo();
    restoreSkipped();
    named.forEach((el: HTMLElement) => {
      setName(el, null);
      el.style.removeProperty('view-transition-class');
    });
  }
}
