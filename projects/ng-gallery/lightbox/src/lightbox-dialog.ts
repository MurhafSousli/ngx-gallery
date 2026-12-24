import { Component, inject, Injector, OnDestroy, ElementRef, TemplateRef, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LightboxCloseButton } from './lightbox-close-button';
import { LIGHTBOX_DIALOG, LightboxRef, DialogClosePolicy, LightboxCloseReason } from './lightbox.model';
import { DIALOG_CLOSEDBY_SUPPORTED, requestDialogClose } from './lightbox-closedby.token';

@Component({
  host: {
    '[class]': 'class || null',
    '[attr.aria-label]': '!ariaLabelledBy ? ariaLabel : null',
    '[attr.aria-labelledby]': 'ariaLabelledBy || null',
    '[attr.closedby]': 'closedBy',
    '[attr.pending]': 'phase() === "preparing" ? "" : null',
    '[attr.closing]': 'phase() === "closing" ? "" : null',
    '[attr.fallback]': 'phase() === "fallback" && !disableAnimation ? "" : null',
    '[attr.animationDisabled]': 'disableAnimation || phase() === "preparing" || phase() === "opening" ? "" : null'
  },
  selector: 'dialog[lightbox]',
  template: `
    <ng-container *ngTemplateOutlet="templateRef; injector: injector" />

    <!-- The default close button must be placed under the template outlet to avoid setting hasCustomCloseButton after the default button is initialized -->
    @if (!hideCloseButton && !hasCustomCloseButton) {
      <button lightboxCloseButton defaultCloseButton>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    }
  `,
  providers: [{ provide: LIGHTBOX_DIALOG, useExisting: LightboxDialog }],
  styleUrls: ['../../variables.scss', 'lightbox-dialog.scss'],
  imports: [NgTemplateOutlet, LightboxCloseButton]
})
export class LightboxDialog implements LightboxRef, OnDestroy {
  private readonly isClosedBySupported: boolean = inject(DIALOG_CLOSEDBY_SUPPORTED);

  readonly injector: Injector = inject(Injector);

  readonly dialogElement: HTMLDialogElement = inject(ElementRef<HTMLDialogElement>).nativeElement;

  closedBy: DialogClosePolicy;

  closeReason: LightboxCloseReason | null = null;

  hideCloseButton: boolean;

  hasCustomCloseButton: boolean;

  disableAnimation: boolean;

  readonly phase = signal<'preparing' | 'opening' | 'fallback' | 'open' | 'closing'>('open');

  class: string | string[];

  ariaLabelledBy: string;

  ariaLabel: string;

  templateRef: TemplateRef<any>;

  private readonly destroyer: AbortController = new AbortController();

  constructor() {
    let mouseDownTarget: EventTarget;
    let mouseDownPoint: { x: number; y: number };

    // Track where the press starts
    this.dialogElement.addEventListener(
      'mousedown',
      (e: MouseEvent) => {
        mouseDownTarget = e.target;
        mouseDownPoint = { x: e.clientX, y: e.clientY };
      },
      { signal: this.destroyer.signal }
    );

    // The gallery fills the dialog, so native backdrop close never fires; treat the empty slide area as the backdrop.
    this.dialogElement.addEventListener(
      'click',
      (e: MouseEvent) => {
        if (this.closedBy !== 'any' || !mouseDownPoint) return;

        const target: HTMLElement = e.target as HTMLElement;
        // Not an item click or drag-release
        if (!target.closest || target.closest('button, gallery-nav, gallery-counter, gallery-thumbs')) return;
        if (Math.hypot(e.clientX - mouseDownPoint.x, e.clientY - mouseDownPoint.y) > 5) return;

        const slide: HTMLElement = target.closest('.g-slider-item');
        if (!slide) {
          if (target === this.dialogElement || target.localName === 'gallery' || target.localName === 'g-slider') {
            requestDialogClose(this.dialogElement, 'backdrop');
          }
          return;
        }
        const content: Element = slide.querySelector(':scope > :not(.g-item-loader, .g-item-error)');
        const rect: DOMRect = content?.getBoundingClientRect();
        const insideContent: boolean =
          !!rect &&
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;

        if (!insideContent) requestDialogClose(this.dialogElement, 'backdrop');
      },
      { signal: this.destroyer.signal }
    );

    if (!this.isClosedBySupported) {
      this.dialogElement.addEventListener(
        'click',
        (e: PointerEvent) => {
          // Only respond to the primary (left) button
          if (this.closedBy !== 'any') return;

          if (e.target === e.currentTarget && mouseDownTarget === e.currentTarget) {
            const rect: DOMRect = this.dialogElement.getBoundingClientRect();

            const inside: boolean =
              e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;

            if (!inside) {
              requestDialogClose(this.dialogElement, 'backdrop');
            }
          }
        },
        { signal: this.destroyer.signal }
      );
    }
  }

  ngOnDestroy(): void {
    this.destroyer.abort();
  }
}
