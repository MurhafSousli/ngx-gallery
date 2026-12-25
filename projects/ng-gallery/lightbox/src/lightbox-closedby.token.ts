import { InjectionToken } from '@angular/core';
import { LightboxCloseReason } from './lightbox.model';

const requestedCloseReasons: WeakMap<HTMLDialogElement, LightboxCloseReason> = new WeakMap<
  HTMLDialogElement,
  LightboxCloseReason
>();

export const DIALOG_CLOSEDBY_SUPPORTED = new InjectionToken<boolean>('DIALOG_CLOSEBY_SUPPORTED', {
  factory: () => 'closedBy' in HTMLDialogElement.prototype
});

export function requestDialogClose(dialog: HTMLDialogElement, reason: LightboxCloseReason): void {
  requestedCloseReasons.set(dialog, reason);
  if (typeof dialog.requestClose === 'function') {
    dialog.requestClose();
  } else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) {
    dialog.close();
  }
}

export function takeDialogCloseReason(dialog: HTMLDialogElement): LightboxCloseReason | undefined {
  const reason: LightboxCloseReason | undefined = requestedCloseReasons.get(dialog);
  requestedCloseReasons.delete(dialog);
  return reason;
}
