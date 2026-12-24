import { Component, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Lightbox, LightboxModule } from 'ng-gallery/lightbox';
import { img1, img2, img3 } from '../../src/lib/tests/test-images';

@Component({
  imports: [LightboxModule],
  template: `
    <ng-template lightbox #lightbox="lightbox" [disableAnimation]="disableAnimation()">
      <gallery [items]="items">
        <img *galleryItemDef="let item" galleryImage [src]="item.src" />
        <gallery-nav />
      </gallery>
    </ng-template>

    <gallery-grid [items]="items" [lightbox]="lightbox" [viewTransition]="viewTransition()">
      <button *galleryGridItemDef="let item" class="thumb"><img [src]="item.src" alt="" /></button>
    </gallery-grid>
  `
})
class TestComponent {
  items = [{ src: img1 }, { src: img2 }, { src: img3 }];
  viewTransition: WritableSignal<boolean> = signal(true);
  disableAnimation: WritableSignal<boolean> = signal(false);
  lightbox = viewChild(Lightbox);
}

describe('Lightbox view transition', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let startViewTransition: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    startViewTransition = vi.spyOn(document, 'startViewTransition').mockImplementation(((
      update: () => Promise<void>
    ) => {
      const finished: Promise<void> = Promise.resolve().then(update);
      return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
    }) as unknown as typeof document.startViewTransition);

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    fixture.autoDetectChanges();
  });

  afterEach(() => {
    component.lightbox().lightboxRef?.instance.dialogElement.close();
    vi.restoreAllMocks();
  });

  const thumb = (): HTMLButtonElement => fixture.nativeElement.querySelector('[data-index="1"] button.thumb');
  const thumbCell = (): HTMLElement => thumb().closest('.g-grid-item');

  it('should pass the clicked element as the origin when enabled', async () => {
    const showModal = vi.spyOn(component.lightbox(), 'showModal');
    thumb().click();

    expect(showModal).toHaveBeenCalledExactlyOnceWith(1, thumbCell());
    await vi.waitFor(() => expect(startViewTransition).toHaveBeenCalledOnce());
  });

  it('should keep the dialog hidden until the transition reveals it', async () => {
    thumb().click();
    const dialog: HTMLDialogElement = component.lightbox().lightboxRef.instance.dialogElement;

    expect(dialog.open).toBe(true);
    expect(dialog).toHaveAttribute('pending');
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('pending'));
  });

  it('should open the dialog and restore its animation once the morph is done', async () => {
    const beforeOpened = vi.fn();
    const opened = vi.fn();
    component.lightbox().beforeOpened.subscribe(beforeOpened);
    component.lightbox().opened.subscribe(opened);

    thumb().click();
    expect(beforeOpened).toHaveBeenCalledWith({ index: 1 });
    await vi.waitFor(() => expect(component.lightbox().lightboxRef).toBeDefined());

    const dialog: HTMLDialogElement = component.lightbox().lightboxRef.instance.dialogElement;
    expect(dialog.open).toBe(true);
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('animationDisabled'));
    await vi.waitFor(() => expect(opened).toHaveBeenCalledWith({ index: 1 }));
  });

  it('should restore slider focus after the opening morph', async () => {
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      const finished: Promise<void> = Promise.resolve()
        .then(update)
        .then(() =>
          component
            .lightbox()
            .lightboxRef.instance.dialogElement.querySelector<HTMLButtonElement>('.g-close-button')
            ?.focus()
        );
      return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
    });

    thumb().click();
    const dialog = component.lightbox().lightboxRef.instance.dialogElement;
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('animationDisabled'));

    expect(document.activeElement).toBe(dialog.querySelector('g-slider'));
  });

  it('should animate the dialog when the browser skips the opening morph', async () => {
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      const finished = Promise.resolve().then(update);
      return {
        finished,
        ready: Promise.reject(new DOMException('Skipped', 'AbortError')),
        updateCallbackDone: finished
      };
    });
    thumb().click();
    const dialog = component.lightbox().lightboxRef.instance.dialogElement;
    await vi.waitFor(() => {
      expect(dialog).not.toHaveAttribute('pending');
      expect(dialog.getAnimations().some(animation => animation instanceof CSSAnimation)).toBe(true);
    });
    expect(dialog.open).toBe(true);
  });

  it('should keep the dialog animation disabled when the option is set', async () => {
    component.disableAnimation.set(true);
    fixture.detectChanges();
    thumb().click();
    await vi.waitFor(() => expect(startViewTransition).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(component.lightbox().lightboxRef).toBeDefined());

    await vi.waitFor(() =>
      expect(component.lightbox().lightboxRef.instance.dialogElement).toHaveAttribute('animationDisabled')
    );
  });

  it('should keep the dialog pending until another document transition finishes', async () => {
    let finish: () => void;
    const finished = new Promise<void>(resolve => (finish = resolve));
    const active = vi.spyOn(document, 'activeViewTransition', 'get').mockReturnValue({ finished } as ViewTransition);
    thumb().click();
    const dialog = component.lightbox().lightboxRef.instance.dialogElement;
    try {
      await vi.waitFor(() => expect(active).toHaveBeenCalled());
      expect(dialog).toHaveAttribute('pending');
      expect(startViewTransition).not.toHaveBeenCalled();
    } finally {
      active.mockReturnValue(null);
      finish();
    }
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('pending'));
    expect(startViewTransition).toHaveBeenCalledOnce();
  });

  it('should capture the open dialog before the close button removes it from the top layer', async () => {
    thumb().click();
    const dialog = component.lightbox().lightboxRef.instance.dialogElement;
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('animationDisabled'));
    let openAtCapture = false;
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      openAtCapture = dialog.open;
      const finished = Promise.resolve().then(update);
      return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
    });
    dialog.querySelector<HTMLButtonElement>('.g-close-button').click();
    await vi.waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(2));
    expect(openAtCapture).toBe(true);
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
  });

  it('should morph the active item back to its thumbnail after navigating', async () => {
    thumb().click();
    const dialog = component.lightbox().lightboxRef.instance.dialogElement;
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('animationDisabled'));

    dialog.querySelector<HTMLButtonElement>('[galleryNavButton="next"]').click();
    await vi.waitFor(() => expect(dialog.querySelector('.g-active-item')).toHaveAttribute('galleryIndex', '2'));

    let sourceElement: HTMLElement | undefined;
    let targetElement: HTMLElement | undefined;
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      sourceElement = Array.from(document.querySelectorAll<HTMLElement>('*')).find(
        element => element.style.getPropertyValue('view-transition-name') === 'g-hero'
      );
      const finished = Promise.resolve()
        .then(update)
        .then(() => {
          targetElement = Array.from(document.querySelectorAll<HTMLElement>('*')).find(
            element => element.style.getPropertyValue('view-transition-name') === 'g-hero'
          );
        });
      return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
    });

    dialog.querySelector<HTMLButtonElement>('.g-close-button').click();
    await vi.waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(2));

    expect(sourceElement).toBe(dialog.querySelector('.g-active-item img'));
    expect(targetElement).toBe(fixture.nativeElement.querySelector('[data-index="2"] img'));
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
  });

  it('should reverse an opening transition when close is requested before it is ready', async () => {
    let finishTransition: () => void;
    let makeTransitionReady: () => void;
    const finished = new Promise<void>(resolve => (finishTransition = resolve));
    const ready = new Promise<void>(resolve => (makeTransitionReady = resolve));
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      const updateCallbackDone = Promise.resolve().then(update);
      return { ready: updateCallbackDone.then(() => ready), updateCallbackDone, finished, skipTransition: vi.fn() };
    });
    const animation = {
      effect: { target: document.documentElement, pseudoElement: '::view-transition-group(g-hero)' },
      reverse: vi.fn()
    } as unknown as Animation;
    vi.spyOn(document, 'getAnimations').mockReturnValue([animation]);

    const lightbox = component.lightbox();
    const beforeOpened = vi.fn();
    const opened = vi.fn();
    const beforeClosed = vi.fn();
    const closed = vi.fn();
    lightbox.beforeOpened.subscribe(beforeOpened);
    lightbox.opened.subscribe(opened);
    lightbox.beforeClosed.subscribe(beforeClosed);
    lightbox.closed.subscribe(closed);

    thumb().click();
    expect(beforeOpened).toHaveBeenCalledWith({ index: 1 });
    const dialog = lightbox.lightboxRef.instance.dialogElement;
    await vi.waitFor(() => expect(lightbox.lightboxRef.instance.phase()).toBe('opening'));

    dialog.querySelector<HTMLButtonElement>('.g-close-button').click();
    expect(dialog.open).toBe(true);
    expect(animation.reverse).not.toHaveBeenCalled();

    makeTransitionReady();
    await vi.waitFor(() => expect(animation.reverse).toHaveBeenCalledOnce());
    finishTransition();
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
    expect(opened).not.toHaveBeenCalled();
    expect(beforeClosed).toHaveBeenCalledWith({ index: 1, reason: 'close-button' });
    expect(closed).toHaveBeenCalledWith({ index: 1, reason: 'close-button' });
  });

  it('should reverse the fallback animation if the browser skips the opening transition', async () => {
    let rejectReady: (reason?: unknown) => void;
    const ready = new Promise<void>((_, reject) => (rejectReady = reject));
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      const updateCallbackDone = Promise.resolve().then(update);
      return { ready: updateCallbackDone.then(() => ready), updateCallbackDone, finished: updateCallbackDone };
    });

    thumb().click();
    const lightbox = component.lightbox();
    const dialog = lightbox.lightboxRef.instance.dialogElement;
    let finishFallback: () => void;
    const fallbackFinished = new Promise<void>(resolve => (finishFallback = resolve));
    const fallbackAnimation = { finished: fallbackFinished, reverse: vi.fn() } as unknown as Animation;
    vi.spyOn(dialog, 'getAnimations').mockReturnValue([fallbackAnimation]);
    await vi.waitFor(() => expect(lightbox.lightboxRef.instance.phase()).toBe('opening'));

    dialog.querySelector<HTMLButtonElement>('.g-close-button').click();
    rejectReady(new DOMException('Skipped', 'AbortError'));

    await vi.waitFor(() => expect(fallbackAnimation.reverse).toHaveBeenCalledOnce());
    expect(dialog.isConnected).toBe(true);
    finishFallback();
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
  });

  it('should wait for the closing snapshot to finish before creating the next dialog', async () => {
    const lightbox = component.lightbox();
    thumb().click();
    const first = lightbox.lightboxRef.instance.dialogElement;
    await vi.waitFor(() => expect(first).not.toHaveAttribute('pending'));
    let finishClose: () => void;
    const closing = new Promise<void>(resolve => (finishClose = resolve));
    startViewTransition.mockImplementationOnce((update: () => Promise<void>) => {
      const ready = Promise.resolve().then(update);
      return { ready, updateCallbackDone: ready, finished: closing };
    });

    first.close();
    lightbox.showModal(2, thumb());
    try {
      await vi.waitFor(() => expect(first.isConnected).toBe(false));
      expect(document.querySelector('dialog[lightbox]')).toBeNull();
      expect(lightbox.initialIndex()).toBe(1);
    } finally {
      finishClose();
    }
    await vi.waitFor(() => expect(lightbox.lightboxRef?.instance.dialogElement.open).toBe(true));
    expect(lightbox.initialIndex()).toBe(2);
  });

  it('should not use a view transition when disabled', () => {
    component.viewTransition.set(false);
    fixture.detectChanges();

    const showModal = vi.spyOn(component.lightbox(), 'showModal');
    thumb().click();

    expect(showModal).toHaveBeenCalledExactlyOnceWith(1);
    expect(startViewTransition).not.toHaveBeenCalled();
    expect(component.lightbox().lightboxRef.instance.dialogElement).not.toHaveAttribute('animationDisabled');
  });

  it('should open without a transition when there is no origin element', () => {
    component.lightbox().showModal(2);

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(component.lightbox().lightboxRef.instance.dialogElement.open).toBe(true);
  });
});
