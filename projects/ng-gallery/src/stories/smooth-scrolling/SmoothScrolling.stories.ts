import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { signal, WritableSignal } from '@angular/core';
import { BezierEasingOptions, Gallery, GalleryModule } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

const easings: Record<string, BezierEasingOptions> = {
  'ease-in-out': { x1: 0.42, y1: 0, x2: 0.58, y2: 1 },
  'ease-out': { x1: 0, y1: 0, x2: 0.58, y2: 1 },
  'ease-in': { x1: 0.42, y1: 0, x2: 1, y2: 1 },
  'linear': { x1: 0, y1: 0, x2: 1, y2: 1 },
  'ease-out-back': { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 }
};

/** Navigates and shows whether the item is reached, or the navigation is interrupted */
function createNavigationResult(): {
  result: WritableSignal<string>,
  interrupted: WritableSignal<string>,
  goTo: (gallery: Gallery, index: number) => Promise<void>
} {
  const result: WritableSignal<string> = signal('');
  const interrupted: WritableSignal<string> = signal('');
  const goTo = async (gallery: Gallery, index: number): Promise<void> => {
    interrupted.set('');
    result.set(`Scrolling to ${ index + 1 }...`);
    const reached: boolean = await gallery.goTo({ index });
    if (reached) {
      result.set(`Reached item ${ index + 1 }`);
    } else {
      interrupted.set(`Interrupted before item ${ index + 1 }`);
    }
  };
  return { result, interrupted, goTo };
}

const actionsTemplate: string = `
  <div class="story-actions">
    <button (click)="navigation.goTo(gallery, 0)">Go to first</button>
    <button (click)="navigation.goTo(gallery, items.length - 1)">Go to last</button>
    <span>{{ navigation.result() }}</span>
    <span>{{ navigation.interrupted() }}</span>
  </div>
`;

const meta = preview.meta({
  title: 'Documentations/Smooth Scrolling',
  component: Gallery,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule],
    }),
  ],
  args: {
    scrollDuration: 600,
    scrollEase: easings['ease-in-out'],
  },
  argTypes: {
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

export const DefaultSmoothScrolling = meta.story({
  parameters: {
    controls: { disable: true },
  },
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { items, navigation: createNavigationResult() },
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

export const CustomSmoothScrolling = meta.story({
  name: 'Custom Duration and Easing',
  loaders: [
    async () => ({ items: await getSlides(20) }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items, navigation: createNavigationResult() },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items"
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
    props: { ...args, items, navigation: createNavigationResult() },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items"
               [scrollDuration]="scrollDuration"
               [scrollEase]="scrollEase">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-thumbs itemSize="80" thickness="60">
          <button *galleryItemDef="let item; index as i" galleryThumbClick class="slide" [style.background]="item.src">
            {{ i + 1 }}
          </button>
        </gallery-thumbs>
      </gallery>
      ${ actionsTemplate }
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last' }));
    await canvas.findByText('Reached item 20', {}, { timeout: 3000 });
  }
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
  render: CustomSmoothScrolling.input.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Go to first' }));
    await canvas.findByText('Interrupted before item 20');
    await canvas.findByText('Reached item 1', {}, { timeout: 3000 });
    await waitFor(() => expect(canvas.getByLabelText('1 / 20')).toHaveAttribute('aria-current', 'true'));
  }
});
