import {
  Component,
  inject,
  input,
  computed,
  booleanAttribute,
  signal,
  Signal,
  InputSignal,
  InputSignalWithTransform
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Gallery } from '../gallery';
import {
  GalleryAlign,
  GalleryCounterPlacement,
  GalleryDock,
  GalleryOptions,
  GalleryPosition
} from '../models/config.model';
import { GALLERY_OPTIONS } from '../models/gallery.token';
import {
  GALLERY_SLOT_CONTEXT,
  GallerySlotContext,
  GallerySlotLayer,
  GallerySlotLayoutDirective
} from '../directives/gallery-slot';

@Component({
  selector: 'gallery-counter',
  host: {
    '[class.g-panel]': 'true',
    '[class.g-counter]': 'true',
    '[attr.position]': 'position()',
    '[attr.docked]': 'docked() ? "" : null',
    '[attr.placement]': 'placement()'
  },
  hostDirectives: [GallerySlotLayoutDirective],
  template: `{{ text() }}`,
  styleUrl: 'gallery-counter.scss',
  providers: [DecimalPipe, { provide: GALLERY_SLOT_CONTEXT, useExisting: GalleryCounter }]
})
export class GalleryCounter implements GallerySlotContext {
  private readonly defaultConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  private readonly gallery: Gallery = inject(Gallery);

  private readonly decimalPipe: DecimalPipe = inject(DecimalPipe);

  /**
   * Sets the edge where the counter is placed.
   */
  readonly position: InputSignal<GalleryDock> = input<GalleryDock>(this.defaultConfig.counterPosition ?? 'top');

  /**
   * Places the counter in the gallery layout instead of floating over the slider.
   */
  readonly docked: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    this.defaultConfig.counterDocked ?? false,
    { transform: booleanAttribute }
  );

  /**
   * Aligns the counter along the selected edge.
   */
  readonly placement: InputSignal<GalleryCounterPlacement> = input<GalleryCounterPlacement>(
    this.defaultConfig.counterPlacement ?? 'center'
  );

  /** @internal */
  readonly slotPosition: Signal<GalleryPosition> = computed(() => (this.docked() ? this.position() : 'center'));

  /** @internal */
  readonly slotAlign: Signal<GalleryAlign> = computed(() => {
    const position: GalleryDock = this.position();
    if (position === 'start' || position === 'end') {
      return this.placement();
    }
    return this.docked() ? 'center' : position === 'top' ? 'start' : 'end';
  });

  /** @internal */
  readonly slotJustify: Signal<GalleryAlign> = computed(() => {
    const position: GalleryDock = this.position();
    if (position === 'top' || position === 'bottom') {
      return this.placement();
    }
    return this.docked() ? 'center' : position === 'start' ? 'start' : 'end';
  });

  /** @internal */
  readonly slotLayer: Signal<GallerySlotLayer> = signal('outer');

  /** @internal */
  protected readonly text: Signal<string> = computed(() => {
    const totalCount = this.gallery.itemsCount();
    const activeIndex = totalCount ? this.gallery.activeIndex() + 1 : 0;
    const active = this.decimalPipe.transform(activeIndex) ?? String(activeIndex);
    const total = this.decimalPipe.transform(totalCount) ?? String(totalCount);
    return this.defaultConfig.counterText(active, total);
  });
}
