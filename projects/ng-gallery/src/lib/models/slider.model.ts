export type NavigationSource = 'api' | 'sync' | 'init' | 'nav';

export interface NavigationTarget {
  index: number;
  behavior?: ScrollBehavior;
  source?: NavigationSource;
  /** @internal Track slot to scroll to, only set when items repeat (infinite scroll) */
  slot?: number;
}

/**
 * @internal
 * Range of track slots `[start, end)` rendered out of `total` slots, used by scroll addons (virtual / infinite scroll).
 * Each slot renders the item `slot % itemsCount`.
 */
export interface SlotWindow {
  start: number;
  end: number;
  total: number;
}

/** @internal Lets a scroll addon control which slots are rendered */
export interface GallerySlotStrategy {
  window: () => SlotWindow | null;
  /** Moves the rendered window to include the given slot */
  reveal: (slot: number) => void;
}

export interface NavigationShift {
  steps?: number | 'page';
  behavior?: ScrollBehavior;
  loop?: boolean;
}
