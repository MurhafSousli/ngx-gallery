import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GalleryModule, GalleryNav } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

const meta = preview.meta({
  title: 'Documentations/Navigation',
  component: GalleryNav,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule],
    }),
  ],
  args: {
    showDisabledButtons: false,
    outside: false,
    autoHide: false
  },
  argTypes: {
    outside: {
      control: 'boolean',
      table: {
        defaultValue: { summary: "false" },
      }
    },
    autoHide: {
      control: 'boolean',
      table: {
        defaultValue: { summary: "false" },
      }
    },
    showDisabledButtons: {
      control: 'boolean',
      table: {
        defaultValue: { summary: "false" },
      }
    }
  },
});


export const NavigationExample = meta.story({
  name: 'Navigation',
  loaders: [
    async () => ({
      items: await getSlides(),
    }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" [items]="items">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav [showDisabledButtons]="showDisabledButtons" [outside]="outside" [autoHide]="autoHide"/>
      </gallery>
    `,
  })
});

export const AutoHideNavExample = meta.story({
  tags: ['!dev'],
  args: {
    autoHide: true
  },
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: NavigationExample.input.render,
  play: async ({ canvas }) => {
    const nextButton: HTMLElement = await canvas.findByRole('button', { name: 'Go to next slide' });
    const slot: HTMLElement = nextButton.parentElement;
    if (matchMedia('(hover: hover)').matches) {
      await waitFor(() => expect(getComputedStyle(slot).opacity).toBe('0'));
    }
    nextButton.focus();
    await waitFor(() => expect(getComputedStyle(slot).opacity).toBe('1'));
  }
});

export const OutsideNavExample = meta.story({
  tags: ['!dev'],
  loaders: [
    async () => ({ items: await getSlides() }),
  ],
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="gallery-example" [items]="items" gap="32" itemsPerView="3">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav outside showDisabledButtons/>
      </gallery>
    `,
  }),
});
