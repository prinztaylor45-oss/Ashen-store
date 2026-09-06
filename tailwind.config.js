/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#34383D',        // deep grey — primary text, backgrounds
        paper: '#F5F6F6',      // off-white — page background
        signal: '#17BFAE',     // turquoise — single sharp accent, CTAs, highlights
        mist: '#8B9296',       // muted grey — secondary text, borders
        line: '#D9DCDD',       // hairline borders/dividers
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
