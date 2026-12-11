import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GalleryModule, GalleryVirtualScroll } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

const meta = preview.meta({
  title: 'Addons/Virtual Scroll',
  component: GalleryVirtualScroll,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, GalleryVirtualScroll],
    }),
  ],
  args: {
    virtualScroll: true,
  },
  argTypes: {
    virtualScroll: {
      control: 'boolean',
      table: {
        defaultValue: { summary: 'true' },
      }
    },
  },
});

export const VirtualScroll = meta.story({
  loaders: [
    async () => ({ items: await getSlides(10000) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items"
               [virtualScroll]="virtualScroll">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      <div class="story-actions">
        <button (click)="gallery.goTo({ index: 0 })">Go to 1</button>
        <button (click)="gallery.goTo({ index: 4999 })">Go to 5000</button>
        <button (click)="gallery.goTo({ index: 9999 })">Go to 10000</button>
      </div>
    `,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await waitFor(() => expect(canvas.getByLabelText('1 / 10000')).toHaveAttribute('aria-current', 'true'));
    await expect(canvasElement.querySelectorAll('[sliderItem]').length).toBeLessThan(20);

    await userEvent.click(canvas.getByRole('button', { name: 'Go to 5000' }));
    await waitFor(() => expect(canvas.getByLabelText('5000 / 10000')).toHaveAttribute('aria-current', 'true'), { timeout: 3000 });
    await expect(canvasElement.querySelectorAll('[sliderItem]').length).toBeLessThan(20);
  }
});

export const MultipleItemsPerView = meta.story({
  loaders: [
    async () => ({ items: await getSlides(10000) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               [items]="items"
               [virtualScroll]="virtualScroll"
               itemsPerView="3"
               snapAlign="center"
               gap="8">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `,
  })
});

export const Vertical = meta.story({
  loaders: [
    async () => ({ items: await getSlides(10000) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               style="height: 400px"
               orientation="vertical"
               [items]="items"
               [virtualScroll]="virtualScroll">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `,
  })
});

export const InitialIndex = meta.story({
  loaders: [
    async () => ({ items: await getSlides(10000) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               [items]="items"
               [virtualScroll]="virtualScroll"
               initialIndex="7000">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
    `,
  }),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByLabelText('7001 / 10000')).toHaveAttribute('aria-current', 'true'));
  }
});
