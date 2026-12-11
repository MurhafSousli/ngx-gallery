import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GalleryInfiniteScroll, GalleryModule } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

const meta = preview.meta({
  title: 'Addons/Infinite Scroll',
  component: GalleryInfiniteScroll,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, GalleryInfiniteScroll],
    }),
  ],
  args: {
    infiniteScroll: true,
  },
  argTypes: {
    infiniteScroll: {
      control: 'boolean',
      table: {
        defaultValue: { summary: 'true' },
      }
    },
  },
});

export const InfiniteScroll = meta.story({
  loaders: [
    async () => ({ items: await getSlides(8) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" [items]="items" [infiniteScroll]="infiniteScroll">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
    `,
  })
});

// Test only: hidden from the sidebar and docs, so the demo doesn't move on its own
export const WrapsAround = meta.story({
  tags: ['!dev', '!autodocs'],
  loaders: InfiniteScroll.input.loaders,
  render: InfiniteScroll.input.render,
  play: async ({ canvas, userEvent }) => {
    const prev = await canvas.findByRole('button', { name: 'Go to previous slide' });
    await waitFor(() => expect(canvas.getByLabelText('1 / 8')).toHaveAttribute('aria-current', 'true'));

    await userEvent.click(prev);
    await waitFor(() => expect(canvas.getByLabelText('8 / 8')).toHaveAttribute('aria-current', 'true'));

    await userEvent.click(canvas.getByRole('button', { name: 'Go to next slide' }));
    await waitFor(() => expect(canvas.getByLabelText('1 / 8')).toHaveAttribute('aria-current', 'true'));
  }
});

export const MultipleItemsPerView = meta.story({
  loaders: [
    async () => ({ items: await getSlides(10) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               [items]="items"
               [infiniteScroll]="infiniteScroll"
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
    async () => ({ items: await getSlides(8) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               style="height: 400px"
               orientation="vertical"
               [items]="items"
               [infiniteScroll]="infiniteScroll">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `,
  })
});

export const FewItems = meta.story({
  loaders: [
    async () => ({ items: await getSlides(3) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example"
               [items]="items"
               [infiniteScroll]="infiniteScroll"
               itemsPerView="2"
               gap="8">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
    `,
  }),
  play: async ({ canvas }) => {
    // Items repeat when fewer items than the rendered window are available
    await waitFor(() => expect(canvas.getAllByLabelText('1 / 3').length).toBeGreaterThan(1));
  }
});

export const Disabled = meta.story({
  args: {
    infiniteScroll: false,
  },
  loaders: [
    async () => ({ items: await getSlides(8) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" [items]="items" [infiniteScroll]="infiniteScroll">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
    `,
  }),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvas.getByLabelText('1 / 8')).toHaveAttribute('aria-current', 'true'));
    await expect(canvasElement.querySelector('g-slider')).not.toHaveAttribute('virtual');
  }
});
