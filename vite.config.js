export default {
  base: './',
  plugins: [{
    name: 'soundplot-entry',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<script id="static-entry">.*?<\/script>/,
          '<script type="module" src="/src/pages/shell-top-nav.tsx"></script>')
      }
    }
  }],
  build: {assetsInlineLimit: 5000000, rolldownOptions: {output: {codeSplitting: false}}},
  logLevel: 'error'
}
