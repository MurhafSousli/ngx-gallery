import {
  Directive,
  input,
  signal,
  effect,
  inject,
  output,
  Signal,
  computed,
  untracked,
  ElementRef,
  InputSignal,
  numberAttribute,
  booleanAttribute,
  WritableSignal,
  OutputEmitterRef,
  EffectCleanupRegisterFn,
  InputSignalWithTransform
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Gallery } from '../gallery';
import { GalleryAutoplayDirection, GalleryAutoplayPause, GalleryOptions } from '../models/config.model';
import { GALLERY_OPTIONS } from '../models/gallery.token';

export type GalleryAutoplayState = 'playing' | 'paused' | 'stopped' | 'ended';

@Directive({ selector: 'gallery[autoplay]', exportAs: 'galleryAutoplay' })
export class GalleryAutoplay {
  private readonly defaultConfig: GalleryOptions = inject(GALLERY_OPTIONS);

  private readonly document: Document = inject(DOCUMENT);

  private readonly gallery: Gallery = inject(Gallery);

  private readonly nativeElement: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly autoplayOverride: WritableSignal<boolean | null> = signal<boolean | null>(null);
  private playbackUpdate: (() => void) | null = null;
  private lastAutoplayInput: boolean | null = null;
  // Persist autoplay state across effect re-runs so we don't emit duplicate 'stopped' events
  private autoplayState: GalleryAutoplayState | null = null;
  private hasEnded: boolean = false;
  private manuallyPaused: boolean = false;
  // Persist ping-pong direction across effect re-runs so we continue reversing correctly
  private pingPongDirection: 'forward' | 'backward' = 'forward';

  private emitState(state: GalleryAutoplayState): void {
    if (this.autoplayState !== state) {
      this.autoplayState = state;
      if (state === 'ended') {
        this.nativeElement.style.setProperty('--g-progress', '1');
      } else if (state === 'stopped') {
        this.nativeElement.style.removeProperty('--g-progress');
      }
      this.autoplayStateChange.emit(state);
    }
  }

  private endAutoplay(): void {
    // The effect and the timer callback can both observe the boundary; emit completion only once.
    if (this.hasEnded) return;

    this.hasEnded = true;
    this.emitState('ended');
    this.setAutoplayEnabled(false);
  }

  private setAutoplayEnabled(enabled: boolean): void {
    if (this.effectiveAutoplay() === enabled) return;

    this.autoplayOverride.set(enabled);
    this.autoplayChange.emit(enabled);
  }

  /**
   * A finite sequence ends only when the viewport has reached the boundary in its travel direction.
   * Checking visible items as well as hasNext/hasPrev handles multiple items per view and partial slides.
   */
  private isAtFiniteBoundary(direction: 'forward' | 'backward'): boolean {
    if (direction === 'forward') {
      return this.gallery.lastVisibleIndex() === this.gallery.itemsCount() - 1 && !this.gallery.hasNext();
    }

    return this.gallery.firstVisibleIndex() === 0 && !this.gallery.hasPrev();
  }

  /**
   * Automatically cycle through items at a time interval
   */
  readonly autoplay: InputSignalWithTransform<boolean, string | boolean> = input<boolean, string | boolean>(true, {
    transform: booleanAttribute
  });

  private readonly effectiveAutoplay: Signal<boolean> = computed(() => this.autoplayOverride() ?? this.autoplay());

  readonly autoplayChange: OutputEmitterRef<boolean> = output<boolean>();

  /** Start or resume autoplay from the current slide. Use restart() after finite playback has ended. */
  play(): void {
    if (this.hasEnded) return;

    this.manuallyPaused = false;
    this.setAutoplayEnabled(true);
    this.playbackUpdate?.();
  }

  /** Pause the current autoplay timer. Call play() to resume from the same progress. */
  pause(): void {
    if (this.hasEnded || !this.effectiveAutoplay()) return;

    this.manuallyPaused = true;
    this.playbackUpdate?.();
  }

  /** Stop autoplay without changing the current slide. */
  stop(): void {
    if (this.hasEnded) return;

    this.manuallyPaused = false;
    this.setAutoplayEnabled(false);
  }

  /** Navigate to the configured initial index and start a fresh autoplay run. */
  async restart(): Promise<boolean> {
    this.hasEnded = false;
    this.manuallyPaused = false;
    this.pingPongDirection = 'forward';
    this.stop();

    const initialIndex: number = this.gallery.resolvedInitialIndex();
    if (this.gallery.activeIndex() !== initialIndex) {
      const reached: boolean = await this.gallery.goTo({
        index: initialIndex,
        behavior: this.autoplayScrollBehavior()
      });
      if (!reached) return false;
    }

    this.play();
    return true;
  }

  /**
   * Sets the interval used for the autoplay feature
   */
  readonly autoplayInterval: InputSignalWithTransform<number, string | number> = input<number, string | number>(
    this.defaultConfig.autoplayInterval,
    { transform: numberAttribute }
  );

  /**
   * Sets the interval used for the autoplay feature
   */
  readonly autoplayScrollBehavior: InputSignal<ScrollBehavior> = input<ScrollBehavior>(
    this.defaultConfig.autoplayScrollBehavior
  );

  /**
   * Sets the pause mode for the autoplay feature.
   * - `hover`: Pauses autoplay when the user hovers over the gallery.
   * - `click`: Pauses autoplay when the user clicks on the gallery.
   * - `never`: Autoplay will not pause based on user interaction.
   */
  readonly autoplayPause: InputSignal<GalleryAutoplayPause> = input<GalleryAutoplayPause>(
    this.defaultConfig.autoplayPause
  );

  /**
   * Specifies the direction flow for the autoplay sequence.
   *
   * - `forward`: Navigates sequentially from first to last item.
   * - `backward`: Navigates in reverse order from current position toward the first item.
   * - `ping-pong`: Navigates forward to the end, then reverses direction back to the start.
   */
  readonly autoplayDirection: InputSignal<GalleryAutoplayDirection> = input<GalleryAutoplayDirection>(
    this.defaultConfig.autoplayDirection
  );

  /**
   * Specifies the number of steps to take when navigating items during autoplay.
   */
  readonly autoplaySteps: InputSignal<number | 'page'> = input<number | 'page'>(this.defaultConfig.autoplaySteps);

  /**
   * Wait for the rendered page to finish loading before starting its timer. Track each item's state,
   * but sample visible-item membership untracked so intersection changes mid-drag don't restart progress.
   */
  private readonly isVisibleItemsReady: Signal<boolean> = computed(() => {
    return untracked(() => this.gallery.visibleItems()).every(item => item.state() !== 'loading');
  });

  /**
   * Stream that emits when autoplay state changes (`playing`, `paused`, `stopped`, or `ended`).
   */
  readonly autoplayStateChange: OutputEmitterRef<GalleryAutoplayState> = output<GalleryAutoplayState>();

  constructor() {
    effect((onCleanup: EffectCleanupRegisterFn) => {
      const inputAutoplay: boolean = this.autoplay();
      if (this.lastAutoplayInput !== null && inputAutoplay !== this.lastAutoplayInput) {
        this.autoplayOverride.set(null);
        this.manuallyPaused = false;
        if (inputAutoplay) this.hasEnded = false;
      }
      this.lastAutoplayInput = inputAutoplay;

      if (!this.effectiveAutoplay()) {
        this.gallery.suppressLiveRegion.set(false);
        if (this.autoplayState !== 'ended') this.emitState('stopped');
        return;
      }

      this.gallery.suppressLiveRegion.set(true);

      // Completion disables autoplay through two-way binding; a later explicit re-enable starts a new run.
      if (this.hasEnded) return;

      // activeIndex changes only after scrolling settles, so dragging does not restart the timer mid-gesture.
      this.gallery.activeIndex();

      if (!this.gallery.itemsCount()) return;

      // Sample visibility without tracking it while items are present: observer updates during a drag
      // must not reset progress. If nothing is visible, track the signal so the effect retries on entry.
      if (!untracked(() => this.gallery.hasVisibleItems())) {
        this.gallery.hasVisibleItems();
        return;
      }

      if (!this.isVisibleItemsReady()) return;

      const mode = this.autoplayDirection();
      const direction: 'forward' | 'backward' = mode === 'backward' ? 'backward' : this.pingPongDirection;

      // If autoplay starts at its terminal edge, finish immediately instead of running a timer that cannot advance.
      if (
        !this.gallery.loop() &&
        !this.gallery.isCyclic() &&
        mode !== 'ping-pong' &&
        untracked(() => this.isAtFiniteBoundary(direction))
      ) {
        this.endAutoplay();
        return;
      }

      const pauseMode: GalleryAutoplayPause = this.autoplayPause();
      // Scope listeners and guard async continuations to this effect run; cleanup invalidates both.
      const controller = new AbortController();

      let isPointerDown: boolean = false;
      let animation: Animation | null = null;

      const isHovering = () => pauseMode === 'hover' && this.nativeElement.matches(':hover');

      const updatePlayback = () => {
        // Hover mode also pauses during a press; click mode pauses only while the pointer is held.
        const shouldPause: boolean =
          this.manuallyPaused ||
          (pauseMode === 'hover' && isHovering()) ||
          (pauseMode === 'hover' && isPointerDown) ||
          (pauseMode === 'click' && isPointerDown);

        if (shouldPause) {
          animation?.pause();
          this.emitState('paused');
        } else {
          animation?.play();
          this.emitState('playing');
        }
      };

      this.playbackUpdate = updatePlayback;

      const startTimer = () => {
        // Keep a single progress animation; canceling the old one resets progress for the next slide.
        animation?.cancel();

        animation = this.nativeElement.animate([{ '--g-progress': '0' }, { '--g-progress': '1' }], {
          duration: this.autoplayInterval(),
          easing: 'linear',
          fill: 'forwards',
          iterations: 1
        });

        animation.onfinish = () => void finishTimer();

        updatePlayback();
      };

      const navigate = async (direction: 'forward' | 'backward'): Promise<void> => {
        const index: number = this.gallery.activeIndex();
        const navigation: Promise<boolean> =
          direction === 'forward'
            ? this.gallery.next({
                behavior: this.autoplayScrollBehavior(),
                steps: this.autoplaySteps(),
                loop: this.gallery.loop()
              })
            : this.gallery.prev({
                behavior: this.autoplayScrollBehavior(),
                steps: this.autoplaySteps(),
                loop: this.gallery.loop()
              });

        // A changed stable index starts the next timer through the effect. If navigation resolves without
        // changing it (for example, a one-item loop), restart here; ignore results from a cleaned-up run.
        await navigation;
        if (!controller.signal.aborted && this.effectiveAutoplay() && this.gallery.activeIndex() === index) {
          startTimer();
        }
      };

      const finishTimer = async (): Promise<void> => {
        // A canceled animation can still deliver a queued finish callback after this effect run is gone.
        if (controller.signal.aborted) return;

        const mode = this.autoplayDirection();
        const currentDirection: 'forward' | 'backward' =
          mode === 'backward' ? 'backward' : mode === 'ping-pong' ? this.pingPongDirection : 'forward';

        if (!this.gallery.itemsCount() || !this.gallery.hasVisibleItems()) return;

        const canContinue: boolean = this.gallery.loop() || this.gallery.isCyclic() || mode === 'ping-pong';
        // Stop before requesting another move when a finite sequence has arrived at its final visible position.
        if (!canContinue && this.isAtFiniteBoundary(currentDirection)) {
          this.endAutoplay();
          controller.abort();
          return;
        }

        if (mode === 'ping-pong') {
          // Reverse only when movement in the current direction is exhausted, then retain that direction
          // across effect reruns until the opposite endpoint is reached.
          if (currentDirection === 'forward') {
            if (this.gallery.hasNext()) {
              await navigate('forward');
            } else if (this.gallery.hasPrev()) {
              this.pingPongDirection = 'backward';
              await navigate('backward');
            } else {
              startTimer();
            }
          } else if (this.gallery.hasPrev()) {
            await navigate('backward');
          } else if (this.gallery.hasNext()) {
            this.pingPongDirection = 'forward';
            await navigate('forward');
          } else {
            startTimer();
          }
        } else {
          await navigate(currentDirection);
        }
      };

      // Initial start
      startTimer();

      // Only add hover listeners if pause mode is 'hover'
      if (pauseMode === 'hover') {
        this.nativeElement.addEventListener('mouseenter', () => updatePlayback(), { signal: controller.signal });
        this.nativeElement.addEventListener('mouseleave', () => updatePlayback(), { signal: controller.signal });
      }

      // Only add click/pointer listeners if pause mode is 'click' or 'hover'
      if (pauseMode === 'click' || pauseMode === 'hover') {
        this.nativeElement.addEventListener(
          'pointerdown',
          () => {
            isPointerDown = true;
            updatePlayback();

            this.document.addEventListener(
              'pointerup',
              () => {
                isPointerDown = false;
                updatePlayback();
              },
              { signal: controller.signal }
            );
          },
          { signal: controller.signal }
        );
      }

      onCleanup(() => {
        animation?.cancel();
        if (this.playbackUpdate === updatePlayback) this.playbackUpdate = null;
        animation = null;
        controller.abort();
        // Effects clean up on ordinary reruns too; don't report 'stopped' when replacing a timer while still enabled.
        if (!this.effectiveAutoplay() && !this.hasEnded) {
          this.emitState('stopped');
        }
      });
    });
  }
}
