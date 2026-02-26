/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: {
          950: '#05050a',
          900: '#0a0a14',
          800: '#12121e',
          700: '#1a1a2e',
          600: '#242440',
          500: '#2e2e54',
          400: '#393968',
          300: '#4a4a80',
        },
        elder: {
          50:  '#fdf8ef',
          100: '#f5e8c8',
          200: '#e8cc94',
          300: '#d4aa60',
          400: '#c8a040',
          500: '#d4b878',  // Improved contrast
          600: '#c4a868',  // Improved contrast (was #9a7420)
          700: '#a89058',  // Improved contrast (was #7a5a14)
          800: '#5a400a',
          900: '#3a2804',
        },
        blood: {
          900: '#3b0000',
          700: '#6b0000',
          500: '#991b1b',
          400: '#b91c1c',
          300: '#ef4444',
          200: '#fca5a5',
          100: '#fee2e2',
          50:  '#fff5f5',
        },
        mold: {
          900: '#14271e',
          700: '#1e4035',
          500: '#2d6a4f',
          400: '#40916c',
          300: '#52b788',
          200: '#95d5b2',
          100: '#d8f3dc',
        },
        arcane: {
          900: '#3d2800',
          800: '#5c3d00',
          700: '#7a5200',
          600: '#996600',
          500: '#b87a00',
          400: '#d4940a',
          300: '#e8a820',
          200: '#f0c040',
          100: '#f8d878',
          50:  '#fff4d4',
        },
      },
      fontFamily: {
        cthulhu: ['Cinzel', 'serif'],
        body: ['"Crimson Text"', 'Georgia', 'serif'],
        mono: ['"Courier Prime"', 'monospace'],
      },
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],  // 13px instead of 12px
      },
      backgroundImage: {
        'void-gradient': 'radial-gradient(ellipse at top, #1a1a2e 0%, #05050a 70%)',
      },
      boxShadow: {
        elder: '0 0 20px rgba(200, 160, 64, 0.15), 0 0 40px rgba(200, 160, 64, 0.05)',
        blood: '0 0 20px rgba(153, 27, 27, 0.3)',
        mold: '0 0 20px rgba(45, 106, 79, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flicker': 'flicker 4s ease-in-out infinite',
        'fade-in': 'fadeIn 0.15s ease-out',
        'scale-in': 'scaleIn 0.15s ease-out',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
          '75%': { opacity: '0.95' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
