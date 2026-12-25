import {
  Component,
  input,
  inject,
  signal,
  computed,
  untracked,
  linkedSignal,
  numberAttribute,
  Signal,
  InputSignal,
  WritableSignal,
  InputSignalWithTransform
} from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import { GalleryLayoutDirective } from './gallery-layout';
import { Slider } from './slider/slider';
import { SliderItem } from './slider-item/slider-item';
import { NavigationTarget } from './models/slider.model';
import { GalleryItemData } from './models/item.model';
import { GalleryOptions, GalleryOrientation } from './models/config.model';
import { GALLERY_OPTIONS } from './models/gallery.token';
import { BASE_SLIDER_OPTIONS, BaseSliderOptions, GalleryRef } from './gallery-ref';
import { BezierEasingOptions } from './smooth-scroll/smooth-scroll.model';
import { GalleryThumbAnimationRegistry } from './gallery-thumb-animation-registry';

function baseSliderOptionsFactory(): BaseSliderOptions {
  const globalConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  return {
    gap: globalConfig.gap,
    loop: globalConfig.loop,
    steps: globalConfig.steps,
    itemSize: globalConfig.itemSize,
    forceSnap: globalConfig.forceSnap,
    snapAlign: globalConfig.snapAlign,
    itemsPerView: globalConfig.itemsPerView,
    disableScroll: globalConfig.disableScroll,
    scrollBehavior: globalConfig.scrollBehavior,
    disableMouseScroll: globalConfig.disableMouseScroll
  };
}

@Component({
  selector: 'gallery',
  exportAs: 'gallery',
  host: {
    '[attr.dir]': 'dir.valueSignal()',
    '[style.timeline-scope]': 'thumbAnimationRegistry.timelineScope()',
    '[attr.scrollDisabled]': 'disableScroll() ? "" : null',
    '[attr.role]': 'a11y?.containerRole ?? null',
    '[attr.aria-label]': 'a11y?.containerLabel ?? null',
    '[attr.aria-roledescription]': 'a11y?.containerRoleDescription ?? null'
  },
  hostDirectives: [GalleryLayoutDirective],
  template: `
    <g-slider #sensor="intersectionSensor">
      @let template = itemDef().templateRef;
      @let loaderTemplate = itemLoaderDef()?.templateRef;
      @let errorTemplate = itemErrorDef()?.templateRef;
      @let visibleEntries = sensor.visibleEntries();
      @let active = activeSlot();
      @let anchor = anchorSlot();
      @let data = items();
      @let count = itemsCount();
      @for (slot of renderedSlots(); track slot) {
        @let i = slotToIndex(slot);
        <li
          sliderItem
          [data]="data[i]"
          [index]="i"
          [slot]="slot"
          [count]="count"
          [active]="active === slot"
          [anchor]="anchor === slot"
          [visible]="!!visibleEntries[slot]"
          [template]="template"
          [loaderTemplate]="loaderTemplate"
          [errorTemplate]="errorTemplate"
        ></li>
      }
    </g-slider>

    <ng-content select="gallery-thumbs, gallery-nav, gallery-counter, gallery-debug, [gallerySlot]" />

    @if (a11y?.liveRegion && hasVisibleItems()) {
      <div role="status" [attr.aria-live]="suppressLiveRegion() ? 'off' : 'polite'" aria-atomic="true" class="sr-only">
        {{ liveRegion() }}
      </div>
    }
  `,
  styleUrls: ['../../variables.scss', 'gallery.scss'],
  providers: [
    GalleryThumbAnimationRegistry,
    { provide: BASE_SLIDER_OPTIONS, useFactory: baseSliderOptionsFactory },
    { provide: GalleryRef, useExisting: Gallery }
  ],
  imports: [Slider, SliderItem]
})
export class Gallery extends GalleryRef {
  /** Default options */
  private readonly defaultConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  /** @internal */
  readonly thumbAnimationRegistry: GalleryThumbAnimationRegistry = inject(GalleryThumbAnimationRegistry);

  /** @internal */
  readonly dir: Directionality = inject(Directionality);

  /** @internal */
  readonly suppressLiveRegion: WritableSignal<boolean> = signal(false);

  /**
   * @internal
   * Navigation intent (WRITE-ONLY)
   * Automatically sync with native scroll (touch)
   */
  protected readonly navigationSource: WritableSignal<NavigationTarget> = linkedSignal({
    // We track both the starting point and the 'live' truth from the observer
    source: () => ({ initial: this.resolvedInitialIndex(), current: this.activeSlot() }),
    computation: (src, previous): NavigationTarget => {
      // 1. If we have no previous state, we are at 'init'
      if (!previous) {
        return { source: 'init', behavior: 'auto', index: src.initial };
      }
      // 2. If activeIndex changed (e.g., via touchpad), sync the state
      // scroll directive will ignore source 'sync' in the main slider, but will update thumbnails navigation source
      if (src.current !== untracked(() => this.resolveSlot(previous.value))) {
        const index: number = untracked(() => this.slotToIndex(src.current));
        return untracked(this.isCyclic) ? { source: 'sync', index, slot: src.current } : { source: 'sync', index };
      }
      // 3. Otherwise, keep the previous intent (prevents unnecessary emissions)
      return previous.value;
    }
  });

  /**
   * Loads the items into the gallery
   */
  itemsInput: InputSignal<GalleryItemData<any>[]> = input<GalleryItemData<any>[]>([], { alias: 'items' });

  override get items(): Signal<GalleryItemData<any>[]> {
    return this.itemsInput;
  }

  /**
   * Sets the resize debounce time used in the resize observer
   */
  override resizeDebounceTime: InputSignalWithTransform<number, string | number> = input<number, string | number>(
    this.defaultConfig.resizeDebounceTime,
    { transform: numberAttribute }
  );

  /**
   * Sets the sliding direction
   */
  override orientation: InputSignal<GalleryOrientation> = input<GalleryOrientation>(this.defaultConfig.orientation);

  /** Duration of smooth navigation in milliseconds; inherited by thumbnails unless overridden. */
  override readonly scrollDuration: InputSignalWithTransform<number, string | number> = input<number, string | number>(
    this.defaultConfig.scrollDuration,
    { transform: numberAttribute }
  );

  /** Cubic-bezier easing of smooth navigation; inherited by thumbnails unless overridden. */
  override readonly scrollEase: InputSignal<BezierEasingOptions> = input<BezierEasingOptions>(
    this.defaultConfig.scrollEase
  );

  /** @internal */
  protected readonly liveRegion: Signal<string> = computed(() => {
    // Trigger only on active index changes
    this.activeIndex();
    const first: number = (untracked(this.firstVisibleIndex) ?? 0) + 1;
    const last: number = (untracked(this.lastVisibleIndex) ?? 0) + 1;
    return this.a11y.rangeLabel(first, last, this.itemsCount());
  });
}
