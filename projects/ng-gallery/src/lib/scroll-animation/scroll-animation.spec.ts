import { Component, signal, viewChild, Signal, WritableSignal, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BezierEasingOptions, Gallery, GalleryItemData, GalleryModule, GalleryScrollAnimation, GalleryThumbs } from 'ng-gallery';
import { afterTimeout } from '../tests/common';
import { img1 } from '../tests/test-images';
import { SmoothScroll } from '../smooth-scroll/smooth-scroll.directive';

@Component({
  imports: [GalleryModule, GalleryScrollAnimation],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items"
             [gap]="0"
             [scrollAnimation]="enabled()"
             [scrollDuration]="duration()"
             [scrollEase]="ease()">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
      <gallery-thumbs [itemSize]="60" [thickness]="60">
        <div *galleryItemDef="let item"></div>
      </gallery-thumbs>
    </gallery>
  `
})
class ScrollAnimationTestComponent {
  items: GalleryItemData[] = Array.from({ length: 20 }, () => ({ src: img1 }));
  enabled: WritableSignal<boolean> = signal(true);
  duration: WritableSignal<number> = signal(300);
  ease: WritableSignal<BezierEasingOptions> = signal({ x1: 0.1, y1: 0.2, x2: 0.3, y2: 0.4 });
  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('GalleryScrollAnimation', () => {
  let fixture: ComponentFixture<ScrollAnimationTestComponent>;
  let component: ScrollAnimationTestComponent;
  let gallery: Gallery;
  let sliderElement: HTMLElement;
  let playSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ScrollAnimationTestComponent);
    component = fixture.componentInstance;
    fixture.autoDetectChanges();
    gallery = component.gallery();
    sliderElement = gallery.slider().nativeElement;
    await vi.waitUntil(() => gallery.hasVisibleItems());
    playSpy = vi.spyOn(Animation.prototype, 'play');
  });

  afterEach(() => vi.restoreAllMocks());

  function getAnimation(): Animation {
    return playSpy.mock.contexts.at(-1) as Animation;
  }

  it('should animate the smooth scroll with the duration and easing', async () => {
    const scrollSpy = vi.spyOn(sliderElement, 'scrollTo');
    const done: Promise<boolean> = gallery.goTo({ index: 2, behavior: 'smooth' });
    await vi.waitUntil(() => playSpy.mock.calls.length > 0);

    const timing: EffectTiming = getAnimation().effect.getTiming();
    expect(timing.duration).toBe(300);
    expect(timing.easing).toBe('cubic-bezier(0.1, 0.2, 0.3, 0.4)');
    expect(scrollSpy).not.toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));

    expect(await done).toBe(true);
    expect(sliderElement.scrollLeft).toBe(800);
  });

  it('should scroll instantly with a zero duration', async () => {
    component.duration.set(0);
    fixture.detectChanges();

    expect(await gallery.goTo({ index: 2, behavior: 'smooth' })).toBe(true);
    expect(playSpy).not.toHaveBeenCalled();
    expect(sliderElement.scrollLeft).toBe(800);
  });

  it('should use the native smooth scroll when disabled', async () => {
    component.enabled.set(false);
    fixture.detectChanges();
    const scrollSpy = vi.spyOn(sliderElement, 'scrollTo');

    expect(await gallery.goTo({ index: 2, behavior: 'smooth' })).toBe(true);
    expect(playSpy).not.toHaveBeenCalled();
    expect(scrollSpy).toHaveBeenCalledWith({ left: 800, top: 0, behavior: 'smooth' });
  });

  it('should resolve false when the animation is interrupted by dragging', async () => {
    const done: Promise<boolean> = gallery.goTo({ index: 4, behavior: 'smooth' });
    await afterTimeout(50);

    sliderElement.dispatchEvent(new MouseEvent('mousedown', { clientX: 500, buttons: 1 }));
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 400, buttons: 1 }));

    expect(await done).toBe(false);
    expect(sliderElement.scrollLeft).toBeLessThan(1600);
  });

  it('should apply to the thumbnails', async () => {
    const thumbs: DebugElement = fixture.debugElement.query(By.directive(GalleryThumbs));
    const thumbsSmoothScroll: SmoothScroll = thumbs.query(By.directive(SmoothScroll)).injector.get(SmoothScroll);

    expect(await thumbsSmoothScroll.scrollToSlot(15, 'smooth')).toBe(true);
    expect(playSpy).toHaveBeenCalled();
  });
});
