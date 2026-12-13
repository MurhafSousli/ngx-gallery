import { NativeScrollEngine } from './native-scroll';
import { createScroller, nextFrame } from '../tests/scroller';

describe('NativeScrollEngine', () => {
  let el: HTMLElement;
  let engine: NativeScrollEngine;

  beforeEach(() => {
    el = createScroller();
    engine = new NativeScrollEngine(el);
  });

  afterEach(() => {
    engine.stop();
    el.remove();
    vi.restoreAllMocks();
  });

  it('should scroll smoothly and resolve true when the position is reached', async () => {
    const scrollSpy = vi.spyOn(el, 'scrollTo');
    const done: Promise<boolean> = engine.scrollTo({ left: 1000, top: 500 });

    expect(scrollSpy).toHaveBeenCalledWith({ left: 1000, top: 500, behavior: 'smooth' });
    expect(await done).toBe(true);
    expect(el.scrollLeft).toBe(1000);
    expect(el.scrollTop).toBe(500);
  });

  it('should resolve true without scrolling when already at the position', async () => {
    const scrollSpy = vi.spyOn(el, 'scrollTo');
    expect(await engine.scrollTo({ left: 0, top: 0 })).toBe(true);
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it('should resolve false and stay at the current position when stopped', async () => {
    const done: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });
    await vi.waitUntil(() => el.scrollLeft > 0);

    engine.stop();
    expect(await done).toBe(false);

    // A frame already in flight may still be applied
    await nextFrame();
    await nextFrame();
    const position: number = el.scrollLeft;
    await nextFrame();
    await nextFrame();
    expect(el.scrollLeft).toBe(position);
    expect(position).toBeLessThan(1600);
  });

  it('should resolve false for the scroll replaced by a new one', async () => {
    const first: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });
    const second: Promise<boolean> = engine.scrollTo({ left: 300, top: 0 });

    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(el.scrollLeft).toBe(300);
  });

  it('should reach the position when replaced by a scroll to the same position', async () => {
    const first: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });
    await vi.waitUntil(() => el.scrollLeft > 0);
    const second: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });

    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(el.scrollLeft).toBe(1600);
  });

  it('should stop the replaced scroll when the new position is already reached', async () => {
    const first: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });
    await vi.waitUntil(() => el.scrollLeft > 0);
    const position: number = el.scrollLeft;

    expect(await engine.scrollTo({ left: position, top: 0 })).toBe(true);
    expect(await first).toBe(false);
    await nextFrame();
    await nextFrame();
    const settled: number = el.scrollLeft;
    await nextFrame();
    await nextFrame();
    expect(el.scrollLeft).toBe(settled);
    expect(settled).toBeLessThan(1600);
  });

  it('should resolve false when the scroll ends elsewhere, e.g. interrupted by the user', async () => {
    const done: Promise<boolean> = engine.scrollTo({ left: 1600, top: 0 });
    await vi.waitUntil(() => el.scrollLeft > 0);

    // A user scroll cancels the programmatic smooth scroll
    el.scrollTo({ left: 100, behavior: 'instant' });
    expect(await done).toBe(false);
  });

  it('should do nothing when stopped while idle', () => {
    expect(() => engine.stop()).not.toThrow();
  });

  describe('without scrollend support', () => {
    let descriptor: PropertyDescriptor;

    beforeEach(() => {
      descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onscrollend');
      delete (HTMLElement.prototype as Partial<HTMLElement>).onscrollend;
    });

    afterEach(() => Object.defineProperty(HTMLElement.prototype, 'onscrollend', descriptor));

    it('should resolve once the scroll events stop', async () => {
      const done: Promise<boolean> = engine.scrollTo({ left: 1000, top: 0 });
      expect(await done).toBe(true);
      expect(el.scrollLeft).toBe(1000);
    });
  });
});
