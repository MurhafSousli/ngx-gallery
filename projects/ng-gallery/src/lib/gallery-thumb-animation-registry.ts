import { computed, Injectable, signal } from '@angular/core';

export const gallerySlotTimelineName = (slot: number): string => `--g-gallery-slot-${slot}`;

@Injectable()
export class GalleryThumbAnimationRegistry {
  // Keep a scope entry for every active physical-slot timeline used by linked thumbnails.
  private readonly registrations = signal(new Map<number, number>());

  readonly timelineScope = computed(() => {
    const linkedSlots: string[] = Array.from(this.registrations().keys())
      .sort((left, right) => left - right)
      .map(gallerySlotTimelineName);

    return ['--g-gallery-scroll-timeline', ...linkedSlots].join(', ');
  });

  isRegistered(slot: number): boolean {
    return this.registrations().has(slot);
  }

  register(slot: number): () => void {
    // Multiple linked thumbnails can share a slot, so each registration must be released independently.
    this.registrations.update((registrations: Map<number, number>) => {
      const next: Map<number, number> = new Map<number, number>(registrations);
      next.set(slot, (next.get(slot) ?? 0) + 1);
      return next;
    });

    return () => {
      this.registrations.update((registrations: Map<number, number>) => {
        const next: Map<number, number> = new Map<number, number>(registrations);
        const count: number = next.get(slot) ?? 0;

        if (count <= 1) {
          next.delete(slot);
        } else {
          next.set(slot, count - 1);
        }

        return next;
      });
    };
  }
}