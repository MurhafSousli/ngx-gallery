import { ScrollAnimator, getAlignedScrollPosition } from './animate-scroll';
import { BezierEasingOptions, ScrollTarget } from './smooth-scroll.model';

const linear: BezierEasingOptions = { x1: 0, y1: 0, x2: 1, y2: 1 };

function nextFrame(): Promise<void> {
  return new Promise<void>((resolve: () => void) => requestAnimationFrame(() => resolve()));
}

describe('getAlignedScrollPosition', () => {
  let el: HTMLElement;

  // A 400x300 viewport over a 2000x1000 content, without scrollbars like the slider (headed browsers have classic scrollbars)
  beforeEach(() => {
    el = document.createElement('div');
    el.style.cssText = 'position: relative; width: 400px; height: 300px; overflow: auto; scrollbar-width: none';
    el.innerHTML = '<div style="width: 2000px; height: 1000px"></div>';
    document.body.appendChild(el);
  });

  afterEach(() => el.remove());

  const target: ScrollTarget = { offsetLeft: 800, offsetTop: 400, offsetWidth: 200, offsetHeight: 100 };

  it.each([
    { align: 'start', expected: { left: 800, top: 400 } },
    { align: 'center', expected: { left: 700, top: 300 } },
    { align: 'end', expected: { left: 600, top: 200 } }
  ] as const)('should align the target to $align', ({ align, expected }) => {
    expect(getAlignedScrollPosition(el, target, align, false)).toEqual(expected);
  });

  it.each([
    { align: 'start', left: -1200 },
    { align: 'center', left: -1100 },
    { align: 'end', left: -1000 }
  ] as const)('[RTL] should align the target to $align', ({ align, left }) => {
    const rtlTarget: ScrollTarget = { offsetLeft: -1000, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 };
    expect(getAlignedScrollPosition(el, rtlTarget, align, true).left).toBe(left);
  });

  it('should clamp the position to the scrollable range', () => {
    expect(getAlignedScrollPosition(el, { offsetLeft: 0, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 }, 'center', false))
      .toEqual({ left: 0, top: 0 });
    expect(getAlignedScrollPosition(el, { offsetLeft: 1900, offsetTop: 950, offsetWidth: 200, offsetHeight: 100 }, 'start', false))
      .toEqual({ left: 1600, top: 700 });
    expect(getAlignedScrollPosition(el, { offsetLeft: 400, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 }, 'start', true).left)
      .toBe(0);
    expect(getAlignedScrollPosition(el, { offsetLeft: -1900, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 }, 'end', true).left)
      .toBe(-1600);
  });
});

describe('ScrollAnimator', () => {
  let el: HTMLElement;
  let animator: ScrollAnimator;

  beforeEach(() => {
    el = document.createElement('div');
    el.style.cssText = 'width: 400px; height: 300px; overflow: auto; scrollbar-width: none; scroll-behavior: smooth';
    el.innerHTML = '<div style="width: 2000px; height: 1000px"></div>';
    document.body.appendChild(el);
    animator = new ScrollAnimator(el);
  });

  afterEach(() => {
    animator.stop();
    el.remove();
    vi.restoreAllMocks();
  });

  /** Starts a scroll and returns its animation, paused at the given time */
  function startPaused(duration: number, time: number, easing: BezierEasingOptions = linear): {
    animation: Animation,
    done: Promise<void>
  } {
    const playSpy = vi.spyOn(Animation.prototype, 'play');
    const done: Promise<void> = animator.scrollTo({ left: 1000, top: 500 }, duration, easing);
    const animation: Animation = playSpy.mock.contexts[0] as Animation;
    animation.pause();
    animation.currentTime = time;
    return { animation, done };
  }

  it('should scroll instantly without duration, ignoring CSS scroll-behavior', async () => {
    await animator.scrollTo({ left: 500, top: 200 }, 0, linear);
    expect(el.scrollLeft).toBe(500);
    expect(el.scrollTop).toBe(200);
  });

  it('should animate the scroll and resolve at the target position', async () => {
    const done: Promise<void> = animator.scrollTo({ left: 1000, top: 500 }, 100, linear);

    await nextFrame();
    await nextFrame();
    expect(el.scrollLeft).toBeGreaterThan(0);
    expect(el.scrollLeft).toBeLessThan(1000);

    await done;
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

  it('should resolve and keep the current position when stopped', async () => {
    const { done } = startPaused(1000, 500);
    await nextFrame();

    animator.stop();
    await done;
    expect(el.scrollLeft).toBe(500);

    await nextFrame();
    expect(el.scrollLeft).toBe(500);
  });

  it('should cancel the ongoing scroll when a new one starts', async () => {
    const first: Promise<void> = animator.scrollTo({ left: 1000, top: 0 }, 1000, linear);
    const second: Promise<void> = animator.scrollTo({ left: 300, top: 0 }, 50, linear);

    await first;
    await second;
    expect(el.scrollLeft).toBe(300);
  });

  it('should not apply the target position of an animation stopped after it finished', async () => {
    const { animation, done } = startPaused(1000, 0);
    animation.finish();
    animator.stop();
    el.scrollTo({ left: 42, behavior: 'instant' });

    await done;
    expect(el.scrollLeft).toBe(42);
  });

  it('should do nothing when stopped while idle', () => {
    expect(() => animator.stop()).not.toThrow();
  });
});
