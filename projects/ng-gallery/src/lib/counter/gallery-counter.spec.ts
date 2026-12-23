import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, DebugElement, signal, Signal, viewChild, WritableSignal } from '@angular/core';
import { By } from '@angular/platform-browser';
import {
  Gallery,
  GalleryImage,
  GalleryItemDef,
  GalleryItemData,
  GalleryCounter,
  GalleryCounterPlacement,
  GalleryDock
} from 'ng-gallery';
import { img1, img2, img3 } from '../tests/test-images';

@Component({
  imports: [Gallery, GalleryCounter, GalleryItemDef, GalleryImage],
  template: `
    <gallery [items]="items()" [style.width.px]="width" [style.height.px]="height">
      <img *galleryItemDef="let item" galleryImage [src]="item.src" />

      <gallery-counter [position]="position()" [docked]="docked()" [placement]="placement()" />
    </gallery>
  `
})
export class TestComponent {
  items: WritableSignal<GalleryItemData[]> = signal([{ src: img1 }, { src: img2 }, { src: img3 }]);
  width: number = 500;
  height: number = 300;

  position: WritableSignal<GalleryDock> = signal('top');
  docked: WritableSignal<boolean> = signal(false);
  placement: WritableSignal<GalleryCounterPlacement> = signal('center');

  gallery: Signal<Gallery> = viewChild(Gallery);
}

describe('Gallery counter component', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let counterComponent: GalleryCounter;
  let counterComponentElement: DebugElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestComponent);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;

    counterComponentElement = fixture.debugElement.query(By.directive(GalleryCounter));
    counterComponent = counterComponentElement.componentInstance;
  });

  it('should create gallery-counter component', () => {
    expect(counterComponent).toBeTruthy();
    expect(counterComponentElement.nativeElement).toHaveClass('g-panel', 'g-counter');
  });

  it('should set the position attribute', async () => {
    await vi.waitUntil(() => component.gallery().hasVisibleItems());
    expect(counterComponent.position()).toBe('top');
    expect((counterComponentElement.nativeElement as HTMLElement).getAttribute('position')).toBe('top');
    expect(counterComponentElement.nativeElement).toHaveStyle({
      gridArea: 'center',
      alignSelf: 'start',
      justifySelf: 'center'
    });

    component.position.set('bottom');
    fixture.detectChanges();

    expect(counterComponent.position()).toBe('bottom');
    expect((counterComponentElement.nativeElement as HTMLElement).getAttribute('position')).toBe('bottom');
  });

  it('should float in a corner using position and placement', () => {
    component.position.set('bottom');
    component.placement.set('end');
    fixture.detectChanges();

    expect(counterComponent.slotPosition()).toBe('center');
    expect(counterComponent.slotAlign()).toBe('end');
    expect(counterComponent.slotJustify()).toBe('end');
  });

  it('should dock the counter on a gallery edge', () => {
    component.position.set('bottom');
    component.placement.set('start');
    component.docked.set(true);
    fixture.detectChanges();

    expect(counterComponent.slotPosition()).toBe('bottom');
    expect(counterComponent.slotAlign()).toBe('center');
    expect(counterComponent.slotJustify()).toBe('start');
  });

  it.each([
    { position: 'start', docked: false, placement: 'end', align: 'end', justify: 'start' },
    { position: 'end', docked: false, placement: 'start', align: 'start', justify: 'end' },
    { position: 'start', docked: true, placement: 'center', align: 'center', justify: 'center' },
    { position: 'end', docked: true, placement: 'end', align: 'end', justify: 'center' }
  ] as const)(
    'should align a counter at $position when docked=$docked',
    ({ position, docked, placement, align, justify }) => {
      component.position.set(position);
      component.docked.set(docked);
      component.placement.set(placement);
      fixture.detectChanges();

      expect(counterComponent.slotAlign()).toBe(align);
      expect(counterComponent.slotJustify()).toBe(justify);
    }
  );

  it('should calculate counter based on current index and total number of items', async () => {
    await vi.waitUntil(() => component.gallery().hasVisibleItems());
    expect(counterComponentElement.nativeElement).toHaveTextContent('1 / 3');

    component.gallery().next({ behavior: 'auto' });

    await vi.waitFor(() => {
      expect(counterComponentElement.nativeElement).toHaveTextContent('2 / 3');
    });
  });

  it('should display 0/0 if items array is empty', async () => {
    component.items.set([]);
    fixture.detectChanges();
    expect(counterComponentElement.nativeElement).toHaveTextContent('0 / 0');
  });
});
