import {
  Directive,
  input,
  inject,
  signal,
  createComponent,
  booleanAttribute,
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
import { GALLERY_A11Y_OPTIONS, GALLERY_INITIAL_INDEX, GalleryA11yOptions, canTransition } from 'ng-gallery';
import { LIGHTBOX_OPTIONS, LightboxOptions, DialogClosePolicy } from './lightbox.model';
import { LightboxDialog } from './lightbox-dialog';
import { LightboxTransition } from './lightbox-transition';

@Directive({
  selector: 'ng-template[lightbox]',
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
  private readonly transition: LightboxTransition = inject(LightboxTransition);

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
  readonly hideCloseButton: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    this.defaultOptions.hideCloseButton,
    { transform: booleanAttribute }
  );

  /**
   * Whether to disable opening and closing animations.
   * Respects user 'prefers-reduced-motion' settings automatically.
   */
  readonly disableAnimation: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(
    this.defaultOptions.disableAnimation,
    { transform: booleanAttribute }
  );

  lightboxRef: ComponentRef<LightboxDialog>;

  private closing = false;
  private reopen?: () => void;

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
    const thumb: HTMLElement | null =
      origin && canTransition(this.document) ? (origin.querySelector('img') ?? origin) : null;

    const ref: ComponentRef<LightboxDialog> = this.open(i, thumb);
    if (thumb) {
      this.transition.open(ref, i, thumb, () => this.destroy(ref));
    }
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

  /** Flush signal-driven host bindings before the browser captures a state or reads its animations. */
  private render(ref: ComponentRef<LightboxDialog>): void {
    ref.changeDetectorRef.detectChanges();
  }

  private open(i: number, thumb: HTMLElement | null): ComponentRef<LightboxDialog> {
    this.initialIndex.set(i);

    // Create the lightbox component
    const ref: ComponentRef<LightboxDialog> = (this.lightboxRef = createComponent(LightboxDialog, {
      environmentInjector: this.environmentInjector
    }));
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
    this.render(ref);
    dialogElement.showModal();
    dialogElement.querySelector<HTMLElement>('g-slider')?.focus();

    const close = async (): Promise<void> => {
      if (this.closing || ref.hostView.destroyed) return;
      this.closing = true;
      try {
        if (!thumb || ref.instance.phase() === 'preparing') {
          await this.destroyAfterAnimation(ref);
        } else {
          await this.transition.close(
            ref,
            i,
            thumb,
            () => this.destroy(ref),
            () => this.destroyAfterAnimation(ref)
          );
        }
      } finally {
        this.closing = false;
        const reopen = this.reopen;
        this.reopen = undefined;
        reopen?.();
      }
    };
    dialogElement.addEventListener('cancel', event => {
      if (
        !event.cancelable ||
        event.defaultPrevented ||
        ref.instance.phase() === 'opening' ||
        ref.instance.phase() === 'preparing'
      )
        return;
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
