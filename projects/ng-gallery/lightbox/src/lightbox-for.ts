import { Directive, input, inject, InputSignal } from '@angular/core';
import { Gallery } from 'ng-gallery';
import { Lightbox } from './lightbox';

@Directive({
  selector: '[lightboxFor]',
  host: {
    '(click)': 'lightboxFor().showModal(lightboxIndex() ?? gallery?.activeIndex() ?? 0)'
  }
})
export class LightboxFor {

  /** @internal */
  protected readonly gallery: Gallery = inject(Gallery, { optional: true });

  readonly lightboxFor: InputSignal<Lightbox> = input.required<Lightbox>();

  /** Index to open, it defaults to the active index of the parent gallery. */
  readonly lightboxIndex: InputSignal<number | undefined> = input<number | undefined>(undefined);

}
