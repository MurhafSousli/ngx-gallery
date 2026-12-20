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
  imageReady,
  morphTransition,
  whenVisible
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
    const thumb: HTMLElement | null = this.viewTransition() && origin && canTransition(this.document)
      ? origin.querySelector('img') ?? origin
      : null;

    const ref: ComponentRef<LightboxDialog> = this.open(i, thumb);
    if (thumb) {
      void this.morphOpen(ref, i, thumb);
    }
  }

  /**
   * The dialog opens hidden and settles (scroll, image load) while the page keeps rendering.
   * Then the transition only reveals it, so rendering is never paused for long.
   */
  private async morphOpen(ref: ComponentRef<LightboxDialog>, i: number, thumb: HTMLElement): Promise<void> {
    const dialog: HTMLDialogElement = ref.instance.dialogElement;
    dialog.setAttribute('pending', '');

    await new Promise<void>((resolve: () => void) => afterNextRender(resolve, { injector: this.injector }));
    const target: HTMLElement | null = this.slideImage(await whenVisible(this.document, () => this.slide(ref, i), 500));
    await imageReady(target, 500);

    if (!dialog.open) return;
    await morphTransition(this.document, thumb, async () => {
      dialog.removeAttribute('pending');
      return target;
    }, { layers: () => this.layers(ref) });

    // A close that does not morph back (e.g. the user moved to another item) plays the dialog animation
    if (!this.disableAnimation() && !ref.hostView.destroyed) {
      ref.instance.disableAnimation = false;
      ref.changeDetectorRef.detectChanges();
    }
  }

  private async morphClose(ref: ComponentRef<LightboxDialog>, i: number, thumb: HTMLElement): Promise<void> {
    // Morph back only when the user is still on the item the lightbox opened at
    const active: HTMLElement | null = this.slide(ref);
    if (!thumb.isConnected || !canTransition(this.document) || active?.getAttribute('galleryIndex') !== `${ i }`) {
      return this.destroyAfterAnimation(ref);
    }
    await morphTransition(this.document, this.slideImage(active), async () => {
      this.destroy(ref);
      return thumb;
    }, { layers: () => this.layers(ref) });
  }

  /** Waits for the closing animation of the dialog, if any */
  private destroyAfterAnimation(ref: ComponentRef<LightboxDialog>): Promise<void> {
    const animations: Animation[] = ref.instance.dialogElement.getAnimations({ subtree: false });
    return Promise.allSettled(animations.map((animation: Animation) => animation.finished)).then(() => this.destroy(ref));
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

  private open(i: number, thumb: HTMLElement | null): ComponentRef<LightboxDialog> {
    this.initialIndex.set(i);

    // Create the lightbox component
    const ref: ComponentRef<LightboxDialog> = this.lightboxRef = createComponent(LightboxDialog, {
      environmentInjector: this.environmentInjector
    });
    ref.instance.templateRef = this.templateRef;
    ref.instance.closedBy = this.closedBy();
    ref.instance.hideCloseButton = this.hideCloseButton();
    // The morph replaces the dialog animation
    ref.instance.disableAnimation = this.disableAnimation() || !!thumb;
    ref.instance.class = this.panelClass();
    ref.instance.ariaLabel = this.ariaLabel();
    ref.instance.ariaLabelledBy = this.ariaLabelledBy();
    const dialogElement: HTMLDialogElement = ref.instance.dialogElement;

    this.appRef.attachView(ref.hostView);
    this.document.body.appendChild(ref.location.nativeElement);
    dialogElement.showModal();

    // Closed before the opening morph revealed it, there is nothing on screen to morph
    dialogElement.addEventListener('close', () => {
      if (!thumb || dialogElement.hasAttribute('pending')) {
        void this.destroyAfterAnimation(ref);
      } else {
        void this.morphClose(ref, i, thumb);
      }
    }, { once: true });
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
    this.destroy();
  }
}
