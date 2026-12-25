import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { GalleryModule, GalleryProgress } from 'ng-gallery';

const items = ['#d05b43', '#137d78', '#d4a52b', '#526a9b', '#6d7650'];

const meta = preview.meta({
  title: 'addons/Progress',
  component: GalleryProgress,
  decorators: [moduleMetadata({ imports: [GalleryModule] })]
});

export const Autoplay = meta.story({
  render: () => ({
    props: { items },
    template: `
      <gallery [items]="items" autoplay autoplayInterval="4000" style="height: 240px">
        <div *galleryItemDef="let color; index as index" class="progress-slide" [style.background]="color">
          <span>{{ index + 1 }}</span>
        </div>
        <gallery-progress source="autoplay" mode="progressbar" gallerySlot="bottom" />
      </gallery>
    `,
    styles: ['.progress-slide { display: grid; place-items: center; color: white; font-size: 48px; }']
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1')).toBeVisible();
  }
});

export const Scroll = meta.story({
  render: () => ({
    props: { items },
    template: `
      <gallery [items]="items" style="height: 240px">
        <div *galleryItemDef="let color; index as index" class="progress-slide" [style.background]="color">
          <span>{{ index + 1 }}</span>
        </div>
        <gallery-progress source="scroll" mode="progressbar" gallerySlot="bottom" />
      </gallery>
    `,
    styles: ['.progress-slide { display: grid; place-items: center; color: white; font-size: 48px; }']
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1')).toBeVisible();
    await expect(canvas.getByText('5')).toBeInTheDocument();
  }
});

export const ThumbnailProgress = meta.story({
  render: () => ({
    props: { items, paused: false },
    template: `
      <gallery class="progress-gallery"
           #autoplay="galleryAutoplay"
           [items]="items"
           autoplay
           autoplayInterval="5000"
           loop
           style="height: 300px; timeline-scope: --g-progress-slide-0, --g-progress-slide-1, --g-progress-slide-2, --g-progress-slide-3, --g-progress-slide-4">
        <div *galleryItemDef="let color; index as index" class="progress-slide" [style.background]="color">
          <span>{{ index + 1 }}</span>
        </div>
        <gallery-thumbs itemSize="auto" thickness="8" gap="16">
            <button *galleryItemDef="let item; index as index; active as isActive"
                  galleryThumbClick
                  class="progress-thumb"
              [style.--g-progress-timeline-name]="'--g-progress-slide-' + index">
            <gallery-progress source="autoplay" mode="progressbar" [active]="isActive" />
          </button>
        </gallery-thumbs>
      </gallery>
      <div class="progress-controls" role="group" aria-label="Autoplay controls">
        <button type="button" [disabled]="paused" (click)="autoplay.pause(); paused = true">Pause autoplay</button>
        <button type="button" [disabled]="!paused" (click)="autoplay.play(); paused = false">Resume autoplay</button>
      </div>
    `,
    styles: [
      '.progress-slide { display: grid; place-items: center; color: white; font-size: 48px; }',
      '.progress-thumb { position: relative; display: block; flex: 0 0 auto; box-sizing: border-box; width: 8px; min-width: 8px; height: 8px; padding: 0; border: 0; border-radius: 999px; overflow: hidden; background: rgb(255 255 255 / 32%); cursor: pointer; --g-progress-bar-height: 8px; --g-progress-background-color: transparent; --g-progress-color: white; }',
      ".progress-thumb:has(gallery-progress[active='true']) { width: 48px; }",
      ':host ::ng-deep .progress-gallery > g-slider .g-slider-item[galleryindex="0"] { view-timeline-name: --g-item-timeline, --g-progress-slide-0; }',
      ':host ::ng-deep .progress-gallery > g-slider .g-slider-item[galleryindex="1"] { view-timeline-name: --g-item-timeline, --g-progress-slide-1; }',
      ':host ::ng-deep .progress-gallery > g-slider .g-slider-item[galleryindex="2"] { view-timeline-name: --g-item-timeline, --g-progress-slide-2; }',
      ':host ::ng-deep .progress-gallery > g-slider .g-slider-item[galleryindex="3"] { view-timeline-name: --g-item-timeline, --g-progress-slide-3; }',
      ':host ::ng-deep .progress-gallery > g-slider .g-slider-item[galleryindex="4"] { view-timeline-name: --g-item-timeline, --g-progress-slide-4; }',
      '@keyframes progress-thumb-width { 0%, 100% { width: 8px; } 50% { width: 48px; } } @media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) and (timeline-scope: --g-progress-slide-0) { .progress-thumb { animation: progress-thumb-width linear both; animation-timeline: var(--g-progress-timeline-name); animation-range: cover; } } }',
      '.progress-controls { display: flex; gap: 8px; padding-top: 12px; }'
    ]
  }),
  play: async ({ canvas }) => {
    const activeThumb = canvas.getByRole('button', { name: 'Go to slide 1' });
    const inactiveThumb = canvas.getByRole('button', { name: 'Go to slide 2' });
    await waitFor(() => expect(activeThumb).toHaveStyle({ width: '48px' }));
    await expect(inactiveThumb).toHaveStyle({ width: '8px' });

    const pause = canvas.getByRole('button', { name: 'Pause autoplay' });
    const resume = canvas.getByRole('button', { name: 'Resume autoplay' });
    await userEvent.click(pause);
    await expect(pause).toBeDisabled();
    await expect(resume).toBeEnabled();
    await userEvent.click(resume);
    await expect(resume).toBeDisabled();
  }
});
