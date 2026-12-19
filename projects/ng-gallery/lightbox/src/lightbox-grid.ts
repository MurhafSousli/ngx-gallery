import { ChangeDetectionStrategy, Component, computed, contentChild, Directive, ElementRef, inject, input, InputSignal, InputSignalWithTransform, signal, Signal, TemplateRef, WritableSignal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GalleryItemData } from 'ng-gallery';
import { Lightbox } from './lightbox';
import { LightboxFor } from './lightbox-for';

/**
 * - `fixed`: every thumbnail has the same size.
 * - `fixed-height`: rows have the same height and fill the full width, thumbnails keep their aspect ratio.
 * - `masonry`: columns of equal width, thumbnails keep their aspect ratio. Items flow down each column.
 */
export type LightboxGridLayout = 'fixed' | 'fixed-height' | 'masonry';

/** Ratio used until the real one is known. */
const FALLBACK_RATIO: number = 1.5;

/** Items can carry their dimensions, so the space is reserved before the image loads. */
export type LightboxGridItem = GalleryItemData<{ width?: number; height?: number }>;

export interface LightboxGridItemContext {
  /** The item data. */
  $implicit: LightboxGridItem;
  /** Index of the item. */
  index: number;
  /** The number of total items. */
  count: number;
}

/** Defines the template of a thumbnail. */
@Directive({
  selector: '[lightboxGridItemDef]'
})
export class LightboxGridItemDef {

  readonly templateRef: TemplateRef<LightboxGridItemContext> = inject(TemplateRef<LightboxGridItemContext>);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static ngTemplateContextGuard(dir: LightboxGridItemDef, ctx: any): ctx is LightboxGridItemContext {
    /* v8 ignore next 1 */
    return true;
  }
}

function toNumber(value: number | string | null | undefined): number | null {
  const n: number = value == null || value === '' ? NaN : Number(value);
  return isNaN(n) ? null : n;
}

@Component({
  selector: 'lightbox-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, LightboxFor],
  host: {
    '[class.g-grid-fixed-height]': 'layout() === "fixed-height"',
    '[class.g-grid-masonry]': 'layout() === "masonry"',
    '[style.--_input-size.px]': 'size()',
    '[style.--_input-gap.px]': 'gap()',
    '[style.--_input-aspect-ratio]': 'aspectRatio()'
  },
  template: `
    @for (item of items(); track $index) {
      <button type="button"
              class="g-grid-item"
              [lightboxFor]="target()"
              [lightboxIndex]="$index"
              [attr.data-index]="$index"
              [style.--_ratio]="ratios()[$index]">
        <ng-container *ngTemplateOutlet="itemDef()?.templateRef ?? defaultTemplate; context: { $implicit: item, index: $index, count: items().length }"/>
      </button>
    }

    <ng-template #defaultTemplate let-item>
      <img loading="lazy" [src]="item.thumb || item.src" [alt]="item.alt ?? ''"/>
    </ng-template>
  `,
  styleUrl: 'lightbox-grid.scss'
})
export class LightboxGrid {

  /** Items to display, a click on a thumbnail opens the lightbox at that item. */
  readonly items: InputSignal<LightboxGridItem[]> = input.required<LightboxGridItem[]>();

  /** The lightbox to open, a reference to the `lightbox` template. */
  readonly target: InputSignal<Lightbox> = input.required<Lightbox>();

  /** Thumbnails layout. */
  readonly layout: InputSignal<LightboxGridLayout> = input<LightboxGridLayout>('fixed');

  /** Thumbnail size in pixels: width and height in `fixed`, row height in `fixed-height`, minimum column width in `masonry`. */
  readonly size: InputSignalWithTransform<number | null, number | string | null> = input<number | null, number | string | null>(null, { transform: toNumber });

  /** Space between thumbnails in pixels. */
  readonly gap: InputSignalWithTransform<number | null, number | string | null> = input<number | null, number | string | null>(null, { transform: toNumber });

  /** Thumbnail width to height ratio in `fixed` layout, e.g. `1.5` for 3:2. */
  readonly aspectRatio: InputSignalWithTransform<number | null, number | string | null> = input<number | null, number | string | null>(null, { transform: toNumber });

  /** @internal */
  protected readonly itemDef: Signal<LightboxGridItemDef> = contentChild(LightboxGridItemDef);

  /** Aspect ratios measured from loaded images, by item index. */
  private readonly measured: WritableSignal<Record<number, number>> = signal({});

  /** @internal Empty in `fixed` layout, where the ratio comes from CSS */
  protected readonly ratios: Signal<number[]> = computed(() => {
    if (this.layout() === 'fixed') return [];
    const measured: Record<number, number> = this.measured();
    return this.items().map((item: LightboxGridItem, i: number) =>
      item.width && item.height ? item.width / item.height : measured[i] ?? FALLBACK_RATIO
    );
  });

  constructor() {
    // `load` does not bubble, so capture it to also cover images inside custom templates
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener('load', (e: Event) => {
      const img: HTMLImageElement = e.target as HTMLImageElement;
      const index: number = Number((img.closest?.('.g-grid-item') as HTMLElement)?.dataset['index']);
      if (!isNaN(index) && img.naturalWidth && img.naturalHeight) {
        this.measured.update((m: Record<number, number>) => ({ ...m, [index]: img.naturalWidth / img.naturalHeight }));
      }
    }, { capture: true });
  }
}
