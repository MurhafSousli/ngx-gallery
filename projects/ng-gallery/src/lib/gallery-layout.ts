import { Directive, computed, contentChild, contentChildren, Signal } from '@angular/core';
import { GalleryNav } from './nav/gallery-nav';
import { GalleryPosition } from './models/config.model';
import { GALLERY_SLOT_CONTEXT, GallerySlotContext } from './directives/gallery-slot';

/**
 * @internal
 */
@Directive({
  host: {
    '[style.grid-template]': 'gridTemplate()'
  },
  selector: '[galleryLayout]'
})
export class GalleryLayoutDirective {

  /* v8 ignore start */
  private readonly galleryNav: Signal<GalleryNav> = contentChild(GalleryNav);

  private readonly slots: Signal<readonly GallerySlotContext[]> = contentChildren(GALLERY_SLOT_CONTEXT);
  /* v8 ignore stop */

  /** 1. Identify which docks are occupied by non-floating elements */
  private readonly adjacentDocks: Signal<Set<GalleryPosition>> = computed(() => {
    const active: Set<GalleryPosition> = new Set<GalleryPosition>();

    this.slots().forEach(slot =>
      slot.slotLayer() === 'adjacent'
      && slot.slotPosition() !== 'center'
      && active.add(slot.slotPosition())
    );

    return active;
  });

  private readonly outerDocks: Signal<Set<GalleryPosition>> = computed(() => {
    const active: Set<GalleryPosition> = new Set<GalleryPosition>();

    this.slots().forEach(slot =>
      slot.slotLayer() === 'outer'
      && slot.slotPosition() !== 'center'
      && active.add(slot.slotPosition())
    );

    this.galleryNav()?.buttons().forEach(b => b.slotPosition() !== 'center' && active.add(b.slotPosition()));

    return active;
  });

  readonly gridTemplate: Signal<string> = computed(() => {
    const outer: Set<GalleryPosition> = this.outerDocks();
    const thumbs: Set<GalleryPosition> = this.adjacentDocks();
    const hasOuterStart = outer.has('start');
    const hasThumbStart = thumbs.has('start');
    const hasThumbEnd = thumbs.has('end');
    const hasOuterEnd = outer.has('end');

    // 1. Column Definition
    const columns: string[] = [
      ...(hasOuterStart ? ['auto'] : []),
      ...(hasThumbStart ? ['auto'] : []),
      'minmax(0, 1fr)',
      ...(hasThumbEnd ? ['auto'] : []),
      ...(hasOuterEnd ? ['auto'] : [])
    ];

    const colCount = columns.length;

    // 2. Optimized Row Builder
    // If 'content' is a string, we repeat it across all columns (Full Width)
    // If 'content' is an object, we map specific slots
    const createRow = (
      content: string | {
        start?: string;
        'start-adjacent'?: string;
        center?: string;
        'end-adjacent'?: string;
        end?: string;
      },
      height: string
    ) => {
      let rowContent: string;

      if (typeof content === 'string') {
        // Repeat the name (e.g., "bottom bottom bottom") to span all columns
        rowContent = Array(colCount).fill(content).join(' ');
      } else {
        const cells: string[] = [];
        if (hasOuterStart) cells.push(content.start || '.');
        if (hasThumbStart) cells.push(content['start-adjacent'] || '.');
        cells.push(content.center || '.');
        if (hasThumbEnd) cells.push(content['end-adjacent'] || '.');
        if (hasOuterEnd) cells.push(content.end || '.');
        rowContent = cells.join(' ');
      }

      return `"${ rowContent }" ${ height }`;
    };

    const rows: string[] = [];

    // 3. Construct Rows
    if (outer.has('top')) {
      // Pass the string "top" to trigger full-width spanning
      rows.push(createRow('top', 'auto'));
    }

    if (thumbs.has('top')) {
      rows.push(createRow('top-adjacent', 'auto'));
    }

    // Center row (Mixed content)
    rows.push(createRow({
      start: 'start',
      'start-adjacent': 'start-adjacent',
      center: 'center',
      'end-adjacent': 'end-adjacent',
      end: 'end'
    }, 'minmax(0, 1fr)'));

    if (thumbs.has('bottom')) {
      rows.push(createRow('bottom-adjacent', 'auto'));
    }

    if (outer.has('bottom')) {
      // Pass the string "bottom" to trigger full-width spanning
      rows.push(createRow('bottom', 'auto'));
    }

    return `${ rows.join('\n') } / ${ columns.join(' ') }`;
  });
}
