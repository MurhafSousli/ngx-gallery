import { Directive, inject, effect, untracked, afterNextRender, afterRenderEffect, ElementRef, Injector } from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryRef } from '../gallery-ref';
import { ScrollAnimator, getAlignedScrollPosition } from './animate-scroll';
import { ScrollPosition, ScrollTarget } from './smooth-scroll.model';
import { NavigationTarget, GallerySlotStrategy } from '../models/slider.model';
import { SliderContext } from '../slider/slider.token';
import { ResizeSensorContext } from '../resize-sensor/resize-sensor.token';
import { SliderItem } from '../slider-item/slider-item';

@Directive({
  selector: '[smoothScroll]'
})
export class SmoothScroll {

  private readonly dir: Directionality = inject(Directionality);

  private readonly galleryRef: GalleryRef = inject(GalleryRef);

  private readonly nativeElement: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;

  private readonly slider: SliderContext = inject(SliderContext, { self: true });

  private readonly resizeSensor: ResizeSensorContext = inject(ResizeSensorContext, { self: true });

  private readonly injector: Injector = inject(Injector);

  private readonly animator: ScrollAnimator = new ScrollAnimator(this.nativeElement);

  private scrollTaskCount: number = 0;

  constructor() {
    // The normal effect doesn't work with the initial index, because it runs before the right conditions are met
    afterRenderEffect({
      read: () => {
        const state: NavigationTarget = this.galleryRef.navigationState();
        if (state.source !== 'init' || !this.resizeSensor.isScrollable()) return;
        // Untracked, otherwise the anchor and window changes of the first scroll re-run the initial scroll
        untracked(() => this.scrollToSlot(this.galleryRef.resolveSlot(state), 'instant'));
      }
    });

    /**
     *  Do NOT use afterNextRender here.
     *  It introduces a render frame where neither mouseSliding nor smoothScrolling
     *  is true, re-enabling scroll-snap and causing jumpy navigation.
     *  `effect()` must run before render to keep snap disabled.
     */
    effect(() => {
      const state: NavigationTarget = this.galleryRef.navigationState();
      // 'sync' follows a native scroll (touch) that already happened
      if (state.source === 'init' || state.source === 'sync' || !this.resizeSensor.isScrollable()) {
        untracked(() => this.galleryRef.settleNavigation(state));
        return;
      }

      const behavior: ScrollBehavior = state.behavior || this.galleryRef.scrollBehavior();

      untracked(() => {
        this.scrollToSlot(this.galleryRef.resolveSlot(state), behavior)
          .then(() => this.galleryRef.settleNavigation(state));
      });
    });
  }

  /**
   * Scrolls to a track slot, resolves when the scroll is completed or interrupted
   */
  scrollToSlot(slot: number, behavior: ScrollBehavior = this.galleryRef.scrollBehavior()): Promise<void> {
    const duration: number = behavior === 'smooth' ? this.galleryRef.scrollDuration() : 0;

    // An instant jump would be snapped back to a rendered item, so the target slot is rendered first
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (!duration && strategy && !this.galleryRef.getSlotItem(slot)) {
      strategy.reveal(slot);
      return new Promise<void>((resolve: (value: Promise<void>) => void) => {
        afterNextRender({ write: () => resolve(this.scrollToSlotElement(slot, duration)) }, { injector: this.injector });
      });
    }
    return this.scrollToSlotElement(slot, duration);
  }

  /**
   * Stops the ongoing scroll animation
   */
  stop(): void {
    this.animator.stop();
  }

  private async scrollToSlotElement(slot: number, duration: number): Promise<void> {
    const target: ScrollTarget | undefined = this.getScrollTarget(slot);
    if (!target) return;

    // Tracks the latest request, an interrupted scroll must not reset the status of the next one
    const taskId: number = ++this.scrollTaskCount;
    this.slider.scrolling.set(true);

    await this.animator.scrollTo(this.getAlignedPosition(target), duration, this.galleryRef.scrollEase());

    if (taskId !== this.scrollTaskCount) return;

    // Render the target before scroll-snap is re-enabled, otherwise it snaps to the nearest rendered item
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (strategy && !this.galleryRef.getSlotItem(slot)) {
      strategy.reveal(slot);
    }
    this.slider.scrolling.set(false);
    if (strategy) {
      await new Promise<void>((resolve: () => void) => {
        afterNextRender({
          write: () => {
            this.realign(slot, taskId);
            resolve();
          }
        }, { injector: this.injector });
      });
    }
  }

  /** WebKit may re-snap to another rendered item once scroll-snap is re-enabled, it is moved back to the target */
  private realign(slot: number, taskId: number): void {
    if (taskId !== this.scrollTaskCount || this.slider.status() !== 'idle') return;
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (!target) return;
    this.animator.scrollTo(this.getAlignedPosition(target.nativeElement), 0, this.galleryRef.scrollEase());
  }

  private getAlignedPosition(target: ScrollTarget): ScrollPosition {
    return getAlignedScrollPosition(this.nativeElement, target, this.galleryRef.snapAlign(), this.dir.valueSignal() === 'rtl');
  }

  private getScrollTarget(slot: number): ScrollTarget | undefined {
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (target) return target.nativeElement;

    // A slot outside the virtual window is not rendered, all slots share the same size so it is placed from a rendered one
    const reference: SliderItem | undefined = this.galleryRef.getSlotItem(this.galleryRef.anchorSlot()) ?? this.galleryRef.renderedItems()[0];
    if (!reference) return undefined;

    const el: HTMLElement = reference.nativeElement;
    const isHorizontal: boolean = this.galleryRef.orientation() === 'horizontal';
    const rect: DOMRect = el.getBoundingClientRect();
    const distance: number = (slot - reference.slot()) * ((isHorizontal ? rect.width : rect.height) + this.galleryRef.gap());
    const direction: number = isHorizontal && this.dir.valueSignal() === 'rtl' ? -1 : 1;
    return {
      offsetLeft: el.offsetLeft + (isHorizontal ? distance * direction : 0),
      offsetTop: el.offsetTop + (isHorizontal ? 0 : distance),
      offsetWidth: el.offsetWidth,
      offsetHeight: el.offsetHeight
    };
  }
}
