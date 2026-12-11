import {
  Directive,
  input,
  inject,
  computed,
  untracked,
  booleanAttribute,
  afterNextRender,
  afterRenderEffect,
  Signal,
  Injector,
  InputSignalWithTransform
} from '@angular/core';
import { VirtualScrollBase } from '../virtual-scroll/virtual-scroll-base';
import { SlotWindow } from '../models/slider.model';

/** Approximate number of slots in the track, items never exceed the viewport size, so it stays within browser size limits */
const TRACK_SLOTS: number = 2000;

/**
 * Lets the gallery scroll endlessly in both directions.
 * It is built on virtual scroll: the track is made of repeating slots and only the ones near the viewport are rendered.
 * Items must share the same size, which is the case unless `itemSize` is set to `auto`.
 */
@Directive({
  selector: 'gallery[infiniteScroll]'
})
export class GalleryInfiniteScroll extends VirtualScrollBase {

  private readonly injector: Injector = inject(Injector);

  /**
   * Enables infinite scrolling
   */
  readonly infiniteScroll: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(true, {
    transform: booleanAttribute
  });

  protected readonly enabled: Signal<boolean> = computed(() => this.infiniteScroll() && this.galleryRef.itemsCount() > 1);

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
    if (slot > current.total / 4 && slot < current.total * 3 / 4) return;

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

    afterNextRender({
      write: () => {
        const after: DOMRect | undefined = this.galleryRef.getSlotItem(slot + shift)?.nativeElement.getBoundingClientRect();
        if (!after) return;
        slider.scrollTo({
          left: scrollLeft + after.left + slider.scrollLeft - left,
          top: scrollTop + after.top + slider.scrollTop - top,
          behavior: 'instant'
        });
      }
    }, { injector: this.injector });
  }
}
