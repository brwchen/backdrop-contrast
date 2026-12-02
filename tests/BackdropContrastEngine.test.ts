import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BackdropContrastEngine } from '../src/BackdropContrastEngine';

const FAKE_IMAGE = 'data:image/png;base64,iVBORw0KGgo=';

describe('BackdropContrastEngine', () => {
  let engine: BackdropContrastEngine;

  beforeEach(() => {
    engine = new BackdropContrastEngine(document);
  });

  afterEach(() => {
    engine.uninstall();
  });

  it('is not installed before install()', () => {
    expect(engine.isInstalled()).toBe(false);
  });

  it('injects backdrop and style elements on install()', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 100, offsetY: 200 });

    expect(document.getElementById('__backdrop-contrast-ref')).not.toBeNull();
    expect(document.getElementById('__backdrop-contrast-styles')).not.toBeNull();
    expect(engine.isInstalled()).toBe(true);
  });

  it('sets correct background position on the backdrop layer', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 50, offsetY: 75 });

    const backdrop = document.getElementById('__backdrop-contrast-ref') as HTMLDivElement;
    expect(backdrop.style.backgroundPosition).toBe('-50px -75px');
  });

  it('sets background image on the backdrop layer', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });

    const backdrop = document.getElementById('__backdrop-contrast-ref') as HTMLDivElement;
    expect(backdrop.style.backgroundImage).toContain('data:image/png');
  });

  it('injects mix-blend-mode:difference style for default selectors', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });

    const style = document.getElementById('__backdrop-contrast-styles') as HTMLStyleElement;
    expect(style.textContent).toContain('mix-blend-mode: difference');
    expect(style.textContent).toContain('color: white');
  });

  it('uses custom selectors when provided', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0, selectors: ['.custom-text'] });

    const style = document.getElementById('__backdrop-contrast-styles') as HTMLStyleElement;
    expect(style.textContent).toContain('.custom-text');
    expect(style.textContent).not.toContain('p,');
  });

  it('updatePosition updates background-position', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });
    engine.updatePosition(300, 400);

    const backdrop = document.getElementById('__backdrop-contrast-ref') as HTMLDivElement;
    expect(backdrop.style.backgroundPosition).toBe('-300px -400px');
  });

  it('updateImage updates background-image', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });
    const newImage = 'data:image/png;base64,XYZ=';
    engine.updateImage(newImage);

    const backdrop = document.getElementById('__backdrop-contrast-ref') as HTMLDivElement;
    expect(backdrop.style.backgroundImage).toContain('XYZ=');
  });

  it('uninstall removes all injected elements', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });
    engine.uninstall();

    expect(document.getElementById('__backdrop-contrast-ref')).toBeNull();
    expect(document.getElementById('__backdrop-contrast-styles')).toBeNull();
    expect(engine.isInstalled()).toBe(false);
  });

  it('install is idempotent (re-installing cleans up previous)', () => {
    engine.install({ image: FAKE_IMAGE, offsetX: 0, offsetY: 0 });
    engine.install({ image: FAKE_IMAGE, offsetX: 10, offsetY: 20 });

    expect(document.querySelectorAll('#__backdrop-contrast-ref').length).toBe(1);
    expect(document.querySelectorAll('#__backdrop-contrast-styles').length).toBe(1);

    const backdrop = document.getElementById('__backdrop-contrast-ref') as HTMLDivElement;
    expect(backdrop.style.backgroundPosition).toBe('-10px -20px');
  });
});
