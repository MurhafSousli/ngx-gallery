import { getAlignedScrollPosition, isScrolledTo, jumpTo } from './scroll-position';
import { ScrollTarget } from './smooth-scroll.model';
import { createScroller } from '../tests/scroller';

describe('Scroll position', () => {
  let el: HTMLElement;

  beforeEach(() => (el = createScroller()));

  afterEach(() => el.remove());

  describe('getAlignedScrollPosition', () => {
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
      expect(
        getAlignedScrollPosition(
          el,
          { offsetLeft: 0, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 },
          'center',
          false
        )
      ).toEqual({ left: 0, top: 0 });
      expect(
        getAlignedScrollPosition(
          el,
          { offsetLeft: 1900, offsetTop: 950, offsetWidth: 200, offsetHeight: 100 },
          'start',
          false
        )
      ).toEqual({ left: 1600, top: 700 });
      expect(
        getAlignedScrollPosition(
          el,
          { offsetLeft: 400, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 },
          'start',
          true
        ).left
      ).toBe(0);
      expect(
        getAlignedScrollPosition(
          el,
          { offsetLeft: -1900, offsetTop: 0, offsetWidth: 200, offsetHeight: 100 },
          'end',
          true
        ).left
      ).toBe(-1600);
    });
  });

  it('should jump to the position, ignoring CSS scroll-behavior', () => {
    jumpTo(el, { left: 500, top: 200 });
    expect(el.scrollLeft).toBe(500);
    expect(el.scrollTop).toBe(200);
  });

  it('should tell whether the element is scrolled to the position', () => {
    jumpTo(el, { left: 500, top: 200 });
    expect(isScrolledTo(el, { left: 500.5, top: 200 })).toBe(true);
    expect(isScrolledTo(el, { left: 502, top: 200 })).toBe(false);
    expect(isScrolledTo(el, { left: 500, top: 210 })).toBe(false);
  });
});
