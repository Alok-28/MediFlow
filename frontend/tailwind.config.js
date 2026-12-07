/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          bg: '#FFFFFF',
          secondary: '#EEEEEE',
          green: '#6FCF97',
          teal: '#2FA084',
          'dark-teal': '#1F6F5F',
        },
        text: {
          primary: '#1E293B',
          secondary: '#64748B',
        },
        pine: { DEFAULT: '#0F2E28', 700: '#16403A' },
        mint: '#6FCF97',
        mist: '#F3F7F6',
        border: '#E5E7EB',
        success: '#6FCF97',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Onest Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
