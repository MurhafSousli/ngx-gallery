import {
  Directive,
  inject,
  untracked,
  linkedSignal,
  afterRenderEffect,
  Signal,
  Injector,
  ChangeDetectorRef,
  DestroyRef,
  isDevMode,
  PLATFORM_ID,
  WritableSignal,
  EffectCleanupRegisterFn
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryRef } from '../gallery-ref';
import { SliderItem } from '../slider-item/slider-item';
import { SlotWindow } from '../models/slider.model';

interface WindowSource {
  enabled: boolean;
  total: number;
  count: number;
}

/** Minimum distance in px rendered beyond each side of the viewport */
const MIN_BUFFER: number = 1000;

/**
 * Base of the scroll addons (virtual scroll and infinite scroll).
 *
 * ## Slots
 * The track is made of `total` fixed-size slots, an item is rendered in each slot (`slot % itemsCount` is its index).
 * Virtual scroll has one slot per item, infinite scroll repeats the items over many slots.
 *
 * ## Window
 * Only the slots in the window `[start, end)` are rendered, the others are replaced by an equal track padding
 * (`--_slider-slots-before` / `--_slider-slots-after` x slot size, see `slider.scss`):
 *
 * ```
 *   slot:   0        start-1 | start          end-1 | end      total-1
 *          [ padding before  ][ rendered items      ][ padding after  ]
 *                       <---- buffer ---[ viewport ]--- buffer ---->
 * ```
 *
 * The track keeps the same size and every rendered item keeps its position, so moving the window
 * never changes the scroll offset, native scrolling (momentum, touch, scroll-snap) is left untouched.
 *
 * ## Following the scroll
 * 1. After each render, an IntersectionObserver watches the rendered items, its root is the slider
 *    extended by a buffer (one viewport, at least `MIN_BUFFER`) on each side.
 * 2. When an item enters or leaves that area, its position and size tell which slots are inside the area
 *    (all slots share the same size), that range becomes the new window.
 * 3. The new observer created after the render re-measures the window, until it is stable.
 *
 * ## Navigation
 * Programmatic navigation to an unrendered slot calls `reveal(slot)` to center the window on it first,
 * otherwise an instant scroll into the padding would be snapped back to a rendered item.
 */
@Directive()
export abstract class VirtualScrollBase {

  protected readonly galleryRef: GalleryRef = inject(GalleryRef);

  protected readonly injector: Injector = inject(Injector);

  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  private readonly dir: Directionality = inject(Directionality);

  /** Whether the addon is active */
  protected abstract readonly enabled: Signal<boolean>;

  /** Number of slots in the track */
  protected abstract readonly total: Signal<number>;

  /** Slot that renders the initial item */
  protected abstract getHomeSlot(total: number): number;

  protected readonly window: WritableSignal<SlotWindow | null> = linkedSignal<WindowSource, SlotWindow | null>({
    source: () => ({ enabled: this.enabled(), total: this.total(), count: this.galleryRef.itemsCount() }),
    computation: ({ enabled, total, count }: WindowSource, previous?: { value: SlotWindow | null }) => {
      if (!enabled || !count) return null;

      // Keep the scroll position when the items change, the observer adjusts the window afterward
      if (previous?.value) {
        const start: number = Math.min(previous.value.start, total - 1);
        return { start, end: Math.max(start + 1, Math.min(previous.value.end, total)), total };
      }

      return untracked(() => {
        const home: number = this.getHomeSlot(total);
        const buffer: number = this.galleryRef.itemsPerView() + 1;
        return { start: Math.max(0, home - buffer), end: Math.min(total, home + buffer + 1), total };
      });
    }
  });

  constructor() {
    if (isDevMode() && this.galleryRef.slotStrategy()) {
      console.warn('[NgGallery]: Only one scroll addon can be used per gallery, infinite scroll is already virtual.');
    }
    this.galleryRef.slotStrategy.set({ window: this.window, reveal: (slot: number) => this.reveal(slot) });
    inject(DestroyRef).onDestroy(() => this.galleryRef.slotStrategy.set(null));

    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    afterRenderEffect({
      read: (onCleanup: EffectCleanupRegisterFn) => {
        const items: readonly SliderItem[] = this.galleryRef.renderedItems();
        const isHorizontal: boolean = this.galleryRef.orientation() === 'horizontal';
        if (!this.window()) return;

        const root: HTMLElement = this.galleryRef.slider().nativeElement;
        const buffer: number = Math.max(isHorizontal ? root.clientWidth : root.clientHeight, MIN_BUFFER);

        // A fresh observer reports every rendered item, so the window is re-measured after each render
        const observer: IntersectionObserver = new IntersectionObserver(
          (entries: IntersectionObserverEntry[]) => this.onIntersection(entries, isHorizontal),
          {
            root,
            rootMargin: isHorizontal ? `0px ${ buffer }px` : `${ buffer }px 0px`
          }
        );
        items.forEach((item: SliderItem) => observer.observe(item.nativeElement));
        onCleanup(() => observer.disconnect());
      }
    });
  }

  private reveal(slot: number): void {
    const current: SlotWindow | null = untracked(this.window);
    if (!current) return;
    const size: number = current.end - current.start;
    const start: number = Math.min(Math.max(0, slot - Math.floor(size / 2)), Math.max(0, current.total - size));
    this.window.set({ start, end: Math.min(current.total, start + size), total: current.total });
  }

  /** Computes the slots within the observer's root bounds from the position of any rendered slot */
  private onIntersection(entries: IntersectionObserverEntry[], isHorizontal: boolean): void {
    const current: SlotWindow | null = untracked(this.window);
    const entry: IntersectionObserverEntry | undefined = entries.filter(
      (e: IntersectionObserverEntry) => e.target.isConnected && !!e.rootBounds
    ).at(-1);
    if (!current || !entry) return;

    const rect: DOMRectReadOnly = entry.boundingClientRect;
    const root: DOMRectReadOnly = entry.rootBounds;
    const slotSize: number = (isHorizontal ? rect.width : rect.height) + this.galleryRef.gap();
    if (!rect.width || !rect.height) return;

    let itemStart: number, rootStart: number, rootEnd: number;
    if (!isHorizontal) {
      [itemStart, rootStart, rootEnd] = [rect.top, root.top, root.bottom];
    } else if (this.dir.value === 'rtl') {
      [itemStart, rootStart, rootEnd] = [-rect.right, -root.right, -root.left];
    } else {
      [itemStart, rootStart, rootEnd] = [rect.left, root.left, root.right];
    }

    const slot: number = Number(entry.target.getAttribute('gallerySlot'));
    const start: number = Math.max(0, slot + Math.floor((rootStart - itemStart) / slotSize));
    const end: number = Math.min(current.total, slot + Math.floor((rootEnd - itemStart) / slotSize) + 1);

    if (end > start && (start !== current.start || end !== current.end)) {
      this.setWindowInPlace({ start, end, total: current.total }, isHorizontal);
    }
  }

  /**
   * The track geometry is unchanged by a window shift, but WebKit re-snaps to the snap point index it tracked,
   * which now belongs to another item. Restoring a visible item's position undoes it (no-op in other browsers).
   */
  private setWindowInPlace(next: SlotWindow, isHorizontal: boolean): void {
    const current: SlotWindow = untracked(this.window);
    const slot: number = Math.floor((Math.max(current.start, next.start) + Math.min(current.end, next.end) - 1) / 2);
    const reference: HTMLElement | undefined = slot >= next.start && slot < next.end
      ? this.galleryRef.getSlotItem(slot)?.nativeElement
      : undefined;
    const before: number | undefined = reference && this.getPosition(reference, isHorizontal);

    this.window.set(next);
    if (before === undefined) return;

    // Render now, so no scroll (animation frame or async scrolling) can happen between both measurements
    this.cdr.detectChanges();
    const delta: number = this.getPosition(reference, isHorizontal) - before;
    if (Math.abs(delta) >= 1) {
      this.galleryRef.slider().nativeElement.scrollBy({
        [isHorizontal ? 'left' : 'top']: delta,
        behavior: 'instant'
      });
    }
  }

  private getPosition(el: HTMLElement, isHorizontal: boolean): number {
    const rect: DOMRect = el.getBoundingClientRect();
    return isHorizontal ? rect.left : rect.top;
  }
}
