import { computed, Directive, signal, Signal } from '@angular/core';

@Directive({ selector: '[galleryTimelineScope]', host: { '[style.timeline-scope]': 'timelineScope()' } })
export class GalleryTimelineScope {
  private readonly registrations = signal(new Map<number, number>());

  readonly timelineScope: Signal<string> = computed(() => {
    const linkedSlots: string[] = Array.from(this.registrations().keys())
      .sort((left, right) => left - right)
      .map(slot => `--g-gallery-slot-${slot}`);

    return ['--g-gallery-scroll-timeline', ...linkedSlots].join(', ');
  });

  register(slot: number): () => void {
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
