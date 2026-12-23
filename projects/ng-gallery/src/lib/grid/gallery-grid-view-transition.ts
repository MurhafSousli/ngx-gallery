import {
  afterNextRender,
  booleanAttribute,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  InputSignalWithTransform,
  input,
  OnDestroy,
  untracked
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { GalleryGrid } from './gallery-grid';
import { canTransition, imageReady, morphTransition, startViewTransition, whenVisible } from '../utils/view-transition';

let nextGridTransitionId: number = 0;

/** Adds thumbnail morph and reorder transitions to a gallery grid inside a gallery. */
@Directive({ selector: 'gallery-grid[viewTransition]' })
export class GalleryGridViewTransition implements OnDestroy {
  private readonly grid: GalleryGrid = inject(GalleryGrid);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly document: Document = inject(DOCUMENT);

  private readonly injector: Injector = inject(Injector);

  /** Enables morphing the clicked thumbnail into the active gallery slide. */
  readonly viewTransition: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    false,
    { transform: booleanAttribute }
  );

  /** Slides thumbnails to their new position when the active item leaves or returns to the grid. */
  readonly animateOrder: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(false, {
    transform: booleanAttribute
  });

  /** Cell names must be unique in the document, also with several grids. */
  private readonly id: number = nextGridTransitionId++;

  private rendered: boolean = false;

  private morphing: boolean = false;

  /** The latest reorder must own cleanup if transitions overlap. */
  private reorderId: number = 0;

  constructor() {
    this.grid.setTransitionHandler((index: number, cell: HTMLElement) => {
      if (!this.viewTransition()) return false;
      const lightbox = this.grid.lightbox();
      if (lightbox) {
        lightbox.showModal(index, cell);
        return true;
      }
      if (index === this.grid.active()) return false;
      void this.transitionTo(index, cell);
      return true;
    });

    afterNextRender(() => (this.rendered = true));

    effect(() => {
      const index: number | undefined = this.viewTransition() && !this.grid.lightbox() ? this.grid.active() : undefined;
      untracked(() => this.hide(index));
    });
  }

  private transitionTo(index: number, cell: HTMLElement): Promise<void> {
    const gallery: HTMLElement | null = this.host.closest('gallery');
    const slideOf = (): HTMLElement | null =>
      gallery?.querySelector(`:scope > g-slider [galleryIndex="${index}"]`) ?? null;
    const animateOrder: boolean = this.animateOrder();

    // The grid order changes within the morph, so it must not start a transition of its own.
    this.morphing = true;
    if (animateOrder) this.nameCells(true);

    return morphTransition(
      this.document,
      cell.querySelector('img') ?? cell,
      async () => {
        await this.grid.gallery.goTo({ index, behavior: 'auto' });
        // The active index settles later, the cell must leave before the new state is captured.
        this.grid.setHidden(index);
        await this.nextRender();
        if (animateOrder) this.nameCells(true);

        const slide: HTMLElement | null = await whenVisible(this.document, slideOf);
        const target: HTMLElement | null = slide?.querySelector('img') ?? slide;
        await imageReady(target);
        return target;
      },
      {
        // Navigation, counter and other slots stay above the morph, this grid stays below it.
        layers: () =>
          Array.from(gallery?.children ?? []).filter((el: Element) => el.localName !== 'g-slider' && el !== this.host),
        scope: gallery ?? undefined
      }
    ).finally(() => {
      this.morphing = false;
      if (animateOrder) this.clearCells();
    });
  }

  private hide(index: number | undefined): void {
    if (this.grid.hiddenIndex() === index) return;
    if (!this.rendered || this.morphing || !this.animateOrder() || !canTransition(this.document)) {
      this.grid.setHidden(index);
      return;
    }
    void this.reorder(index);
  }

  private async reorder(index: number | undefined): Promise<void> {
    const id: number = ++this.reorderId;
    // A transition scoped to the grid clips its cells by itself; the document needs a containing grid group.
    const contain: boolean = typeof (this.host as { startViewTransition?: unknown }).startViewTransition !== 'function';
    this.nameCells(contain);
    try {
      await startViewTransition(this.document, this.host, async () => {
        this.grid.setHidden(index);
        await this.nextRender();
        this.nameCells(contain);
      }).finished;
    } finally {
      if (id === this.reorderId) this.clearCells();
    }
  }

  private nextRender(): Promise<void> {
    return new Promise<void>((resolve: () => void) => afterNextRender(resolve, { injector: this.injector }));
  }

  /** Names visible cells only; offscreen cells would slide in from far away. */
  private nameCells(contain: boolean): void {
    this.clearCells();
    if (contain) {
      this.host.style.setProperty('view-transition-name', `g-grid-${this.id}`);
      this.host.style.setProperty('view-transition-class', 'g-grid');
      this.host.style.setProperty('view-transition-group', 'contain');
    }
    // Compare viewport-relative rectangles so scrolling and every grid layout use the same visible bounds.
    const box: DOMRect = this.host.getBoundingClientRect();
    this.host.querySelectorAll<HTMLElement>(':scope > .g-grid-item').forEach((cell: HTMLElement) => {
      const rect: DOMRect = cell.getBoundingClientRect();
      // Offscreen cells should not get snapshots; otherwise they can animate in from outside the grid viewport.
      if (rect.bottom > box.top && rect.top < box.bottom && rect.right > box.left && rect.left < box.right) {
        cell.style.setProperty('view-transition-name', `g-grid-${this.id}-${cell.dataset['index']}`);
        cell.style.setProperty('view-transition-class', 'g-grid-item');
      }
    });
  }

  private clearCells(): void {
    this.host.style.removeProperty('view-transition-name');
    this.host.style.removeProperty('view-transition-class');
    this.host.style.removeProperty('view-transition-group');
    this.host.querySelectorAll<HTMLElement>(':scope > .g-grid-item').forEach((cell: HTMLElement) => {
      cell.style.removeProperty('view-transition-name');
      cell.style.removeProperty('view-transition-class');
    });
  }

  ngOnDestroy(): void {
    this.grid.setTransitionHandler(undefined);
    this.clearCells();
  }
}
