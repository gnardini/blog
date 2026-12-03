import type { Config } from 'tailwindcss';

export default {
  content: ['./src/*.{ts,tsx}', './src/{components,views}/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary-background': '#101428',
        'secondary-background': '#1A2142',
        'primary-accent': '#DAFF00',
        'text-primary': '#F9F9F9',
        'text-secondary': '#EAEAEA',

        'gray-500': '#959292',
      },
    },
  },
  plugins: [],
} satisfies Config;
