import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { signal } from '@angular/core';
import { Gallery, GalleryAutoplay, GalleryAutoplayState, GalleryItemData, GalleryModule } from 'ng-gallery';
import { getHDImages } from '#.storybook/mocks/images.service';
import { expect } from 'storybook/test';

interface DemoArgs {
  loop: boolean;
  autoplayState: GalleryAutoplayState | 'waiting';
  initialIndex: number;
  showSpinner: boolean;
  showProgressbar: boolean;
  uiColor: string;
  uiBgColor: string;
}

const autoplayItemCount = 10;

const meta = preview.meta<GalleryAutoplay & DemoArgs>({
  title: 'Addons/Autoplay',
  component: GalleryAutoplay,
  decorators: [
    moduleMetadata({ imports: [GalleryModule] }),
    // Custom decorator to set the CSS variable dynamically without modifying template source code
    (storyFn, context) => {
      const story = storyFn();
      const uiColor = context.args['uiColor'];
      const uiBgColor = context.args['uiBgColor'];

      if (uiColor) {
        // Set CSS variable on story container or gallery wrapper after frame renders
        requestAnimationFrame(() => {
          const galleryEl: HTMLElement = document.querySelector('gallery');
          galleryEl?.style.setProperty('--g-autoplay-stroke-color', uiColor);
          console.log(`Set ${uiColor}`);
          if (uiBgColor) {
            galleryEl?.style.setProperty('--g-autoplay-background-color', uiBgColor);
          }
        });
      }

      return story;
    }
  ],
  args: {
    loop: true,
    autoplayState: 'waiting',
    autoplay: true,
    initialIndex: 0,
    autoplayInterval: 3000,
    autoplayScrollBehavior: 'smooth',
    autoplayDirection: 'forward',
    autoplayPause: 'hover',
    autoplaySteps: 'page',
    // Demo-only defaults
    showSpinner: true,
    showProgressbar: true,
    uiColor: '#3b78ff'
  },
  argTypes: {
    loop: { control: 'boolean', table: { category: 'Gallery', defaultValue: { summary: 'true' } } },
    initialIndex: { control: 'number', table: { category: 'Gallery', defaultValue: { summary: '0' } } },
    autoplayState: { table: { disable: true } },
    autoplay: { control: 'boolean', table: { defaultValue: { summary: 'true' } } },
    autoplayInterval: { control: { type: 'number', min: 0, step: 500 }, table: { defaultValue: { summary: '3000' } } },
    autoplayScrollBehavior: {
      control: 'radio',
      options: ['smooth', 'auto'],
      table: { defaultValue: { summary: 'smooth' } }
    },
    autoplayDirection: {
      control: 'radio',
      options: ['forward', 'backward', 'ping-pong'],
      table: { type: { summary: 'forward | backward | ping-pong' }, defaultValue: { summary: 'forward' } }
    },
    autoplayPause: {
      control: 'radio',
      options: ['hover', 'click', 'never'],
      table: { type: { summary: 'hover | click | never' }, defaultValue: { summary: 'hover' } }
    },
    autoplaySteps: { control: 'text', table: { defaultValue: { summary: 'page' } } },
    // Demo Controls
    showSpinner: { control: 'boolean', table: { disable: true } },
    showProgressbar: { control: 'boolean', table: { disable: true } },
    uiColor: { control: 'color', table: { disable: true } },
    uiBgColor: { control: 'color', table: { disable: true } }
  }
});

function renderAutoplayExample(args: object, items: GalleryItemData[], itemsPerView: number) {
  const storyArgs = args as {
    autoplay?: boolean;
    autoplayState?: GalleryAutoplayState | 'waiting';
    initialIndex?: number;
  };
  const autoplay = signal(storyArgs.autoplay ?? true);
  const autoplayState = signal<GalleryAutoplayState | 'waiting'>(storyArgs.autoplayState ?? 'waiting');
  const initialIndex = storyArgs.initialIndex ?? 0;

  const play = () => autoplay.set(true);
  const stop = () => autoplay.set(false);
  const restart = async (gallery: Gallery): Promise<void> => {
    autoplay.set(false);
    if (gallery.activeIndex() !== initialIndex) {
      await gallery.goTo({ index: initialIndex, behavior: 'auto' });
    }
    autoplay.set(true);
  };

  return {
    props: { ...args, items, itemsPerView, autoplay, autoplayState, initialIndex, play, stop, restart },
    template: `
      <p>Autoplay state: {{ autoplayState() }}</p>
      <p>Slide {{ gallery.activeIndex() + 1 }} / {{ items.length }}</p>
      <gallery #gallery="gallery"
               [loop]="loop"
               style="height: 240px"
               [items]="items"
               [initialIndex]="initialIndex"
               [itemsPerView]="itemsPerView"
               [autoplay]="autoplay()"
               (autoplayChange)="autoplay.set($event)"
               [autoplayInterval]="autoplayInterval"
               [autoplayScrollBehavior]="autoplayScrollBehavior"
               [autoplayDirection]="autoplayDirection"
               [autoplayPause]="autoplayPause"
               [autoplaySteps]="autoplaySteps"
               (autoplayStateChange)="autoplayState.set($event)">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt" />

        @if (showSpinner) {
          <gallery-autoplay gallerySlot gallerySlotJustify="end" gallerySlotAlign="start"/>
        }
        @if (showProgressbar) {
          <gallery-autoplay gallerySlot gallerySlotAlign="end" mode="progressbar"/>
        }
      </gallery>
      <div class="story-actions" role="group" aria-label="Autoplay controls">
        <button type="button" [disabled]="autoplay() || autoplayState() === 'ended'" (click)="play()">Play</button>
        <button type="button" [disabled]="!autoplay()" (click)="stop()">Stop</button>
        <button type="button" (click)="restart(gallery)">Restart</button>
      </div>
    `
  };
}

export const Autoplay = meta.story({
  loaders: [async () => ({ items: await getHDImages('Boat') })],
  render: (args, { loaded: { items } }) => renderAutoplayExample(args, items, 1)
});

export const OneSlidePerView = meta.story({
  args: { loop: false, autoplayState: 'waiting', autoplayInterval: 2000, autoplayPause: 'never', autoplaySteps: 1 },
  loaders: [async () => ({ items: await getHDImages('Autoplay', autoplayItemCount, 'fixed') })],
  render: (args, { loaded: { items } }) => renderAutoplayExample(args, items, 1),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img', { name: /^Photo/ })).toHaveLength(autoplayItemCount);
  }
});

export const MultipleSlidesPerView = meta.story({
  args: {
    loop: false,
    autoplayState: 'waiting',
    autoplayInterval: 2000,
    autoplayPause: 'never',
    autoplaySteps: 'page'
  },
  loaders: [async () => ({ items: await getHDImages('Autoplay', autoplayItemCount, 'fixed') })],
  render: (args, { loaded: { items } }) => renderAutoplayExample(args, items, 3),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img', { name: /^Photo/ })).toHaveLength(autoplayItemCount);
  }
});
