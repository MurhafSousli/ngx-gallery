import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GalleryModule, GalleryGrid } from 'ng-gallery';
import { LightboxModule } from 'ng-gallery/lightbox';
import { getHDImages } from '#.storybook/mocks/images.service';

const meta = preview.meta({
  title: 'Documentations/Grid',
  component: GalleryGrid,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, LightboxModule],
    }),
  ],
  loaders: [
    async () => ({ items: await getHDImages('Nature', 12) }),
  ],
  argTypes: {
    layout: { control: 'inline-radio', options: ['fixed', 'fixed-height', 'masonry'] },
    size: { control: 'number' },
    gap: { control: 'number' },
    aspectRatio: { control: 'number' },
    columns: { control: 'number' },
  },
});

const lightboxTemplate = `
  <ng-template lightbox #lightbox="lightbox">
    <gallery [items]="items">
      <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
      <gallery-nav/>
      <gallery-counter/>
    </gallery>
  </ng-template>
`;

// `lightboxFor` goes on the thumbnail element, like on any other element
const lightboxThumb = `
  <button *galleryGridItemDef="let item; let i = index" [lightboxFor]="lightbox" [lightboxIndex]="i">
    <img [src]="item.thumb" [alt]="item.alt" loading="lazy"/>
  </button>
`;

export const Fixed = meta.story({
  name: 'Fixed size',
  args: { layout: 'fixed', size: 160, gap: 8, aspectRatio: 1 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <gallery-grid [items]="items" [layout]="layout" [size]="size" [gap]="gap" [aspectRatio]="aspectRatio">
        ${ lightboxThumb }
      </gallery-grid>
    `
  }),
  play: async ({ canvasElement, userEvent }) => {
    const thumbs = canvasElement.querySelectorAll<HTMLButtonElement>('gallery-grid button');
    await userEvent.click(thumbs[3]);

    const dialog = canvasElement.ownerDocument.querySelector<HTMLDialogElement>('dialog[open][lightbox]');
    await waitFor(() => expect(dialog.querySelector('gallery-counter').textContent).toContain('4 / 12'));
  },
});

export const FixedHeight = meta.story({
  name: 'Fixed height',
  args: { layout: 'fixed-height', size: 160, gap: 8 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <gallery-grid [items]="items" [layout]="layout" [size]="size" [gap]="gap">
        ${ lightboxThumb }
      </gallery-grid>
    `
  }),
});

export const Masonry = meta.story({
  args: { layout: 'masonry', size: 200, gap: 8 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <gallery-grid [items]="items" [layout]="layout" [size]="size" [gap]="gap">
        ${ lightboxThumb }
      </gallery-grid>
    `
  }),
});

export const CustomTemplate = meta.story({
  name: 'Custom thumbnail template',
  args: { layout: 'fixed', size: 200, gap: 12, aspectRatio: 1.5 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <gallery-grid [items]="items" [layout]="layout" [size]="size" [gap]="gap" [aspectRatio]="aspectRatio">
        <button *galleryGridItemDef="let item; let i = index" [lightboxFor]="lightbox" [lightboxIndex]="i">
          <img [src]="item.thumb" [alt]="item.alt" loading="lazy"/>
          <span style="position:absolute;inset:auto 0 0 0;padding:4px 8px;color:white;background:linear-gradient(transparent, rgba(0,0,0,.7));text-align:start">
            {{ i + 1 }}. {{ item.alt }}
          </span>
        </button>
      </gallery-grid>
    `
  }),
});

export const InGallery = meta.story({
  name: 'Inside a gallery',
  args: { columns: 2, size: 96, gap: 6 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items" style="height: 480px">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
        <gallery-grid gallerySlot="end" [columns]="columns" [size]="size" [gap]="gap"/>
      </gallery>
    `
  }),
  play: async ({ canvasElement, userEvent }) => {
    const thumbs = canvasElement.querySelectorAll<HTMLButtonElement>('gallery-grid button');
    await expect(thumbs[0]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(thumbs[4]);
    await waitFor(() => expect(thumbs[4]).toHaveAttribute('aria-current', 'true'));
    await expect(thumbs[0]).not.toHaveAttribute('aria-current');
  },
});

export const GalleryViewTransition = meta.story({
  name: 'View transition in a gallery',
  args: { columns: 2, size: 96, gap: 6 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items" style="height: 480px">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
        <gallery-grid gallerySlot="end" viewTransition [columns]="columns" [size]="size" [gap]="gap"/>
      </gallery>
    `
  }),
});

export const AnimateOrder = meta.story({
  name: 'Animated order in a gallery',
  args: { columns: 2, size: 96, gap: 6 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery [items]="items" style="height: 480px">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
        <gallery-grid gallerySlot="end" viewTransition animateOrder [columns]="columns" [size]="size" [gap]="gap"/>
      </gallery>
    `
  }),
  play: async ({ canvasElement, userEvent }) => {
    const grid = canvasElement.querySelector('gallery-grid');
    await userEvent.click(grid.querySelector('[data-index="3"] button'));
    await waitFor(() => expect(grid.querySelector('[data-index="3"]')).toBeNull());
    await expect(grid.querySelector('[data-index="0"]')).not.toBeNull();
    await waitFor(() => expect(grid.querySelector('[style*="view-transition-name"]')).toBeNull());
  },
});

export const LightboxViewTransition = meta.story({
  name: 'View transition to the lightbox',
  args: { layout: 'fixed', size: 160, gap: 8, aspectRatio: 1 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <ng-template lightbox #lightbox="lightbox" viewTransition>
        <gallery [items]="items">
          <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
          <gallery-nav/>
          <gallery-counter/>
        </gallery>
      </ng-template>

      <gallery-grid [items]="items" [layout]="layout" [size]="size" [gap]="gap" [aspectRatio]="aspectRatio">
        ${ lightboxThumb }
      </gallery-grid>
    `
  }),
  play: async ({ canvasElement, userEvent }) => {
    if (!document.startViewTransition || !HTMLDialogElement.prototype.requestClose || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    await userEvent.click(canvasElement.querySelector('gallery-grid button')!);
    const dialog = await waitFor(() => {
      const element = canvasElement.ownerDocument.querySelector<HTMLDialogElement>('dialog[open][lightbox]');
      expect(element).not.toBeNull();
      return element!;
    });
    const hero = await waitFor(() => {
      const animation = document.getAnimations().find(animation =>
        (animation.effect as KeyframeEffect)?.pseudoElement === '::view-transition-group(g-hero)');
      expect(animation?.effect?.getComputedTiming().progress).toBeGreaterThan(0);
      return animation!;
    });
    dialog.requestClose();
    await waitFor(() => expect(hero.playbackRate).toBe(-1));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
});
