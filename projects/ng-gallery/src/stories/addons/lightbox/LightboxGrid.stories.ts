import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { LightboxModule, LightboxGrid } from 'ng-gallery/lightbox';
import { getHDImages } from '#.storybook/mocks/images.service';

const meta = preview.meta({
  title: 'Addons/Lightbox/LightboxGrid',
  component: LightboxGrid,
  decorators: [
    moduleMetadata({
      imports: [LightboxModule],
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

export const Fixed = meta.story({
  name: 'Fixed size',
  args: { layout: 'fixed', size: 160, gap: 8, aspectRatio: 1 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <lightbox-grid [items]="items" [target]="lightbox" [layout]="layout" [size]="size" [gap]="gap" [aspectRatio]="aspectRatio"/>
    `
  }),
  play: async ({ canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const thumbs = canvasElement.querySelectorAll<HTMLButtonElement>('lightbox-grid button');
    await userEvent.click(thumbs[3]);

    const dialog = document.querySelector<HTMLDialogElement>('dialog[open][lightbox]');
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
      <lightbox-grid [items]="items" [target]="lightbox" [layout]="layout" [size]="size" [gap]="gap"/>
    `
  }),
});

export const Masonry = meta.story({
  args: { layout: 'masonry', size: 200, gap: 8 },
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      ${ lightboxTemplate }
      <lightbox-grid [items]="items" [target]="lightbox" [layout]="layout" [size]="size" [gap]="gap"/>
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
      <lightbox-grid [items]="items" [target]="lightbox" [layout]="layout" [size]="size" [gap]="gap" [aspectRatio]="aspectRatio">
        <ng-container *lightboxGridItemDef="let item; let i = index">
          <img [src]="item.thumb" [alt]="item.alt" loading="lazy" style="width:100%;height:100%;object-fit:cover"/>
          <span style="position:absolute;inset:auto 0 0 0;padding:4px 8px;color:white;background:linear-gradient(transparent, rgba(0,0,0,.7));text-align:start">
            {{ i + 1 }}. {{ item.alt }}
          </span>
        </ng-container>
      </lightbox-grid>
    `
  }),
});
