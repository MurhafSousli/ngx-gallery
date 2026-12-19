import { Directive, input, booleanAttribute, Signal, InputSignalWithTransform } from '@angular/core';
import { VirtualScrollBase } from './virtual-scroll-base';

/**
 * Renders only the items near the viewport, to handle a large amount of items.
 * Items must share the same size, which is the case unless `itemSize` is set to `auto`.
 */
@Directive({
  selector: 'gallery[virtualScroll]'
})
export class GalleryVirtualScroll extends VirtualScrollBase {

  /**
   * Enables virtual scrolling
   */
  readonly virtualScroll: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(true, {
    transform: booleanAttribute
  });

  protected readonly enabled: Signal<boolean> = this.virtualScroll;

  protected readonly total: Signal<number> = this.galleryRef.itemsCount;

  protected getHomeSlot(): number {
    return this.galleryRef.resolvedInitialIndex();
  }
}
