import { InjectionToken } from '@angular/core';

export const DIALOG_CLOSEDBY_SUPPORTED = new InjectionToken<boolean>('DIALOG_CLOSEBY_SUPPORTED', {
  factory: () => 'closedBy' in HTMLDialogElement.prototype
});

export function requestDialogClose(dialog: HTMLDialogElement): void {
  if (typeof dialog.requestClose === 'function') {
    dialog.requestClose();
  } else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) {
    dialog.close();
  }
}
