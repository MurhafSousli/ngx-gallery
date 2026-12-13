import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { signal, WritableSignal } from '@angular/core';
import { BezierEasingOptions, Gallery, GalleryModule, GalleryScrollAnimation } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

const easings: Record<string, BezierEasingOptions> = {
  'ease-in-out': { x1: 0.42, y1: 0, x2: 0.58, y2: 1 },
  'ease-out': { x1: 0, y1: 0, x2: 0.58, y2: 1 },
  'ease-in': { x1: 0.42, y1: 0, x2: 1, y2: 1 },
  'linear': { x1: 0, y1: 0, x2: 1, y2: 1 },
  'ease-out-back': { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 }
};

/** Navigates and shows whether the item is reached, or the navigation is interrupted */
function createNavigationResult(): { result: WritableSignal<string>, goTo: (gallery: Gallery, index: number) => Promise<void> } {
  const result: WritableSignal<string> = signal('');
  const goTo = async (gallery: Gallery, index: number): Promise<void> => {
    result.set(`Scrolling to ${ index + 1 }...`);
    const reached: boolean = await gallery.goTo({ index });
    result.set(reached ? `Reached item ${ index + 1 }` : `Interrupted before item ${ index + 1 }`);
  };
  return { result, goTo };
}

const actionsTemplate: string = `
  <div class="story-actions">
    <button (click)="goTo(gallery, 0)">Go to first</button>
    <button (click)="goTo(gallery, items.length - 1)">Go to last</button>
    <span>{{ result() }}</span>
  </div>
`;

const meta = preview.meta({
  title: 'Addons/Scroll Animation',
  component: GalleryScrollAnimation,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, GalleryScrollAnimation],
    }),
  ],
  args: {
    scrollAnimation: true,
    scrollDuration: 600,
    scrollEase: easings['ease-in-out'],
  },
  argTypes: {
    scrollAnimation: {
      control: 'boolean',
      table: {
        defaultValue: { summary: 'true' },
      }
    },
    scrollDuration: {
      control: { type: 'number', min: 0, step: 50 },
      table: {
        defaultValue: { summary: '268' },
      }
    },
    scrollEase: {
      control: 'select',
      options: Object.keys(easings),
      mapping: easings,
      table: {
        type: { summary: 'BezierEasingOptions' },
        defaultValue: { summary: '{ x1: 0.42, y1: 0, x2: 0.58, y2: 1 }' },
      }
    },
  },
});

export const NativeSmoothScroll = meta.story({
  name: 'Native Smooth Scroll (default)',
  parameters: {
    controls: { disable: true },
  },
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { items, ...createNavigationResult() },
    template: `
      <gallery #gallery="gallery" class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      ${ actionsTemplate }
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last' }));
    await canvas.findByText('Reached item 20', {}, { timeout: 3000 });
  }
});

export const ScrollAnimation = meta.story({
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items, ...createNavigationResult() },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items"
               [scrollAnimation]="scrollAnimation"
               [scrollDuration]="scrollDuration"
               [scrollEase]="scrollEase">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      ${ actionsTemplate }
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last' }));
    await canvas.findByText('Reached item 20', {}, { timeout: 3000 });
  }
});

export const WithThumbnails = meta.story({
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items, ...createNavigationResult() },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items"
               [scrollAnimation]="scrollAnimation"
               [scrollDuration]="scrollDuration"
               [scrollEase]="scrollEase">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-thumbs itemSize="80" thickness="60" gap="4">
          <button *galleryItemDef="let item; index as i" galleryThumbClick class="slide" [style.background]="item.src">
            {{ i + 1 }}
          </button>
        </gallery-thumbs>
      </gallery>
      ${ actionsTemplate }
    `,
  })
});

// Test only: an interrupted navigation resolves false
export const Interrupted = meta.story({
  tags: ['!dev', '!autodocs'],
  args: {
    scrollDuration: 2000,
  },
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: ScrollAnimation.input.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Go to first' }));
    await canvas.findByText('Interrupted before item 20');
    await canvas.findByText('Reached item 1', {}, { timeout: 3000 });
    await waitFor(() => expect(canvas.getByLabelText('1 / 20')).toHaveAttribute('aria-current', 'true'));
  }
});
