import { computed, Directive, effect, inject, Signal } from '@angular/core';
import { Gallery } from '../gallery';
import { SliderItem } from '../slider-item/slider-item';
import { gallerySlotTimelineName, GalleryViewTimelineRegistry } from '../view-timeline-registry';

@Directive({ selector: '[galleryViewTimeline]', host: { '[style.--g-view-timeline]': 'timelineName()' } })
export class GalleryViewTimeline {
  private readonly gallery: Gallery = inject(Gallery);
  private readonly item: SliderItem = inject(SliderItem);
  private readonly registry: GalleryViewTimelineRegistry = inject(GalleryViewTimelineRegistry);

  // Resolve thumbnails to the nearest repeated physical slot; main-slide items use their own slot.
  readonly linkedSlot: Signal<number> = computed(() =>
    this.item.isThumb() ? this.gallery.indexToSlot(this.item.index(), this.gallery.anchorSlot()) : this.item.slot()
  );

  readonly timelineName: Signal<string> = computed(() => gallerySlotTimelineName(this.linkedSlot()));

  constructor() {
    effect(onCleanup => {
      // The anchor can change a thumbnail's slot, so release the old registration before replacing it.
      onCleanup(this.registry.register(this.linkedSlot()));
    });
  }
}
