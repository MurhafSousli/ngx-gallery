import { Component, signal, viewChild, Signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Gallery, GalleryItemData, GalleryModule, GalleryInfiniteScroll } from 'ng-gallery';
import { img1, img2, img3 } from '../tests/test-images';

function createItems(count: number): GalleryItemData[] {
  const images: string[] = [img1, img2, img3];
  return Array.from({ length: count }, (_, i: number) => ({ src: images[i % images.length] }));
}

@Component({
  imports: [GalleryModule, GalleryInfiniteScroll],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items()"
             [gap]="0"
             [itemsPerView]="itemsPerView()"
             [initialIndex]="initialIndex()"
             [loop]="loop()"
             scrollBehavior="auto"
             [infiniteScroll]="infiniteScroll()">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
      <gallery-nav/>
    </gallery>
  `
})
class InfiniteScrollTestComponent {
  items: WritableSignal<GalleryItemData[]> = signal(createItems(5));
  infiniteScroll: WritableSignal<boolean> = signal(true);
  itemsPerView: WritableSignal<number> = signal(1);
  initialIndex: WritableSignal<number> = signal(0);
  loop: WritableSignal<boolean> = signal(false);
  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('GalleryInfiniteScroll', () => {
  let fixture: ComponentFixture<InfiniteScrollTestComponent>;
  let component: InfiniteScrollTestComponent;
  let gallery: Gallery;
  let sliderEl: HTMLElement;

  function createFixture(setup?: (c: InfiniteScrollTestComponent) => void): void {
    fixture = TestBed.createComponent(InfiniteScrollTestComponent);
    component = fixture.componentInstance;
    setup?.(component);
    fixture.autoDetectChanges();
    gallery = component.gallery();
    sliderEl = fixture.nativeElement.querySelector('g-slider');
  }

  beforeEach(() => createFixture());

  it('should repeat the items in a virtual track', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    expect(sliderEl.hasAttribute('virtual')).toBe(true);
    expect(gallery.isCyclic()).toBe(true);
    expect(gallery.slotsCount()).toBe(2000);
    expect(gallery.renderedItems().length).toBeLessThan(gallery.slotsCount());
  });

  it('should start in the middle of the track', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));
    expect(gallery.activeIndex()).toBe(0);
    expect(gallery.hasPrev()).toBe(true);
    expect(gallery.hasNext()).toBe(true);
  });

  it('should start at the initial index', async () => {
    fixture.destroy();
    createFixture((c: InfiniteScrollTestComponent) => c.initialIndex.set(3));

    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(3));
    expect(gallery.activeSlot()).toBe(1003);
  });

  it('should wrap backward from the first item without loop', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));

    gallery.prev({ loop: false });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    expect(gallery.activeSlot()).toBe(999);
  });

  it('should wrap forward from the last item without loop', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    gallery.goTo({ index: 4 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    const slot: number = gallery.activeSlot();

    gallery.next({ loop: false });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(0));
    expect(gallery.activeSlot()).toBe(slot + 1);
  });

  it('should ignore loop=false for navigation buttons and repeated navigation', async () => {
    component.loop.set(false);
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));

    const prev: HTMLButtonElement = fixture.nativeElement.querySelector('.g-nav-prev');
    const next: HTMLButtonElement = fixture.nativeElement.querySelector('.g-nav-next');
    expect(prev.disabled).toBe(false);
    expect(next.disabled).toBe(false);

    await gallery.prev();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    await gallery.next();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(0));
  });

  it('should keep the same cyclic behavior when loop=true', async () => {
    component.loop.set(true);
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));

    await gallery.prev();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    await gallery.next();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(0));

    await gallery.next();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(1));
  });

  it('should navigate to the nearest slot of an index', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));

    gallery.goTo({ index: 4 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    expect(gallery.activeSlot()).toBe(999);
  });

  it('should repeat the items when the window exceeds the items count', async () => {
    fixture.destroy();
    createFixture((c: InfiniteScrollTestComponent) => {
      c.items.set(createItems(3));
      c.itemsPerView.set(2);
    });
    await vi.waitUntil(() => gallery.hasVisibleItems());

    const indexes: number[] = gallery.renderedItems().map((item) => gallery.slotToIndex(item.slot()));
    expect(indexes.filter((index: number) => index === 0).length).toBeGreaterThan(1);
  });

  it('should be disabled with a single item', async () => {
    component.items.set(createItems(1));
    await vi.waitUntil(() => gallery.hasVisibleItems());

    expect(sliderEl.hasAttribute('virtual')).toBe(false);
    expect(gallery.isCyclic()).toBe(false);
    expect(gallery.slotsCount()).toBe(1);
  });

  it('should render a plain track when disabled', async () => {
    component.infiniteScroll.set(false);
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.slotWindow()).toBeNull());

    expect(sliderEl.hasAttribute('virtual')).toBe(false);
    expect(gallery.slotsCount()).toBe(5);
    expect(gallery.renderedItems().length).toBe(5);
  });

  it('should recenter the track by whole cycles when reaching its edge', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1000));

    // Far before the first quarter of the track
    gallery.goTo({ index: 2, slot: 102 });

    // The same item is moved back to the middle of the track
    await vi.waitFor(() => expect(gallery.activeSlot()).toBe(1002));
    expect(gallery.activeIndex()).toBe(2);
    expect(gallery.getSlotItem(1002)).toBeTruthy();
  });
});
