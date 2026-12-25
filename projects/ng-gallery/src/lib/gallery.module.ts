import { NgModule } from '@angular/core';
import { Gallery } from './gallery';
import { GalleryItemDef, GalleryItemLoaderDef, GalleryItemErrorDef } from './directives/gallery-item-def';
import { GallerySlot } from './directives/gallery-slot';
import { GalleryAutoplay } from './autoplay/gallery-autoplay';
import { GalleryProgress } from './addons/progress/gallery-progress';
import { GalleryThumbs } from './thumbs/gallery-thumbs';
import { GalleryThumbClick } from './thumbs/gallery-thumb-click';
import { GalleryGrid, GalleryGridItemDef } from './grid/gallery-grid';
import { GalleryGridViewTransition } from './grid/gallery-grid-view-transition';
import { GalleryNav } from './nav/gallery-nav';
import { GalleryNavButton } from './nav/gallery-nav-button';
import { GalleryCounter } from './counter/gallery-counter';
import { GalleryImage } from './image/gallery-image';
import { GalleryAutoHeight } from './auto-height/auto-height';
import { GalleryDebug } from './debug/debug';
import { GalleryThumbAnimation } from './directives/gallery-thumb-animation';

const GALLERY = [
  Gallery,
  GalleryAutoplay,
  GalleryProgress,
  GalleryItemDef,
  GalleryItemLoaderDef,
  GalleryItemErrorDef,
  GallerySlot,
  GalleryThumbs,
  GalleryThumbAnimation,
  GalleryNav,
  GalleryNavButton,
  GalleryCounter,
  GalleryItemDef,
  GalleryImage,
  GalleryAutoHeight,
  GalleryThumbClick,
  GalleryGrid,
  GalleryGridViewTransition,
  GalleryGridItemDef,
  GalleryDebug
];

@NgModule({ imports: GALLERY, exports: GALLERY })
export class GalleryModule {}
