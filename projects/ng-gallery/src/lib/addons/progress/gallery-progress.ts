import { Component, computed, inject, InputSignal, input, Signal } from '@angular/core';
import { GalleryRef } from '../../gallery-ref';

export type GalleryProgressMode = 'spinner' | 'progressbar';
export type GalleryProgressSource = 'autoplay' | 'scroll';

@Component({
  host: {
    '[attr.mode]': 'mode()',
    '[attr.source]': 'source()',
    '[attr.unavailable]': 'unavailable() ? "" : null',
    '[attr.active]': 'active() === null ? null : active()'
  },
  selector: 'gallery-progress',
  template: `
    @if (mode() === 'spinner') {
      <div class="g-spinner" aria-hidden="true">
        <svg viewBox="0 0 38 38">
          <circle class="g-spinner-track" cx="19" cy="19" r="15.915" />
          <circle class="g-spinner-fill" cx="19" cy="19" r="15.915" />
        </svg>
      </div>
    } @else {
      <div class="g-progressbar" aria-hidden="true">
        <div class="g-progressbar-fill"></div>
      </div>
    }
  `,
  styleUrl: 'gallery-progress.scss'
})
export class GalleryProgress {
  private readonly gallery: GalleryRef | null = inject(GalleryRef, { optional: true });

  readonly mode: InputSignal<GalleryProgressMode> = input<GalleryProgressMode>('spinner');

  readonly source: InputSignal<GalleryProgressSource> = input<GalleryProgressSource>('autoplay');

  readonly active: InputSignal<boolean | null> = input<boolean | null>(null);

  readonly unavailable: Signal<boolean> = computed(
    () => this.source() === 'scroll' && (!this.gallery || this.gallery.loop() || this.gallery.isCyclic())
  );
}
