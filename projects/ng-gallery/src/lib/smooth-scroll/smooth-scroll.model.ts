import { InjectionToken } from '@angular/core';

export interface BezierEasingOptions {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ScrollPosition {
  left: number;
  top: number;
}

/** An element, or the box of an unrendered slot, to scroll to */
export type ScrollTarget = Pick<HTMLElement, 'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight'>;

/** @internal Performs the smooth scroll of a slider */
export interface GalleryScrollEngine {
  /** Resolves `true` when the position is reached, `false` when the scroll is stopped or interrupted */
  scrollTo(position: ScrollPosition): Promise<boolean>;

  stop(): void;
}

/** @internal */
export interface GalleryScrollEngineFactory {
  createScrollEngine(el: HTMLElement): GalleryScrollEngine;
}

/** @internal Replaces the native smooth scroll, provided by the `scrollAnimation` directive */
export const GALLERY_SCROLL_ENGINE = new InjectionToken<GalleryScrollEngineFactory>('GALLERY_SCROLL_ENGINE');
