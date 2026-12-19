import { NgModule } from '@angular/core';
import { GalleryModule } from 'ng-gallery';
import { Lightbox } from './lightbox';
import { LightboxFor } from './lightbox-for';
import { LightboxGrid, LightboxGridItemDef } from './lightbox-grid';
import { LightboxCloseButton } from './lightbox-close-button';

@NgModule({
  imports: [
    GalleryModule,
    Lightbox,
    LightboxFor,
    LightboxGrid,
    LightboxGridItemDef,
    LightboxCloseButton
  ],
  exports: [
    GalleryModule,
    Lightbox,
    LightboxFor,
    LightboxGrid,
    LightboxGridItemDef,
    LightboxCloseButton
  ]
})
export class LightboxModule {
}
