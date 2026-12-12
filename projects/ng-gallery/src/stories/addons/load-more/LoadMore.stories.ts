import preview from '#.storybook/preview';
import { moduleMetadata } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { signal, computed, WritableSignal, Signal } from '@angular/core';
import { GalleryItemData, GalleryLoadMore, GalleryModule, GalleryVirtualScroll } from 'ng-gallery';
import { getSlides } from '#.storybook/mocks/slides.service';

interface PagedSlides {
  items: WritableSignal<GalleryItemData[]>;
  loading: WritableSignal<boolean>;
  hasMore: Signal<boolean>;
  loadMore: () => Promise<void>;
}

/** Simulates a paginated API, items are appended page by page */
function createPagedSlides(initial: GalleryItemData[], pageSize: number, total: number, latency: number = 600): PagedSlides {
  const items: WritableSignal<GalleryItemData[]> = signal(initial);
  const loading: WritableSignal<boolean> = signal(false);
  const hasMore: Signal<boolean> = computed(() => items().length < total);

  const loadMore = async (): Promise<void> => {
    if (loading() || !hasMore()) return;
    loading.set(true);
    await new Promise((resolve) => setTimeout(resolve, latency));
    const page: GalleryItemData[] = await getSlides(Math.min(pageSize, total - items().length));
    items.update((current: GalleryItemData[]) => [...current, ...page]);
    loading.set(false);
  };

  return { items, loading, hasMore, loadMore };
}

const statusTemplate: string = `
  <div class="story-actions">
    <button (click)="gallery.goTo({ index: items().length - 1 })">Go to last item</button>
    <span>
      {{ loading() ? 'Loading more items...' : (hasMore() ? 'Loaded ' + items().length + ' items' : 'All ' + items().length + ' items are loaded') }}
    </span>
  </div>
`;

const meta = preview.meta({
  title: 'Addons/Load More',
  component: GalleryLoadMore,
  decorators: [
    moduleMetadata({
      imports: [GalleryModule, GalleryLoadMore, GalleryVirtualScroll],
    }),
  ],
  args: {
    loadMoreThreshold: 2,
  },
  argTypes: {
    loadMoreThreshold: {
      control: { type: 'number', min: 0 },
      table: {
        defaultValue: { summary: '2' },
      }
    },
  },
});

export const LoadMore = meta.story({
  loaders: [
    async () => ({ initial: await getSlides(10) }),
  ],
  render: (args, { loaded: { initial } }) => ({
    props: { ...args, ...createPagedSlides(initial, 10, 50) },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items()"
               [loadMoreThreshold]="loadMoreThreshold"
               [loadMoreDisabled]="!hasMore()"
               (loadMore)="loadMore()">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      ${ statusTemplate }
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await canvas.findByText('Loaded 10 items');

    await userEvent.click(canvas.getByRole('button', { name: 'Go to last item' }));
    await canvas.findByText('Loaded 20 items', {}, { timeout: 3000 });
  }
});

export const MultipleItemsPerView = meta.story({
  loaders: [
    async () => ({ initial: await getSlides(12) }),
  ],
  render: (args, { loaded: { initial } }) => ({
    props: { ...args, ...createPagedSlides(initial, 12, 60) },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items()"
               itemsPerView="3"
               gap="8"
               [loadMoreThreshold]="loadMoreThreshold"
               [loadMoreDisabled]="!hasMore()"
               (loadMore)="loadMore()">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
      ${ statusTemplate }
    `,
  })
});

export const Vertical = meta.story({
  loaders: [
    async () => ({ initial: await getSlides(10) }),
  ],
  render: (args, { loaded: { initial } }) => ({
    props: { ...args, ...createPagedSlides(initial, 10, 50) },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               style="height: 400px"
               orientation="vertical"
               [items]="items()"
               [loadMoreThreshold]="loadMoreThreshold"
               [loadMoreDisabled]="!hasMore()"
               (loadMore)="loadMore()">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
      </gallery>
      ${ statusTemplate }
    `,
  })
});

export const WithVirtualScroll = meta.story({
  loaders: [
    async () => ({ initial: await getSlides(100) }),
  ],
  render: (args, { loaded: { initial } }) => ({
    props: { ...args, ...createPagedSlides(initial, 100, 1000) },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               virtualScroll
               [items]="items()"
               [loadMoreThreshold]="loadMoreThreshold"
               [loadMoreDisabled]="!hasMore()"
               (loadMore)="loadMore()">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      ${ statusTemplate }
    `,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last item' }));
    await canvas.findByText('Loaded 200 items', {}, { timeout: 3000 });
    await expect(canvasElement.querySelectorAll('[sliderItem]').length).toBeLessThan(20);
  }
});

export const AllPagesLoaded = meta.story({
  loaders: [
    async () => ({ initial: await getSlides(10) }),
  ],
  render: (args, { loaded: { initial } }) => ({
    props: { ...args, ...createPagedSlides(initial, 10, 10) },
    template: `
      <gallery #gallery="gallery"
               class="gallery-example"
               [items]="items()"
               [loadMoreThreshold]="loadMoreThreshold"
               [loadMoreDisabled]="!hasMore()"
               (loadMore)="loadMore()">
        <div *galleryItemDef="let item; index as i" class="slide" [style.background]="item.src">
          <span>{{ i + 1 }}</span>
        </div>
        <gallery-nav/>
        <gallery-counter/>
      </gallery>
      ${ statusTemplate }
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Go to last item' }));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await expect(canvas.getByText('All 10 items are loaded')).toBeInTheDocument();
  }
});
