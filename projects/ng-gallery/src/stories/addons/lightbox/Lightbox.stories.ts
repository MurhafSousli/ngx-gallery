import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { LightboxModule, Lightbox } from 'ng-gallery/lightbox';
import { getHDImages } from '#.storybook/mocks/images.service';

const meta = preview.meta({
  title: 'Addons/Lightbox',
  component: Lightbox,
  decorators: [moduleMetadata({ imports: [LightboxModule] })],
  argTypes: {
    open: {
      description: 'Opens the lightbox at an index. Pass the originating thumbnail to enable its view transition.',
      table: { category: 'Methods', type: { summary: '(index?: number, origin?: HTMLElement) => void' } },
      control: false
    },
    close: {
      description: 'Closes the lightbox with the programmatic close reason.',
      table: { category: 'Methods', type: { summary: '() => void' } },
      control: false
    },
    beforeOpened: {
      description: 'Emits the requested index immediately before the opening transition starts.',
      table: { category: 'Outputs', type: { summary: 'LightboxOpenEvent' } },
      control: false
    },
    opened: {
      description: 'Emits the requested index after the opening transition completes.',
      table: { category: 'Outputs', type: { summary: 'LightboxOpenEvent' } },
      control: false
    },
    beforeClosed: {
      description:
        'Emits the final index and close reason when closing is accepted. Reasons: escape, backdrop, close-button, or programmatic.',
      table: { category: 'Outputs', type: { summary: 'LightboxCloseEvent' } },
      control: false
    },
    closed: {
      description: 'Emits the final index and close reason after the closing transition and dialog teardown complete.',
      table: { category: 'Outputs', type: { summary: 'LightboxCloseEvent' } },
      control: false
    }
  }
});

export const LightboxExample = meta.story({
  name: 'Lightbox',
  loaders: [async () => ({ items: await getHDImages('Cats') })],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <ng-template lightbox #lightbox="lightbox">
        <gallery [items]="items">
          <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
          <gallery-nav/>
          <gallery-counter/>
        </gallery>
      </ng-template>

      <button (click)="lightbox.open()">Open Lightbox</button>
    `
  }),
  decorators: [
    story => ({
      ...story(),
      styles: [
        `
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 16px;
        padding: 16px;
      }

      .grid-item {
        position: relative;
        aspect-ratio: 1 / 1;
        overflow: hidden;
        border-radius: 8px;
        cursor: pointer;
        background-color: #f0f0f0;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }

      .grid-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.5s ease;
      }

      .grid-item:hover .grid-image {
        transform: scale(1.08);
      }
    `
      ]
    })
  ]
});

export const CloseOnEmptyArea = LightboxExample.extend({
  name: 'Close on empty area',
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Lightbox' }));
    const dialog = canvasElement.ownerDocument.querySelector('dialog[open][lightbox]') as HTMLDialogElement;
    await waitFor(() => expect(dialog.open).toBe(true));

    const slideEl = dialog.querySelector('.g-slider-item');
    const slide = slideEl.getBoundingClientRect();
    const clickAt = (clientX: number, clientY: number) =>
      userEvent.pointer({ keys: '[MouseLeft]', target: slideEl, coords: { clientX, clientY } });

    // Clicking the image keeps it open
    await clickAt(slide.left + slide.width / 2, slide.top + slide.height / 2);
    await expect(dialog.open).toBe(true);

    // Clicking the empty slide area behaves like a backdrop click
    await clickAt(slide.left + 2, slide.top + 2);
    await waitFor(() => expect(dialog.open).toBe(false));
  }
});

export const APIReference = meta.story({ tags: ['!dev', 'hidden'], render: () => ({ template: '' }) });
