import { Component, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Gallery, GalleryInfiniteScroll, GalleryItemData, GalleryModule } from 'ng-gallery';
import { IntersectionSensor } from '../observers/intersection-sensor';
import { GalleryThumbAnimation } from './gallery-thumb-animation';

@Component({
  imports: [GalleryModule, GalleryInfiniteScroll],
  template: `
    <gallery [items]="items" [infiniteScroll]="infiniteScroll()" itemSize="100" itemsPerView="1">
      <div *galleryItemDef="let item">{{ item.src }}</div>
      @if (showThumbs()) {
        <gallery-thumbs>
          <button *galleryItemDef="let item; index as index" galleryThumbAnimation [attr.data-index]="index">
            {{ item.src }}
          </button>
        </gallery-thumbs>
      }
    </gallery>
  `
})
class TestHost {
  readonly items: GalleryItemData[] = [{ src: 'one' }, { src: 'two' }, { src: 'three' }];
  readonly showThumbs = signal(true);
  readonly infiniteScroll = signal(false);
  readonly gallery = viewChild.required(Gallery);
}

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [items]="items">
      <div *galleryItemDef="let item">{{ item.src }}</div>
      <gallery-thumbs>
        <button *galleryItemDef="let item">{{ item.src }}</button>
      </gallery-thumbs>
    </gallery>
  `
})
class PlainGalleryHost {
  readonly items: GalleryItemData[] = [{ src: 'one' }];
}

describe('GalleryThumbAnimation directive', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHost);
    fixture.autoDetectChanges();
  });

  it('does not scope or style thumbnails without the opt-in', () => {
    const plainFixture: ComponentFixture<PlainGalleryHost> = TestBed.createComponent(PlainGalleryHost);
    plainFixture.detectChanges();

    const galleryDebug = plainFixture.debugElement.query(By.directive(Gallery));
    expect(galleryDebug.injector.get(GalleryThumbAnimation, null)).toBeNull();
    const gallery: HTMLElement = plainFixture.nativeElement.querySelector('gallery');
    const thumb: HTMLElement = gallery.querySelector('gallery-thumbs button')!;
    expect(gallery.style.getPropertyValue('timeline-scope')).toBe('--g-gallery-scroll-timeline');
    expect(thumb.style.getPropertyValue('--g-thumb-animation-timeline')).toBe('');
    expect(thumb.hasAttribute('thumbAnimation')).toBe(false);
  });

  it('links each thumb to its matching main item timeline and animation defaults', () => {
    const gallery: HTMLElement = fixture.nativeElement.querySelector('gallery');
    const mainItems: HTMLElement[] = Array.from(gallery.querySelector('g-slider')!.querySelectorAll('.g-slider-item'));
    const thumbItems: HTMLElement[] = Array.from(gallery.querySelectorAll('gallery-thumbs button'));

    expect(gallery.style.getPropertyValue('timeline-scope')).toBe(
      '--g-gallery-scroll-timeline, --g-gallery-slot-0, --g-gallery-slot-1, --g-gallery-slot-2'
    );
    expect(mainItems.map(item => item.style.getPropertyValue('view-timeline-name'))).toEqual([
      '--g-item-animation-timeline, --g-gallery-slot-0',
      '--g-item-animation-timeline, --g-gallery-slot-1',
      '--g-item-animation-timeline, --g-gallery-slot-2'
    ]);
    expect(thumbItems.map(thumb => thumb.style.getPropertyValue('--g-thumb-animation-timeline'))).toEqual([
      '--g-gallery-slot-0',
      '--g-gallery-slot-1',
      '--g-gallery-slot-2'
    ]);
    expect(thumbItems.map(thumb => thumb.hasAttribute('thumbAnimation'))).toEqual([true, true, true]);
  });

  it('links infinite-scroll thumbs to the nearest repeated main-item slots', async () => {
    fixture.componentInstance.infiniteScroll.set(true);
    fixture.detectChanges();

    const gallery: Gallery = fixture.componentInstance.gallery();
    await vi.waitUntil(() => gallery.isCyclic() && gallery.hasVisibleItems());

    const galleryElement: HTMLElement = fixture.nativeElement.querySelector('gallery');
    const mainItems: HTMLElement[] = Array.from(
      galleryElement.querySelector('g-slider')!.querySelectorAll('.g-slider-item')
    );
    const thumbs: HTMLElement[] = Array.from(galleryElement.querySelectorAll('gallery-thumbs button'));
    const slots: number[] = mainItems.map(item => Number(item.getAttribute('gallerySlot')));
    const indices: number[] = mainItems.map(item => Number(item.getAttribute('galleryIndex')));
    const linkedSlots: number[] = thumbs.map((_, index) => gallery.indexToSlot(index, gallery.anchorSlot()));
    const linkedItems: HTMLElement[] = mainItems.filter(item =>
      linkedSlots.includes(Number(item.getAttribute('gallerySlot')))
    );

    expect(gallery.isCyclic()).toBe(true);
    expect(new Set(indices).size).toBeLessThan(indices.length);
    expect(new Set(slots).size).toBe(slots.length);
    expect(galleryElement.style.getPropertyValue('timeline-scope')).toBe(
      [
        '--g-gallery-scroll-timeline',
        ...linkedSlots.sort((left, right) => left - right).map(slot => `--g-gallery-slot-${slot}`)
      ].join(', ')
    );
    expect(linkedItems.map(item => item.style.getPropertyValue('view-timeline-name'))).toEqual(
      linkedSlots
        .sort((left, right) => left - right)
        .map(slot => `--g-item-animation-timeline, --g-gallery-slot-${slot}`)
    );
    expect(thumbs.map(thumb => thumb.style.getPropertyValue('--g-thumb-animation-timeline'))).toEqual(
      thumbs.map((_, index) => `--g-gallery-slot-${gallery.indexToSlot(index, gallery.anchorSlot())}`)
    );

    const firstThumbTimeline: string = thumbs[0].style.getPropertyValue('--g-thumb-animation-timeline');
    const sensor: IntersectionSensor = fixture.debugElement
      .query(By.directive(IntersectionSensor))
      .injector.get(IntersectionSensor);
    (sensor.anchorIndex as WritableSignal<number>).set(gallery.anchorSlot() + gallery.itemsCount());
    fixture.detectChanges();
    const nextOccurrence: string = `--g-gallery-slot-${gallery.indexToSlot(0, gallery.anchorSlot())}`;
    await vi.waitFor(() =>
      expect(thumbs[0].style.getPropertyValue('--g-thumb-animation-timeline')).toBe(nextOccurrence)
    );
    expect(nextOccurrence).not.toBe(firstThumbTimeline);
  });

  it('removes exported names when the linked thumbnails are destroyed', () => {
    const gallery: HTMLElement = fixture.nativeElement.querySelector('gallery');
    const mainItems: HTMLElement[] = Array.from(gallery.querySelector('g-slider')!.querySelectorAll('.g-slider-item'));

    fixture.componentInstance.showThumbs.set(false);
    fixture.detectChanges();

    expect(getComputedStyle(gallery).getPropertyValue('timeline-scope')).toBe('--g-gallery-scroll-timeline');
    expect(mainItems.map(item => item.style.getPropertyValue('view-timeline-name'))).toEqual([
      '--g-item-animation-timeline, --g-gallery-slot-0',
      '--g-item-animation-timeline, --g-gallery-slot-1',
      '--g-item-animation-timeline, --g-gallery-slot-2'
    ]);
  });
});
