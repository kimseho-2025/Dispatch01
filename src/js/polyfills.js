/**
 * Polyfills for Browser Compatibility
 * This file imports necessary polyfills based on browser requirements
 */

// Core-js polyfills (automatically loaded based on usage when using @babel/preset-env with useBuiltIns: 'usage')
// But we can also manually import specific polyfills for critical features

// Promise polyfill (for older browsers)
import 'core-js/features/promise';

// Array methods
import 'core-js/features/array/from';
import 'core-js/features/array/find';
import 'core-js/features/array/find-index';
import 'core-js/features/array/includes';
import 'core-js/features/array/flat';
import 'core-js/features/array/flat-map';

// Object methods
import 'core-js/features/object/assign';
import 'core-js/features/object/entries';
import 'core-js/features/object/values';
import 'core-js/features/object/keys';
import 'core-js/features/object/from-entries';

// String methods
import 'core-js/features/string/includes';
import 'core-js/features/string/starts-with';
import 'core-js/features/string/ends-with';
import 'core-js/features/string/repeat';
import 'core-js/features/string/trim-start';
import 'core-js/features/string/trim-end';

// Symbol
import 'core-js/features/symbol';

// Map and Set
import 'core-js/features/map';
import 'core-js/features/set';
import 'core-js/features/weak-map';
import 'core-js/features/weak-set';

// URL API
import 'core-js/features/url';
import 'core-js/features/url-search-params';

// Fetch API polyfill for older browsers
if (!window.fetch) {
  import('whatwg-fetch');
}

// Regenerator runtime for async/await
import 'regenerator-runtime/runtime';

/**
 * Custom polyfills for specific browser features
 */

// CustomEvent polyfill for IE
(function () {
  if (typeof window.CustomEvent === 'function') return;

  function CustomEvent(event, params) {
    params = params || { bubbles: false, cancelable: false, detail: null };
    const evt = document.createEvent('CustomEvent');
    evt.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
    return evt;
  }

  window.CustomEvent = CustomEvent;
})();

// requestAnimationFrame polyfill
(function () {
  let lastTime = 0;
  const vendors = ['webkit', 'moz'];

  for (let x = 0; x < vendors.length && !window.requestAnimationFrame; ++x) {
    window.requestAnimationFrame = window[vendors[x] + 'RequestAnimationFrame'];
    window.cancelAnimationFrame =
      window[vendors[x] + 'CancelAnimationFrame'] ||
      window[vendors[x] + 'CancelRequestAnimationFrame'];
  }

  if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = function (callback) {
      const currTime = new Date().getTime();
      const timeToCall = Math.max(0, 16 - (currTime - lastTime));
      const id = window.setTimeout(function () {
        callback(currTime + timeToCall);
      }, timeToCall);
      lastTime = currTime + timeToCall;
      return id;
    };
  }

  if (!window.cancelAnimationFrame) {
    window.cancelAnimationFrame = function (id) {
      clearTimeout(id);
    };
  }
})();

// classList polyfill for SVG elements in IE
if (
  'SVGElement' in window &&
  !('classList' in document.createElementNS('http://www.w3.org/2000/svg', 'g'))
) {
  const descr = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'classList'
  );
  Object.defineProperty(SVGElement.prototype, 'classList', descr);
}

// closest() polyfill
if (!Element.prototype.matches) {
  Element.prototype.matches =
    Element.prototype.msMatchesSelector ||
    Element.prototype.webkitMatchesSelector;
}

if (!Element.prototype.closest) {
  Element.prototype.closest = function (s) {
    let el = this;
    do {
      if (Element.prototype.matches.call(el, s)) return el;
      el = el.parentElement || el.parentNode;
    } while (el !== null && el.nodeType === 1);
    return null;
  };
}

// NodeList.forEach() polyfill
if (window.NodeList && !NodeList.prototype.forEach) {
  NodeList.prototype.forEach = Array.prototype.forEach;
}

// Performance.now() polyfill
if (!window.performance || !window.performance.now) {
  Date.now =
    Date.now ||
    function () {
      return new Date().getTime();
    };

  window.performance = window.performance || {};
  window.performance.now = function () {
    return Date.now() - (window.performance.timing?.navigationStart || 0);
  };
}

// Console polyfill for very old browsers
if (!window.console) {
  window.console = {
    log: function () {},
    warn: function () {},
    error: function () {},
    info: function () {},
    debug: function () {}
  };
}

console.log('✓ Polyfills loaded successfully');
