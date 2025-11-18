/**
 * Performance Optimization Utilities
 * Includes lazy loading, caching, and performance monitoring
 */

/**
 * Lazy load images with Intersection Observer
 */
export class LazyLoader {
  constructor(options = {}) {
    this.options = {
      rootMargin: options.rootMargin || '50px',
      threshold: options.threshold || 0.01,
      loadingClass: options.loadingClass || 'lazy-loading',
      loadedClass: options.loadedClass || 'lazy-loaded',
      errorClass: options.errorClass || 'lazy-error'
    };

    this.observer = null;
    this.init();
  }

  init() {
    // Check for Intersection Observer support
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        {
          rootMargin: this.options.rootMargin,
          threshold: this.options.threshold
        }
      );
    } else {
      // Fallback for browsers without Intersection Observer
      this.loadAllImages();
    }
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.loadImage(entry.target);
        this.observer.unobserve(entry.target);
      }
    });
  }

  loadImage(img) {
    const src = img.dataset.src;
    const srcset = img.dataset.srcset;

    if (!src) return;

    img.classList.add(this.options.loadingClass);

    const image = new Image();

    image.onload = () => {
      img.src = src;
      if (srcset) img.srcset = srcset;
      img.classList.remove(this.options.loadingClass);
      img.classList.add(this.options.loadedClass);
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    };

    image.onerror = () => {
      img.classList.remove(this.options.loadingClass);
      img.classList.add(this.options.errorClass);
    };

    image.src = src;
  }

  loadAllImages() {
    const images = document.querySelectorAll('[data-src]');
    images.forEach(img => this.loadImage(img));
  }

  observe(element) {
    if (this.observer) {
      this.observer.observe(element);
    } else {
      this.loadImage(element);
    }
  }

  disconnect() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

/**
 * Simple cache implementation with expiration
 */
export class Cache {
  constructor(options = {}) {
    this.namespace = options.namespace || 'app-cache';
    this.storage = options.storage || localStorage;
    this.defaultTTL = options.defaultTTL || 3600000; // 1 hour default
  }

  set(key, value, ttl = this.defaultTTL) {
    const item = {
      value,
      expiry: Date.now() + ttl
    };

    try {
      this.storage.setItem(
        `${this.namespace}:${key}`,
        JSON.stringify(item)
      );
      return true;
    } catch (e) {
      console.warn('Cache set failed:', e);
      return false;
    }
  }

  get(key) {
    try {
      const itemStr = this.storage.getItem(`${this.namespace}:${key}`);
      if (!itemStr) return null;

      const item = JSON.parse(itemStr);

      // Check if expired
      if (Date.now() > item.expiry) {
        this.remove(key);
        return null;
      }

      return item.value;
    } catch (e) {
      console.warn('Cache get failed:', e);
      return null;
    }
  }

  remove(key) {
    try {
      this.storage.removeItem(`${this.namespace}:${key}`);
      return true;
    } catch (e) {
      console.warn('Cache remove failed:', e);
      return false;
    }
  }

  clear() {
    try {
      const keys = Object.keys(this.storage);
      keys.forEach(key => {
        if (key.startsWith(`${this.namespace}:`)) {
          this.storage.removeItem(key);
        }
      });
      return true;
    } catch (e) {
      console.warn('Cache clear failed:', e);
      return false;
    }
  }

  has(key) {
    return this.get(key) !== null;
  }
}

/**
 * Debounce function execution
 */
export function debounce(func, wait = 300, immediate = false) {
  let timeout;

  return function executedFunction(...args) {
    const context = this;

    const later = () => {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };

    const callNow = immediate && !timeout;

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);

    if (callNow) func.apply(context, args);
  };
}

/**
 * Throttle function execution
 */
export function throttle(func, limit = 300) {
  let inThrottle;

  return function executedFunction(...args) {
    const context = this;

    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;

      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Resource prefetching
 */
export function prefetchResource(url, as = 'fetch') {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = as;
  link.href = url;
  document.head.appendChild(link);
}

/**
 * Preload critical resources
 */
export function preloadResource(url, as = 'script', type = null) {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = as;
  link.href = url;
  if (type) link.type = type;
  document.head.appendChild(link);
}

/**
 * Performance monitoring
 */
export class PerformanceMonitor {
  constructor() {
    this.marks = new Map();
    this.measures = [];
  }

  mark(name) {
    if ('performance' in window && 'mark' in window.performance) {
      performance.mark(name);
      this.marks.set(name, performance.now());
    }
  }

  measure(name, startMark, endMark) {
    if ('performance' in window && 'measure' in window.performance) {
      try {
        performance.measure(name, startMark, endMark);
        const entries = performance.getEntriesByName(name);
        if (entries.length > 0) {
          const duration = entries[entries.length - 1].duration;
          this.measures.push({ name, duration });
          return duration;
        }
      } catch (e) {
        console.warn('Performance measure failed:', e);
      }
    }
    return null;
  }

  getMetrics() {
    if (!('performance' in window)) return null;

    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');

    return {
      // Navigation timing
      dns: navigation?.domainLookupEnd - navigation?.domainLookupStart,
      tcp: navigation?.connectEnd - navigation?.connectStart,
      request: navigation?.responseStart - navigation?.requestStart,
      response: navigation?.responseEnd - navigation?.responseStart,
      dom: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart,
      load: navigation?.loadEventEnd - navigation?.loadEventStart,

      // Paint timing
      firstPaint: paint.find(entry => entry.name === 'first-paint')?.startTime,
      firstContentfulPaint: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime,

      // Custom measures
      customMeasures: this.measures
    };
  }

  logMetrics() {
    const metrics = this.getMetrics();
    console.table(metrics);
    return metrics;
  }
}

/**
 * Request idle callback wrapper with fallback
 */
export function requestIdleCallback(callback, options = {}) {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  } else {
    // Fallback for browsers that don't support requestIdleCallback
    return setTimeout(() => {
      callback({
        didTimeout: false,
        timeRemaining: () => 50
      });
    }, 1);
  }
}

/**
 * Cancel idle callback wrapper
 */
export function cancelIdleCallback(id) {
  if ('cancelIdleCallback' in window) {
    window.cancelIdleCallback(id);
  } else {
    clearTimeout(id);
  }
}

// Create singleton instances
export const lazyLoader = new LazyLoader();
export const cache = new Cache();
export const performanceMonitor = new PerformanceMonitor();
