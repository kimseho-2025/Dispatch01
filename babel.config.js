module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        // Use browserslist configuration
        useBuiltIns: 'usage',
        corejs: {
          version: 3,
          proposals: true
        },
        // Modern module syntax for better tree-shaking
        modules: false,
        // Browser-specific optimizations
        bugfixes: true,
        // Debug mode (set to false in production)
        debug: false
      }
    ]
  ],
  env: {
    production: {
      plugins: [
        // Remove console logs in production
        ['transform-remove-console', { exclude: ['error', 'warn'] }]
      ]
    }
  }
};
