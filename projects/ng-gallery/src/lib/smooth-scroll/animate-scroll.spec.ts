import { ScrollAnimator } from './animate-scroll';
import { BezierEasingOptions } from './smooth-scroll.model';
import { createScroller, nextFrame } from '../tests/scroller';

const linear: BezierEasingOptions = { x1: 0, y1: 0, x2: 1, y2: 1 };

describe('ScrollAnimator', () => {
  let el: HTMLElement;
  let animator: ScrollAnimator;

  beforeEach(() => {
    el = createScroller();
    animator = new ScrollAnimator(el);
  });

  afterEach(() => {
    animator.stop();
    el.remove();
    vi.restoreAllMocks();
  });

  /** Starts a scroll and returns its animation, paused at the given time */
  function startPaused(
    duration: number,
    time: number,
    easing: BezierEasingOptions = linear
  ): { animation: Animation; done: Promise<boolean> } {
    const playSpy = vi.spyOn(Animation.prototype, 'play');
    const done: Promise<boolean> = animator.scrollTo({ left: 1000, top: 500 }, duration, easing);
    const animation: Animation = playSpy.mock.contexts[0] as Animation;
    animation.pause();
    animation.currentTime = time;
    return { animation, done };
  }

  it('should scroll instantly without duration', async () => {
    expect(await animator.scrollTo({ left: 500, top: 200 }, 0, linear)).toBe(true);
    expect(el.scrollLeft).toBe(500);
    expect(el.scrollTop).toBe(200);
  });

  it('should complete immediately when already at the target, cancelling the previous scroll', async () => {
    const playSpy = vi.spyOn(Animation.prototype, 'play');
    const previous = animator.scrollTo({ left: 500, top: 0 }, 1000, linear);
    const result = animator.scrollTo({ left: 0, top: 0 }, 1000, linear);

    expect(await previous).toBe(false);
    expect(await result).toBe(true);
    expect(playSpy).toHaveBeenCalledTimes(1);
  });

  it('should animate the scroll and resolve true at the target position', async () => {
    const done: Promise<boolean> = animator.scrollTo({ left: 1000, top: 500 }, 100, linear);

    await nextFrame();
    await nextFrame();
    expect(el.scrollLeft).toBeGreaterThan(0);
    expect(el.scrollLeft).toBeLessThan(1000);

    expect(await done).toBe(true);
    expect(el.scrollLeft).toBe(1000);
    expect(el.scrollTop).toBe(500);
  });

  it('should follow the animation progress on each frame', async () => {
    startPaused(1000, 500);
    await nextFrame();
    expect(el.scrollLeft).toBe(500);
    expect(el.scrollTop).toBe(250);
  });

  it('should apply the easing to the progress', async () => {
    // A strong ease-in is far behind the linear progress at half time
    startPaused(1000, 500, { x1: 1, y1: 0, x2: 1, y2: 0 });
    await nextFrame();
    expect(el.scrollLeft).toBeLessThan(100);
  });

  it('should resolve false and keep the current position when stopped', async () => {
    const { done } = startPaused(1000, 500);
    await nextFrame();

    animator.stop();
    expect(await done).toBe(false);
    expect(el.scrollLeft).toBe(500);

    await nextFrame();
    expect(el.scrollLeft).toBe(500);
  });

  it('should resolve false for the scroll replaced by a new one', async () => {
    const first: Promise<boolean> = animator.scrollTo({ left: 1000, top: 0 }, 1000, linear);
    const second: Promise<boolean> = animator.scrollTo({ left: 300, top: 0 }, 50, linear);

    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(el.scrollLeft).toBe(300);
  });

  it('should resolve false for an animation stopped after it finished', async () => {
    const { animation, done } = startPaused(1000, 0);
    animation.finish();
    animator.stop();
    el.scrollTo({ left: 42, behavior: 'instant' });

    expect(await done).toBe(false);
    expect(el.scrollLeft).toBe(42);
  });

  it('should do nothing when stopped while idle', () => {
    expect(() => animator.stop()).not.toThrow();
  });
});
