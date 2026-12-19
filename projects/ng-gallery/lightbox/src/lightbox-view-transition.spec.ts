import { Component, signal, viewChild, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Lightbox, LightboxModule } from 'ng-gallery/lightbox';
import { img1, img2, img3 } from '../../src/lib/tests/test-images';

@Component({
  imports: [LightboxModule],
  template: `
    <ng-template lightbox #lightbox="lightbox" [viewTransition]="viewTransition()" [disableAnimation]="disableAnimation()">
      <gallery [items]="items"><img *galleryItemDef="let item" galleryImage [src]="item.src"/></gallery>
    </ng-template>

    <button class="thumb" [lightboxFor]="lightbox" [lightboxIndex]="1"><img [src]="items[1].src" alt=""/></button>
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
    startViewTransition = vi.spyOn(document, 'startViewTransition').mockImplementation(((update: () => Promise<void>) => {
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

  const thumb = (): HTMLButtonElement => fixture.nativeElement.querySelector('button.thumb');

  it('should pass the clicked element as the origin when enabled', async () => {
    const showModal = vi.spyOn(component.lightbox(), 'showModal');
    thumb().click();

    expect(showModal).toHaveBeenCalledExactlyOnceWith(1, thumb());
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
    thumb().click();
    await vi.waitFor(() => expect(component.lightbox().lightboxRef).toBeDefined());

    const dialog: HTMLDialogElement = component.lightbox().lightboxRef.instance.dialogElement;
    expect(dialog.open).toBe(true);
    await vi.waitFor(() => expect(dialog).not.toHaveAttribute('animationDisabled'));
  });

  it('should keep the dialog animation disabled when the option is set', async () => {
    component.disableAnimation.set(true);
    fixture.detectChanges();
    thumb().click();
    await vi.waitFor(() => expect(startViewTransition).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(component.lightbox().lightboxRef).toBeDefined());

    await vi.waitFor(() => expect(component.lightbox().lightboxRef.instance.dialogElement).toHaveAttribute('animationDisabled'));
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
