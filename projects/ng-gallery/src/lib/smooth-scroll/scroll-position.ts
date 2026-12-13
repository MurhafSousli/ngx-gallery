import { GallerySnapAlign } from '../models/config.model';
import { ScrollPosition, ScrollTarget } from './smooth-scroll.model';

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

/** Whether the element is scrolled to the position, within a pixel */
export function isScrolledTo(el: HTMLElement, position: ScrollPosition): boolean {
  return Math.abs(el.scrollLeft - position.left) < 1 && Math.abs(el.scrollTop - position.top) < 1;
}

/** 'instant' overrides a CSS `scroll-behavior: smooth` */
export function jumpTo(el: HTMLElement, position: ScrollPosition): void {
  el.scrollTo({ ...position, behavior: 'instant' });
}
