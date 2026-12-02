export interface BackdropConfig {
  /** data URL or object URL of the reference background image */
  image: string;
  /** window's x offset on screen (pixels) */
  offsetX: number;
  /** window's y offset on screen (pixels) */
  offsetY: number;
  /** CSS selectors of elements to apply contrast blend; defaults to common text tags */
  selectors?: string[];
}

const DEFAULT_SELECTORS = [
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'span', 'a', 'li', 'td', 'th', 'dt', 'dd',
  'label', 'button', 'code', 'pre', 'blockquote',
  'strong', 'em', 'figcaption', 'caption',
];

const BACKDROP_ID = '__backdrop-contrast-ref';
const STYLE_ID = '__backdrop-contrast-styles';

/**
 * Injects a fixed desktop-screenshot reference layer behind page content and
 * applies CSS mix-blend-mode:difference to text elements, producing per-pixel
 * contrast adaptation: white text on dark areas, dark text on light areas.
 *
 * Usage:
 *   const engine = new BackdropContrastEngine();
 *   engine.install({ image: screenshotDataUrl, offsetX: windowX, offsetY: windowY });
 *   // later, when window moves:
 *   engine.updatePosition(newX, newY);
 *   // teardown:
 *   engine.uninstall();
 */
export class BackdropContrastEngine {
  private doc: Document;
  private backdropEl: HTMLDivElement | null = null;
  private styleEl: HTMLStyleElement | null = null;
  private config: BackdropConfig | null = null;

  constructor(doc: Document = document) {
    this.doc = doc;
  }

  install(config: BackdropConfig): void {
    this.uninstall();
    this.config = config;
    this.injectBackdrop(config);
    this.injectStyles(config.selectors ?? DEFAULT_SELECTORS);
  }

  updateImage(image: string): void {
    if (!this.backdropEl || !this.config) return;
    this.config = { ...this.config, image };
    this.backdropEl.style.backgroundImage = `url(${image})`;
  }

  updatePosition(offsetX: number, offsetY: number): void {
    if (!this.backdropEl || !this.config) return;
    this.config = { ...this.config, offsetX, offsetY };
    this.backdropEl.style.backgroundPosition = `-${offsetX}px -${offsetY}px`;
  }

  isInstalled(): boolean {
    return this.backdropEl !== null;
  }

  uninstall(): void {
    this.doc.getElementById(BACKDROP_ID)?.remove();
    this.doc.getElementById(STYLE_ID)?.remove();
    this.backdropEl = null;
    this.styleEl = null;
    this.config = null;
  }

  private injectBackdrop(config: BackdropConfig): void {
    const el = this.doc.createElement('div');
    el.id = BACKDROP_ID;
    Object.assign(el.style, {
      position: 'fixed',
      inset: '0',
      zIndex: String(Number.MIN_SAFE_INTEGER),
      backgroundImage: `url(${config.image})`,
      backgroundPosition: `-${config.offsetX}px -${config.offsetY}px`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'auto',
      pointerEvents: 'none',
    });
    this.doc.body.prepend(el);
    this.backdropEl = el;
  }

  private injectStyles(selectors: string[]): void {
    const el = this.doc.createElement('style');
    el.id = STYLE_ID;
    el.textContent = `
${selectors.join(',\n')} {
  color: white !important;
  mix-blend-mode: difference !important;
}
    `.trim();
    this.doc.head.appendChild(el);
    this.styleEl = el;
  }
}
