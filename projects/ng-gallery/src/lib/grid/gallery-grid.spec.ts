import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, viewChild, WritableSignal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Gallery, GalleryGrid, GalleryGridItem, GalleryGridLayout, GalleryModule } from 'ng-gallery';
import { img1, img2, img3 } from '../tests/test-images';

const ITEMS: GalleryGridItem[] = [
  { src: img1, thumb: img2, alt: 'one', width: 300, height: 200 },
  { src: img2, alt: 'two' },
  { src: img3, alt: 'three', width: 100, height: 200 }
];

@Component({
  imports: [GalleryModule],
  template: `
    <gallery-grid
      [items]="items"
      [layout]="layout()"
      [size]="size()"
      [gap]="gap()"
      [aspectRatio]="aspectRatio()"
      [columns]="columns()"
      (itemClick)="clicked.push($event)"
    >
      @if (customTemplate()) {
        <span *galleryGridItemDef="let item; let i = index; let count = count" class="custom"
          >{{ i + 1 }}/{{ count }}</span
        >
      }
    </gallery-grid>
  `
})
class StandaloneComponent {
  items: GalleryGridItem[] = ITEMS;
  clicked: number[] = [];
  layout: WritableSignal<GalleryGridLayout> = signal<GalleryGridLayout>('fixed');
  size: WritableSignal<number | string> = signal<number | string>(null);
  gap: WritableSignal<number> = signal<number>(null);
  aspectRatio: WritableSignal<number> = signal<number>(null);
  columns: WritableSignal<number> = signal<number>(null);
  customTemplate: WritableSignal<boolean> = signal(false);
}

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [items]="items">
      <img *galleryItemDef="let item" galleryImage [src]="item.src" />
      <gallery-grid gallerySlot="start" (itemClick)="clicked.push($event)" />
    </gallery>
  `
})
class InGalleryComponent {
  items: GalleryGridItem[] = ITEMS;
  clicked: number[] = [];
  gallery = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [items]="items">
      <img *galleryItemDef="let item" galleryImage [src]="item.src" />
      <gallery-grid
        gallerySlot="start"
        [lightbox]="lightbox"
        [viewTransition]="viewTransition()"
        (itemClick)="clicked.push($event)"
      />
    </gallery>
  `
})
class InGalleryWithLightboxComponent {
  items: GalleryGridItem[] = ITEMS;
  clicked: number[] = [];
  lightbox = { showModal: vi.fn() };
  viewTransition: WritableSignal<boolean> = signal(false);
  gallery = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [items]="items">
      <img *galleryItemDef="let item" galleryImage [src]="item.src" />
      <gallery-grid gallerySlot="start" viewTransition [animateOrder]="animateOrder()" />
    </gallery>
  `
})
class ViewTransitionComponent {
  items: GalleryGridItem[] = ITEMS;
  animateOrder: WritableSignal<boolean> = signal(true);
  gallery = viewChild(Gallery);
}

describe('GalleryGrid', () => {
  const cells = (el: HTMLElement): HTMLElement[] => Array.from(el.querySelectorAll('.g-grid-item'));

  describe('standalone', () => {
    let fixture: ComponentFixture<StandaloneComponent>;
    let component: StandaloneComponent;
    let gridEl: HTMLElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(StandaloneComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      gridEl = fixture.debugElement.query(By.directive(GalleryGrid)).nativeElement;
    });

    it('should render a thumbnail button with an image for every item, preferring the thumb', () => {
      const images = cells(gridEl).map((cell: HTMLElement) => cell.querySelector('button > img'));
      expect(images.length).toBe(3);
      expect(images[0].getAttribute('src')).toBe(img2);
      expect(images[1].getAttribute('src')).toBe(img2);
      expect(images[2].getAttribute('alt')).toBe('three');
    });

    it('should render the custom thumbnail template with its context', () => {
      component.customTemplate.set(true);
      fixture.detectChanges();

      const texts = cells(gridEl).map((cell: HTMLElement) => cell.querySelector('.custom')?.textContent);
      expect(texts).toEqual(['1/3', '2/3', '3/3']);
      expect(gridEl.querySelector('img')).toBeNull();
      expect(gridEl.querySelector('button')).toBeNull();
    });

    it('should emit the index of the clicked item', () => {
      cells(gridEl)[2].querySelector('button').click();
      cells(gridEl)[0].querySelector('button').click();
      expect(component.clicked).toEqual([2, 0]);
    });

    it('should emit when a custom thumbnail element is clicked', () => {
      component.customTemplate.set(true);
      fixture.detectChanges();

      (cells(gridEl)[1].querySelector('.custom') as HTMLElement).click();
      expect(component.clicked).toEqual([1]);
    });

    it('should not mark any item as active', () => {
      expect(gridEl.querySelector('.g-grid-item-active')).toBeNull();
      expect(gridEl.querySelector('[aria-current]')).toBeNull();
    });

    it('should bind the inputs to private CSS variables only when set', () => {
      expect(gridEl.style.getPropertyValue('--_input-size')).toBe('');

      component.size.set('120');
      component.gap.set(12);
      component.aspectRatio.set(1.5);
      component.columns.set(2);
      fixture.detectChanges();

      expect(gridEl.style.getPropertyValue('--_input-size')).toBe('120px');
      expect(gridEl.style.getPropertyValue('--_input-gap')).toBe('12px');
      expect(gridEl.style.getPropertyValue('--_input-aspect-ratio')).toBe('1.5');
      expect(gridEl.style.getPropertyValue('--_input-columns')).toBe('2');
    });

    it('should let the public CSS variables override the inputs', () => {
      component.size.set(120);
      fixture.detectChanges();
      gridEl.style.setProperty('--g-grid-size', '80px');

      expect(getComputedStyle(gridEl).gridTemplateColumns.split(' ')[0]).toBe('80px');
    });

    it('should set the item ratio only in fixed-height and masonry layouts', () => {
      expect(cells(gridEl)[0].style.getPropertyValue('--_ratio')).toBe('');

      component.layout.set('fixed-height');
      fixture.detectChanges();

      expect(gridEl).toHaveClass('g-grid-fixed-height');
      expect(cells(gridEl)[0].style.getPropertyValue('--_ratio')).toBe('1.5');
      expect(cells(gridEl)[2].style.getPropertyValue('--_ratio')).toBe('0.5');

      component.layout.set('masonry');
      fixture.detectChanges();

      expect(gridEl).toHaveClass('g-grid-masonry');
      expect(gridEl).not.toHaveClass('g-grid-fixed-height');
      expect(cells(gridEl)[2].style.getPropertyValue('--_ratio')).toBe('0.5');
    });

    it('should measure the ratio from the loaded image when the item has no dimensions', () => {
      component.layout.set('fixed-height');
      fixture.detectChanges();
      // Fallback until the image loads
      expect(cells(gridEl)[1].style.getPropertyValue('--_ratio')).toBe('1.5');

      const img: HTMLImageElement = cells(gridEl)[1].querySelector('img');
      Object.defineProperty(img, 'naturalWidth', { value: 400 });
      Object.defineProperty(img, 'naturalHeight', { value: 100 });
      img.dispatchEvent(new Event('load'));
      fixture.detectChanges();

      expect(cells(gridEl)[1].style.getPropertyValue('--_ratio')).toBe('4');
    });
  });

  describe('inside a gallery', () => {
    let fixture: ComponentFixture<InGalleryComponent>;
    let component: InGalleryComponent;
    let gridEl: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(InGalleryComponent);
      component = fixture.componentInstance;
      fixture.autoDetectChanges();
      gridEl = fixture.debugElement.query(By.directive(GalleryGrid)).nativeElement;
      await fixture.whenStable();
    });

    it('should default to the gallery items', () => {
      expect(cells(gridEl).length).toBe(3);
    });

    it('should navigate the gallery and emit when a thumbnail is clicked', () => {
      const goTo = vi.spyOn(component.gallery(), 'goTo');
      cells(gridEl)[2].querySelector('button').click();

      expect(goTo).toHaveBeenCalledWith({ index: 2 });
      expect(component.clicked).toEqual([2]);
    });

    it('should mark the active item of the gallery', async () => {
      await vi.waitFor(() => expect(cells(gridEl)[0]).toHaveClass('g-grid-item-active'));
      expect(cells(gridEl)[0].querySelector('button')).toHaveAttribute('aria-current', 'true');

      await component.gallery().goTo({ index: 2, behavior: 'auto' });
      fixture.detectChanges();

      await vi.waitFor(() => expect(cells(gridEl)[2]).toHaveClass('g-grid-item-active'));
      expect(cells(gridEl)[0]).not.toHaveClass('g-grid-item-active');
      expect(cells(gridEl)[0].querySelector('button')).not.toHaveAttribute('aria-current');
    });
  });

  describe('with a lightbox input', () => {
    let fixture: ComponentFixture<InGalleryWithLightboxComponent>;
    let component: InGalleryWithLightboxComponent;
    let gridEl: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(InGalleryWithLightboxComponent);
      component = fixture.componentInstance;
      fixture.autoDetectChanges();
      gridEl = fixture.debugElement.query(By.directive(GalleryGrid)).nativeElement;
      await fixture.whenStable();
    });

    it('should open the lightbox at the clicked index instead of navigating the parent gallery', () => {
      const goTo = vi.spyOn(component.gallery(), 'goTo');
      cells(gridEl)[2].querySelector('button').click();

      expect(component.lightbox.showModal).toHaveBeenCalledExactlyOnceWith(2);
      expect(goTo).not.toHaveBeenCalled();
      expect(component.clicked).toEqual([2]);
    });

    it('should pass the clicked grid cell as the morph origin when viewTransition is enabled', () => {
      component.viewTransition.set(true);
      fixture.detectChanges();
      expect(cells(gridEl)).toHaveLength(3);
      const cell = gridEl.querySelector<HTMLElement>('[data-index="2"]');
      const goTo = vi.spyOn(component.gallery(), 'goTo');

      cell.querySelector('button').click();

      expect(component.lightbox.showModal).toHaveBeenCalledExactlyOnceWith(2, cell);
      expect(goTo).not.toHaveBeenCalled();
    });
  });

  describe('inside a gallery with viewTransition', () => {
    let fixture: ComponentFixture<ViewTransitionComponent>;
    let component: ViewTransitionComponent;
    let gridEl: HTMLElement;
    let startViewTransition: ReturnType<typeof vi.spyOn>;
    let startScopedTransition: ReturnType<typeof vi.fn>;
    const elementProto = Element.prototype as unknown as { startViewTransition?: unknown };
    const nativeScopedTransition: unknown = elementProto.startViewTransition;

    beforeEach(async () => {
      const mockTransition = (update: () => Promise<void>) => {
        const finished: Promise<void> = Promise.resolve().then(update);
        return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
      };
      startViewTransition = vi
        .spyOn(document, 'startViewTransition')
        .mockImplementation(mockTransition as unknown as typeof document.startViewTransition);
      // Chromium supports element-scoped transitions, the grid scopes its transitions to the gallery
      startScopedTransition = vi.fn(mockTransition);
      elementProto.startViewTransition = startScopedTransition;

      fixture = TestBed.createComponent(ViewTransitionComponent);
      component = fixture.componentInstance;
      fixture.autoDetectChanges();
      gridEl = fixture.debugElement.query(By.directive(GalleryGrid)).nativeElement;
      await fixture.whenStable();
    });

    afterEach(() => {
      vi.restoreAllMocks();
      if (nativeScopedTransition) {
        elementProto.startViewTransition = nativeScopedTransition;
      } else {
        delete elementProto.startViewTransition;
      }
    });

    const indexes = (): string[] => cells(gridEl).map((cell: HTMLElement) => cell.dataset['index']);

    it('should remove the active item from the grid', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));
    });

    it('should not morph when the active item is selected', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));
      const grid = fixture.debugElement.query(By.directive(GalleryGrid)).componentInstance as GalleryGrid;
      grid.setHidden(undefined);
      fixture.detectChanges();
      const goTo = vi.spyOn(component.gallery(), 'goTo').mockResolvedValue(false);

      gridEl.querySelector<HTMLElement>('[data-index="0"] button').click();

      expect(startScopedTransition).not.toHaveBeenCalled();
      expect(goTo).toHaveBeenCalledWith({ index: 0 });
    });

    it('should render the reordered grid before completing its transition', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));

      await component.gallery().goTo({ index: 2, behavior: 'auto' });
      await vi.waitFor(() => expect(startScopedTransition).toHaveBeenCalledOnce());

      const transition = startScopedTransition.mock.results[0].value;
      await transition.finished;
      expect(indexes()).toEqual(['0', '1']);
    });

    it('should navigate in a view transition and swap the active item', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));
      const goTo = vi.spyOn(component.gallery(), 'goTo');

      cells(gridEl)[1].querySelector('button').click();

      expect(startScopedTransition).toHaveBeenCalledOnce();
      expect(startScopedTransition.mock.contexts[0]).toBe(gridEl.closest('gallery'));
      expect(startViewTransition).not.toHaveBeenCalled();
      await vi.waitFor(() => expect(goTo).toHaveBeenCalledWith({ index: 2, behavior: 'auto' }));
      await vi.waitFor(() => expect(indexes()).toEqual(['0', '1']));
    });

    it('should morph a custom cell without animating grid order', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));
      component.animateOrder.set(false);
      fixture.detectChanges();

      const cell = gridEl.querySelector<HTMLElement>('[data-index="2"]');
      cell.querySelector('img').remove();
      cell.querySelector('button').click();

      await vi.waitFor(() => expect(startScopedTransition).toHaveBeenCalledOnce());
      await startScopedTransition.mock.results[0].value.finished;

      expect(indexes()).toEqual(['0', '1']);
      expect(cell.style.getPropertyValue('view-transition-name')).toBe('');
    });

    it('should not leave a view transition name behind', async () => {
      await vi.waitFor(() => expect(indexes()).toEqual(['1', '2']));
      cells(gridEl)[0].querySelector('button').click();

      await vi.waitFor(() => expect(indexes()).toEqual(['0', '2']));
      await vi.waitFor(() =>
        expect(fixture.nativeElement.querySelectorAll('[style*="view-transition-name"]').length).toBe(0)
      );
    });
  });
});
