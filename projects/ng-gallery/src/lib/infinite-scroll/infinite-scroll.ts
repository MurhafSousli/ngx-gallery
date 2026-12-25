import {
  Directive,
  input,
  computed,
  untracked,
  booleanAttribute,
  afterNextRender,
  afterRenderEffect,
  Signal,
  InputSignalWithTransform
} from '@angular/core';
import { VirtualScrollBase } from '../virtual-scroll/virtual-scroll-base';
import { SlotWindow } from '../models/slider.model';

/** Approximate number of slots in the track, items never exceed the viewport size, so it stays within browser size limits */
const TRACK_SLOTS: number = 2000;

/**
 * Lets the gallery scroll endlessly in both directions.
 * Items must share the same size, which is the case unless `itemSize` is set to `auto`.
 *
 * ## How it works
 * It is a virtual scroll (see `VirtualScrollBase`) over a long track that repeats the items, e.g. 5 items:
 *
 * ```
 *   slot:   0 1 2 3 4 5 6 7 8 9 ... 1000 1001 ... 1999
 *   index:  0 1 2 3 4 0 1 2 3 4 ...    0    1 ...    4
 *                                       ^ home slot
 * ```
 *
 * - The track has about `TRACK_SLOTS` slots (a multiple of the items count), only the window near the viewport is rendered.
 * - The gallery starts at the home slot, in the middle of the track, so both ends are hundreds of items away.
 * - Navigation targets the nearest slot of an index (`GalleryRef.indexToSlot`), so `next` on the last item
 *   moves forward to the next copy of the first item, instead of jumping back.
 * - When the active slot gets within the first or last quarter of the track while idle, `recenter()` moves the window
 *   by whole cycles back to the middle, which renders the same items, and restores the scroll position.
 */
@Directive({ selector: 'gallery[infiniteScroll]' })
export class GalleryInfiniteScroll extends VirtualScrollBase {
  /**
   * Enables infinite scrolling
   */
  readonly infiniteScroll: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    true,
    { transform: booleanAttribute }
  );

  protected readonly enabled: Signal<boolean> = computed(
    () => this.infiniteScroll() && this.galleryRef.itemsCount() > 1
  );

  protected readonly total: Signal<number> = computed(() => {
    const count: number = this.galleryRef.itemsCount();
    return count * Math.max(2, Math.ceil(TRACK_SLOTS / count));
  });

  constructor() {
    super();
    afterRenderEffect({
      write: () => {
        const slot: number = this.galleryRef.activeSlot();
        untracked(() => this.recenter(slot));
      }
    });
  }

  protected getHomeSlot(total: number): number {
    const count: number = this.galleryRef.itemsCount();
    return Math.floor(total / count / 2) * count + this.galleryRef.resolvedInitialIndex();
  }

  /**
   * Moves the window back to the middle of the track by whole cycles, which renders the same items.
   * It only happens while idle, after scrolling hundreds of items in one direction.
   */
  private recenter(slot: number): void {
    const current: SlotWindow | null = this.window();
    if (!current || this.galleryRef.slider().status() !== 'idle') return;
    if (slot > current.total / 4 && slot < (current.total * 3) / 4) return;

    const count: number = this.galleryRef.itemsCount();
    const shift: number = Math.round((current.total / 2 - slot) / count) * count;
    const slider: HTMLElement = this.galleryRef.slider().nativeElement;
    const element: HTMLElement | undefined = this.galleryRef.getSlotItem(slot)?.nativeElement;
    if (!shift || !element) return;

    // Content coordinates (rect + scroll offset) are not affected by scroll-snap re-snapping after the window moves
    const scrollLeft: number = slider.scrollLeft;
    const scrollTop: number = slider.scrollTop;
    const rect: DOMRect = element.getBoundingClientRect();
    const left: number = rect.left + scrollLeft;
    const top: number = rect.top + scrollTop;

    this.window.set({ start: current.start + shift, end: current.end + shift, total: current.total });

    afterNextRender(
      {
        write: () => {
          const after: DOMRect | undefined = this.galleryRef
            .getSlotItem(slot + shift)
            ?.nativeElement.getBoundingClientRect();
          if (!after) return;
          slider.scrollTo({
            left: scrollLeft + after.left + slider.scrollLeft - left,
            top: scrollTop + after.top + slider.scrollTop - top,
            behavior: 'instant'
          });
        }
      },
      { injector: this.injector }
    );
  }
}
