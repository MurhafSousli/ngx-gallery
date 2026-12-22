import {
  Directive,
  input,
  inject,
  signal,
  Injector,
  createComponent,
  booleanAttribute,
  afterNextRender,
  OnDestroy,
  TemplateRef,
  InputSignal,
  ComponentRef,
  WritableSignal,
  ApplicationRef,
  EnvironmentInjector,
  InputSignalWithTransform
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  GALLERY_A11Y_OPTIONS,
  GALLERY_INITIAL_INDEX,
  GalleryA11yOptions,
  canTransition,
  morphTransition
} from 'ng-gallery';
import { LIGHTBOX_OPTIONS, LightboxOptions, DialogClosePolicy } from './lightbox.model';
import { LightboxDialog } from './lightbox-dialog';

@Directive({
  selector: '[lightbox]',
  exportAs: 'lightbox',
  providers: [
    {
      provide: GALLERY_INITIAL_INDEX,
      /* v8 ignore next -- @preserve */
      useFactory: () => inject(Lightbox).initialIndex
    }
  ]
})
export class Lightbox implements OnDestroy {
  /**
   * Gallery default config
   */
  private readonly defaultOptions: LightboxOptions = inject(LIGHTBOX_OPTIONS);

  private readonly defaultA11yOptions: GalleryA11yOptions = inject(GALLERY_A11Y_OPTIONS);

  private readonly document: Document = inject(DOCUMENT);
  private readonly appRef: ApplicationRef = inject(ApplicationRef);
  private readonly templateRef: TemplateRef<any> = inject(TemplateRef);
  private readonly environmentInjector: EnvironmentInjector = inject(EnvironmentInjector);
  private readonly injector: Injector = inject(Injector);

  /** Initial index of the gallery. */
  readonly initialIndex: WritableSignal<number> = signal<number>(0);

  /** Determines if the dialog closes via backdrop click, escape key, or only via close button. */
  readonly closedBy: InputSignal<DialogClosePolicy> = input<DialogClosePolicy>(this.defaultOptions.closedBy);

  /** Custom CSS classes to apply to the dialog element */
  readonly panelClass: InputSignal<string | string[]> = input<string | string[]>(this.defaultOptions.panelClass);

  /** Accessible label for the dialog when a visible label is not present */
  readonly ariaLabel: InputSignal<string> = input<string>(this.defaultA11yOptions.lightboxLabel);

  /** Identifies the element that labels the dialog for screen readers */
  readonly ariaLabelledBy: InputSignal<string> = input<string>();

  /**
   * Whether to hide the default close button.
   * If true, you must provide a custom close mechanism within the template.
   */
  readonly hideCloseButton: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(this.defaultOptions.hideCloseButton, {
    transform: booleanAttribute
  });

  /**
   * Whether to disable opening and closing animations.
   * Respects user 'prefers-reduced-motion' settings automatically.
   */
  readonly disableAnimation: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(this.defaultOptions.disableAnimation, {
    transform: booleanAttribute
  });

  lightboxRef: ComponentRef<LightboxDialog>;

  private closing = false;
  private reopen?: () => void;

  /**
   * Morphs the `origin` thumbnail into the lightbox image when opening, and back when closing.
   * It requires passing the `origin` element to `showModal`, which `lightboxFor` does.
   */
  readonly viewTransition: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(this.defaultOptions.viewTransition, {
    transform: booleanAttribute
  });

  /**
   * Opens the lightbox.
   * @param i Index of the item to show.
   * @param origin The thumbnail the lightbox opens from, used by `viewTransition`.
   */
  showModal(i: number = 0, origin?: HTMLElement): void {
    if (this.closing || this.lightboxRef) {
      if (!this.lightboxRef?.instance.dialogElement.open) this.reopen = () => this.showModal(i, origin);
      return;
    }
    const thumb: HTMLElement | null = this.viewTransition() && origin && canTransition(this.document)
      ? origin.querySelector('img') ?? origin
      : null;

    const ref: ComponentRef<LightboxDialog> = this.open(i, thumb);
    if (thumb) {
      this.morphOpen(ref, i, thumb);
    }
  }

  /**
   * The dialog opens hidden and settles (scroll, image load) while the page keeps rendering.
   * Then the transition only reveals it, so rendering is never paused for long.
   */
  private morphOpen(ref: ComponentRef<LightboxDialog>, i: number, thumb: HTMLElement): void {
    afterNextRender(() => {
      if (ref.hostView.destroyed) return;
      const slide = this.slide(ref, i);
      if (!slide) return void this.reveal(ref, thumb, null);
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.intersectionRatio > 0)) return;
        observer.disconnect();
        void this.reveal(ref, thumb, this.slideImage(slide));
      }, { threshold: Number.EPSILON });
      observer.observe(slide);
      ref.onDestroy(() => observer.disconnect());
    }, { injector: this.injector });
  }

  private async reveal(ref: ComponentRef<LightboxDialog>, thumb: HTMLElement, target: HTMLElement | null): Promise<void> {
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
        animations.forEach(animation => animation.reverse());
        fallbackReversal = Promise.allSettled(animations.map(animation => animation.finished)).then(() => undefined);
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
      await morphTransition(this.document, thumb, async () => {
        phase.set('opening');
        this.render(ref);
        return target;
      }, {
        layers: () => this.layers(ref),
        onSkip: fallback,
        onReady: () => {
          transitionReady = true;
          if (reversing) reverse();
        }
      });
    } finally {
      dialog.removeEventListener('cancel', dismiss);
    }
    if (reversing) {
      if (fallbackReversal) await fallbackReversal;
      dialog.close();
      this.destroy(ref);
      return;
    }

    if (phase() === 'opening') phase.set('open');
  }

  private async morphClose(ref: ComponentRef<LightboxDialog>, i: number, thumb: HTMLElement): Promise<void> {
    if (ref.instance.dialogElement.open) await this.waitForTransition(ref);
    if (ref.hostView.destroyed) return;

    // Morph back only when the user is still on the item the lightbox opened at
    const active: HTMLElement | null = this.slide(ref);
    if (!thumb.isConnected || !canTransition(this.document) || active?.getAttribute('galleryIndex') !== `${ i }`) {
      return this.destroyAfterAnimation(ref);
    }
    await morphTransition(this.document, this.slideImage(active), async () => {
      if (ref.instance.dialogElement.open) ref.instance.dialogElement.close();
      this.destroy(ref);
      return thumb;
    }, { layers: () => this.layers(ref) });
  }

  /** Waits for the closing animation of the dialog, if any */
  private destroyAfterAnimation(ref: ComponentRef<LightboxDialog>): Promise<void> {
    const dialog = ref.instance.dialogElement;
    if (dialog.open) {
      ref.instance.phase.set('closing');
      this.render(ref);
    }
    const animations = dialog.getAnimations({ subtree: false });
    return Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (dialog.open) dialog.close();
      this.destroy(ref);
    });
  }

  /** The slide at the given index, or the active one */
  private slide(ref: ComponentRef<LightboxDialog>, i?: number): HTMLElement | null {
    const selector: string = i == null ? '.g-active-item' : `[galleryIndex="${ i }"]`;
    return ref.instance.dialogElement.querySelector(`gallery > g-slider ${ selector }`);
  }

  private slideImage(slide: HTMLElement | null): HTMLElement | null {
    return slide?.querySelector('img') ?? slide;
  }

  /** The dialog UI that stays above the morph, e.g. the close button, navigation and counter */
  private layers(ref: ComponentRef<LightboxDialog>): Element[] {
    return Array.from(ref.instance.dialogElement.querySelectorAll(':scope > :not(gallery), :scope > gallery > :not(g-slider)'));
  }

  /** Wait until the browser has finished its current document transition before starting another. */
  private async waitForTransition(ref: ComponentRef<LightboxDialog>): Promise<void> {
    while (!ref.hostView.destroyed && this.document.activeViewTransition) {
      await this.document.activeViewTransition.finished.catch(() => undefined);
    }
  }

  /** Flush signal-driven host bindings before the browser captures a state or reads its animations. */
  private render(ref: ComponentRef<LightboxDialog>): void {
    ref.changeDetectorRef.detectChanges();
  }

  private open(i: number, thumb: HTMLElement | null): ComponentRef<LightboxDialog> {
    this.initialIndex.set(i);

    // Create the lightbox component
    const ref: ComponentRef<LightboxDialog> = this.lightboxRef = createComponent(LightboxDialog, {
      environmentInjector: this.environmentInjector
    });
    ref.instance.templateRef = this.templateRef;
    ref.instance.closedBy = this.closedBy();
    ref.instance.hideCloseButton = this.hideCloseButton();
    ref.instance.disableAnimation = this.disableAnimation();
    ref.instance.class = this.panelClass();
    ref.instance.ariaLabel = this.ariaLabel();
    ref.instance.ariaLabelledBy = this.ariaLabelledBy();
    const dialogElement: HTMLDialogElement = ref.instance.dialogElement;
    if (thumb) ref.instance.phase.set('preparing');

    this.appRef.attachView(ref.hostView);
    this.document.body.appendChild(ref.location.nativeElement);
    if (thumb) this.render(ref);
    dialogElement.showModal();

    const close = async (): Promise<void> => {
      if (this.closing || ref.hostView.destroyed) return;
      this.closing = true;
      try {
        if (!thumb || ref.instance.phase() === 'preparing') {
          await this.destroyAfterAnimation(ref);
        } else {
          await this.morphClose(ref, i, thumb);
        }
      } finally {
        this.closing = false;
        const reopen = this.reopen;
        this.reopen = undefined;
        reopen?.();
      }
    };
    dialogElement.addEventListener('cancel', event => {
      if (!event.cancelable || event.defaultPrevented || ref.instance.phase() === 'opening' || ref.instance.phase() === 'preparing') return;
      if (!thumb && CSS.supports('overlay: auto')) return;
      event.preventDefault();
      void close();
    });
    dialogElement.addEventListener('close', close, { once: true });
    return ref;
  }

  /** Destroys the given dialog, a newer one that opened meanwhile stays */
  private destroy(ref: ComponentRef<LightboxDialog> | null = this.lightboxRef): void {
    if (!ref || ref.hostView.destroyed) return;
    this.appRef.detachView(ref.hostView);
    ref.destroy();
    if (this.lightboxRef === ref) this.lightboxRef = null;
  }

  ngOnDestroy(): void {
    this.reopen = undefined;
    this.destroy();
  }
}
