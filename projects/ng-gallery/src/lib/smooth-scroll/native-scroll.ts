import { GalleryScrollEngine, ScrollPosition } from './smooth-scroll.model';
import { isScrolledTo, jumpTo } from './scroll-position';

/** Quiet time after the last scroll event that ends the scroll, where `scrollend` is not supported */
const SCROLL_END_FALLBACK_DELAY: number = 150;

/**
 * The default smooth scroll: the browser animates the scroll, mostly off the main thread.
 * The browser picks its duration and easing.
 */
export class NativeScrollEngine implements GalleryScrollEngine {

  private settle: ((reached: boolean) => void) | null = null;

  constructor(private readonly el: HTMLElement) {
  }

  scrollTo(position: ScrollPosition): Promise<boolean> {
    this.stop();

    // No scroll happens, so no `scrollend` would be fired
    if (isScrolledTo(this.el, position)) return Promise.resolve(true);

    return new Promise<boolean>((resolve: (reached: boolean) => void) => {
      let timeout: ReturnType<typeof setTimeout>;

      const onScrollEnd = (): void => settle(isScrolledTo(this.el, position));

      const onScroll = (): void => {
        clearTimeout(timeout);
        timeout = setTimeout(onScrollEnd, SCROLL_END_FALLBACK_DELAY);
      };

      const settle = (reached: boolean): void => {
        this.el.removeEventListener('scrollend', onScrollEnd);
        this.el.removeEventListener('scroll', onScroll);
        this.el.style.removeProperty('scroll-snap-type');
        clearTimeout(timeout);
        this.settle = null;
        resolve(reached);
      };

      if ('onscrollend' in HTMLElement.prototype) {
        this.el.addEventListener('scrollend', onScrollEnd);
      } else {
        this.el.addEventListener('scroll', onScroll);
        onScroll();
      }

      this.settle = settle;
      // The destination is snapped when it starts, the slider status only disables snapping on the next render.
      // Otherwise, it would stop at the last rendered item of a virtual scroll
      this.el.style.scrollSnapType = 'none';
      this.el.scrollTo({ ...position, behavior: 'smooth' });
    });
  }

  stop(): void {
    if (!this.settle) return;
    // Writing the current position cancels the native smooth scroll
    jumpTo(this.el, { left: this.el.scrollLeft, top: this.el.scrollTop });
    this.settle(false);
  }
}
