import { Directive, inject, effect, untracked, afterNextRender, afterRenderEffect, ElementRef, Injector } from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryRef } from '../gallery-ref';
import { NativeScrollEngine } from './native-scroll';
import { getAlignedScrollPosition, jumpTo } from './scroll-position';
import {
  ScrollTarget,
  ScrollPosition,
  GalleryScrollEngine,
  GALLERY_SCROLL_ENGINE,
  GalleryScrollEngineFactory
} from './smooth-scroll.model';
import { NavigationTarget, GallerySlotStrategy } from '../models/slider.model';
import { SliderContext } from '../slider/slider.token';
import { ResizeSensorContext } from '../resize-sensor/resize-sensor.token';
import { SliderItem } from '../slider-item/slider-item';

const nativeScrollEngineFactory: GalleryScrollEngineFactory = {
  createScrollEngine: (el: HTMLElement) => new NativeScrollEngine(el)
};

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

  private readonly engine: GalleryScrollEngine = (inject(GALLERY_SCROLL_ENGINE, { optional: true }) ?? nativeScrollEngineFactory)
    .createScrollEngine(this.nativeElement);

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
        this.scrollToSlot(this.galleryRef.resolveSlot(state), behavior)
          .then((reached: boolean) => this.galleryRef.settleNavigation(state, reached));
      });
    });
  }

  /**
   * Scrolls to a track slot.
   * Resolves `true` when the slot is reached, `false` when the scroll is stopped or replaced by another one.
   */
  scrollToSlot(slot: number, behavior: ScrollBehavior = this.galleryRef.scrollBehavior()): Promise<boolean> {
    const smooth: boolean = behavior === 'smooth';

    // An instant jump would be snapped back to a rendered item, so the target slot is rendered first
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (!smooth && strategy && !this.galleryRef.getSlotItem(slot)) {
      strategy.reveal(slot);
      return new Promise<boolean>((resolve: (value: Promise<boolean>) => void) => {
        afterNextRender({ write: () => resolve(this.scrollToSlotElement(slot, smooth)) }, { injector: this.injector });
      });
    }
    return this.scrollToSlotElement(slot, smooth);
  }

  /**
   * Stops the ongoing smooth scroll
   */
  stop(): void {
    this.engine.stop();
  }

  private async scrollToSlotElement(slot: number, smooth: boolean): Promise<boolean> {
    const target: ScrollTarget | undefined = this.getScrollTarget(slot);
    if (!target) return false;

    // Tracks the latest request, an interrupted scroll must not reset the status of the next one
    const taskId: number = ++this.scrollTaskCount;
    this.slider.scrolling.set(true);

    const position: ScrollPosition = this.getAlignedPosition(target);
    const reached: boolean = await (smooth ? this.engine.scrollTo(position) : this.jumpTo(position));

    if (taskId !== this.scrollTaskCount) return false;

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
    // The realignment can be replaced too
    return reached && taskId === this.scrollTaskCount;
  }

  private jumpTo(position: ScrollPosition): Promise<boolean> {
    this.engine.stop();
    jumpTo(this.nativeElement, position);
    return Promise.resolve(true);
  }

  /** WebKit may re-snap to another rendered item once scroll-snap is re-enabled, it is moved back to the target */
  private realign(slot: number, taskId: number): void {
    if (taskId !== this.scrollTaskCount || this.slider.status() !== 'idle') return;
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (!target) return;
    jumpTo(this.nativeElement, this.getAlignedPosition(target.nativeElement));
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
