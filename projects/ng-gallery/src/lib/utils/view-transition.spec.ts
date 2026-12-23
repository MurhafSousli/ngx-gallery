import { canTransition, fitImage, morphTransition, whenVisible } from './view-transition';

const nameOf = (el: HTMLElement): string => el.style.getPropertyValue('view-transition-name');

/** Runs the update callback like the browser does, once the old state is captured. */
function mockStartViewTransition(snapshot: { from?: string; to?: string } = {}, from?: HTMLElement, to?: HTMLElement) {
  return vi.spyOn(document, 'startViewTransition').mockImplementation(((update: () => Promise<void>) => {
    const finished: Promise<void> = Promise.resolve().then(async () => {
      await update();
      snapshot.from = from && nameOf(from);
      snapshot.to = to && nameOf(to);
    });
    return { finished, ready: finished, updateCallbackDone: finished, skipTransition: () => undefined };
  }) as unknown as typeof document.startViewTransition);
}

describe('view transition helpers', () => {
  afterEach(() => vi.restoreAllMocks());

  describe('canTransition', () => {
    it('should be false when the browser does not support view transitions', () => {
      expect(canTransition({ startViewTransition: undefined } as unknown as Document)).toBe(false);
    });

    it('should be false when the user prefers reduced motion', () => {
      const doc = { startViewTransition: () => undefined, defaultView: { matchMedia: () => ({ matches: true }) } };
      expect(canTransition(doc as unknown as Document)).toBe(false);
    });

    it('should be true when it is supported', () => {
      mockStartViewTransition();
      expect(canTransition(document)).toBe(true);
    });
  });

  describe('morphTransition', () => {
    it('should only run the update when transitions are not available', async () => {
      const from: HTMLElement = document.createElement('div');
      const update = vi.fn().mockResolvedValue(null);

      await morphTransition({} as Document, from, update);

      expect(update).toHaveBeenCalledOnce();
      expect(nameOf(from)).toBe('');
    });

    it('should only run the update when there is no origin element', async () => {
      const spy = mockStartViewTransition();
      const update = vi.fn().mockResolvedValue(null);

      await morphTransition(document, null, update);

      expect(update).toHaveBeenCalledOnce();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should name the origin before the old state is captured, then the target for the new state', async () => {
      const from: HTMLElement = document.createElement('div');
      const to: HTMLElement = document.createElement('div');
      const snapshot: { from?: string; to?: string } = {};
      let nameInUpdate: string;
      mockStartViewTransition(snapshot, from, to);

      const done: Promise<void> = morphTransition(document, from, async () => {
        nameInUpdate = nameOf(from);
        return to;
      });
      expect(nameOf(from)).toBe('g-hero');
      await done;

      expect(nameInUpdate).toBe('');
      expect(snapshot).toEqual({ from: '', to: 'g-hero' });
    });

    it('should fall back when the document transition is ready but the image group is missing', async () => {
      const from = document.createElement('div');
      const to = document.createElement('div');
      const onSkip = vi.fn();
      const start = mockStartViewTransition();
      vi.spyOn(document, 'getAnimations').mockReturnValue([]);

      await morphTransition(document, from, async () => to, { onSkip });

      expect(start).toHaveBeenCalledOnce();
      expect(onSkip).toHaveBeenCalledOnce();
      expect(nameOf(from)).toBe('');
      expect(nameOf(to)).toBe('');
    });

    it('should remove the names when the transition ends', async () => {
      const from: HTMLElement = document.createElement('div');
      const to: HTMLElement = document.createElement('div');
      mockStartViewTransition({}, from, to);

      await morphTransition(document, from, async () => to);

      expect(nameOf(from)).toBe('');
      expect(nameOf(to)).toBe('');
    });
  });

  describe('whenVisible', () => {
    it('should resolve with the element once it has a size on screen', async () => {
      const el: HTMLElement = document.createElement('div');
      el.style.cssText = 'position: fixed; top: 0; left: 0; width: 0; height: 20px';
      document.body.append(el);
      setTimeout(() => (el.style.width = '20px'), 40);

      expect(await whenVisible(document, () => el)).toBe(el);
      el.remove();
    });

    it('should resolve with the element after the timeout, even when it is not visible', async () => {
      const el: HTMLElement = document.createElement('div');

      expect(await whenVisible(document, () => el, 30)).toBe(el);
    });
  });

  describe('fitImage', () => {
    function containImage(): HTMLImageElement {
      const box: HTMLElement = document.createElement('div');
      box.style.cssText = 'width: 400px; height: 100px; padding: 10px; box-sizing: content-box';
      const img: HTMLImageElement = document.createElement('img');
      img.style.cssText = 'width: 100%; height: 100%; object-fit: contain';
      box.append(img);
      document.body.append(box);
      return img;
    }

    it('should size a contain image to its photo, and restore it', () => {
      const img: HTMLImageElement = containImage();

      const restore = fitImage(img, 2);
      expect(img.style.width).toBe('200px');
      expect(img.style.height).toBe('100px');

      restore();
      expect(img.style.width).toBe('100%');
      expect(img.style.height).toBe('100%');
      img.parentElement.remove();
    });

    it('should leave images that are not contain alone', () => {
      const img: HTMLImageElement = containImage();
      img.style.objectFit = 'cover';

      fitImage(img, 2);
      expect(img.style.width).toBe('100%');
      img.parentElement.remove();
    });

    it('should leave the image alone when its ratio is unknown', () => {
      const img: HTMLImageElement = containImage();

      fitImage(img);
      expect(img.style.width).toBe('100%');
      img.parentElement.remove();
    });
  });

  describe('morphTransition layers', () => {
    it('should name the layers in both states and remove the names after', async () => {
      const from: HTMLElement = document.createElement('div');
      const layer: HTMLElement = document.createElement('div');
      let nameInUpdate: string;
      mockStartViewTransition();

      await morphTransition(
        document,
        from,
        async () => {
          nameInUpdate = nameOf(layer);
          return null;
        },
        { layers: () => [layer] }
      );

      expect(nameInUpdate).toBe('g-layer-0');
      expect(nameOf(layer)).toBe('');
    });
  });
});
