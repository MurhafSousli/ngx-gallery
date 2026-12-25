import {
  Directive,
  input,
  output,
  inject,
  effect,
  computed,
  untracked,
  numberAttribute,
  booleanAttribute,
  Signal,
  OutputEmitterRef,
  InputSignalWithTransform
} from '@angular/core';
import { GalleryRef } from '../gallery-ref';

/**
 * Emits `loadMore` when the user gets close to the last item, to append the next page of items (e.g. from an API).
 *
 * It emits once when the last visible item enters the threshold, with the current items count (the next page offset).
 * It emits again when the items count changes while still within the threshold (a page that does not fill the viewport),
 * or when the user leaves the threshold and comes back (e.g. to retry a failed request).
 * Not emitted with infinite scroll, which has no end.
 */
@Directive({ selector: 'gallery[loadMore]' })
export class GalleryLoadMore {
  private readonly galleryRef: GalleryRef = inject(GalleryRef);

  /**
   * Number of items left after the last visible item that triggers `loadMore`
   */
  readonly loadMoreThreshold: InputSignalWithTransform<number, string | number> = input<number, string | number>(2, {
    transform: numberAttribute
  });

  /**
   * Stops emitting `loadMore`, e.g. when all pages are loaded
   */
  readonly loadMoreDisabled: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    false,
    { transform: booleanAttribute }
  );

  /**
   * Emits the current items count when the user gets close to the last item
   */
  readonly loadMore: OutputEmitterRef<number> = output<number>();

  /** The items count while within the threshold, otherwise null */
  private readonly trigger: Signal<number | null> = computed(() => {
    if (this.loadMoreDisabled() || this.galleryRef.isCyclic()) return null;
    const count: number = this.galleryRef.itemsCount();
    const lastVisibleIndex: number | null | undefined = this.galleryRef.lastVisibleIndex();
    if (lastVisibleIndex == null || lastVisibleIndex < count - 1 - this.loadMoreThreshold()) return null;
    return count;
  });

  constructor() {
    effect(() => {
      const count: number | null = this.trigger();
      if (count !== null) {
        untracked(() => this.loadMore.emit(count));
      }
    });
  }
}
