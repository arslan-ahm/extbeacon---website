// PostCSS has to be configured in JavaScript; Next.js doesn't load a TypeScript config here.
const config = {
  plugins: {
    '@csstools/postcss-global-data': { files: ['src/styles/media.css'] },
    'postcss-custom-media': {},
  },
};

export default config;
