import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { NgOptimizedImage } from '@angular/common';
import { GalleryModule, GalleryThumbs } from 'ng-gallery';
import { getHDImages } from '#.storybook/mocks/images.service';
import { getSlides } from '#.storybook/mocks/slides.service';
import { galleryArgTypes } from '#src/stories/gallery/helper';
import { expect, fn, waitFor } from 'storybook/test';

const meta = preview.meta({
  title: 'Documentations/Thumbnails',
  component: GalleryThumbs,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, NgOptimizedImage],
    }),
  ],
  args: {
    position: 'bottom',
    itemSize: 120,
    thickness: 90,
    itemsPerView: 1,
    gap: 1,
    scrollBehavior: 'smooth',
    steps: 'page',
    loop: false,
    detach: false,
    floating: false,
    snapAlign: 'center',
    forceSnap: false,
    disableScroll: false,
    disableMouseScroll: false,
    activeIndexChange: fn() as any,
    anchorIndexChange: fn() as any,
  },
  argTypes: {
    ...galleryArgTypes,
    thickness: {
      control: { type: 'number', min: 0, step: 10 },
      table: {
        defaultValue: { summary: "90" },
      }
    },
    detach: {
      control: 'boolean',
      table: {
        defaultValue: { summary: "false" },
      }
    },
    floating: {
      control: 'boolean',
      table: {
        defaultValue: { summary: "false" },
      }
    },
    position: {
      control: 'radio',
      options: ['top', 'bottom', 'start', 'end'],
      table: {
        type: { summary: "'top' | 'bottom' | 'start' | 'end'" },
        defaultValue: { summary: "'bottom'" },
      }
    },
    orientation: {
      control: false,
      table: {
        type: { summary: "signal<'horizontal' | 'vertical'>" },
        defaultValue: { summary: null },
      }
    },
    resizeDebounceTime: {
      control: false,
      table: { disable: true }
    },
  },
});

export const Thumbnails = meta.story({
  loaders: [
    async () => ({ items: await getHDImages('Glossy') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs [position]="position"
                        [gap]="gap"
                        [initialIndex]="initialIndex"
                        [thickness]="thickness"
                        [itemSize]="itemSize"
                        [itemsPerView]="itemsPerView"
                        [snapAlign]="snapAlign"
                        [forceSnap]="forceSnap"
                        [scrollBehavior]="scrollBehavior"
                        [disableMouseScroll]="disableMouseScroll"
                        [disableScroll]="disableScroll"
                        [detach]="detach"
                        [loop]="loop"
                        [floating]="floating">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `,
  })
});

export const CustomScrollTiming = meta.story({
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { items },
    template: `
      <gallery #gallery="gallery" class="gallery-example" [items]="items" [scrollDuration]="1200">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-thumbs itemSize="80" thickness="60" scrollDuration="250"
                        [scrollEase]="{ x1: 0, y1: 0, x2: 0.58, y2: 1 }">
          <button *galleryItemDef="let item; index as i" galleryThumbClick class="slide" [style.background]="item.src">
            {{ i + 1 }}
          </button>
        </gallery-thumbs>
      </gallery>
      <button (click)="gallery.goTo({ index: 15 })">Navigate to slide 16</button>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Navigate to slide 16' }));
    await waitFor(() => expect(canvas.getAllByLabelText('16 / 20')[0]).toHaveAttribute('aria-current', 'true'), { timeout: 3000 });
  }
});

export const ThumbFloatingExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides(10) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" style="gap: 10px" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-thumbs floating itemSize="10" thickness="10" gap="6" style="margin: 16px">
          <button *galleryItemDef="let item" galleryThumbClick class="slide dot-thumb"></button>
        </gallery-thumbs>
      </gallery>
    `,
    styles: [`
      :host ::ng-deep .g-slider-item.g-active-item .slide.dot-thumb {
        box-shadow: inset 0 0 0 2px #fff;
        background-color: rgb(40, 148, 255);
      }

      :host ::ng-deep .g-slider-item .slide.dot-thumb {
        background-color: #fff;
      }
    `]
  }),
});


export const ThumbPositionExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" [items]="items" gap="32">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-thumbs position="start" itemSize="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
        </gallery-thumbs>
      </gallery>
    `,
    styles: [`
      .gallery-example {
        height: 300px !important;
      }
    `]
  }),
});

export const ThumbAutosizeExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({
      items: await getHDImages('flowers'),
    }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs itemSize="auto">
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `,
  }),
});


export const ThumbDetachedExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getHDImages('rocket') }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>

        <gallery-thumbs detach>
          <button *galleryItemDef="let item" galleryThumbClick>
            <img galleryImage [src]="item.thumb" [alt]="item.alt + '_thumb'"/>
          </button>
        </gallery-thumbs>
      </gallery>
    `,
  }),
});


export const ThumbNavExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides(16) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example g-glass-theme" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>

        <gallery-nav/>

        <gallery-thumbs itemSize="90" thickness="72">
          <button *galleryItemDef="let item; index as i"  galleryThumbClick>
            <div class="slide-thumb" [style.background]="item.src">{{ i + 1 }}</div>
          </button>
          <gallery-nav/>
        </gallery-thumbs>
      </gallery>
    `,
    styles: [`
      gallery {
        height: 300px !important;
      }
    `]
  }),
});
