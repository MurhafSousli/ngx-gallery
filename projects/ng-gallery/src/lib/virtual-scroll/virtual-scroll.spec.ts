import { Component, signal, viewChild, Signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dir, Direction } from '@angular/cdk/bidi';
import {
  Gallery,
  GalleryItemData,
  GalleryModule,
  GalleryOrientation,
  GalleryVirtualScroll,
  GalleryInfiniteScroll
} from 'ng-gallery';
import { img1, img2, img3 } from '../tests/test-images';

function createItems(count: number): GalleryItemData[] {
  const images: string[] = [img1, img2, img3];
  return Array.from({ length: count }, (_, i: number) => ({ src: images[i % images.length] }));
}

@Component({
  imports: [GalleryModule, GalleryVirtualScroll, Dir],
  template: `
    <gallery
      [style.width.px]="400"
      [style.height.px]="300"
      [dir]="dir()"
      [items]="items()"
      [gap]="0"
      [orientation]="orientation()"
      [initialIndex]="initialIndex()"
      scrollBehavior="auto"
      [virtualScroll]="virtualScroll()"
    >
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
    </gallery>
  `
})
class VirtualScrollTestComponent {
  items: WritableSignal<GalleryItemData[]> = signal(createItems(100));
  virtualScroll: WritableSignal<boolean> = signal(true);
  initialIndex: WritableSignal<number> = signal(0);
  dir: WritableSignal<Direction> = signal('ltr');
  orientation: WritableSignal<GalleryOrientation> = signal('horizontal');
  gallery: Signal<Gallery> = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule, GalleryVirtualScroll, GalleryInfiniteScroll],
  template: `
    <gallery [items]="items" virtualScroll infiniteScroll>
      <div *galleryItemDef="let item"></div>
    </gallery>
  `
})
class BothAddonsTestComponent {
  items: GalleryItemData[] = createItems(10);
}

describe('GalleryVirtualScroll', () => {
  let fixture: ComponentFixture<VirtualScrollTestComponent>;
  let component: VirtualScrollTestComponent;
  let gallery: Gallery;
  let sliderEl: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(VirtualScrollTestComponent);
    component = fixture.componentInstance;
    fixture.autoDetectChanges();
    gallery = component.gallery();
    sliderEl = fixture.nativeElement.querySelector('g-slider');
  });

  it('should render only a window of the items', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    expect(sliderEl.hasAttribute('virtual')).toBe(true);
    expect(gallery.renderedItems().length).toBeGreaterThan(0);
    expect(gallery.renderedItems().length).toBeLessThan(100);
    expect(gallery.getSlotItem(0)).toBeTruthy();
    expect(gallery.getSlotItem(99)).toBeUndefined();
  });

  it('should keep one slot per item', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    expect(gallery.slotsCount()).toBe(100);
    expect(gallery.isCyclic()).toBe(false);
    expect(gallery.activeIndex()).toBe(0);
    expect(gallery.hasPrev()).toBe(false);
    expect(gallery.hasNext()).toBe(true);
  });

  it('should render all items when disabled', async () => {
    component.virtualScroll.set(false);
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.renderedItems().length).toBe(100));

    expect(sliderEl.hasAttribute('virtual')).toBe(false);
    expect(gallery.slotWindow()).toBeNull();
  });

  it('should render the window around the initial index', async () => {
    fixture.destroy();
    fixture = TestBed.createComponent(VirtualScrollTestComponent);
    component = fixture.componentInstance;
    component.initialIndex.set(50);
    fixture.autoDetectChanges();
    gallery = component.gallery();

    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(50));
    expect(gallery.getSlotItem(50)).toBeTruthy();
    expect(gallery.getSlotItem(0)).toBeUndefined();
  });

  it('should render the target item when navigating outside the window', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    gallery.goTo({ index: 80 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(80));

    expect(gallery.getSlotItem(80)).toBeTruthy();
    expect(gallery.getSlotItem(0)).toBeUndefined();

    gallery.goTo({ index: 0 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(0));
    expect(gallery.getSlotItem(0)).toBeTruthy();
  });

  it('should navigate to the last item', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    gallery.goTo({ index: 99 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(99));
    await vi.waitFor(() => expect(gallery.hasNext()).toBe(false));
    expect(gallery.hasPrev()).toBe(true);
  });

  describe('smooth navigation outside the window', () => {
    let scrollSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(async () => {
      await vi.waitUntil(() => gallery.hasVisibleItems());
      scrollSpy = vi.spyOn(sliderEl, 'scrollTo');
    });

    it('should jump to one viewport before the target, then scroll smoothly', async () => {
      expect(await gallery.goTo({ index: 80, behavior: 'smooth' })).toBe(true);
      expect(gallery.activeIndex()).toBe(80);
      expect(scrollSpy.mock.calls[0]).toEqual([{ left: 79 * 400, top: 0, behavior: 'instant' }]);
      expect(
        scrollSpy.mock.calls.some(
          ([position]: [ScrollToOptions]) =>
            position.left > 79 * 400 && position.left < 80 * 400 && position.behavior === 'instant'
        )
      ).toBe(true);
      expect(sliderEl.scrollLeft).toBe(80 * 400);
    });

    it('should jump to one viewport after the target when navigating backward', async () => {
      await gallery.goTo({ index: 80 });
      scrollSpy.mockClear();

      expect(await gallery.goTo({ index: 0, behavior: 'smooth' })).toBe(true);
      expect(gallery.activeIndex()).toBe(0);
      expect(scrollSpy.mock.calls[0]).toEqual([{ left: 400, top: 0, behavior: 'instant' }]);
      expect(
        scrollSpy.mock.calls.some(
          ([position]: [ScrollToOptions]) => position.left > 0 && position.left < 400 && position.behavior === 'instant'
        )
      ).toBe(true);
      expect(sliderEl.scrollLeft).toBe(0);
    });

    it('should resolve false when replaced during the jump', async () => {
      sliderEl.addEventListener('scroll', () => gallery.goTo({ index: 1 }), { once: true });

      expect(await gallery.goTo({ index: 80, behavior: 'smooth' })).toBe(false);
      await vi.waitFor(() => expect(gallery.activeIndex()).toBe(1));
      expect(scrollSpy).toHaveBeenCalledWith({ left: 79 * 400, top: 0, behavior: 'instant' });
    });
  });

  /** Mimics a momentum scroll, scroll-snap would pull an instant jump into the unrendered padding back to a rendered item */
  async function nativeScroll(options: ScrollToOptions): Promise<void> {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    sliderEl.style.scrollSnapType = 'none';
    sliderEl.scrollTo({ ...options, behavior: 'instant' });
    await vi.waitFor(() => expect(gallery.getSlotItem(40)).toBeTruthy());
    sliderEl.style.scrollSnapType = '';
  }

  it('should follow the native scroll position', async () => {
    await nativeScroll({ left: 40 * 400 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(40));
    expect(gallery.getSlotItem(0)).toBeUndefined();
  });

  it('should follow the native scroll position in RTL', async () => {
    component.dir.set('rtl');
    await nativeScroll({ left: -40 * 400 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(40));
    expect(gallery.getSlotItem(0)).toBeUndefined();
  });

  it('should follow the native scroll position in vertical orientation', async () => {
    component.orientation.set('vertical');
    await nativeScroll({ top: 40 * 300 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(40));
    expect(gallery.getSlotItem(0)).toBeUndefined();
  });

  it('should clamp the window when the items shrink', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    gallery.goTo({ index: 80 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(80));

    component.items.set(createItems(5));
    await vi.waitFor(() => expect(gallery.slotsCount()).toBe(5));
    await vi.waitFor(() => expect(gallery.hasVisibleItems()).toBe(true));

    const window = gallery.slotWindow();
    expect(window.end).toBeLessThanOrEqual(5);
    expect(window.start).toBeLessThan(window.end);
  });

  it('should clear the window when the items are removed', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    component.items.set([]);
    await vi.waitFor(() => expect(gallery.slotWindow()).toBeNull());
    expect(gallery.renderedItems().length).toBe(0);
  });

  it('should release the slot strategy on destroy', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    expect(gallery.slotStrategy()).not.toBeNull();

    fixture.destroy();
    expect(gallery.slotStrategy()).toBeNull();
  });
});

describe('GalleryVirtualScroll with GalleryInfiniteScroll', () => {
  it('should warn when both scroll addons are used', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {
      /* empty */
    });
    const fixture: ComponentFixture<BothAddonsTestComponent> = TestBed.createComponent(BothAddonsTestComponent);
    fixture.detectChanges();

    expect(warnSpy).toHaveBeenCalledWith(
      '[NgGallery]: Only one scroll addon can be used per gallery, infinite scroll is already virtual.'
    );
    warnSpy.mockRestore();
  });
});
