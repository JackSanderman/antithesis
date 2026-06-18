import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bone: 'var(--bone)',
        bonedeep: 'var(--bone-deep)',
        ink: 'var(--ink)',
        inksoft: 'var(--ink-soft)',
        inkfaint: 'var(--ink-faint)',
        crimson: 'var(--crimson)',
        crimsondeep: 'var(--crimson-deep)',
        rule: 'var(--rule)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        label: '0.22em',
      },
    },
  },
  plugins: [],
};

export default config;
