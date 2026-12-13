import { Directive, inject, input, booleanAttribute, numberAttribute, InputSignal, InputSignalWithTransform } from '@angular/core';
import { GALLERY_OPTIONS } from '../models/gallery.token';
import { GalleryOptions } from '../models/config.model';
import { ScrollAnimator } from '../smooth-scroll/animate-scroll';
import { NativeScrollEngine } from '../smooth-scroll/native-scroll';
import {
  ScrollPosition,
  BezierEasingOptions,
  GalleryScrollEngine,
  GALLERY_SCROLL_ENGINE,
  GalleryScrollEngineFactory
} from '../smooth-scroll/smooth-scroll.model';

/**
 * Replaces the native smooth scroll with an animation that supports a custom duration and easing,
 * timed by the Web Animations API. It applies to the gallery and its thumbnails.
 */
@Directive({
  selector: 'gallery[scrollAnimation]',
  providers: [{ provide: GALLERY_SCROLL_ENGINE, useExisting: GalleryScrollAnimation }]
})
export class GalleryScrollAnimation implements GalleryScrollEngineFactory {

  private readonly defaultConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  /**
   * Enables the scroll animation, otherwise the native smooth scroll is used
   */
  readonly scrollAnimation: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(true, {
    transform: booleanAttribute
  });

  /**
   * Sets the duration of the smooth scroll in ms
   */
  readonly scrollDuration: InputSignalWithTransform<number, string | number> = input<number, string | number>(this.defaultConfig.scrollDuration, {
    transform: numberAttribute
  });

  /**
   * Sets the cubic-bezier easing of the smooth scroll
   */
  readonly scrollEase: InputSignal<BezierEasingOptions> = input<BezierEasingOptions>(this.defaultConfig.scrollEase);

  /** @internal */
  createScrollEngine(el: HTMLElement): GalleryScrollEngine {
    const animator: ScrollAnimator = new ScrollAnimator(el);
    const native: NativeScrollEngine = new NativeScrollEngine(el);
    return {
      scrollTo: (position: ScrollPosition): Promise<boolean> => this.scrollAnimation()
        ? animator.scrollTo(position, this.scrollDuration(), this.scrollEase())
        : native.scrollTo(position),
      stop: (): void => {
        animator.stop();
        native.stop();
      }
    };
  }
}
