import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Component, DebugElement, signal, viewChild, Signal, WritableSignal } from '@angular/core';
import { Dir, Direction } from '@angular/cdk/bidi';
import { Gallery, GalleryItemData, GalleryModule, GalleryOrientation, GalleryVirtualScroll } from 'ng-gallery';
import { afterTimeout, TestComponent } from '../tests/common';
import { img1 } from '../tests/test-images';
import { SmoothScroll } from './smooth-scroll.directive';
import { Slider } from '../slider/slider';

@Component({
  imports: [GalleryModule, GalleryVirtualScroll, Dir],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [dir]="dir()"
             [items]="items"
             [gap]="0"
             [orientation]="orientation()"
             virtualScroll>
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
    </gallery>
  `
})
class VirtualTestComponent {
  items: GalleryItemData[] = Array.from({ length: 100 }, () => ({ src: img1 }));
  dir: WritableSignal<Direction> = signal('ltr');
  orientation: WritableSignal<GalleryOrientation> = signal('horizontal');
  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('Smooth scroll directive with virtual scroll', () => {
  it.each([
    { orientation: 'horizontal', dir: 'ltr' },
    { orientation: 'horizontal', dir: 'rtl' },
    { orientation: 'vertical', dir: 'ltr' }
  ] as const)('should smoothly scroll to an unrendered item ($orientation, $dir)', async ({ orientation, dir }) => {
    // Set before the first render, the layout is measured with a debounce after an orientation change
    const fixture: ComponentFixture<VirtualTestComponent> = TestBed.createComponent(VirtualTestComponent);
    fixture.componentInstance.orientation.set(orientation);
    fixture.componentInstance.dir.set(dir);
    fixture.autoDetectChanges();
    const gallery: Gallery = fixture.componentInstance.gallery();
    await vi.waitUntil(() => gallery.hasVisibleItems());
    expect(gallery.getSlotItem(60)).toBeUndefined();

    expect(await gallery.goTo({ index: 60, behavior: 'smooth' })).toBe(true);

    expect(gallery.getSlotItem(60)).toBeTruthy();
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(60));
  });

  describe('Rendering the target', () => {
    let fixture: ComponentFixture<VirtualTestComponent>;
    let gallery: Gallery;
    let smoothScroll: SmoothScroll;

    beforeEach(async () => {
      fixture = TestBed.createComponent(VirtualTestComponent);
      fixture.autoDetectChanges();
      gallery = fixture.componentInstance.gallery();
      smoothScroll = fixture.debugElement.query(By.directive(SmoothScroll)).injector.get(SmoothScroll);
      await vi.waitUntil(() => gallery.hasVisibleItems());
    });

    it('should render the target when the scroll ends before the window follows it', async () => {
      const getSlotItem = gallery.getSlotItem.bind(gallery);
      vi.spyOn(gallery, 'getSlotItem').mockImplementation((slot: number) => slot === 60 ? undefined : getSlotItem(slot));
      const revealSpy = vi.spyOn(gallery.slotStrategy(), 'reveal');

      await smoothScroll.scrollToSlot(60, 'smooth');
      expect(revealSpy).toHaveBeenCalledWith(60);
    });

    it('should not realign a scroll replaced before the next render', async () => {
      const first: Promise<boolean> = smoothScroll.scrollToSlot(1, 'instant');
      // Lets the first scroll complete and wait for the render, then replaces it
      await Promise.resolve();
      await Promise.resolve();
      const second: Promise<boolean> = smoothScroll.scrollToSlot(2, 'instant');

      expect(await Promise.all([first, second])).toEqual([false, true]);
      expect(gallery.slider().nativeElement.scrollLeft).toBe(800);
    });
  });
});

describe('Smooth scroll directive', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let sliderElement: HTMLElement;
  let smoothScrollDirective: SmoothScroll;
  let sliderComponent: Slider;
  let gallery: Gallery;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestComponent);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;
    gallery = component.gallery();

    const smoothScrollElement: DebugElement = fixture.debugElement.query(By.directive(SmoothScroll));
    smoothScrollDirective = smoothScrollElement.injector.get(SmoothScroll);

    sliderComponent = fixture.debugElement.query(By.directive(Slider)).componentInstance;
    sliderElement = sliderComponent.nativeElement;
  });

  function drag(): void {
    sliderElement.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, buttons: 1 }));
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 400, buttons: 1 }));
  }

  async function testSmoothScrollTo(index: number, position: number, orientation: GalleryOrientation, dir: Direction = 'ltr'): Promise<void> {
    component.orientation.set(orientation);
    component.dir.set(dir);
    await vi.waitUntil(() => gallery.hasVisibleItems());

    const scrollSpy = vi.spyOn(sliderElement, 'scrollTo');
    const done: Promise<boolean> = gallery.goTo({ index });
    fixture.detectChanges();
    expect(sliderComponent.status()).toBe('scrolling');
    // The default smooth scroll is native
    expect(scrollSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));

    expect(await done).toBe(true);
    expect(sliderComponent.status()).toBe('idle');
    expect(orientation === 'horizontal' ? sliderElement.scrollLeft : sliderElement.scrollTop).toBe(position);
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(index));
  }

  it('should create [smoothScroll] directive', async () => {
    expect(smoothScrollDirective).toBeDefined();
    expect(sliderComponent.status()).toBe('idle');
  });

  it('should scroll instantly to target item on gallery index changes', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    gallery.goTo({ index: 1, behavior: 'auto' });
    fixture.detectChanges();

    expect(sliderComponent.status()).toBe('scrolling');

    await vi.waitFor(() => {
      expect(gallery.activeIndex()).toBe(1);
    });
    expect(sliderComponent.status()).toBe('idle');
    expect(sliderElement.scrollLeft).toBe(component.width());
  });

  it('should scroll smoothly to target item on gallery index changes', async () => {
    await testSmoothScrollTo(1, component.width(), 'horizontal');
  });

  it('[RTL] should scroll smoothly to target item on gallery index changes', async () => {
    await testSmoothScrollTo(1, -component.width(), 'horizontal', 'rtl');
  });

  it('[Vertical] should scroll smoothly to target item on gallery index changes', async () => {
    await testSmoothScrollTo(1, component.height(), 'vertical');
  });

  it('should not set status signal to "idle" if another scroll is triggered before the first one is done', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    gallery.goTo({ index: 4 });
    fixture.detectChanges();
    expect(sliderComponent.status()).toBe('scrolling');

    await afterTimeout(50);
    gallery.goTo({ index: 2 });
    fixture.detectChanges();
    expect(sliderComponent.status()).toBe('scrolling');

    await vi.waitFor(() => {
      expect(gallery.activeIndex()).toBe(2);
    });
    expect(sliderComponent.status()).toBe('idle');
    expect(sliderElement.scrollLeft).toBe(component.width() * 2);
  });

  it('should cancel any ongoing scroll if user interrupted the scroll with sliding', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());

    gallery.goTo({ index: 4 });
    fixture.detectChanges();
    expect(sliderComponent.status()).toBe('scrolling');

    await afterTimeout(50);
    drag();

    fixture.detectChanges();
    expect(sliderComponent.status()).toBe('dragging');
  });

  describe('Navigation promise', () => {
    beforeEach(async () => {
      await vi.waitUntil(() => gallery.hasVisibleItems());
    });

    it('should resolve true when the smooth scroll reaches the item', async () => {
      expect(await gallery.goTo({ index: 2 })).toBe(true);
      expect(sliderComponent.status()).toBe('idle');
      expect(sliderElement.scrollLeft).toBe(component.width() * 2);
    });

    it('should resolve true when the instant scroll reaches the item', async () => {
      expect(await gallery.goTo({ index: 3, behavior: 'instant' })).toBe(true);
      expect(sliderComponent.status()).toBe('idle');
      expect(sliderElement.scrollLeft).toBe(component.width() * 3);
    });

    it('should resolve next() and prev() with true when the item is reached', async () => {
      expect(await gallery.next()).toBe(true);
      expect(sliderElement.scrollLeft).toBe(component.width());

      expect(await gallery.prev()).toBe(true);
      expect(sliderElement.scrollLeft).toBe(0);
    });

    it('should resolve false for a navigation replaced by another one', async () => {
      const first: Promise<boolean> = gallery.goTo({ index: 4 });
      await afterTimeout(50);
      const second: Promise<boolean> = gallery.goTo({ index: 1 });

      expect(await first).toBe(false);
      expect(sliderComponent.status()).toBe('scrolling');
      expect(await second).toBe(true);
      expect(sliderElement.scrollLeft).toBe(component.width());
    });

    it('should resolve false for the navigations replaced before they started', async () => {
      const first: Promise<boolean> = gallery.goTo({ index: 1 });
      const second: Promise<boolean> = gallery.goTo({ index: 4 });

      expect(await Promise.all([first, second])).toEqual([false, true]);
      expect(sliderElement.scrollLeft).toBe(component.width() * 4);
    });

    it('should resolve false for a navigation interrupted by dragging', async () => {
      const done: Promise<boolean> = gallery.goTo({ index: 4 });
      await afterTimeout(50);
      drag();

      expect(await done).toBe(false);
      expect(sliderComponent.status()).toBe('dragging');
      expect(sliderElement.scrollLeft).toBeLessThan(component.width() * 4);
    });

    it('should resolve false for an invalid index', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => { /* empty */ });
      expect(await gallery.goTo({ index: 99 })).toBe(false);
      expect(sliderComponent.status()).toBe('idle');
    });

    it('should resolve true when the gallery is not scrollable', async () => {
      component.items.set([component.items()[0]]);
      await vi.waitUntil(() => gallery.itemsCount() === 1 && gallery.hasVisibleItems());

      expect(await gallery.goTo({ index: 0 })).toBe(true);
      expect(sliderComponent.status()).toBe('idle');
    });

    it('should resolve next() and prev() with false when there are no items', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => { /* empty */ });
      component.items.set([]);
      await vi.waitUntil(() => !gallery.hasVisibleItems());

      expect(await gallery.next()).toBe(false);
      expect(await gallery.prev()).toBe(false);
      expect(errorSpy).toHaveBeenCalledWith('[NgGallery]: Unable to navigate because there is no items!');
    });

    it('should resolve false when the gallery is destroyed', async () => {
      const done: Promise<boolean> = gallery.goTo({ index: 3 });
      fixture.destroy();
      expect(await done).toBe(false);
    });
  });

  describe('scrollToSlot()', () => {
    beforeEach(async () => {
      await vi.waitUntil(() => gallery.hasVisibleItems());
    });

    it('should use the gallery scroll behavior by default', async () => {
      component.scrollBehavior.set('auto');
      fixture.detectChanges();

      const done: Promise<boolean> = smoothScrollDirective.scrollToSlot(2);
      expect(sliderElement.scrollLeft).toBe(component.width() * 2);
      expect(await done).toBe(true);
    });

    it('should scroll smoothly and resolve true when completed', async () => {
      const done: Promise<boolean> = smoothScrollDirective.scrollToSlot(2, 'smooth');
      expect(sliderComponent.status()).toBe('scrolling');
      expect(await done).toBe(true);
      expect(sliderComponent.status()).toBe('idle');
      expect(sliderElement.scrollLeft).toBe(component.width() * 2);
    });

    it('should align the target to the snap alignment', async () => {
      component.itemsPerView.set(2);
      component.snapAlign.set('start');
      await vi.waitFor(() => expect(gallery.itemsPerView()).toBe(2));

      await smoothScrollDirective.scrollToSlot(2, 'instant');
      expect(sliderElement.scrollLeft).toBe(component.width());

      component.snapAlign.set('end');
      fixture.detectChanges();
      await smoothScrollDirective.scrollToSlot(2, 'instant');
      expect(sliderElement.scrollLeft).toBe(component.width() / 2);
    });

    it('should resolve false when there is no rendered item', async () => {
      component.items.set([]);
      await vi.waitUntil(() => gallery.renderedItems().length === 0);

      expect(await smoothScrollDirective.scrollToSlot(1, 'smooth')).toBe(false);
      expect(sliderComponent.status()).toBe('idle');
    });

    it('should stop the ongoing scroll and resolve false', async () => {
      const done: Promise<boolean> = smoothScrollDirective.scrollToSlot(4, 'smooth');
      await vi.waitUntil(() => sliderElement.scrollLeft > 0);

      smoothScrollDirective.stop();
      expect(await done).toBe(false);
      expect(sliderElement.scrollLeft).toBeLessThan(component.width() * 4);
    });
  });

  it('should not scroll when the navigation follows a native scroll', async () => {
    await vi.waitUntil(() => gallery.hasVisibleItems());
    const scrollSpy = vi.spyOn(smoothScrollDirective, 'scrollToSlot');

    sliderElement.scrollTo({ left: component.width() * 2, behavior: 'instant' });
    await vi.waitFor(() => expect(gallery.navigationState().source).toBe('sync'));
    expect(scrollSpy).not.toHaveBeenCalled();
  });
});
