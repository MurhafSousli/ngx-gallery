import { Component, signal, viewChild, Signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  Gallery,
  GalleryItemData,
  GalleryModule,
  GalleryLoadMore,
  GalleryOrientation,
  GalleryVirtualScroll,
  GalleryInfiniteScroll
} from 'ng-gallery';
import { afterTimeout } from '../tests/common';
import { img1, img2, img3 } from '../tests/test-images';

function createItems(count: number): GalleryItemData[] {
  const images: string[] = [img1, img2, img3];
  return Array.from({ length: count }, (_, i: number) => ({ src: images[i % images.length] }));
}

@Component({
  imports: [GalleryModule, GalleryLoadMore],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items()"
             [gap]="0"
             [orientation]="orientation()"
             scrollBehavior="auto"
             [loadMoreThreshold]="threshold()"
             [loadMoreDisabled]="disabled()"
             (loadMore)="emitted.push($event)">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
    </gallery>
  `
})
class LoadMoreTestComponent {
  items: WritableSignal<GalleryItemData[]> = signal(createItems(10));
  threshold: WritableSignal<number> = signal(2);
  disabled: WritableSignal<boolean> = signal(false);
  orientation: WritableSignal<GalleryOrientation> = signal('horizontal');
  emitted: number[] = [];
  gallery: Signal<Gallery> = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule, GalleryLoadMore, GalleryVirtualScroll],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items"
             [gap]="0"
             scrollBehavior="auto"
             virtualScroll
             (loadMore)="emitted.push($event)">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
    </gallery>
  `
})
class LoadMoreVirtualTestComponent {
  items: GalleryItemData[] = createItems(100);
  emitted: number[] = [];
  gallery: Signal<Gallery> = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule, GalleryLoadMore, GalleryInfiniteScroll],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items"
             [gap]="0"
             scrollBehavior="auto"
             infiniteScroll
             (loadMore)="emitted.push($event)">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
    </gallery>
  `
})
class LoadMoreInfiniteTestComponent {
  items: GalleryItemData[] = createItems(5);
  emitted: number[] = [];
  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('GalleryLoadMore', () => {
  let fixture: ComponentFixture<LoadMoreTestComponent>;
  let component: LoadMoreTestComponent;
  let gallery: Gallery;

  beforeEach(async () => {
    fixture = TestBed.createComponent(LoadMoreTestComponent);
    component = fixture.componentInstance;
    fixture.autoDetectChanges();
    gallery = component.gallery();
    await vi.waitUntil(() => gallery.hasVisibleItems());
  });

  async function goTo(index: number): Promise<void> {
    await gallery.goTo({ index });
    await vi.waitFor(() => expect(gallery.lastVisibleIndex()).toBe(index));
  }

  it('should not emit before reaching the threshold', async () => {
    await goTo(6);
    await afterTimeout(50);
    expect(component.emitted).toEqual([]);
  });

  it('should emit the items count when reaching the threshold', async () => {
    await goTo(7);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));
  });

  it('should emit once while within the threshold', async () => {
    await goTo(7);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));

    await goTo(9);
    await afterTimeout(50);
    expect(component.emitted).toEqual([10]);
  });

  it('should emit again when the next page end is reached', async () => {
    await goTo(9);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));

    component.items.update((items: GalleryItemData[]) => [...items, ...createItems(5)]);
    await vi.waitFor(() => expect(gallery.itemsCount()).toBe(15));
    await afterTimeout(50);
    expect(component.emitted).toEqual([10]);

    await goTo(14);
    await vi.waitFor(() => expect(component.emitted).toEqual([10, 15]));
  });

  it('should emit again when the appended items are still within the threshold', async () => {
    component.items.set(createItems(1));
    await vi.waitFor(() => expect(component.emitted).toEqual([1]));

    component.items.set(createItems(2));
    await vi.waitFor(() => expect(component.emitted).toEqual([1, 2]));
  });

  it('should emit again after leaving and re-entering the threshold', async () => {
    await goTo(8);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));

    await goTo(0);
    await goTo(8);
    await vi.waitFor(() => expect(component.emitted).toEqual([10, 10]));
  });

  it('should respect the threshold input', async () => {
    component.threshold.set(0);
    await goTo(8);
    await afterTimeout(50);
    expect(component.emitted).toEqual([]);

    await goTo(9);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));
  });

  it('should not emit when disabled', async () => {
    component.disabled.set(true);
    await goTo(9);
    await afterTimeout(50);
    expect(component.emitted).toEqual([]);

    component.disabled.set(false);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));
  });

  it('should emit in vertical orientation', async () => {
    component.orientation.set('vertical');
    await goTo(9);
    await vi.waitFor(() => expect(component.emitted).toEqual([10]));
  });
});

describe('GalleryLoadMore with scroll addons', () => {
  it('should emit with virtual scroll', async () => {
    const fixture: ComponentFixture<LoadMoreVirtualTestComponent> = TestBed.createComponent(LoadMoreVirtualTestComponent);
    fixture.autoDetectChanges();
    const gallery: Gallery = fixture.componentInstance.gallery();
    await vi.waitUntil(() => gallery.hasVisibleItems());

    await gallery.goTo({ index: 98 });
    await vi.waitFor(() => expect(fixture.componentInstance.emitted).toEqual([100]));
  });

  it('should not emit with infinite scroll', async () => {
    const fixture: ComponentFixture<LoadMoreInfiniteTestComponent> = TestBed.createComponent(LoadMoreInfiniteTestComponent);
    fixture.autoDetectChanges();
    const gallery: Gallery = fixture.componentInstance.gallery();
    await vi.waitUntil(() => gallery.hasVisibleItems());

    await gallery.goTo({ index: 4 });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(4));
    await afterTimeout(50);
    expect(fixture.componentInstance.emitted).toEqual([]);
  });
});
