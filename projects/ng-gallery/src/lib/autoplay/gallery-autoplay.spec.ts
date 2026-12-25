import { Component, DebugElement, Signal, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { userEvent } from 'vitest/browser';
import { GalleryAutoplay, Gallery, GalleryInfiniteScroll, GalleryItemData, GalleryModule } from 'ng-gallery';
import { Slider } from '../slider/slider';
import { img1, img2, img3 } from '../tests/test-images';
import { afterTimeout } from '../tests/common';

@Component({
  imports: [GalleryModule, GalleryInfiniteScroll],
  template: `
    <gallery
      [loop]="loop()"
      [infiniteScroll]="infiniteScroll()"
      [itemsPerView]="itemsPerView()"
      [initialIndex]="initialIndex()"
      [autoplay]="autoplay()"
      [autoplayInterval]="autoplayInterval()"
      [autoplayScrollBehavior]="autoplayBehavior()"
      [autoplayDirection]="autoplayDirection()"
      [autoplayPause]="autoplayPause()"
      [autoplaySteps]="autoplaySteps()"
      [items]="items()"
      [style.width.px]="width()"
      [style.height.px]="height()"
      (autoplayChange)="onAutoplayChange($event)"
      (autoplayStateChange)="onAutoplayStateChange($event)"
    >
      <img *galleryItemDef="let item" galleryImage [src]="item.src" />
    </gallery>
  `
})
export class TestComponent {
  items: WritableSignal<GalleryItemData[]> = signal([{ src: img1 }, { src: img2 }, { src: img3 }]);
  width: WritableSignal<number> = signal(400);
  height: WritableSignal<number> = signal(300);
  itemsPerView: WritableSignal<number> = signal(1);
  initialIndex: WritableSignal<number> = signal(0);
  autoplay: WritableSignal<boolean> = signal(true);
  autoplayInterval: WritableSignal<number> = signal(300);
  autoplayBehavior: WritableSignal<ScrollBehavior> = signal('smooth');
  // New signals for the added inputs
  autoplayDirection: WritableSignal<'forward' | 'backward' | 'ping-pong'> = signal('forward');
  autoplayPause: WritableSignal<'hover' | 'click' | 'never'> = signal('hover');
  autoplaySteps: WritableSignal<number | 'page'> = signal('page');

  loop: WritableSignal<boolean> = signal(false);
  infiniteScroll: WritableSignal<boolean> = signal(false);
  // Captured autoplayChange events
  mode: WritableSignal<'spinner' | 'progressbar'> = signal('spinner');
  syncAutoplayChange: WritableSignal<boolean> = signal(true);
  autoplayChangeHook: (() => void) | null = null;

  gallery: Signal<Gallery> = viewChild(Gallery);

  onAutoplayChange(value: boolean): void {
    this.autoplayChangeHook?.();
    if (this.syncAutoplayChange()) this.autoplay.set(value);
  }

  onAutoplayStateChange(state: string): void {
    console.log(state);
  }
}

describe('Autoplay Directive', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let autoplayDirective: GalleryAutoplay;
  let autoplayDirectiveElement: DebugElement;
  let gallery: Gallery;

  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestComponent);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;
    gallery = component.gallery();

    element = fixture.debugElement.query(By.directive(GalleryAutoplay)).nativeElement;
    autoplayDirectiveElement = fixture.debugElement.query(By.directive(GalleryAutoplay));
    autoplayDirective = autoplayDirectiveElement.injector.get(GalleryAutoplay);

    // Wait for the gallery to be ready so the effect starts the animation
    const img = fixture.componentInstance.gallery().activeItem();
    await vi.waitUntil(() => img.state() === 'ready');
  });

  /**
   * Helper to get the current animation instance from the element
   */
  function getAutoplayAnimation(): Animation {
    return element.getAnimations().find(
      anim => !(anim instanceof CSSAnimation) // Exclude transitions/CSS animations
    );
  }

  it('should create autoplay directive', () => {
    expect(autoplayDirective).toBeTruthy();
  });

  it('should navigate to next slide automatically when enabled', async () => {
    const nextSpy = vi.spyOn(gallery, 'next');
    await vi.waitFor(() => {
      expect(nextSpy).toHaveBeenCalled();
    });
  });

  it('should stop the timer and animation when disabled', async () => {
    const nextSpy = vi.spyOn(gallery, 'next');
    const autoplayStateChangeSpy = vi.spyOn(component, 'onAutoplayStateChange');
    const autoplayChangeSpy = vi.spyOn(component, 'onAutoplayChange');

    // 1. Initial State: Autoplay is ON
    await vi.waitFor(() => {
      expect(nextSpy).toHaveBeenCalled();
    });
    nextSpy.mockClear(); // Reset spy for the next phase

    // 2. Action: Disable Autoplay
    component.autoplay.set(false);
    fixture.detectChanges();

    const anim = getAutoplayAnimation();
    expect(anim).toBeUndefined();

    // 3, Verify that the 'stopped' event was emitted
    expect(autoplayStateChangeSpy).toHaveBeenCalledWith('stopped');
    expect(autoplayChangeSpy).not.toHaveBeenCalled();

    // 4. Final check: Ensure the 'next' function isn't called again
    await afterTimeout(autoplayDirective.autoplayInterval() + 100);
    expect(nextSpy).not.toHaveBeenCalled();
  });

  it('should expose play and stop commands and synchronize their autoplay value', async () => {
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplay.set(false);
    component.autoplayPause.set('never');
    component.autoplayInterval.set(5000);
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.autoplay()).toBe(false));

    autoplayDirective.play();
    await vi.waitFor(() => {
      expect(component.autoplay()).toBe(true);
      expect(stateSpy).toHaveBeenCalledWith('playing');
      expect(getAutoplayAnimation()).toBeTruthy();
    });

    const activeIndex = gallery.activeIndex();
    autoplayDirective.stop();
    await vi.waitFor(() => {
      expect(component.autoplay()).toBe(false);
      expect(stateSpy).toHaveBeenCalledWith('stopped');
      expect(getAutoplayAnimation()).toBeUndefined();
    });
    expect(gallery.activeIndex()).toBe(activeIndex);
  });

  it('should pause and resume the current timer without resetting its progress', async () => {
    component.autoplayPause.set('never');
    component.autoplayInterval.set(5000);
    fixture.detectChanges();
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeTruthy());

    const animation: Animation = getAutoplayAnimation();
    await vi.waitFor(() => expect(Number(animation.currentTime)).toBeGreaterThan(0));

    autoplayDirective.pause();
    await vi.waitFor(() => expect(animation.playState).toBe('paused'));
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const pausedAt: number = Number(animation.currentTime);
    await afterTimeout(50);
    expect(Number(animation.currentTime)).toBe(pausedAt);

    autoplayDirective.play();
    await vi.waitFor(() => expect(animation.playState).toBe('running'));
    expect(Number(animation.currentTime)).toBeGreaterThanOrEqual(pausedAt);
  });

  it('should let external autoplay input changes override imperative commands', async () => {
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.syncAutoplayChange.set(false);
    autoplayDirective.stop();
    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('stopped'));
    expect(component.autoplay()).toBe(true);

    component.autoplay.set(false);
    fixture.detectChanges();
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeUndefined());

    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => {
      expect(stateSpy).toHaveBeenCalledWith('playing');
      expect(getAutoplayAnimation()).toBeTruthy();
    });
  });

  it('should restart at the configured initial index and resume autoplay', async () => {
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplay.set(false);
    component.initialIndex.set(1);
    component.autoplayInterval.set(5000);
    component.autoplayPause.set('never');
    fixture.detectChanges();
    await gallery.goTo({ index: 2, behavior: 'auto' });
    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeTruthy());

    autoplayDirective.stop();
    await vi.waitFor(() => expect(component.autoplay()).toBe(false));
    const restarted: boolean = await autoplayDirective.restart();

    expect(restarted).toBe(true);
    await vi.waitFor(() => {
      expect(gallery.activeIndex()).toBe(1);
      expect(component.autoplay()).toBe(true);
      expect(stateSpy).toHaveBeenCalledWith('playing');
      expect(getAutoplayAnimation()).toBeTruthy();
    });
  });

  it('should restart without navigating when already at the configured initial index', async () => {
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplay.set(false);
    component.initialIndex.set(1);
    component.autoplayInterval.set(5000);
    component.autoplayPause.set('never');
    fixture.detectChanges();
    await gallery.goTo({ index: 1, behavior: 'auto' });
    await vi.waitFor(() => expect(gallery.activeIndex()).toBe(1));
    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeTruthy());
    const goToSpy = vi.spyOn(gallery, 'goTo');

    const restarted: boolean = await autoplayDirective.restart();

    expect(restarted).toBe(true);
    expect(goToSpy).not.toHaveBeenCalled();
    await vi.waitFor(() => {
      expect(component.autoplay()).toBe(true);
      expect(stateSpy).toHaveBeenCalledWith('playing');
      expect(getAutoplayAnimation()).toBeTruthy();
    });
  });

  it('should pause animation when mouse enters and resume when it leaves', async () => {
    const autoplayStateChangeSpy = vi.spyOn(component, 'onAutoplayStateChange');
    // Ensure pause-mode is hover
    component.autoplayPause.set('hover');
    fixture.detectChanges();

    // 1. Hover the element
    await userEvent.hover(element);

    // 2. Poll for the status, capturing the *current* animation state on every tick
    await vi.waitFor(() => {
      const anim = getAutoplayAnimation();
      expect(anim).toBeTruthy();
      expect(anim!.playState).toBe('paused');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('paused');
    });

    // 3. Leave the element
    await userEvent.unhover(element);

    // 4. Poll for resumption
    await vi.waitFor(() => {
      const anim = getAutoplayAnimation();
      expect(anim).toBeTruthy();
      expect(anim!.playState).toBe('running');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('playing');
    });
  });

  it('should pause on pointerdown and resume on pointerup', async () => {
    const autoplayStateChangeSpy = vi.spyOn(component, 'onAutoplayStateChange');
    // Ensure pause-mode is hover
    component.autoplayPause.set('click');
    fixture.detectChanges();
    // 1. Simulate Pointer Down
    element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    // Use async waitFor to let the animation engine catch up with the paused status
    await vi.waitFor(() => {
      const anim = getAutoplayAnimation();
      expect(anim?.playState).toBe('paused');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('paused');
    });

    // 2. Simulate Pointer Up
    element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    await vi.waitFor(() => {
      const anim = getAutoplayAnimation();
      expect(anim?.playState).toBe('running');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('playing');
    });
  });

  it('should handle complex interaction: hover then click', async () => {
    const autoplayStateChangeSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplayPause.set('hover');
    fixture.detectChanges();

    const anim: Animation = getAutoplayAnimation();

    // 1. Hover
    await userEvent.hover(element);
    await vi.waitFor(() => {
      expect(anim?.playState).toBe('paused');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('paused');
    });

    // 2. Pointer Down (using native dispatch as userEvent might not have a "hold" for pointer)
    element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    // 3. Unhover while holding
    await userEvent.unhover(element);

    // Should STILL be paused because pointer is down
    expect(anim?.playState).toBe('paused');

    // 4. Release
    element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    // Should finally resume
    await vi.waitFor(() => {
      expect(anim?.playState).toBe('running');
      expect(autoplayStateChangeSpy).toHaveBeenCalledWith('playing');
    });
  });

  it('should visually freeze the progress variable during pause', async () => {
    // 1. Set the long interval
    component.autoplayInterval.set(2000);

    const getProgress = () => {
      const value = getComputedStyle(element).getPropertyValue('--g-progress').trim();
      return parseFloat(value) || 0;
    };

    // 2. Wait for a FRESH animation to start (must be > 0 and < 0.3)
    // This ensures we aren't looking at a '1' from a previous test
    await vi.waitFor(
      () => {
        const p = getProgress();
        if (p >= 0.5) throw new Error('Waiting for old animation to clear...');
        return p > 0.01;
      },
      { timeout: 4000 }
    );

    // 3. Pause
    element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    const anim: Animation = getAutoplayAnimation();
    await vi.waitFor(() => expect(anim?.playState).toBe('paused'));

    const progressAtPause = getProgress();

    // 4. Verify it stays frozen
    await afterTimeout(150);
    expect(getProgress()).toBe(progressAtPause);

    // 5. Resume
    element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    // 6. Wait for the browser to render at least two more frames
    // We use a slightly longer timeout and a more relaxed check
    await vi.waitFor(
      () => {
        const current = getProgress();
        // In a 2000ms animation, we need to wait long enough for
        // the change to be detectable via getComputedStyle
        if (current <= progressAtPause) {
          throw new Error(`Still stuck at ${current}. Animation state: ${anim?.playState}`);
        }
        return true;
      },
      { timeout: 2000, interval: 50 }
    );

    expect(getProgress()).toBeGreaterThan(progressAtPause);
  });

  it('should wait for visible items to finish loading before starting the timer', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    const activeItem = gallery.activeItem();
    activeItem.state.set('loading');
    component.autoplayInterval.set(60);
    component.autoplayPause.set('never');
    component.autoplay.set(true);
    fixture.detectChanges();

    await afterTimeout(120);
    expect(getAutoplayAnimation()).toBeUndefined();

    activeItem.state.set('ready');
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeTruthy());
  });

  it('should not restart progress while the slider is being dragged', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.autoplayPause.set('never');
    component.autoplayInterval.set(5000);
    component.autoplay.set(true);
    fixture.detectChanges();

    const slider = element.querySelector<HTMLElement>('.g-slider')!;
    await vi.waitFor(() => expect(getAutoplayAnimation()).toBeTruthy());
    const animation = getAutoplayAnimation();
    await vi.waitFor(() => expect(animation.currentTime).toBeGreaterThan(100));
    const timeBeforeDrag = animation.currentTime as number;
    slider.dispatchEvent(new MouseEvent('mousedown', { clientX: 300, clientY: 150, buttons: 1, bubbles: true }));
    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 250, clientY: 150, buttons: 1, bubbles: true }));

    await vi.waitFor(() => expect(slider.getAttribute('status')).toBe('dragging'));
    await afterTimeout(100);

    expect(gallery.activeIndex()).toBe(0);
    expect(getAutoplayAnimation()).toBe(animation);
    expect(animation.currentTime).toBeGreaterThan(timeBeforeDrag);

    document.dispatchEvent(new MouseEvent('mouseup', { clientX: 250, clientY: 150, bubbles: true }));
  });

  it('should end if the timer finishes while a drag reaches the finite boundary', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.autoplayInterval.set(5000);
    component.autoplayPause.set('never');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    const autoplayChangeSpy = vi.spyOn(component, 'onAutoplayChange');
    component.autoplay.set(true);
    fixture.detectChanges();

    const animation = getAutoplayAnimation();
    const slider = fixture.debugElement.query(By.directive(Slider)).componentInstance as Slider;
    slider.dragging.set(true);
    fixture.detectChanges();
    slider.nativeElement.scrollLeft = slider.nativeElement.scrollWidth - slider.nativeElement.clientWidth;
    slider.nativeElement.dispatchEvent(new Event('scroll'));

    await vi.waitFor(() => {
      expect(gallery.lastVisibleIndex()).toBe(2);
      expect(gallery.hasNext()).toBe(false);
    });
    expect(gallery.activeIndex()).toBe(0);
    component.autoplayChangeHook = () => animation.onfinish?.call(animation, {} as AnimationPlaybackEvent);
    animation.finish();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'));
    expect(autoplayChangeSpy.mock.calls.filter(([value]) => value === false)).toHaveLength(1);
    expect(component.autoplay()).toBe(false);
  });

  it('should not navigate if visible items disappear before the timer finishes', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.autoplayInterval.set(5000);
    component.autoplayPause.set('never');
    const nextSpy = vi.spyOn(gallery, 'next');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => expect(getAutoplayAnimation()?.currentTime).toBeGreaterThan(100));
    const animation = getAutoplayAnimation();
    vi.spyOn(gallery, 'hasVisibleItems').mockReturnValue(false);
    animation.onfinish?.call(animation, {} as AnimationPlaybackEvent);

    expect(nextSpy).not.toHaveBeenCalled();
    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should clean up animation and listeners on destroy', () => {
    const anim: Animation = getAutoplayAnimation();
    const cancelSpy = vi.spyOn(anim!, 'cancel');

    fixture.destroy();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should emit ended immediately on arrival at the final forward slide', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.autoplayDirection.set('forward');
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    const autoplayChangeSpy = vi.spyOn(component, 'onAutoplayChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'), { timeout: 2000 });
    expect(autoplayChangeSpy).toHaveBeenCalledExactlyOnceWith(false);
    expect(component.autoplay()).toBe(false);
    expect(gallery.lastVisibleIndex()).toBe(2);
    expect(gallery.hasNext()).toBe(false);
    expect(getAutoplayAnimation()).toBeUndefined();
    expect(getComputedStyle(element).getPropertyValue('--g-progress').trim()).toBe('1');
    expect(stateSpy.mock.calls.filter(([state]) => state === 'ended')).toHaveLength(1);
    await afterTimeout(120);
    expect(stateSpy.mock.calls.filter(([state]) => state === 'ended')).toHaveLength(1);
  });

  it('should ignore a duplicate finish callback after ending', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    const autoplayChangeSpy = vi.spyOn(component, 'onAutoplayChange');

    component.autoplay.set(true);
    fixture.detectChanges();
    const firstTimer = getAutoplayAnimation();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'), { timeout: 2000 });
    firstTimer.onfinish?.call(firstTimer, {} as AnimationPlaybackEvent);
    await afterTimeout(20);

    expect(stateSpy.mock.calls.filter(([state]) => state === 'ended')).toHaveLength(1);
    expect(autoplayChangeSpy.mock.calls.filter(([value]) => value === false)).toHaveLength(1);
  });

  it('should stay ended when the user navigates after autoplay completes', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.syncAutoplayChange.set(false);
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'), { timeout: 2000 });
    expect(component.autoplay()).toBe(true);
    await gallery.goTo({ index: 1, behavior: 'auto' });
    await afterTimeout(120);

    expect(gallery.activeIndex()).toBe(1);
    expect(component.autoplay()).toBe(true);
    expect(stateSpy.mock.calls.at(-1)?.[0]).toBe('ended');
    expect(getAutoplayAnimation()).toBeUndefined();
  });

  it('should emit ended immediately on arrival at the first backward slide', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 2, behavior: 'auto' });
    component.autoplayDirection.set('backward');
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'), { timeout: 2000 });
    expect(gallery.firstVisibleIndex()).toBe(0);
    expect(gallery.hasPrev()).toBe(false);
    expect(getAutoplayAnimation()).toBeUndefined();
    expect(getComputedStyle(element).getPropertyValue('--g-progress').trim()).toBe('1');
  });

  it('should end immediately for a single-item finite gallery', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    component.items.set([{ src: img1 }]);
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    await vi.waitUntil(() => gallery.itemsCount() === 1 && gallery.activeItem().state() === 'ready');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(stateSpy).toHaveBeenCalledWith('ended'), { timeout: 2000 });
    expect(gallery.activeIndex()).toBe(0);
    expect(getAutoplayAnimation()).toBeUndefined();
  });

  it('should wait for items instead of ending when the gallery is empty', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    component.items.set([]);
    component.autoplayInterval.set(60);
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();
    await afterTimeout(120);

    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should keep looping without emitting ended when loop is enabled', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    await gallery.goTo({ index: 0, behavior: 'auto' });
    component.loop.set(true);
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    const nextSpy = vi.spyOn(gallery, 'next');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(nextSpy).toHaveBeenCalledTimes(4), { timeout: 2000 });
    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should ping-pong when autoplayDirection is ping-pong', async () => {
    // Ensure autoplay is reset so spies capture the subsequent activity
    component.autoplay.set(false);
    fixture.detectChanges();

    // Speed up the interval to make the test faster
    component.autoplayInterval.set(80);
    component.autoplayDirection.set('ping-pong');

    const nextSpy = vi.spyOn(gallery, 'next');
    const prevSpy = vi.spyOn(gallery, 'prev');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    // Enable autoplay after spies are attached
    component.autoplay.set(true);
    fixture.detectChanges();

    // Wait until next have been called twice
    await vi.waitFor(
      () => {
        expect(nextSpy).toHaveBeenCalledTimes(2);
      },
      { timeout: 2000 }
    );
    // Wait until prev have been called twice
    await vi.waitFor(
      () => {
        expect(prevSpy).toHaveBeenCalledTimes(2);
      },
      { timeout: 2000 }
    );

    // Reset spies and ensure they are called again
    nextSpy.mockClear();
    await vi.waitFor(
      () => {
        expect(nextSpy).toHaveBeenCalledOnce();
      },
      { timeout: 1000 }
    );
    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should keep ping-pong timing on a single item in both directions', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    component.items.set([{ src: img1 }]);
    component.autoplayDirection.set('ping-pong');
    component.autoplayPause.set('never');
    component.autoplayBehavior.set('auto');
    component.autoplayInterval.set(60);
    await vi.waitUntil(() => gallery.itemsCount() === 1 && gallery.activeItem().state() === 'ready');

    const prevSpy = vi.spyOn(gallery, 'prev');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');
    component.autoplay.set(true);
    fixture.detectChanges();
    await afterTimeout(100);
    expect(getAutoplayAnimation()).toBeTruthy();
    expect(prevSpy).not.toHaveBeenCalled();
    expect(stateSpy).not.toHaveBeenCalledWith('ended');

    component.items.set([{ src: img1 }, { src: img2 }, { src: img3 }]);
    await vi.waitUntil(() => gallery.itemsCount() === 3);
    await vi.waitFor(() => expect(prevSpy).toHaveBeenCalled(), { timeout: 2000 });
    await vi.waitUntil(() => gallery.activeIndex() === 1);

    component.items.set([{ src: img1 }]);
    await vi.waitUntil(() => gallery.itemsCount() === 1 && gallery.activeItem().state() === 'ready');
    await afterTimeout(100);

    expect(getAutoplayAnimation()).toBeTruthy();
    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should keep autoplay running without ending for active infinite scroll', async () => {
    component.autoplay.set(false);
    fixture.detectChanges();
    component.infiniteScroll.set(true);
    component.autoplaySteps.set(1);
    component.autoplayBehavior.set('auto');
    component.autoplayPause.set('never');
    component.autoplayInterval.set(60);
    await vi.waitUntil(() => gallery.isCyclic());
    const nextSpy = vi.spyOn(gallery, 'next');
    const stateSpy = vi.spyOn(component, 'onAutoplayStateChange');

    component.autoplay.set(true);
    fixture.detectChanges();

    await vi.waitFor(() => expect(nextSpy).toHaveBeenCalledTimes(3), { timeout: 2000 });
    expect(stateSpy).not.toHaveBeenCalledWith('ended');
  });

  it('should navigate when direction is forward or backward', async () => {
    // Reset autoplay so spies capture later activity
    component.autoplay.set(false);
    fixture.detectChanges();

    // Forward
    component.autoplayInterval.set(80);
    component.autoplayDirection.set('forward');
    const nextSpy = vi.spyOn(gallery, 'next');
    const prevSpy = vi.spyOn(gallery, 'prev');
    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => expect(nextSpy).toHaveBeenCalled(), { timeout: 2000 });
    expect(prevSpy).not.toHaveBeenCalled();

    // Now test backward
    nextSpy.mockClear();
    prevSpy.mockClear();
    component.autoplay.set(false);
    fixture.detectChanges();

    await gallery.goTo({ index: 2, behavior: 'auto' });
    component.autoplayDirection.set('backward');
    component.autoplay.set(true);
    fixture.detectChanges();
    await vi.waitFor(() => expect(prevSpy).toHaveBeenCalled(), { timeout: 2000 });
    expect(nextSpy).not.toHaveBeenCalled();
  });
});
