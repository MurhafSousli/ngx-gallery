import { computed, Directive, InjectionToken, inject, input, InputSignal, InputSignalWithTransform, signal, Signal } from '@angular/core';
import { GalleryAlign, GalleryPosition } from '../models/config.model';

export type GallerySlotLayer = 'adjacent' | 'outer';

export interface GallerySlotContext {
  readonly slotPosition: Signal<GalleryPosition>;
  readonly slotAlign: Signal<GalleryAlign>;
  readonly slotJustify: Signal<GalleryAlign>;
  readonly slotLayer: Signal<GallerySlotLayer>;
}

export const GALLERY_SLOT_CONTEXT = new InjectionToken<GallerySlotContext>('GALLERY_SLOT_CONTEXT');

/**
 * @internal
 */
@Directive({
  host: {
    '[style.grid-area]': 'gridArea()',
    '[style.align-self]': 'slot.slotAlign()',
    '[style.justify-self]': 'slot.slotJustify()'
  }
})
export class GallerySlotLayoutDirective {
  protected readonly slot: GallerySlotContext = inject(GALLERY_SLOT_CONTEXT);

  protected readonly gridArea: Signal<string> = computed(() => {
    const position: GalleryPosition = this.slot.slotPosition();
    return position !== 'center' && this.slot.slotLayer() === 'adjacent'
      ? `${ position }-adjacent`
      : position;
  });
}

@Directive({
  selector: '[gallerySlot]',
  hostDirectives: [GallerySlotLayoutDirective],
  providers: [{ provide: GALLERY_SLOT_CONTEXT, useExisting: GallerySlot }],
  host: { '[style.z-index]': '3' }
})
export class GallerySlot implements GallerySlotContext {

  /**
   * Defines the docking position of the slot inside the gallery grid.
   * - 'center' (default): slot floats over the main slider.
   */
  readonly slotPosition: InputSignalWithTransform<GalleryPosition, GalleryPosition | ''> = input<GalleryPosition, GalleryPosition | ''>('center', {
    alias: 'gallerySlot',
    transform: (value: GalleryPosition | '') => !value ? 'center' : value
  });

  /**
   * Controls main-axis justification within the selected area.
   */
  readonly slotJustify: InputSignal<GalleryAlign> = input<GalleryAlign>('center', {
    alias: 'gallerySlotJustify'
  });

  /**
   * Controls cross-axis alignment within the selected area.
   */
  readonly slotAlign: InputSignal<GalleryAlign> = input<GalleryAlign>('center', {
    alias: 'gallerySlotAlign'
  });

  /** @internal */
  readonly slotLayer: Signal<GallerySlotLayer> = signal('outer');
}

