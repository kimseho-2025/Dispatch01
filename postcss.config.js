module.exports = {
  plugins: [
    // Autoprefixer for vendor prefixes
    require('autoprefixer')({
      // Use browserslist configuration
      flexbox: 'no-2009',
      grid: 'autoplace'
    })
  ]
};
