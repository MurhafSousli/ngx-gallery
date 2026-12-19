import { Directive, ElementRef, input, inject, InputSignal } from '@angular/core';
import { Gallery } from 'ng-gallery';
import { Lightbox } from './lightbox';

@Directive({
  selector: '[lightboxFor]',
  host: {
    '(click)': 'open()'
  }
})
export class LightboxFor {

  /** @internal */
  protected readonly gallery: Gallery = inject(Gallery, { optional: true });

  private readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly lightboxFor: InputSignal<Lightbox> = input.required<Lightbox>();

  /** Index to open, it defaults to the active index of the parent gallery. */
  readonly lightboxIndex: InputSignal<number | undefined> = input<number | undefined>(undefined);

  /** @internal */
  protected open(): void {
    const lightbox: Lightbox = this.lightboxFor();
    const index: number = this.lightboxIndex() ?? this.gallery?.activeIndex() ?? 0;
    // This element is the origin of the lightbox view transition
    if (lightbox.viewTransition()) {
      lightbox.showModal(index, this.element);
    } else {
      lightbox.showModal(index);
    }
  }

}
