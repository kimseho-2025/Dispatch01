/**
 * Main Application Entry Point
 * Browser-optimized web application
 */

// Import polyfills first
import '../js/polyfills';

// Import styles
import '../css/base.css';

// Import utilities
import { browserDetector, getBrowserReport } from '../utils/browserDetect';
import {
  lazyLoader,
  cache,
  performanceMonitor,
  debounce,
  throttle
} from '../utils/performance';

// Mark performance start
performanceMonitor.mark('app-start');

class App {
  constructor() {
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.onReady());
    } else {
      this.onReady();
    }
  }

  onReady() {
    performanceMonitor.mark('dom-ready');

    // Remove loading indicator
    const loading = document.querySelector('.loading');
    if (loading) {
      loading.remove();
    }

    // Detect browser and features
    const browserReport = getBrowserReport();
    console.log('Browser Report:', browserReport);

    // Check if browser is supported
    if (this.checkBrowserSupport(browserReport)) {
      this.render();
      this.attachEventListeners();
      this.initLazyLoading();
    } else {
      this.renderUnsupportedBrowser();
    }

    // Log performance metrics after load
    window.addEventListener('load', () => {
      performanceMonitor.mark('app-loaded');
      performanceMonitor.measure('app-init', 'app-start', 'app-loaded');

      // Log metrics after a short delay to ensure all resources are loaded
      setTimeout(() => {
        const metrics = performanceMonitor.getMetrics();
        console.log('Performance Metrics:', metrics);
      }, 1000);
    });
  }

  checkBrowserSupport(report) {
    // Check for critical features
    const criticalFeatures = [
      'promises',
      'fetch',
      'localStorage'
    ];

    const unsupportedFeatures = criticalFeatures.filter(
      feature => !report.features[feature]
    );

    if (unsupportedFeatures.length > 0) {
      console.warn('Unsupported features:', unsupportedFeatures);
      return false;
    }

    return true;
  }

  render() {
    const app = document.getElementById('app');
    if (!app) return;

    const browserInfo = browserDetector.getBrowserInfo();
    const isMobile = browserDetector.isMobile();

    app.innerHTML = `
      <div class="container">
        <header style="text-align: center; padding: 2rem; background: white; border-radius: 1rem; box-shadow: 0 10px 40px rgba(0,0,0,0.1); margin: 2rem 0;">
          <h1 style="color: #667eea; margin-bottom: 0.5rem;">브라우저 최적화 데모</h1>
          <p style="color: #666; margin-bottom: 2rem;">Browser Optimization Demo - Dispatch01</p>

          <div class="browser-info" style="background: #f8f9fa; padding: 1.5rem; border-radius: 0.5rem; margin-bottom: 2rem;">
            <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">브라우저 정보</h2>
            <div style="text-align: left; display: inline-block;">
              <p><strong>브라우저:</strong> ${browserInfo}</p>
              <p><strong>디바이스:</strong> ${isMobile ? '모바일' : '데스크톱'}</p>
              <p><strong>User Agent:</strong> ${navigator.userAgent}</p>
            </div>
          </div>

          <div class="features" style="background: #f8f9fa; padding: 1.5rem; border-radius: 0.5rem; margin-bottom: 2rem;">
            <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">지원 기능</h2>
            <div id="features-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; text-align: left;">
              ${this.renderFeatures()}
            </div>
          </div>

          <div class="demo-section" style="background: #f8f9fa; padding: 1.5rem; border-radius: 0.5rem; margin-bottom: 2rem;">
            <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">기능 데모</h2>

            <div style="margin: 1rem 0;">
              <button id="cache-test-btn" class="btn" style="background: #667eea; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; margin: 0.5rem;">
                캐시 테스트
              </button>
              <button id="lazy-load-test-btn" class="btn" style="background: #764ba2; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; margin: 0.5rem;">
                지연 로딩 테스트
              </button>
              <button id="performance-test-btn" class="btn" style="background: #f093fb; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; margin: 0.5rem;">
                성능 측정
              </button>
            </div>

            <div id="demo-output" style="margin-top: 1rem; padding: 1rem; background: white; border-radius: 0.5rem; min-height: 100px;">
              <p style="color: #666;">버튼을 클릭하여 기능을 테스트하세요.</p>
            </div>
          </div>

          <div class="lazy-images" style="background: #f8f9fa; padding: 1.5rem; border-radius: 0.5rem;">
            <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">이미지 지연 로딩 데모</h2>
            <p style="color: #666; margin-bottom: 1rem;">아래로 스크롤하면 이미지가 로드됩니다.</p>
            <div id="lazy-images-container"></div>
          </div>
        </header>
      </div>
    `;
  }

  renderFeatures() {
    const features = browserDetector.features;
    const featureList = Object.entries(features)
      .map(([key, value]) => {
        const icon = value ? '✅' : '❌';
        const label = key
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, str => str.toUpperCase());
        return `
          <div style="padding: 0.5rem; background: ${value ? '#d4edda' : '#f8d7da'}; border-radius: 0.25rem;">
            <span>${icon}</span> <strong>${label}</strong>
          </div>
        `;
      })
      .join('');

    return featureList;
  }

  renderUnsupportedBrowser() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div style="background: white; padding: 2rem; border-radius: 1rem; text-align: center; max-width: 500px; margin: 2rem auto;">
        <h1 style="color: #dc3545; margin-bottom: 1rem;">⚠️ 지원되지 않는 브라우저</h1>
        <p style="color: #666; margin-bottom: 2rem;">
          현재 브라우저는 이 애플리케이션을 실행하는 데 필요한 기능을 지원하지 않습니다.
        </p>
        <p style="color: #666;">
          최신 버전의 Chrome, Firefox, Safari 또는 Edge를 사용해 주세요.
        </p>
      </div>
    `;
  }

  attachEventListeners() {
    // Cache test
    const cacheBtn = document.getElementById('cache-test-btn');
    if (cacheBtn) {
      cacheBtn.addEventListener('click', () => this.testCache());
    }

    // Lazy load test
    const lazyLoadBtn = document.getElementById('lazy-load-test-btn');
    if (lazyLoadBtn) {
      lazyLoadBtn.addEventListener('click', () => this.testLazyLoad());
    }

    // Performance test
    const perfBtn = document.getElementById('performance-test-btn');
    if (perfBtn) {
      perfBtn.addEventListener('click', () => this.testPerformance());
    }

    // Debounced scroll handler
    const handleScroll = debounce(() => {
      console.log('Scroll event (debounced)');
    }, 300);

    window.addEventListener('scroll', handleScroll);

    // Throttled resize handler
    const handleResize = throttle(() => {
      console.log('Resize event (throttled)', window.innerWidth, window.innerHeight);
    }, 300);

    window.addEventListener('resize', handleResize);
  }

  testCache() {
    const output = document.getElementById('demo-output');
    const testKey = 'test-data';
    const testValue = { message: 'Hello from cache!', timestamp: Date.now() };

    // Set cache
    cache.set(testKey, testValue, 60000); // 1 minute TTL

    // Get cache
    const cached = cache.get(testKey);

    output.innerHTML = `
      <h3 style="color: #667eea; margin-bottom: 0.5rem;">캐시 테스트 결과</h3>
      <pre style="background: #f8f9fa; padding: 1rem; border-radius: 0.25rem; text-align: left; overflow-x: auto;">
저장된 데이터: ${JSON.stringify(testValue, null, 2)}

읽어온 데이터: ${JSON.stringify(cached, null, 2)}

캐시 작동: ${cached ? '✅ 성공' : '❌ 실패'}
      </pre>
    `;
  }

  testLazyLoad() {
    const output = document.getElementById('demo-output');
    const container = document.getElementById('lazy-images-container');

    // Create dummy images for lazy loading demo
    const images = [
      'https://via.placeholder.com/800x400/667eea/ffffff?text=Image+1',
      'https://via.placeholder.com/800x400/764ba2/ffffff?text=Image+2',
      'https://via.placeholder.com/800x400/f093fb/ffffff?text=Image+3'
    ];

    container.innerHTML = images
      .map(
        src => `
        <img
          data-src="${src}"
          alt="Lazy loaded image"
          style="width: 100%; margin: 1rem 0; border-radius: 0.5rem; min-height: 200px; background: #f0f0f0;"
        />
      `
      )
      .join('');

    // Initialize lazy loading for new images
    const lazyImages = container.querySelectorAll('[data-src]');
    lazyImages.forEach(img => lazyLoader.observe(img));

    output.innerHTML = `
      <h3 style="color: #764ba2; margin-bottom: 0.5rem;">지연 로딩 테스트</h3>
      <p style="color: #666;">아래 "이미지 지연 로딩 데모" 섹션으로 스크롤하면 이미지가 로드됩니다.</p>
      <p style="color: #666;">총 ${images.length}개의 이미지가 추가되었습니다.</p>
    `;
  }

  testPerformance() {
    const output = document.getElementById('demo-output');
    const metrics = performanceMonitor.getMetrics();

    output.innerHTML = `
      <h3 style="color: #f093fb; margin-bottom: 0.5rem;">성능 측정 결과</h3>
      <div style="text-align: left;">
        ${metrics ? `
          <h4>네비게이션 타이밍 (ms)</h4>
          <ul style="list-style: none; padding: 0;">
            <li>DNS 조회: ${metrics.dns?.toFixed(2) || 'N/A'}</li>
            <li>TCP 연결: ${metrics.tcp?.toFixed(2) || 'N/A'}</li>
            <li>요청: ${metrics.request?.toFixed(2) || 'N/A'}</li>
            <li>응답: ${metrics.response?.toFixed(2) || 'N/A'}</li>
            <li>DOM 처리: ${metrics.dom?.toFixed(2) || 'N/A'}</li>
            <li>로드 완료: ${metrics.load?.toFixed(2) || 'N/A'}</li>
          </ul>
          <h4>페인트 타이밍 (ms)</h4>
          <ul style="list-style: none; padding: 0;">
            <li>First Paint: ${metrics.firstPaint?.toFixed(2) || 'N/A'}</li>
            <li>First Contentful Paint: ${metrics.firstContentfulPaint?.toFixed(2) || 'N/A'}</li>
          </ul>
        ` : '<p>성능 데이터를 사용할 수 없습니다.</p>'}
      </div>
    `;

    console.table(metrics);
  }

  initLazyLoading() {
    // Initialize lazy loading for any existing images
    const lazyImages = document.querySelectorAll('[data-src]');
    lazyImages.forEach(img => lazyLoader.observe(img));
  }
}

// Initialize app
const app = new App();

// Export for debugging
window.app = app;
window.browserDetector = browserDetector;
window.cache = cache;
window.performanceMonitor = performanceMonitor;

console.log('✓ Application initialized successfully');
