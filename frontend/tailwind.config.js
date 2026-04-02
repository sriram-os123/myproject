/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
        extend: {
                borderRadius: {
                        lg: '16px',
                        md: '12px',
                        sm: '8px'
                },
                colors: {
                        background: '#FDFBF7',
                        foreground: '#1C2321',
                        surface: '#F4F1ED',
                        'text-primary': '#1C2321',
                        'text-secondary': '#6A716E',
                        'inverse': '#FDFBF7',
                        primary: {
                                DEFAULT: '#E07A5F',
                                hover: '#D16A4F',
                                foreground: '#FDFBF7'
                        },
                        secondary: {
                                DEFAULT: '#81B29A',
                                foreground: '#1C2321'
                        },
                        border: '#E5E1D8',
                        'primary-hover': '#D16A4F',
                        card: {
                                DEFAULT: '#F4F1ED',
                                foreground: '#1C2321'
                        },
                        popover: {
                                DEFAULT: '#FDFBF7',
                                foreground: '#1C2321'
                        },
                        muted: {
                                DEFAULT: '#F4F1ED',
                                foreground: '#6A716E'
                        },
                        accent: {
                                DEFAULT: '#81B29A',
                                foreground: '#1C2321'
                        },
                        destructive: {
                                DEFAULT: '#E07A5F',
                                foreground: '#FDFBF7'
                        },
                        input: '#E5E1D8',
                        ring: '#E07A5F',
                        chart: {
                                '1': '#E07A5F',
                                '2': '#81B29A',
                                '3': '#6A716E',
                                '4': '#F4F1ED',
                                '5': '#E5E1D8'
                        }
                },
                fontFamily: {
                        headings: ['Cormorant Garamond', 'serif'],
                        body: ['Figtree', 'sans-serif'],
                },
                keyframes: {
                        'accordion-down': {
                                from: {
                                        height: '0'
                                },
                                to: {
                                        height: 'var(--radix-accordion-content-height)'
                                }
                        },
                        'accordion-up': {
                                from: {
                                        height: 'var(--radix-accordion-content-height)'
                                },
                                to: {
                                        height: '0'
                                }
                        }
                },
                animation: {
                        'accordion-down': 'accordion-down 0.2s ease-out',
                        'accordion-up': 'accordion-up 0.2s ease-out'
                }
        }
  },
  plugins: [require("tailwindcss-animate")],
};
