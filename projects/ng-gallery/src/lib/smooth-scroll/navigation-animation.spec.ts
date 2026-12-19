import { Component, signal, viewChild, Signal, WritableSignal, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BezierEasingOptions, Gallery, GalleryItemData, GalleryModule, GalleryThumbs, provideGalleryOptions } from 'ng-gallery';
import { afterTimeout } from '../tests/common';
import { img1 } from '../tests/test-images';
import { SmoothScroll } from './smooth-scroll.directive';

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [style.width.px]="400"
             [style.height.px]="300"
             [items]="items"
             [gap]="0"
             [scrollDuration]="duration()"
             [scrollEase]="ease()">
      <div *galleryItemDef="let item" style="width: 100%; height: 100%"></div>
      <gallery-thumbs [itemSize]="60" [thickness]="60"
                      [scrollDuration]="thumbDuration()"
                      [scrollEase]="thumbEase()">
        <div *galleryItemDef="let item"></div>
      </gallery-thumbs>
    </gallery>
  `
})
class ScrollAnimationTestComponent {
  items: GalleryItemData[] = Array.from({ length: 20 }, () => ({ src: img1 }));
  duration: WritableSignal<number> = signal(300);
  ease: WritableSignal<BezierEasingOptions> = signal({ x1: 0.1, y1: 0.2, x2: 0.3, y2: 0.4 });
  thumbDuration: WritableSignal<string | number | undefined> = signal(undefined);
  thumbEase: WritableSignal<BezierEasingOptions | undefined> = signal(undefined);
  gallery: Signal<Gallery> = viewChild(Gallery);
}

@Component({
  imports: [GalleryModule],
  template: `
    <gallery style="width: 400px; height: 300px" [items]="items" gap="0">
      <div *galleryItemDef="let item"></div>
    </gallery>
  `
})
class DefaultScrollTestComponent {
  items: GalleryItemData[] = Array.from({ length: 3 }, () => ({ src: img1 }));
  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('Smooth navigation animation', () => {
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

  it('should use updated duration and easing for subsequent navigations', async () => {
    component.duration.set(125);
    component.ease.set({ x1: 0, y1: 0, x2: 1, y2: 1 });
    fixture.detectChanges();

    const done = gallery.goTo({ index: 1 });
    await vi.waitUntil(() => playSpy.mock.calls.length > 0);
    const timing = getAnimation().effect.getTiming();
    expect(timing.duration).toBe(125);
    expect(timing.easing).toBe('cubic-bezier(0, 0, 1, 1)');
    expect(await done).toBe(true);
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
    const timing: EffectTiming = getAnimation().effect.getTiming();
    expect(timing.duration).toBe(300);
    expect(timing.easing).toBe('cubic-bezier(0.1, 0.2, 0.3, 0.4)');
  });

  it('should use thumbnail overrides without changing the main gallery', async () => {
    component.thumbDuration.set('125');
    component.thumbEase.set({ x1: 0, y1: 0, x2: 1, y2: 1 });
    fixture.detectChanges();

    const thumbs: DebugElement = fixture.debugElement.query(By.directive(GalleryThumbs));
    const thumbsScroll: SmoothScroll = thumbs.query(By.directive(SmoothScroll)).injector.get(SmoothScroll);
    expect(await thumbsScroll.scrollToSlot(15, 'smooth')).toBe(true);
    expect(getAnimation().effect.getTiming()).toMatchObject({
      duration: 125,
      easing: 'cubic-bezier(0, 0, 1, 1)'
    });

    expect(await gallery.goTo({ index: 1, behavior: 'smooth' })).toBe(true);
    const animations = playSpy.mock.contexts as Animation[];
    expect(animations.some(animation => {
      const timing = animation.effect.getTiming();
      return timing.duration === 300 && timing.easing === 'cubic-bezier(0.1, 0.2, 0.3, 0.4)';
    })).toBe(true);
  });

  it('should independently inherit updated values when overrides are removed', async () => {
    component.thumbDuration.set(0);
    component.thumbEase.set({ x1: 0, y1: 0, x2: 1, y2: 1 });
    component.duration.set(125);
    component.ease.set({ x1: 0.42, y1: 0, x2: 1, y2: 1 });
    fixture.detectChanges();

    const thumbs: DebugElement = fixture.debugElement.query(By.directive(GalleryThumbs));
    const thumbsScroll: SmoothScroll = thumbs.query(By.directive(SmoothScroll)).injector.get(SmoothScroll);
    expect(await thumbsScroll.scrollToSlot(10, 'smooth')).toBe(true);
    expect(playSpy).not.toHaveBeenCalled();

    component.thumbDuration.set(undefined);
    fixture.detectChanges();
    expect(await thumbsScroll.scrollToSlot(15, 'smooth')).toBe(true);
    expect(getAnimation().effect.getTiming()).toMatchObject({
      duration: 125,
      easing: 'cubic-bezier(0, 0, 1, 1)'
    });

    component.thumbEase.set(undefined);
    fixture.detectChanges();
    expect(await thumbsScroll.scrollToSlot(5, 'smooth')).toBe(true);
    expect(getAnimation().effect.getTiming()).toMatchObject({
      duration: 125,
      easing: 'cubic-bezier(0.42, 0, 1, 1)'
    });
  });

  it('should cancel an active animation when the gallery is destroyed', async () => {
    const done = gallery.goTo({ index: 4 });
    await vi.waitUntil(() => playSpy.mock.calls.length > 0);
    const animation = getAnimation();
    fixture.destroy();
    expect(await done).toBe(false);
    expect(animation.playState).toBe('idle');
  });
});

describe('Smooth navigation defaults', () => {
  it('uses the global duration and easing without a directive', async () => {
    TestBed.configureTestingModule({
      providers: [provideGalleryOptions({
        scrollDuration: 125,
        scrollEase: { x1: 0, y1: 0, x2: 1, y2: 1 }
      })]
    });
    const fixture = TestBed.createComponent(DefaultScrollTestComponent);
    fixture.autoDetectChanges();
    const gallery: Gallery = fixture.componentInstance.gallery();
    await vi.waitUntil(() => gallery.hasVisibleItems());
    const playSpy = vi.spyOn(Animation.prototype, 'play');
    const done = gallery.goTo({ index: 1 });
    await vi.waitUntil(() => playSpy.mock.calls.length > 0);
    const animation: Animation = playSpy.mock.contexts[0] as Animation;
    expect(animation.effect.getTiming().duration).toBe(125);
    expect(animation.effect.getTiming().easing).toBe('cubic-bezier(0, 0, 1, 1)');
    expect(await done).toBe(true);
    vi.restoreAllMocks();
  });
});
