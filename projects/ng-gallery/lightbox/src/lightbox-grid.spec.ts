import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal, viewChild, WritableSignal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Lightbox, LightboxGrid, LightboxGridItem, LightboxGridLayout, LightboxModule } from 'ng-gallery/lightbox';
import { img1, img2, img3 } from '../../src/lib/tests/test-images';

@Component({
  imports: [LightboxModule],
  template: `
    <ng-template lightbox disableAnimation #lightbox="lightbox">
      <gallery [items]="items"><img *galleryItemDef="let item" galleryImage [src]="item.src"/></gallery>
    </ng-template>

    <lightbox-grid [items]="items"
                   [target]="lightbox"
                   [layout]="layout()"
                   [size]="size()"
                   [gap]="gap()"
                   [aspectRatio]="aspectRatio()">
      @if (customTemplate()) {
        <span *lightboxGridItemDef="let item; let i = index; let count = count" class="custom">{{ i + 1 }}/{{ count }}</span>
      }
    </lightbox-grid>
  `
})
class TestComponent {
  items: LightboxGridItem[] = [
    { src: img1, thumb: img2, alt: 'one', width: 300, height: 200 },
    { src: img2, alt: 'two' },
    { src: img3, alt: 'three', width: 100, height: 200 }
  ];
  layout: WritableSignal<LightboxGridLayout> = signal<LightboxGridLayout>('fixed');
  size: WritableSignal<number | string> = signal<number | string>(null);
  gap: WritableSignal<number> = signal<number>(null);
  aspectRatio: WritableSignal<number> = signal<number>(null);
  customTemplate: WritableSignal<boolean> = signal(false);
  lightbox = viewChild(Lightbox);
}

describe('LightboxGrid', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let gridEl: HTMLElement;

  const cells = (): HTMLButtonElement[] => Array.from(gridEl.querySelectorAll('button.g-grid-item'));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    gridEl = fixture.debugElement.query(By.directive(LightboxGrid)).nativeElement;
  });

  it('should render a button with an image for every item, preferring the thumb', () => {
    const images = cells().map((cell: HTMLButtonElement) => cell.querySelector('img'));
    expect(images.length).toBe(3);
    expect(images[0].getAttribute('src')).toBe(img2);
    expect(images[1].getAttribute('src')).toBe(img2);
    expect(images[2].getAttribute('alt')).toBe('three');
  });

  it('should render the custom thumbnail template with its context', () => {
    component.customTemplate.set(true);
    fixture.detectChanges();

    const texts = cells().map((cell: HTMLButtonElement) => cell.querySelector('.custom')?.textContent);
    expect(texts).toEqual(['1/3', '2/3', '3/3']);
    expect(gridEl.querySelector('img')).toBeNull();
  });

  it('should open the lightbox at the clicked index', () => {
    const showModal = vi.spyOn(component.lightbox(), 'showModal');
    cells()[2].click();
    expect(showModal).toHaveBeenCalledWith(2);
    component.lightbox().lightboxRef.instance.dialogElement.close();
  });

  it('should bind size, gap and aspect ratio inputs to private CSS variables only when set', () => {
    expect(gridEl.style.getPropertyValue('--_input-size')).toBe('');

    component.size.set('120');
    component.gap.set(12);
    component.aspectRatio.set(1.5);
    fixture.detectChanges();

    expect(gridEl.style.getPropertyValue('--_input-size')).toBe('120px');
    expect(gridEl.style.getPropertyValue('--_input-gap')).toBe('12px');
    expect(gridEl.style.getPropertyValue('--_input-aspect-ratio')).toBe('1.5');
  });

  it('should let the public CSS variables override the inputs', () => {
    component.size.set(120);
    fixture.detectChanges();
    gridEl.style.setProperty('--lb-grid-size', '80px');

    expect(getComputedStyle(gridEl).gridTemplateColumns.split(' ')[0]).toBe('80px');
  });

  it('should set the item ratio only in fixed-height and masonry layouts', () => {
    expect(cells()[0].style.getPropertyValue('--_ratio')).toBe('');
    expect(gridEl).not.toHaveClass('g-grid-fixed-height');

    component.layout.set('fixed-height');
    fixture.detectChanges();

    expect(gridEl).toHaveClass('g-grid-fixed-height');
    expect(cells()[0].style.getPropertyValue('--_ratio')).toBe('1.5');
    expect(cells()[2].style.getPropertyValue('--_ratio')).toBe('0.5');

    component.layout.set('masonry');
    fixture.detectChanges();

    expect(gridEl).toHaveClass('g-grid-masonry');
    expect(gridEl).not.toHaveClass('g-grid-fixed-height');
    expect(cells()[2].style.getPropertyValue('--_ratio')).toBe('0.5');
  });

  it('should measure the ratio from the loaded image when the item has no dimensions', () => {
    component.layout.set('fixed-height');
    fixture.detectChanges();
    // Fallback until the image loads
    expect(cells()[1].style.getPropertyValue('--_ratio')).toBe('1.5');

    const img: HTMLImageElement = cells()[1].querySelector('img');
    Object.defineProperty(img, 'naturalWidth', { value: 400 });
    Object.defineProperty(img, 'naturalHeight', { value: 100 });
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();

    expect(cells()[1].style.getPropertyValue('--_ratio')).toBe('4');
  });
});
