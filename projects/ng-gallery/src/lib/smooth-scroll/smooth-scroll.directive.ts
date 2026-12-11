import { Directive, inject, effect, untracked, afterNextRender, afterRenderEffect, ElementRef, Injector } from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryRef } from '../gallery-ref';
import { SmoothScrollManager } from './animate-scroll';
import { NavigationTarget, GallerySlotStrategy } from '../models/slider.model';
import { GallerySnapAlign } from '../models/config.model';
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

  private scrollTaskCount: number = 0;

  private activeManager: SmoothScrollManager;

  constructor() {
    // The normal effect doesn't work with the initial index, because it runs before the right conditions are met
    afterRenderEffect({
      read: () => {
        const state: NavigationTarget = this.galleryRef.navigationState();
        if (state.source !== 'init' || !this.resizeSensor.isScrollable()) return;
        // Untracked, otherwise the anchor and window changes of the first scroll re-run the initial scroll
        untracked(() => this.scrollToSlot(this.galleryRef.resolveSlot(state), { duration: 0 }));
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
      // Only start scrolling if the viewport is scrollable, this ensures scrolling to the initial index
      if (state.source === 'init'
        // Avoid navigation source that sync from touch navigation
        || state.source === 'sync'
        || !this.resizeSensor.isScrollable()) return;

      const scrollBehavior: ScrollBehavior = state.behavior || this.galleryRef.scrollBehavior();

      untracked(() => {
        const slot: number = this.galleryRef.resolveSlot(state);
        if (scrollBehavior === 'auto') {
          this.scrollToSlot(slot, { duration: 0 });
          return;
        }

        this.scrollToSlot(slot, {
          duration: this.galleryRef.scrollDuration()
        });
      });
    });
  }

  async scrollToSlot(slot: number, options: { duration: number }): Promise<void> {
    // An instant jump would be snapped back to a rendered item, so the target slot is rendered first
    const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
    if (!options.duration && strategy && !this.galleryRef.getSlotItem(slot)) {
      strategy.reveal(slot);
      afterNextRender({ write: () => this.scrollToSlotElement(slot, options) }, { injector: this.injector });
      return;
    }
    return this.scrollToSlotElement(slot, options);
  }

  private async scrollToSlotElement(slot: number, options: { duration: number }): Promise<void> {
    const el: ScrollTarget | undefined = this.getScrollTarget(slot);
    if (!el) return;

    // Cancel any existing scroll immediately
    this.stop();

    // Increment task ID to track the most recent request
    const taskId: number = ++this.scrollTaskCount;
    this.slider.scrolling.set(true);

    this.activeManager = new SmoothScrollManager(
      this.nativeElement,
      this.dir.valueSignal(),
      this.galleryRef.scrollEase()
    );

    try {
      const snapAlign = this.galleryRef.snapAlign();
      await this.activeManager.scrollToElement(el, {
        duration: options.duration,
        start: snapAlign === 'start' ? 0 : undefined,
        end: snapAlign === 'end' ? 0 : undefined,
        center: snapAlign === 'center'
      });
    } finally {
      // Only set idle if no other scroll task has started since
      if (taskId === this.scrollTaskCount) {
        // Render the target before scroll-snap is re-enabled, otherwise it snaps to the nearest rendered item
        const strategy: GallerySlotStrategy | null = this.galleryRef.slotStrategy();
        if (strategy && !this.galleryRef.getSlotItem(slot)) {
          strategy.reveal(slot);
        }
        this.slider.scrolling.set(false);
        this.activeManager = null;
        if (strategy) {
          afterNextRender({ write: () => this.realign(slot, taskId) }, { injector: this.injector });
        }
      }
    }
  }

  /** WebKit may re-snap to another rendered item once scroll-snap is re-enabled, it is moved back to the target */
  private realign(slot: number, taskId: number): void {
    if (taskId !== this.scrollTaskCount || this.slider.status() !== 'idle') return;
    const target: SliderItem | undefined = this.galleryRef.getSlotItem(slot);
    if (!target) return;
    const snapAlign: GallerySnapAlign = this.galleryRef.snapAlign();
    new SmoothScrollManager(this.nativeElement, this.dir.valueSignal(), this.galleryRef.scrollEase()).scrollToElement(target.nativeElement, {
      duration: 0,
      start: snapAlign === 'start' ? 0 : undefined,
      end: snapAlign === 'end' ? 0 : undefined,
      center: snapAlign === 'center'
    });
  }

  stop(): void {
    if (this.activeManager) {
      this.activeManager.stop();
      this.activeManager = null;
    }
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

type ScrollTarget = Pick<HTMLElement, 'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight'>;
