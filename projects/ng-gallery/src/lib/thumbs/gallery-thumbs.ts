import {
  Component,
  input,
  inject,
  computed,
  linkedSignal,
  numberAttribute,
  booleanAttribute,
  signal,
  Signal,
  InputSignal,
  InputSignalWithTransform
} from '@angular/core';
import { Gallery } from '../gallery';
import { Slider } from '../slider/slider';
import { GalleryLayoutDirective } from '../gallery-layout';
import { SliderItem } from '../slider-item/slider-item';
import { GalleryAlign, GalleryDock, GalleryOptions, GalleryOrientation, GalleryPosition } from '../models/config.model';
import { NavigationTarget } from '../models/slider.model';
import { GALLERY_OPTIONS } from '../models/gallery.token';
import { BASE_SLIDER_OPTIONS, BaseSliderOptions, GalleryRef } from '../gallery-ref';
import { BezierEasingOptions } from '../smooth-scroll/smooth-scroll.model';
import { GALLERY_SLOT_CONTEXT, GallerySlotContext, GallerySlotLayer, GallerySlotLayoutDirective } from '../directives/gallery-slot';

function baseSliderOptionsFactory(): BaseSliderOptions {
  const globalConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  return {
    gap: globalConfig.thumbGap,
    loop: globalConfig.thumbLoop,
    steps: globalConfig.thumbSteps,
    itemSize: globalConfig.thumbSize,
    forceSnap: globalConfig.thumbForceSnap,
    snapAlign: globalConfig.thumbSnapAlign,
    itemsPerView: globalConfig.thumbPerView,
    disableScroll: globalConfig.disableThumbScroll,
    scrollBehavior: globalConfig.thumbScrollBehavior,
    disableMouseScroll: globalConfig.disableThumbMouseScroll
  };
}

@Component({
  host: {
    '[attr.role]': 'a11y?.thumbContainerRole ?? null',
    '[attr.aria-label]': 'a11y?.thumbContainerLabel ?? null',
    '[attr.aria-roledescription]': 'a11y?.thumbContainerRoleDescription ?? null',
    '[attr.position]': 'position()',
    '[attr.floating]': 'floating() ? "" : null',
    '[attr.scrollDisabled]': 'disableScroll() ? "" : null',
    '[style.--g-slider-thickness.px]': 'thickness()'
  },
  selector: 'gallery-thumbs',
  template: `
    <g-slider #sensor="intersectionSensor">
      @let template = itemDef().templateRef;
      @let loaderTemplate = itemLoaderDef()?.templateRef;
      @let errorTemplate = itemErrorDef()?.templateRef;
      @let visibleEntries = sensor.visibleEntries();
      @let active = gallery.activeIndex();
      @let anchor = gallery.anchorIndex();
      @for (item of items(); track i; let i = $index; let count = $count) {
        <li sliderItem
            [data]="item"
            [index]="i"
            [count]="count"
            [active]="active === i"
            [anchor]="anchor === i"
            [visible]="!!visibleEntries[i]"
            [template]="template"
            [loaderTemplate]="loaderTemplate"
            [errorTemplate]="errorTemplate"
            [isThumb]="true">
        </li>
      }
    </g-slider>

    <ng-content select="gallery-nav, [gallerySlot]"/>
  `,
  styleUrl: 'gallery-thumbs.scss',
  imports: [Slider, SliderItem],
  hostDirectives: [GalleryLayoutDirective, GallerySlotLayoutDirective],
  providers: [
    {
      provide: BASE_SLIDER_OPTIONS,
      useFactory: baseSliderOptionsFactory
    },
    {
      provide: GalleryRef,
      useExisting: GalleryThumbs
    },
    {
      provide: GALLERY_SLOT_CONTEXT,
      useExisting: GalleryThumbs
    }
  ]
})
export class GalleryThumbs extends GalleryRef implements GallerySlotContext {

  private readonly defaultConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  /** @internal */
  readonly gallery: Gallery = inject(Gallery);

  /** @internal */
  override get items(): Signal<any[]> {
    return this.gallery?.items;
  };

  set items(value: Signal<any[]>) {
    // This setter is intentionally left empty to prevent external modification of the items signal.
  }

  /** @internal */
  override resizeDebounceTime: Signal<number> = this.gallery.resizeDebounceTime;

  /** Duration of thumbnail smooth scrolling in milliseconds; inherits the gallery duration when omitted. */
  readonly scrollDurationInput: InputSignalWithTransform<number | undefined, string | number | undefined> =
    input<number | undefined, string | number | undefined>(undefined, {
      alias: 'scrollDuration',
      transform: (value: string | number | undefined) => value == null ? undefined : numberAttribute(value)
    });

  /** Cubic-bezier easing of thumbnail smooth scrolling; inherits the gallery easing when omitted. */
  readonly scrollEaseInput: InputSignal<BezierEasingOptions | undefined> =
    input<BezierEasingOptions | undefined>(undefined, { alias: 'scrollEase' });

  /** @internal */
  override readonly scrollDuration: Signal<number> = computed(() => this.scrollDurationInput() ?? this.gallery.scrollDuration());

  /** @internal */
  override readonly scrollEase: Signal<BezierEasingOptions> = computed(() => this.scrollEaseInput() ?? this.gallery.scrollEase());

  readonly floating: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(this.defaultConfig.thumbFloating, {
    transform: booleanAttribute
  });

  /**
   * De-attaching the thumbnails from the main slider
   * If enabled - thumbnails won't automatically scroll to the active thumbnails
   */
  readonly detach: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(this.defaultConfig.detachThumbs, {
    transform: booleanAttribute
  });

  /**
   * Sets the thumbnails position, it also sets the sliding direction of the thumbnails accordingly
   */
  readonly position: InputSignal<GalleryDock> = input<GalleryDock>(this.defaultConfig.thumbPosition);

  /**
   * Thumbnails slider thickness in px.
   */
  readonly thickness: InputSignalWithTransform<number, string | number> = input<number, string | number>(this.defaultConfig.thumbThickness, {
    transform: numberAttribute
  });

  /**
   * Thumbnails slider orientation derived from the position.
   */
  readonly orientation: Signal<GalleryOrientation> = computed(() => {
    return (this.position() === 'top' || this.position() === 'bottom') ? 'horizontal' : 'vertical';
  });

  /** @internal */
  readonly slotPosition: Signal<GalleryPosition> = computed(() =>
    this.floating() ? 'center' : this.position()
  );

  /** @internal */
  readonly slotAlign: Signal<GalleryAlign> = computed(() => {
    const position: GalleryDock = this.position();
    if (position === 'top') return 'start';
    if (position === 'bottom') return 'end';
    return 'center';
  });

  /** @internal */
  readonly slotJustify: Signal<GalleryAlign> = computed(() => {
    const position: GalleryDock = this.position();
    if (position === 'start') return 'start';
    if (position === 'end') return 'end';
    return 'center';
  });

  /** @internal */
  readonly slotLayer: Signal<GallerySlotLayer> = signal('adjacent');

  /** @internal */
  protected readonly navigationSource = linkedSignal<NavigationTarget, NavigationTarget>({
    source: () => {
      if (this.detach()) {
        return {
          source: 'init',
          behavior: 'auto',
          index: this.resolvedInitialIndex()
        };
      }
      return this.gallery.navigationState();
    },
    computation: (value: NavigationTarget) => {
      // The main slider ignores 'sync' to avoid replaying user scroll, but the thumbnail rail must follow it.
      // Re-tag parent targets as 'api' so they scroll the rail without becoming its pending thumb-arrow position.
      if (value.source === 'sync' || value.source === 'nav') {
        return { index: value.index, source: 'api' };
      }
      return value;
    }
  });
}
