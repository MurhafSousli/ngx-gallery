import { Service, Injector, afterNextRender, inject, ComponentRef } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { canTransition, morphTransition } from 'ng-gallery';
import type { LightboxDialog } from './lightbox-dialog';

@Service()
export class LightboxTransition {
  private readonly document: Document = inject(DOCUMENT);
  private readonly injector: Injector = inject(Injector);

  open(ref: ComponentRef<LightboxDialog>, index: number, thumb: HTMLElement, destroyDialog: () => void): void {
    afterNextRender(
      () => {
        if (ref.hostView.destroyed) return;
        const slide = this.slide(ref, index);
        if (!slide) return void this.reveal(ref, thumb, null, destroyDialog);
        const observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.intersectionRatio > 0)) return;
            observer.disconnect();
            void this.reveal(ref, thumb, this.slideImage(slide), destroyDialog);
          },
          { threshold: Number.EPSILON }
        );
        observer.observe(slide);
        ref.onDestroy(() => observer.disconnect());
      },
      { injector: this.injector }
    );
  }

  async close(
    ref: ComponentRef<LightboxDialog>,
    index: number,
    thumb: HTMLElement,
    destroyDialog: () => void,
    destroyAfterAnimation: () => Promise<void>
  ): Promise<void> {
    if (ref.instance.dialogElement.open) await this.waitForTransition(ref);
    if (ref.hostView.destroyed) return;

    const active: HTMLElement | null = this.slide(ref);
    if (!thumb.isConnected || !canTransition(this.document) || active?.getAttribute('galleryIndex') !== `${index}`) {
      return destroyAfterAnimation();
    }
    await morphTransition(
      this.document,
      this.slideImage(active),
      async () => {
        if (ref.instance.dialogElement.open) ref.instance.dialogElement.close();
        destroyDialog();
        return thumb;
      },
      { layers: () => this.layers(ref) }
    );
  }

  private async reveal(
    ref: ComponentRef<LightboxDialog>,
    thumb: HTMLElement,
    target: HTMLElement | null,
    destroyDialog: () => void
  ): Promise<void> {
    const dialog = ref.instance.dialogElement;
    if (target instanceof HTMLImageElement) await target.decode().catch(() => undefined);

    await this.waitForTransition(ref);
    if (!dialog.open || ref.hostView.destroyed) return;
    const phase = ref.instance.phase;
    let reversing = false;
    let fallbackReversal: Promise<void> | undefined;
    const fallback = (): void => {
      if (!dialog.open || ref.hostView.destroyed) return;
      phase.set('fallback');
      this.render(ref);
      if (reversing) {
        const animations = dialog.getAnimations({ subtree: false });
        animations.forEach((animation) => animation.reverse());
        fallbackReversal = Promise.allSettled(animations.map((animation) => animation.finished)).then(() => undefined);
      }
    };
    const bounds = target?.getBoundingClientRect();
    if (!thumb.isConnected || !target?.isConnected || !bounds?.width || !bounds.height) {
      fallback();
      return;
    }
    let transitionReady = false;
    const reverse = (): void => {
      for (const animation of this.document.getAnimations()) {
        const effect = animation.effect as KeyframeEffect | null;
        if (effect?.target === this.document.documentElement && effect.pseudoElement?.startsWith('::view-transition')) {
          animation.reverse();
        }
      }
    };
    const dismiss = (event: Event): void => {
      if (!event.cancelable || event.defaultPrevented || phase() !== 'opening') return;
      event.preventDefault();
      if (reversing) return;
      reversing = true;
      if (transitionReady) reverse();
    };
    dialog.addEventListener('cancel', dismiss);
    try {
      await morphTransition(
        this.document,
        thumb,
        async () => {
          phase.set('opening');
          this.render(ref);
          return target;
        },
        {
          layers: () => this.layers(ref),
          onSkip: fallback,
          onReady: () => {
            transitionReady = true;
            if (reversing) reverse();
          }
        }
      );
    } finally {
      dialog.removeEventListener('cancel', dismiss);
    }
    if (reversing) {
      if (fallbackReversal) await fallbackReversal;
      dialog.close();
      destroyDialog();
      return;
    }

    if (phase() === 'opening') phase.set('open');
  }

  private slide(ref: ComponentRef<LightboxDialog>, index?: number): HTMLElement | null {
    const selector: string = index == null ? '.g-active-item' : `[galleryIndex="${index}"]`;
    return ref.instance.dialogElement.querySelector(`gallery > g-slider ${selector}`);
  }

  private slideImage(slide: HTMLElement | null): HTMLElement | null {
    return slide?.querySelector('img') ?? slide;
  }

  private layers(ref: ComponentRef<LightboxDialog>): Element[] {
    return Array.from(
      ref.instance.dialogElement.querySelectorAll(':scope > :not(gallery), :scope > gallery > :not(g-slider)')
    );
  }

  private async waitForTransition(ref: ComponentRef<LightboxDialog>): Promise<void> {
    while (!ref.hostView.destroyed && this.document.activeViewTransition) {
      await this.document.activeViewTransition.finished.catch(() => undefined);
    }
  }

  private render(ref: ComponentRef<LightboxDialog>): void {
    ref.changeDetectorRef.detectChanges();
  }
}
