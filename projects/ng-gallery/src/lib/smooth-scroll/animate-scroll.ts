import { BezierEasingOptions, ScrollPosition } from './smooth-scroll.model';
import { isScrolledTo, jumpTo } from './scroll-position';

/**
 * Animates the scroll position of an element with a custom duration and easing.
 * The timing and easing come from the Web Animations API, the scroll position itself is written on each frame,
 * a transform animation would be smoother but it would not move scroll-driven animations or the scroll offset.
 */
export class ScrollAnimator {

  private animation: Animation | null = null;

  constructor(private readonly el: HTMLElement) {
  }

  /** Resolves `true` when the position is reached, `false` when stopped */
  scrollTo(position: ScrollPosition, duration: number, easing: BezierEasingOptions): Promise<boolean> {
    this.stop();

    if (isScrolledTo(this.el, position)) return Promise.resolve(true);

    if (!duration) {
      jumpTo(this.el, position);
      return Promise.resolve(true);
    }

    const startLeft: number = this.el.scrollLeft;
    const startTop: number = this.el.scrollTop;
    const dx: number = position.left - startLeft;
    const dy: number = position.top - startTop;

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
      jumpTo(this.el, { left: startLeft + dx * progress, top: startTop + dy * progress });
      requestAnimationFrame(step);
    };

    animation.play();
    requestAnimationFrame(step);

    return animation.finished.then(
      () => {
        if (this.animation !== animation) return false;
        this.animation = null;
        jumpTo(this.el, position);
        return true;
      },
      // Rejected when the animation is cancelled by stop()
      () => false
    );
  }

  stop(): void {
    const animation: Animation | null = this.animation;
    this.animation = null;
    animation?.cancel();
  }
}
