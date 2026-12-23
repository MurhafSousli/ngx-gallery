import {
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  output,
  OutputEmitterRef,
  signal,
  Signal,
  TemplateRef,
  WritableSignal
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Gallery } from '../gallery';
import { GalleryItemData } from '../models/item.model';

/**
 * - `fixed`: every thumbnail has the same size.
 * - `fixed-height`: rows have the same height and fill the full width, thumbnails keep their aspect ratio.
 * - `masonry`: columns of equal width, thumbnails keep their aspect ratio. Items flow down each column.
 */
export type GalleryGridLayout = 'fixed' | 'fixed-height' | 'masonry';

/** Ratio used until the real one is known. */
const FALLBACK_RATIO: number = 1.5;

/** Items can carry their dimensions, so the space is reserved before the image loads. */
export type GalleryGridItem = GalleryItemData<{ width?: number; height?: number }>;

export interface GalleryGridItemContext {
  /** The item data. */
  $implicit: GalleryGridItem;
  /** Index of the item. */
  index: number;
  /** The number of total items. */
  count: number;
  /** True if the item is the active one of the parent gallery. */
  active: boolean;
}

/** Opens a lightbox for a grid item, optionally morphing from its thumbnail. */
export interface GalleryGridLightbox {
  showModal(index?: number, origin?: HTMLElement): void;
}

/** Defines the template of a thumbnail. */
@Directive({ selector: '[galleryGridItemDef]' })
export class GalleryGridItemDef {
  readonly templateRef: TemplateRef<GalleryGridItemContext> = inject(TemplateRef<GalleryGridItemContext>);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static ngTemplateContextGuard(dir: GalleryGridItemDef, ctx: any): ctx is GalleryGridItemContext {
    /* v8 ignore next 1 */
    return true;
  }
}

function toNumber(value: number | string | null | undefined): number | null {
  const n: number = value == null || value === '' ? NaN : Number(value);
  return isNaN(n) ? null : n;
}

/**
 * A grid of thumbnails. Use it on its own, or inside a `gallery` (e.g. with `gallerySlot="start"`)
 * to display the gallery items and navigate the gallery on click.
 */
@Component({
  selector: 'gallery-grid',
  imports: [NgTemplateOutlet],
  host: {
    '[class.g-grid-fixed-height]': 'layout() === "fixed-height"',
    '[class.g-grid-masonry]': 'layout() === "masonry"',
    '[style.--_input-size.px]': 'size()',
    '[style.--_input-gap.px]': 'gap()',
    '[style.--_input-aspect-ratio]': 'aspectRatio()',
    '[style.--_input-columns]': 'columns()',
    '(click)': 'onClick($event)'
  },
  template: `
    @for (cell of cells(); track cell.index) {
      <div
        class="g-grid-item"
        [class.g-grid-item-active]="active() === cell.index"
        [attr.data-index]="cell.index"
        [style.--_ratio]="ratios()[cell.index]"
      >
        <ng-container
          *ngTemplateOutlet="
            itemDef()?.templateRef ?? defaultTemplate;
            context: { $implicit: cell.item, index: cell.index, count: data().length, active: active() === cell.index }
          "
        />
      </div>
    }

    <ng-template #defaultTemplate let-item let-active="active">
      <button type="button" [attr.aria-current]="active ? 'true' : null">
        <img loading="lazy" [src]="item.thumb || item.src" [alt]="item.alt ?? ''" />
      </button>
    </ng-template>
  `,
  styleUrl: 'gallery-grid.scss'
})
export class GalleryGrid {
  /** @internal The parent gallery, when the grid is placed inside one. */
  readonly gallery: Gallery = inject(Gallery, { optional: true });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Items to display, it defaults to the items of the parent gallery. */
  readonly items: InputSignal<GalleryGridItem[] | undefined> = input<GalleryGridItem[] | undefined>(undefined);

  /** Lightbox to open when a thumbnail is clicked; takes precedence over parent gallery navigation. */
  readonly lightbox: InputSignal<GalleryGridLightbox | undefined> = input<GalleryGridLightbox>();

  /** Thumbnails layout. */
  readonly layout: InputSignal<GalleryGridLayout> = input<GalleryGridLayout>('fixed');

  /** Thumbnail size in pixels: width and height in `fixed`, row height in `fixed-height`, minimum column width in `masonry`. */
  readonly size: InputSignalWithTransform<number | null, number | string | null> = input<
    number | null,
    number | string | null
  >(null, { transform: toNumber });

  /** Space between thumbnails in pixels. */
  readonly gap: InputSignalWithTransform<number | null, number | string | null> = input<
    number | null,
    number | string | null
  >(null, { transform: toNumber });

  /** Thumbnail width to height ratio in `fixed` layout, e.g. `1.5` for 3:2. */
  readonly aspectRatio: InputSignalWithTransform<number | null, number | string | null> = input<
    number | null,
    number | string | null
  >(null, { transform: toNumber });

  /** Number of columns in `fixed` and `masonry` layouts, it is automatic when omitted. Useful when the grid is placed in a side slot. */
  readonly columns: InputSignalWithTransform<number | null, number | string | null> = input<
    number | null,
    number | string | null
  >(null, { transform: toNumber });

  /** Emits the index of the clicked item. */
  readonly itemClick: OutputEmitterRef<number> = output<number>();

  /** Index left out of the grid, it follows the active index, inside a view transition when it is animated */
  private readonly hidden: WritableSignal<number | undefined> = signal<number | undefined>(undefined);

  /** @internal */
  readonly hiddenIndex: Signal<number | undefined> = computed(() => this.hidden());

  private transitionHandler?: (index: number, cell: HTMLElement) => boolean;

  /** @internal */
  protected readonly itemDef: Signal<GalleryGridItemDef> = contentChild(GalleryGridItemDef);

  /** @internal */
  protected readonly data: Signal<GalleryGridItem[]> = computed(() => this.items() ?? this.gallery?.items() ?? []);

  /** @internal Active index of the parent gallery. */
  readonly active: Signal<number | undefined> = computed(() => this.gallery?.activeIndex());

  /** @internal Items to render, the active one is left out when it lives in the gallery slide */
  protected readonly cells: Signal<{ item: GalleryGridItem; index: number }[]> = computed(() => {
    const hidden: number | undefined = this.hidden();
    return this.data()
      .map((item: GalleryGridItem, index: number) => ({ item, index }))
      .filter((cell: { index: number }) => cell.index !== hidden);
  });

  /** Aspect ratios measured from loaded images, by item index. */
  private readonly measured: WritableSignal<Record<number, number>> = signal({});

  /** @internal Empty in `fixed` layout, where the ratio comes from CSS */
  protected readonly ratios: Signal<number[]> = computed(() => {
    if (this.layout() === 'fixed') return [];
    const measured: Record<number, number> = this.measured();
    return this.data().map((item: GalleryGridItem, i: number) =>
      item.width && item.height ? item.width / item.height : (measured[i] ?? FALLBACK_RATIO)
    );
  });

  constructor() {
    // `load` does not bubble, so capture it to also cover images inside custom templates
    this.host.addEventListener(
      'load',
      (e: Event) => {
        const img: HTMLImageElement = e.target as HTMLImageElement;
        const index: number = Number((img.closest?.('.g-grid-item') as HTMLElement)?.dataset['index']);
        if (!isNaN(index) && img.naturalWidth && img.naturalHeight) {
          this.measured.update((m: Record<number, number>) => ({
            ...m,
            [index]: img.naturalWidth / img.naturalHeight
          }));
        }
      },
      { capture: true }
    );

    // Keep the active item visible, without scrolling the page like `scrollIntoView` does
    effect(() => {
      const index: number | undefined = this.active();
      const cell: HTMLElement = index == null ? null : this.host.querySelector(`[data-index="${index}"]`);
      if (!cell) return;
      const c: DOMRect = cell.getBoundingClientRect();
      const h: DOMRect = this.host.getBoundingClientRect();
      if (c.top < h.top) {
        this.host.scrollTop -= h.top - c.top;
      } else if (c.bottom > h.bottom) {
        this.host.scrollTop += c.bottom - h.bottom;
      }
    });
  }

  /** @internal Thumbnails are the user's elements, so clicks are caught on the host */
  protected onClick(e: MouseEvent): void {
    const cell: HTMLElement | null = (e.target as HTMLElement).closest?.('.g-grid-item');
    if (cell) this.select(Number(cell.dataset['index']), cell);
  }

  /** @internal */
  protected select(index: number, cell?: HTMLElement): void {
    this.itemClick.emit(index);
    if (cell && this.transitionHandler?.(index, cell)) return;
    const lightbox: GalleryGridLightbox | undefined = this.lightbox();
    if (lightbox) {
      lightbox.showModal(index);
    } else if (this.gallery) {
      void this.gallery.goTo({ index });
    }
  }

  /** @internal */
  setTransitionHandler(handler: ((index: number, cell: HTMLElement) => boolean) | undefined): void {
    this.transitionHandler = handler;
  }

  /** @internal */
  setHidden(index: number | undefined): void {
    this.hidden.set(index);
  }
}
