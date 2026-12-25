import { computed, Directive, effect, inject, Signal } from '@angular/core';
import { Gallery } from '../gallery';
import { SliderItem } from '../slider-item/slider-item';
import { gallerySlotTimelineName, GalleryThumbAnimationRegistry } from '../gallery-thumb-animation-registry';

@Directive({
  selector: '[galleryThumbAnimation]',
  host: {
    '[style.--g-thumb-animation-timeline]': 'timelineName()',
    // Expose the linked name for custom CSS and use it as the thumb's default animation timeline.
    '[style.animation-timeline]': '"var(--g-thumb-animation-timeline)"',
    '[style.animation-range]': '"var(--g-thumb-animation-range, cover)"',
    '[style.animation-timing-function]': '"var(--g-thumb-animation-easing, linear)"'
  }
})
export class GalleryThumbAnimation {
  private readonly gallery: Gallery = inject(Gallery);
  private readonly item: SliderItem = inject(SliderItem);
  private readonly registry: GalleryThumbAnimationRegistry = inject(GalleryThumbAnimationRegistry);

  // Thumbnails follow the nearest physical copy of their matching item in cyclic galleries.
  readonly linkedSlot: Signal<number> = computed(() =>
    this.gallery.indexToSlot(this.item.index(), this.gallery.anchorSlot())
  );

  readonly timelineName: Signal<string> = computed(() => gallerySlotTimelineName(this.linkedSlot()));

  constructor() {
    effect(onCleanup => {
      // The anchor can change a thumbnail's slot, so release the old registration before replacing it.
      onCleanup(this.registry.register(this.linkedSlot()));
    });
  }
}