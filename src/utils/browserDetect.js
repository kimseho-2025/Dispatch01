/**
 * Browser Detection and Feature Check Utility
 * Detects various browsers and their capabilities
 */

export class BrowserDetector {
  constructor() {
    this.userAgent = navigator.userAgent;
    this.vendor = navigator.vendor;
    this.browser = this.detectBrowser();
    this.features = this.checkFeatures();
  }

  /**
   * Detect browser type and version
   */
  detectBrowser() {
    const ua = this.userAgent;

    // Chrome
    if (/Chrome/.test(ua) && /Google Inc/.test(this.vendor)) {
      const version = ua.match(/Chrome\/(\d+)/);
      return {
        name: 'Chrome',
        version: version ? parseInt(version[1]) : null,
        isChrome: true
      };
    }

    // Firefox
    if (/Firefox/.test(ua)) {
      const version = ua.match(/Firefox\/(\d+)/);
      return {
        name: 'Firefox',
        version: version ? parseInt(version[1]) : null,
        isFirefox: true
      };
    }

    // Safari
    if (/Safari/.test(ua) && /Apple Computer/.test(this.vendor)) {
      const version = ua.match(/Version\/(\d+)/);
      return {
        name: 'Safari',
        version: version ? parseInt(version[1]) : null,
        isSafari: true
      };
    }

    // Edge (Chromium-based)
    if (/Edg/.test(ua)) {
      const version = ua.match(/Edg\/(\d+)/);
      return {
        name: 'Edge',
        version: version ? parseInt(version[1]) : null,
        isEdge: true
      };
    }

    // Opera
    if (/OPR/.test(ua)) {
      const version = ua.match(/OPR\/(\d+)/);
      return {
        name: 'Opera',
        version: version ? parseInt(version[1]) : null,
        isOpera: true
      };
    }

    return {
      name: 'Unknown',
      version: null,
      isUnknown: true
    };
  }

  /**
   * Check browser features and capabilities
   */
  checkFeatures() {
    return {
      // ES6+ Features
      promises: typeof Promise !== 'undefined',
      async: typeof (async () => {}) === 'function',
      fetch: typeof fetch !== 'undefined',

      // Storage
      localStorage: this.hasLocalStorage(),
      sessionStorage: this.hasSessionStorage(),
      indexedDB: typeof indexedDB !== 'undefined',

      // Modern APIs
      serviceWorker: 'serviceWorker' in navigator,
      webWorker: typeof Worker !== 'undefined',
      webGL: this.hasWebGL(),
      webGL2: this.hasWebGL2(),

      // CSS Features
      cssGrid: this.supportsCSSFeature('display', 'grid'),
      cssFlexbox: this.supportsCSSFeature('display', 'flex'),
      cssVariables: this.supportsCSSVariables(),

      // Touch and Input
      touchEvents: 'ontouchstart' in window,
      pointerEvents: 'onpointerdown' in window,

      // Performance APIs
      performanceObserver: 'PerformanceObserver' in window,
      intersectionObserver: 'IntersectionObserver' in window,
      mutationObserver: 'MutationObserver' in window,

      // Media
      webRTC: this.hasWebRTC(),
      mediaDevices: navigator.mediaDevices !== undefined,

      // Other
      geolocation: 'geolocation' in navigator,
      notifications: 'Notification' in window,
      clipboard: navigator.clipboard !== undefined
    };
  }

  /**
   * Check localStorage support
   */
  hasLocalStorage() {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Check sessionStorage support
   */
  hasSessionStorage() {
    try {
      const test = '__sessionStorage_test__';
      sessionStorage.setItem(test, test);
      sessionStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Check WebGL support
   */
  hasWebGL() {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  /**
   * Check WebGL2 support
   */
  hasWebGL2() {
    try {
      const canvas = document.createElement('canvas');
      return !!canvas.getContext('webgl2');
    } catch (e) {
      return false;
    }
  }

  /**
   * Check CSS feature support
   */
  supportsCSSFeature(property, value) {
    const element = document.createElement('div');
    element.style[property] = value;
    return element.style[property] === value;
  }

  /**
   * Check CSS Variables support
   */
  supportsCSSVariables() {
    return window.CSS && window.CSS.supports && window.CSS.supports('--test', '0');
  }

  /**
   * Check WebRTC support
   */
  hasWebRTC() {
    return !!(
      navigator.getUserMedia ||
      navigator.webkitGetUserMedia ||
      navigator.mozGetUserMedia ||
      navigator.msGetUserMedia ||
      (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    );
  }

  /**
   * Get browser info as string
   */
  getBrowserInfo() {
    return `${this.browser.name} ${this.browser.version || 'Unknown Version'}`;
  }

  /**
   * Check if browser is mobile
   */
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      this.userAgent
    );
  }

  /**
   * Get detailed report
   */
  getReport() {
    return {
      browser: this.browser,
      isMobile: this.isMobile(),
      features: this.features,
      userAgent: this.userAgent
    };
  }
}

// Create singleton instance
export const browserDetector = new BrowserDetector();

// Export convenience functions
export const getBrowser = () => browserDetector.browser;
export const getFeatures = () => browserDetector.features;
export const isMobile = () => browserDetector.isMobile();
export const getBrowserReport = () => browserDetector.getReport();
