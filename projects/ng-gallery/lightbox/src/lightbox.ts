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
  InputSignalWithTransform,
  output,
  OutputEmitterRef
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { GALLERY_A11Y_OPTIONS, GALLERY_INITIAL_INDEX, GalleryA11yOptions, canTransition } from 'ng-gallery';
import {
  LIGHTBOX_OPTIONS,
  LightboxOptions,
  DialogClosePolicy,
  LightboxCloseEvent,
  LightboxCloseReason,
  LightboxOpenEvent
} from './lightbox.model';
import { LightboxDialog } from './lightbox-dialog';
import { LightboxTransition } from './lightbox-transition';
import { requestDialogClose, takeDialogCloseReason } from './lightbox-closedby.token';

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

  /** @internal Initial index used to initialize the gallery. */
  readonly initialIndex: WritableSignal<number> = signal<number>(0);

  /** Emits immediately before the lightbox starts opening. */
  readonly beforeOpened: OutputEmitterRef<LightboxOpenEvent> = output<LightboxOpenEvent>();

  /** Emits after the lightbox opening transition completes. */
  readonly opened: OutputEmitterRef<LightboxOpenEvent> = output<LightboxOpenEvent>();

  /** Emits immediately before the lightbox starts closing. */
  readonly beforeClosed: OutputEmitterRef<LightboxCloseEvent> = output<LightboxCloseEvent>();

  /** Emits after the lightbox closing transition and teardown complete. */
  readonly closed: OutputEmitterRef<LightboxCloseEvent> = output<LightboxCloseEvent>();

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

  /** @internal */
  lightboxRef: ComponentRef<LightboxDialog>;

  private closing = false;
  private reopen?: () => void;

  /**
   * Opens the lightbox.
   * @param i Index of the item to show.
   * @param origin The thumbnail the lightbox opens from, used by `viewTransition`.
   */
  open(i: number = 0, origin?: HTMLElement): void {
    if (this.closing || this.lightboxRef) {
      if (!this.lightboxRef?.instance.dialogElement.open) this.reopen = () => this.open(i, origin);
      return;
    }
    const thumb: HTMLElement | null =
      origin && canTransition(this.document) ? (origin.querySelector('img') ?? origin) : null;

    const ref: ComponentRef<LightboxDialog> = this.createDialog(i, thumb);
    if (thumb) {
      let closingEvent: LightboxCloseEvent | null = null;
      this.transition.open(ref, i, thumb, () => this.destroy(ref), {
        opened: () => this.opened.emit({ index: i }),
        beforeClosed: (reason: LightboxCloseReason) => {
          closingEvent = this.beginClose(ref, i, reason);
        },
        closed: () => {
          if (closingEvent) this.endClose(closingEvent);
        }
      });
    } else {
      void this.emitOpenedAfterAnimations(ref, i);
    }
  }

  /** Closes the lightbox with the `programmatic` close reason. */
  close(): void {
    const dialog: HTMLDialogElement | undefined = this.lightboxRef?.instance.dialogElement;
    if (dialog?.open && !this.closing) requestDialogClose(dialog, 'programmatic');
  }

  private async emitOpenedAfterAnimations(ref: ComponentRef<LightboxDialog>, index: number): Promise<void> {
    const dialog = ref.instance.dialogElement;
    await Promise.allSettled(dialog.getAnimations({ subtree: false }).map(animation => animation.finished));
    if (dialog.open && !ref.hostView.destroyed) this.opened.emit({ index });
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

  private createDialog(i: number, thumb: HTMLElement | null): ComponentRef<LightboxDialog> {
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
    this.beforeOpened.emit({ index: i });
    dialogElement.showModal();
    dialogElement.querySelector<HTMLElement>('g-slider')?.focus();

    const close = async (reason: LightboxCloseReason): Promise<void> => {
      const closingEvent: LightboxCloseEvent | null = this.beginClose(ref, i, reason);
      if (!closingEvent) return;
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
        this.endClose(closingEvent);
      }
    };
    dialogElement.addEventListener('cancel', event => {
      const reason: LightboxCloseReason = takeDialogCloseReason(dialogElement) ?? 'escape';
      ref.instance.closeReason = reason;
      if (!event.cancelable || event.defaultPrevented || ref.instance.phase() === 'opening') return;
      if (ref.instance.phase() === 'preparing') {
        event.preventDefault();
        void close(reason);
        return;
      }
      if (!thumb && CSS.supports('overlay: auto')) {
        void close(reason);
        return;
      }
      event.preventDefault();
      void close(reason);
    });
    dialogElement.addEventListener('close', () => void close(ref.instance.closeReason ?? 'programmatic'), {
      once: true
    });
    return ref;
  }

  private beginClose(
    ref: ComponentRef<LightboxDialog>,
    initialIndex: number,
    reason: LightboxCloseReason
  ): LightboxCloseEvent | null {
    if (this.closing || ref.hostView.destroyed) return null;
    this.closing = true;
    const active: HTMLElement | null = ref.instance.dialogElement.querySelector('.g-active-item');
    const index: number = Number(active?.getAttribute('galleryIndex'));
    const event: LightboxCloseEvent = { index: Number.isInteger(index) ? index : initialIndex, reason };
    this.beforeClosed.emit(event);
    return event;
  }

  private endClose(event: LightboxCloseEvent): void {
    this.closed.emit(event);
    this.closing = false;
    const reopen = this.reopen;
    this.reopen = undefined;
    reopen?.();
  }

  /** Destroys the given dialog, a newer one that opened meanwhile stays */
  private destroy(ref: ComponentRef<LightboxDialog> | null = this.lightboxRef): void {
    if (!ref || ref.hostView.destroyed) return;
    this.appRef.detachView(ref.hostView);
    ref.destroy();
    if (this.lightboxRef === ref) this.lightboxRef = null;
  }

  /** @internal */
  ngOnDestroy(): void {
    this.reopen = undefined;
    this.destroy();
  }
}
