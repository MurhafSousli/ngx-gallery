const HERO: string = 'g-hero';

// Pseudo elements cannot be styled by component styles, a constructed sheet also works with a strict CSP
const STYLES: string = `
::view-transition-group(${ HERO }) {
  animation-duration: var(--g-view-transition-duration, 350ms);
  animation-timing-function: ease;
  overflow: clip;
}
::view-transition-image-pair(${ HERO }) {
  isolation: auto;
}
::view-transition-old(${ HERO }),
::view-transition-new(${ HERO }) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  mix-blend-mode: normal;
  animation: none;
}`;

const styledDocs: WeakSet<Document> = new WeakSet<Document>();

function applyStyles(doc: Document): void {
  if (styledDocs.has(doc)) return;
  styledDocs.add(doc);
  const sheet: CSSStyleSheet = new CSSStyleSheet();
  sheet.replaceSync(STYLES);
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
}

function setName(el: HTMLElement | null | undefined, name: string | null): void {
  if (!el) return;
  if (name) {
    el.style.setProperty('view-transition-name', name);
  } else {
    el.style.removeProperty('view-transition-name');
  }
}

/** Whether view transitions are supported, and the user did not ask for reduced motion. */
export function canTransition(doc: Document): boolean {
  return typeof doc.startViewTransition === 'function'
    && !doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Resolves with the element `find` returns once it is on screen, or after `timeout`.
 * The new state of a transition is captured once its update is done, so the target should be rendered and in place by then.
 */
export function whenVisible(doc: Document, find: () => HTMLElement | null, timeout: number = 200): Promise<HTMLElement | null> {
  const win: Window | null = doc.defaultView;
  const start: number = performance.now();

  return new Promise<HTMLElement | null>((resolve: (el: HTMLElement | null) => void) => {
    const check = (): void => {
      const el: HTMLElement | null = find();
      const rect: DOMRect | undefined = el?.getBoundingClientRect();
      const visible: boolean = !!rect && rect.width > 0 && rect.right > 0 && rect.left < (win?.innerWidth ?? 0)
        && rect.bottom > 0 && rect.top < (win?.innerHeight ?? 0);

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
  const img: HTMLImageElement | null = el instanceof HTMLImageElement ? el : el?.querySelector('img') ?? null;
  if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
  return Promise.race([
    img.decode().catch(() => undefined),
    new Promise<void>((resolve: () => void) => setTimeout(resolve, timeout))
  ]);
}

/**
 * Rendering is paused during the update, so `content-visibility: auto` ancestors that just scrolled into view are still skipped
 * and the browser does not capture the element. Returns a function that restores them.
 */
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
  return el instanceof HTMLImageElement && el.naturalWidth && el.naturalHeight ? el.naturalWidth / el.naturalHeight : undefined;
}

function maxSize(value: string, available: number): number {
  if (value.endsWith('px')) return Math.min(parseFloat(value), available);
  if (value.endsWith('%')) return available * parseFloat(value) / 100;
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
  el.style.width = `${ width }px`;
  el.style.height = `${ width / ratio }px`;
  return () => [el.style.width, el.style.height] = previous;
}

export interface MorphOptions {
  /** Elements to keep above the morph, e.g. the navigation and the counter. Called before and after the update. */
  layers?: () => Iterable<Element>;
  /** Aspect ratio of the target image while it is not loaded, it defaults to the ratio of the origin image. */
  ratio?: number;
}

/**
 * Runs `update` in a view transition that morphs `from` into the element `update` returns.
 * `update` runs once the old state is captured. Without support, it just runs.
 */
export async function morphTransition(
  doc: Document,
  from: HTMLElement | null | undefined,
  update: () => Promise<HTMLElement | null | undefined>,
  { layers, ratio = naturalRatio(from) }: MorphOptions = {}
): Promise<void> {
  if (!from || !canTransition(doc)) {
    await update();
    return;
  }

  applyStyles(doc);
  let to: HTMLElement | null | undefined;
  let restoreTo: () => void = () => undefined;
  let restoreSkipped: () => void = () => undefined;
  const restoreFrom: () => void = fitImage(from);
  const named: Set<HTMLElement> = new Set<HTMLElement>();
  // The morph is drawn above the page, named elements later in paint order are drawn above it
  const nameLayers = (): void => {
    const name = (el: Element): void => {
      if (!(el instanceof HTMLElement) || named.has(el)) return;
      // An element without a box cannot be captured, its children can
      if (getComputedStyle(el).display === 'contents') {
        Array.from(el.children).forEach(name);
        return;
      }
      setName(el, `g-layer-${ named.size }`);
      named.add(el);
    };
    for (const el of layers?.() ?? []) {
      name(el);
    }
  };
  setName(from, HERO);
  nameLayers();

  try {
    await doc.startViewTransition(async () => {
      setName(from, null);
      restoreFrom();
      to = await update();
      restoreSkipped = renderSkipped(to);
      restoreTo = fitImage(to, naturalRatio(to) ?? ratio);
      setName(to, HERO);
      nameLayers();
    }).finished;
  } finally {
    setName(from, null);
    setName(to, null);
    restoreFrom();
    restoreTo();
    restoreSkipped();
    named.forEach((el: HTMLElement) => setName(el, null));
  }
}
