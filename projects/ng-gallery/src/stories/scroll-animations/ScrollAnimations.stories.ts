import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { Gallery, GalleryModule } from 'ng-gallery';
import { getHDImages } from '#.storybook/mocks/images.service';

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

export const CustomExample = meta.story({
  name: 'Custom keyframes',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" itemsPerView="1.6" snapAlign="center" forceSnap
               style="--g-item-animation-name: product-focus">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  }),
  play: async ({ canvas }) => {
    if (CSS.supports('animation-timeline: view()') && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const slide = canvas.getByLabelText('1 / 10');
      await waitFor(() =>
        expect(
          slide
            .getAnimations({ subtree: true })
            .some(animation => animation instanceof CSSAnimation && animation.animationName === 'product-focus')
        ).toBe(true)
      );
    }
  }
});

export const FadeExample = meta.story({
  name: 'Fade',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="0"
               itemsPerView="1"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="g-view-fade" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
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

export const CrossfadeExample = meta.story({
  name: 'Crossfade',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" gap="0" itemsPerView="1" style="--g-item-image-size: cover">
        <img *galleryItemDef="let item" galleryImage class="g-view-crossfade" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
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
        <img *galleryItemDef="let item" galleryImage class="g-view-scale" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
});

export const CoverflowExample = meta.story({
  name: 'Coverflow',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="0"
               itemsPerView="3"
               initialIndex="3"
               style="--g-item-image-size: cover"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="g-view-coverflow" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
});

export const ParallaxExample = meta.story({
  name: 'Parallax',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" gap="16">
        <img *galleryItemDef="let item" galleryImage class="g-view-parallax" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
});

export const FadeOutUpExample = meta.story({
  name: 'Fade Out Up',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example" [items]="items" gap="0" itemsPerView="1" style="--g-item-image-size: cover">
        <img *galleryItemDef="let item" galleryImage class="g-view-fade-out-up" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
});

export const CubeExample = meta.story({
  name: 'Cube',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example cube-example" [items]="items" gap="0" itemsPerView="1">
        <img *galleryItemDef="let item" galleryImage class="g-view-cube" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [
      baseStyles,
      '.cube-example { max-width: 420px; height: auto; aspect-ratio: 1; --g-item-image-size: cover; }'
    ]
  })
});

export const FlipExample = meta.story({
  name: 'Flip',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="0"
               itemsPerView="1"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="g-view-flip" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
  })
});

export const CardsExample = meta.story({
  name: 'Cards',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items },
    template: `
      <gallery class="timeline-example"
               [items]="items"
               gap="0"
               itemsPerView="1"
               initialIndex="3"
               snapAlign="center"
               forceSnap>
        <img *galleryItemDef="let item" galleryImage class="g-view-cards" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav outside/>
      </gallery>
    `,
    styles: [
      `
      .timeline-example { max-width: 760px; height: auto; aspect-ratio: 1.6; --g-item-image-size: cover; }
      .g-view-cards { max-width: 50cqi; max-height: 62cqi; }
    `
    ]
  })
});

export const CreativeExample = meta.story({
  name: 'Creative',
  render: (args, { loaded: { items } }) => ({
    props: { ...args, items, variant: '' },
    template: `
      <select aria-label="Creative effect" #effect (change)="variant = effect.value">
        <option value="">Depth</option>
        <option value="g-creative-split">Split</option>
        <option value="g-creative-push">Push</option>
        <option value="g-creative-tumble">Tumble</option>
        <option value="g-creative-spin">Spin</option>
        <option value="g-creative-hinge">Hinge</option>
      </select>
      <gallery class="timeline-example" [items]="items" gap="0" itemsPerView="1" style="--g-item-image-size: cover">
        <img *galleryItemDef="let item" galleryImage class="g-view-creative" [class]="variant" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles, 'select { margin-bottom: 12px; padding: 6px 10px; font: inherit; }']
  }),
  play: async ({ canvas, userEvent }) => {
    const effect = canvas.getByRole('combobox', { name: 'Creative effect' });
    await userEvent.selectOptions(effect, 'g-creative-spin');
    await waitFor(() => expect(canvas.getByAltText('Photo 1')).toHaveClass('g-creative-spin'));
    await userEvent.selectOptions(effect, '');
  }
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
        <img *galleryItemDef="let item" galleryImage class="g-view-scale" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
      </gallery>
    `,
    styles: [baseStyles]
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
        <img *galleryItemDef="let item" galleryImage class="g-view-fade" [src]="item.src" [alt]="item.alt"/>
        <gallery-nav/>
        <gallery-thumbs itemSize="auto" thickness="64" gap="12">
          <button *galleryItemDef="let item" galleryThumbClick galleryThumbAnimation class="linked-thumbnail g-thumb-view-scale">
            <img [src]="item.thumb" alt="" />
          </button>
        </gallery-thumbs>
      </gallery>
    `,
    styles: [
      baseStyles,
      '.linked-thumbnail-example { height: 360px; }',
      '.linked-thumbnail { display: block; box-sizing: border-box; width: 64px; height: 48px; padding: 0; border: 0; border-radius: 4px; overflow: hidden; }',
      '.linked-thumbnail img { display: block; width: 100%; height: 100%; object-fit: cover; }'
    ]
  })
});
