import {
  Directive,
  inject,
  effect,
  untracked,
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  ElementRef,
  Injector
} from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryRef } from '../gallery-ref';
import { ScrollAnimator } from './animate-scroll';
import { getAlignedScrollPosition, isScrolledTo, jumpTo } from './scroll-position';
import { ScrollTarget, ScrollPosition } from './smooth-scroll.model';
import { NavigationTarget, GallerySlotStrategy } from '../models/slider.model';
import { SliderContext } from '../slider/slider.token';
import { ResizeSensorContext } from '../resize-sensor/resize-sensor.token';
import { SliderItem } from '../slider-item/slider-item';

@Directive({ selector: '[smoothScroll]' })
export class SmoothScroll {
  private readonly dir: Directionality = inject(Directionality);

  private readonly galleryRef: GalleryRef = inject(GalleryRef);

  private readonly nativeElement: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;

  private readonly slider: SliderContext = inject(SliderContext, { self: true });

  private readonly resizeSensor: ResizeSensorContext = inject(ResizeSensorContext, { self: true });

  private readonly injector: Injector = inject(Injector);

  private readonly animator: ScrollAnimator = new ScrollAnimator(this.nativeElement);

  private scrollTaskCount: number = 0;

  private revealCount: number = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.animator.stop());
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
      // 'sync' follows a native scroll (touch) that already happened, it replaces the pending navigations
      if (state.source === 'init' || state.source === 'sync') {
        untracked(() => this.galleryRef.settleNavigation(state, false));
        return;
      }
      // All items are in view, there is nothing to scroll
      if (!this.resizeSensor.isScrollable()) {
        untracked(() => this.galleryRef.settleNavigation(state, true));
        return;
      }

      const behavior: ScrollBehavior = state.behavior || this.galleryRef.scrollBehavior();

      untracked(() => {
        this.scrollToSlot(this.galleryRef.resolveSlot(state), behavior).then((reached: boolean) =>
          this.galleryRef.settleNavigation(state, reached)
        );
      });
    });
  }

  /**
   * Scrolls to a track slot.
   * Resolves `true` when the slot is reached, `false` when the scroll is stopped or replaced by another one.
   */
  scrollToSlot(slot: number, behavior: ScrollBehavior = this.galleryRef.scrollBehavior()): Promise<boolean> {
    const smooth: boolean = behavior === 'smooth';

    // An unrendered slot is rendered first: an instant jump would be snapped back to a rendered item,
    // and a smooth scroll would pass over unrendered slots faster than they are rendered
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (strategy && !this.galleryRef.getSlotItem(slot)) {
      const requestId: number = ++this.revealCount;
      strategy.reveal(slot);
      return new Promise<boolean>((resolve: (value: boolean | Promise<boolean>) => void) => {
        afterNextRender(
          {
            write: () => {
              if (requestId !== this.revealCount) return resolve(false);
              const ready: Promise<void> = smooth ? this.jumpNear(slot) : Promise.resolve();
              resolve(ready.then(() => requestId === this.revealCount && this.scrollToSlotElement(slot, smooth)));
            }
          },
          { injector: this.injector }
        );
      });
    }
    this.revealCount++;
    return this.scrollToSlotElement(slot, smooth);
  }

  /**
   * Stops the ongoing smooth scroll
   */
  stop(): void {
    this.animator.stop();
  }

  private async scrollToSlotElement(slot: number, smooth: boolean): Promise<boolean> {
    const target: ScrollTarget | undefined = this.getScrollTarget(slot);
    if (!target) return false;

    // Tracks the latest request, an interrupted scroll must not reset the status of the next one
    const taskId: number = ++this.scrollTaskCount;
    this.slider.scrolling.set(true);

    const position: ScrollPosition = this.getAlignedPosition(target);
    const reached: boolean = await (smooth
      ? this.animator.scrollTo(position, this.galleryRef.scrollDuration(), this.galleryRef.scrollEase())
      : this.jumpTo(position));

    if (taskId !== this.scrollTaskCount) return false;

    // Render the target before scroll-snap is re-enabled, otherwise it snaps to the nearest rendered item
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (strategy && !this.galleryRef.getSlotItem(slot)) {
      strategy.reveal(slot);
    }
    this.slider.scrolling.set(false);
    if (strategy) {
      await new Promise<void>((resolve: () => void) => {
        afterNextRender(
          {
            write: () => {
              this.realign(slot, taskId);
              resolve();
            }
          },
          { injector: this.injector }
        );
      });
    }
    // The realignment can be replaced too
    return reached && taskId === this.scrollTaskCount;
  }

  private jumpTo(position: ScrollPosition): Promise<boolean> {
    this.animator.stop();
    jumpTo(this.nativeElement, position);
    return Promise.resolve(true);
  }

  /** Jumps to one viewport before the slot, so only the last viewport is scrolled smoothly */
  private jumpNear(slot: number): Promise<void> {
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (!target) return Promise.resolve();
    const { scrollLeft, scrollTop, clientWidth, clientHeight } = this.nativeElement;
    const { left, top } = this.getAlignedPosition(target.nativeElement);
    const near = (from: number, to: number, size: number): number => {
      return Math.abs(to - from) > size ? to - Math.sign(to - from) * size : from;
    };
    const position: ScrollPosition = {
      left: near(scrollLeft, left, clientWidth),
      top: near(scrollTop, top, clientHeight)
    };
    this.animator.stop();
    if (isScrolledTo(this.nativeElement, position)) return Promise.resolve();

    // Otherwise the jump is synced as a user scroll, which replaces the navigation
    this.slider.scrolling.set(true);
    jumpTo(this.nativeElement, position);
    if (!('onscrollend' in HTMLElement.prototype)) return Promise.resolve();
    // The jump fires a `scrollend` too, it would end the smooth scroll that follows
    return new Promise<void>((resolve: () => void) => {
      this.nativeElement.addEventListener('scrollend', () => resolve(), { once: true });
    });
  }

  /** WebKit may re-snap to another rendered item once scroll-snap is re-enabled, it is moved back to the target */
  private realign(slot: number, taskId: number): void {
    if (taskId !== this.scrollTaskCount || this.slider.status() !== 'idle') return;
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (!target) return;
    jumpTo(this.nativeElement, this.getAlignedPosition(target.nativeElement));
  }

  private getAlignedPosition(target: ScrollTarget): ScrollPosition {
    return getAlignedScrollPosition(
      this.nativeElement,
      target,
      this.galleryRef.snapAlign(),
      this.dir.valueSignal() === 'rtl'
    );
  }

  private getScrollTarget(slot: number): ScrollTarget | undefined {
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (target) return target.nativeElement;

    // A slot outside the virtual window is not rendered, all slots share the same size so it is placed from a rendered one
    const reference: SliderItem | undefined =
      this.galleryRef.getSlotItem(this.galleryRef.anchorSlot()) ?? this.galleryRef.renderedItems()[0];
    if (!reference) return undefined;

    const el: HTMLElement = reference.nativeElement;
    const isHorizontal: boolean = this.galleryRef.orientation() === 'horizontal';
    const rect: DOMRect = el.getBoundingClientRect();
    const distance: number =
      (slot - reference.slot()) * ((isHorizontal ? rect.width : rect.height) + this.galleryRef.gap());
    const direction: number = isHorizontal && this.dir.valueSignal() === 'rtl' ? -1 : 1;
    return {
      offsetLeft: el.offsetLeft + (isHorizontal ? distance * direction : 0),
      offsetTop: el.offsetTop + (isHorizontal ? 0 : distance),
      offsetWidth: el.offsetWidth,
      offsetHeight: el.offsetHeight
    };
  }
}
