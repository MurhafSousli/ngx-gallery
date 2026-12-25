import { computed, Directive, effect, inject, Signal } from '@angular/core';
import { Gallery } from '../gallery';
import { GalleryTimelineScope } from './gallery-timeline-scope';
import { SliderItem } from '../slider-item/slider-item';

const gallerySlotTimelineName = (slot: number): string => `--g-gallery-slot-${slot}`;

@Directive({
  selector: '[galleryThumbAnimation]',
  host: { '[attr.thumbAnimation]': '""', '[style.--g-thumb-animation-timeline]': 'timelineName()' }
})
export class GalleryThumbAnimation {
  private readonly gallery: Gallery = inject(Gallery);
  private readonly scope: GalleryTimelineScope = inject(GalleryTimelineScope);
  private readonly item: SliderItem = inject(SliderItem);

  readonly linkedSlot: Signal<number> = computed(() =>
    this.gallery.indexToSlot(this.item.index(), this.gallery.anchorSlot())
  );

  readonly timelineName: Signal<string> = computed(() => gallerySlotTimelineName(this.linkedSlot()));

  constructor() {
    effect(onCleanup => {
      // The template injector supplies the SliderItem that owns this thumb root.
      onCleanup(this.scope.register(this.linkedSlot()));
    });
  }
}
