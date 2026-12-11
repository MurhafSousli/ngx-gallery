import {
  Directive,
  inject,
  untracked,
  linkedSignal,
  afterRenderEffect,
  Signal,
  DestroyRef,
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
 * Renders only the track slots near the viewport, the unrendered slots are kept as track padding.
 * Since the padding replaces the removed items exactly, the scroll position never needs to be corrected,
 * which keeps native scrolling (momentum, scroll-snap) untouched.
 * The rendered window follows the scroll using an IntersectionObserver with a buffer of at least one viewport on each side.
 */
@Directive()
export abstract class VirtualScrollBase {

  protected readonly galleryRef: GalleryRef = inject(GalleryRef);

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
      this.window.set({ start, end, total: current.total });
    }
  }
}
