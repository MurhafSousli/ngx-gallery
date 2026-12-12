import { GallerySnapAlign } from '../models/config.model';
import { BezierEasingOptions, ScrollPosition, ScrollTarget } from './smooth-scroll.model';

function alignOffset(start: number, size: number, viewportSize: number, align: GallerySnapAlign): number {
  switch (align) {
    case 'start':
      return start;
    case 'end':
      return start + size - viewportSize;
    default:
      return start + (size - viewportSize) / 2;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Returns the scroll position that aligns the target with the snap anchor, within the scrollable range */
export function getAlignedScrollPosition(el: HTMLElement,
                                         target: ScrollTarget,
                                         align: GallerySnapAlign,
                                         isRtl: boolean): ScrollPosition {
  // The inline start is the right edge in RTL
  const inlineAlign: GallerySnapAlign = isRtl && align !== 'center' ? (align === 'start' ? 'end' : 'start') : align;
  const left: number = alignOffset(target.offsetLeft, target.offsetWidth, el.clientWidth, inlineAlign);
  const top: number = alignOffset(target.offsetTop, target.offsetHeight, el.clientHeight, align);
  const maxLeft: number = el.scrollWidth - el.clientWidth;
  const maxTop: number = el.scrollHeight - el.clientHeight;
  return {
    left: isRtl ? clamp(left, -maxLeft, 0) : clamp(left, 0, maxLeft),
    top: clamp(top, 0, maxTop)
  };
}

/**
 * Animates the scroll position of an element.
 * The timing and easing come from the Web Animations API, the scroll position itself is written on each frame,
 * a transform animation would be smoother but it would not move scroll-driven animations or the scroll offset.
 */
export class ScrollAnimator {

  private animation: Animation | null = null;

  constructor(private readonly el: HTMLElement) {
  }

  /** Scrolls to the position, resolves when the scroll is completed or stopped */
  scrollTo(position: ScrollPosition, duration: number, easing: BezierEasingOptions): Promise<void> {
    this.stop();

    const startLeft: number = this.el.scrollLeft;
    const startTop: number = this.el.scrollTop;
    const dx: number = position.left - startLeft;
    const dy: number = position.top - startTop;

    if (!duration) {
      this.setPosition(position.left, position.top);
      return Promise.resolve();
    }

    // An effect without target or keyframes, only its eased progress is used.
    // Filled forwards, so the progress is never null until it is stopped
    const animation: Animation = new Animation(
      new KeyframeEffect(null, null, {
        duration,
        fill: 'forwards',
        easing: `cubic-bezier(${ easing.x1 }, ${ easing.y1 }, ${ easing.x2 }, ${ easing.y2 })`
      }),
      document.timeline
    );
    this.animation = animation;

    const step = (): void => {
      if (this.animation !== animation) return;
      const progress: number = animation.effect.getComputedTiming().progress;
      this.setPosition(startLeft + dx * progress, startTop + dy * progress);
      requestAnimationFrame(step);
    };

    animation.play();
    requestAnimationFrame(step);

    return animation.finished.then(
      () => {
        if (this.animation !== animation) return;
        this.animation = null;
        this.setPosition(position.left, position.top);
      },
      // Rejected when the animation is cancelled by stop()
      () => undefined
    );
  }

  stop(): void {
    const animation: Animation | null = this.animation;
    this.animation = null;
    animation?.cancel();
  }

  private setPosition(left: number, top: number): void {
    // 'instant' overrides a CSS `scroll-behavior: smooth`
    this.el.scrollTo({ left, top, behavior: 'instant' });
  }
}
