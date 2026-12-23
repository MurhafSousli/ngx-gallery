import { NgModule } from '@angular/core';
import { GalleryModule } from 'ng-gallery';
import { Lightbox } from './lightbox';
import { LightboxCloseButton } from './lightbox-close-button';

@NgModule({
  imports: [
    GalleryModule,
    Lightbox,
    LightboxCloseButton
  ],
  exports: [
    GalleryModule,
    Lightbox,
    LightboxCloseButton
  ]
})
export class LightboxModule {
}
