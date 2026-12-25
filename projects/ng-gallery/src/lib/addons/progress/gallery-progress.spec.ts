import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { GalleryModule, GalleryProgress } from 'ng-gallery';

@Component({
  imports: [GalleryModule],
  template: `
    <gallery [items]="items" [loop]="loop()">
      <div *galleryItemDef="let item">{{ item.src }}</div>
      <gallery-progress source="scroll" gallerySlot="bottom" />
    </gallery>
  `
})
class GalleryProgressHost {
  items = [{ src: 'one' }, { src: 'two' }];
  loop = signal(false);
}

describe('GalleryProgress', () => {
  let fixture: ComponentFixture<GalleryProgress>;
  let component: GalleryProgress;

  beforeEach(() => {
    fixture = TestBed.createComponent(GalleryProgress);
    fixture.autoDetectChanges();
    component = fixture.componentInstance;
  });

  it('defaults to the autoplay spinner', () => {
    expect(component.mode()).toBe('spinner');
    expect(component.source()).toBe('autoplay');
    expect(fixture.nativeElement.querySelector('.g-spinner')).toBeTruthy();
  });

  it('renders a progress bar', () => {
    fixture.componentRef.setInput('mode', 'progressbar');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.g-progressbar')).toBeTruthy();
  });

  it('reflects progress options as attributes and hides scroll progress outside a finite gallery', () => {
    fixture.componentRef.setInput('source', 'scroll');
    fixture.detectChanges();

    expect(fixture.nativeElement.getAttribute('source')).toBe('scroll');
    expect(fixture.nativeElement.getAttribute('mode')).toBe('spinner');
    expect(fixture.nativeElement.hasAttribute('unavailable')).toBe(true);
  });

  it('only exposes gallery scroll progress when the track does not loop', () => {
    const galleryFixture: ComponentFixture<GalleryProgressHost> = TestBed.createComponent(GalleryProgressHost);
    galleryFixture.detectChanges();

    const progress: GalleryProgress = galleryFixture.debugElement.query(
      By.directive(GalleryProgress)
    ).componentInstance;
    expect(progress.unavailable()).toBe(false);

    galleryFixture.componentInstance.loop.set(true);
    galleryFixture.detectChanges();
    expect(progress.unavailable()).toBe(true);
  });
});
