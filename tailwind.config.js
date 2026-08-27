/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0F0F0F',        // near-black — primary text, backgrounds
        paper: '#F6F5F2',      // off-white — page background
        signal: '#E4402C',     // single sharp accent — CTAs, highlights
        mist: '#B8B6AF',       // muted grey — secondary text, borders
        line: '#DEDCD4',       // hairline borders/dividers
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
    },
  },
  plugins: [],
};
