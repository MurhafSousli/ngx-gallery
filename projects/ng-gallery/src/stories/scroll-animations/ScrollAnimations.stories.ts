import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { Gallery, GalleryModule } from 'ng-gallery';
import { getHDImages } from '#.storybook/mocks/images.service';

// Animations only run when the browser supports view timelines and the user allows motion
const withTimeline = (rules: string): string => `
  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      ${rules}
    }
  }
`;

const baseStyles = `
  .timeline-example {
    max-width: 600px;
    height: 300px;
  }
`;

const meta = preview.meta({
  title: 'Documentations/Scroll-Driven Animations',
  component: Gallery,
  decorators: [moduleMetadata({ imports: [GalleryModule] })],
  loaders: [async () => ({ items: await getHDImages('timeline', 10, 'fixed') })]
});

export const FadeExample = meta.story({
  name: 'Fade',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="24"
               itemsPerView="1.6"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="fx-fade" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      .fx-fade {
        animation: fx-fade linear both;
        animation-timeline: --g-item-timeline;
      }

      @keyframes fx-fade {
        0%, 100% { opacity: 0.15; }
        50% { opacity: 1; }
      }
    `)
    ]
  }),
  play: async ({ canvas, userEvent }) => {
    const nextButton = canvas.getByRole('button', { name: 'Go to next slide' });
    // Wait for two animation frames (render + layout).
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
    await userEvent.click(nextButton);
    await waitFor(() => expect(canvas.getByLabelText('2 / 10')).toHaveAttribute('aria-current', 'true'));
  }
});

export const ScaleExample = meta.story({
  name: 'Scale',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="8"
               itemsPerView="1.6"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="fx-scale" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      .fx-scale {
        border-radius: 16px;
        animation: fx-scale linear both;
        animation-timeline: --g-item-timeline;
      }

      @keyframes fx-scale {
        0%, 100% { scale: 0.7; opacity: 0.5; }
        50% { scale: 1; opacity: 1; }
      }
    `)
    ]
  })
});

export const CoverflowExample = meta.story({
  name: 'Coverflow',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="10"
               itemsPerView="1.6"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="fx-coverflow" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      .fx-coverflow {
        animation: fx-coverflow linear both;
        animation-timeline: --g-item-timeline;
      }

      /* 0% = entering from the end edge, 50% = centered, 100% = leaving from the start edge */
      @keyframes fx-coverflow {
        0% { transform: perspective(800px) rotateY(-50deg) scale(0.75); filter: brightness(0.5); }
        50% { transform: perspective(800px) rotateY(0deg) scale(1); filter: brightness(1); }
        100% { transform: perspective(800px) rotateY(50deg) scale(0.75); filter: brightness(0.5); }
      }
    `)
    ]
  })
});

export const ParallaxExample = meta.story({
  name: 'Parallax',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" gap="16">
        <img *galleryItemDef="let item" galleryImage class="fx-parallax" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      /* The item clips its content (overflow: hidden), so the enlarged image can slide inside it */
      .fx-parallax {
        scale: 1.4;
        animation: fx-parallax linear both;
        animation-timeline: --g-item-timeline;
      }

      @keyframes fx-parallax {
        from { translate: -18% 0; }
        to { translate: 18% 0; }
      }
    `)
    ]
  })
});

export const EntryRevealExample = meta.story({
  name: 'Entry Reveal',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" gap="16" itemsPerView="3">
        <img *galleryItemDef="let item" galleryImage class="fx-reveal" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      /* Runs only while the item enters and while it exits, it stays still in between */
      .fx-reveal {
        animation: fx-reveal-in linear both, fx-reveal-out linear forwards;
        animation-timeline: --g-item-timeline, --g-item-timeline;
        animation-range: entry 0% entry 100%, exit 0% exit 100%;
      }

      @keyframes fx-reveal-in {
        from { opacity: 0; translate: 0 40%; }
        to { opacity: 1; translate: 0 0; }
      }

      @keyframes fx-reveal-out {
        to { opacity: 0; translate: 0 -40%; }
      }
    `)
    ]
  })
});

export const VerticalExample = meta.story({
  name: 'Vertical',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               orientation="vertical"
               gap="24"
               itemsPerView="1.6"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="fx-scale" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      withTimeline(`
      /* Same keyframes as horizontal, the item timeline switches to the block axis automatically */
      .fx-scale {
        border-radius: 16px;
        animation: fx-scale linear both;
        animation-timeline: --g-item-timeline;
      }

      @keyframes fx-scale {
        0%, 100% { scale: 0.7; opacity: 0.4; }
        50% { scale: 1; opacity: 1; }
      }
    `)
    ]
  })
});

export const LinkedThumbnailExample = meta.story({
  name: 'Linked Thumbnail',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example linked-thumbnail-example"
               [items]="items"
               gap="16"
               itemsPerView="1.6"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
        <gallery-thumbs itemSize="auto" thickness="64" gap="12">
          <button *galleryItemDef="let item" galleryThumbClick galleryViewTimeline class="linked-thumbnail">
            <img [src]="item.thumb" alt="" />
          </button>
        </gallery-thumbs>
      </gallery>
    `,
    styles: [
      baseStyles,
      '.linked-thumbnail-example { height: 360px; }',
      '.linked-thumbnail { display: block; box-sizing: border-box; width: 64px; height: 48px; padding: 0; border: 0; border-radius: 4px; overflow: hidden; }',
      '.linked-thumbnail img { display: block; width: 100%; height: 100%; object-fit: cover; }',
      withTimeline(`
        .linked-thumbnail {
          animation: linked-thumbnail-effect linear both;
          animation-timeline: var(--g-view-timeline);
          animation-range: cover;
        }

        @keyframes linked-thumbnail-effect {
          0%, 100% { opacity: 0.35; scale: 0.88; }
          50% { opacity: 1; scale: 1; }
        }
      `)
    ]
  })
});
