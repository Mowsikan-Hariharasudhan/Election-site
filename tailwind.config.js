/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "var(--color-border)", // gray-200
        input: "var(--color-input)", // white
        ring: "var(--color-ring)", // blue-800
        background: "var(--color-background)", // gray-50
        foreground: "var(--color-foreground)", // gray-800
        primary: {
          DEFAULT: "var(--color-primary)", // blue-800
          foreground: "var(--color-primary-foreground)", // white
        },
        secondary: {
          DEFAULT: "var(--color-secondary)", // slate-500
          foreground: "var(--color-secondary-foreground)", // white
        },
        destructive: {
          DEFAULT: "var(--color-destructive)", // red-600
          foreground: "var(--color-destructive-foreground)", // white
        },
        muted: {
          DEFAULT: "var(--color-muted)", // gray-100
          foreground: "var(--color-muted-foreground)", // gray-500
        },
        accent: {
          DEFAULT: "var(--color-accent)", // amber-500
          foreground: "var(--color-accent-foreground)", // gray-800
        },
        popover: {
          DEFAULT: "var(--color-popover)", // white
          foreground: "var(--color-popover-foreground)", // gray-800
        },
        card: {
          DEFAULT: "var(--color-card)", // white
          foreground: "var(--color-card-foreground)", // gray-800
        },
        success: {
          DEFAULT: "var(--color-success)", // emerald-600
          foreground: "var(--color-success-foreground)", // white
        },
        warning: {
          DEFAULT: "var(--color-warning)", // amber-600
          foreground: "var(--color-warning-foreground)", // white
        },
        error: {
          DEFAULT: "var(--color-error)", // red-600
          foreground: "var(--color-error-foreground)", // white
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        'heading': ['Inter', 'sans-serif'],
        'body': ['Source Sans Pro', 'sans-serif'],
        'caption': ['Roboto', 'sans-serif'],
        'data': ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'hover': '0 4px 12px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float-1": "float-1 6s ease-in-out infinite",
        "float-2": "float-2 7s ease-in-out infinite",
        "float-3": "float-3 5s ease-in-out infinite",
        "float-4": "float-4 8s ease-in-out infinite",
        "float-5": "float-5 6.5s ease-in-out infinite",
        "float-6": "float-6 7.5s ease-in-out infinite",
        "float-reverse": "float-reverse 9s ease-in-out infinite",
        "float-diagonal": "float-diagonal 12s ease-in-out infinite",
        "float-spiral": "float-spiral 15s linear infinite",
        "float-pulse": "float-pulse 8s ease-in-out infinite",
        "rain": "rain 6s linear infinite",
        "rain-diagonal": "rain-diagonal 7s ease-in infinite",
        "slide-in-from-top-4": "slide-in-from-top-4 0.3s ease-out",
        "fade-in-0": "fade-in-0 0.3s ease-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "float-1": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(180deg)" },
        },
        "float-2": {
          "0%, 100%": { transform: "translateX(0px) translateY(0px) rotate(0deg)" },
          "33%": { transform: "translateX(15px) translateY(-15px) rotate(120deg)" },
          "66%": { transform: "translateX(-10px) translateY(-25px) rotate(240deg)" },
        },
        "float-3": {
          "0%, 100%": { transform: "translateY(0px) scale(1) rotate(0deg)" },
          "50%": { transform: "translateY(-30px) scale(1.1) rotate(180deg)" },
        },
        "float-4": {
          "0%, 100%": { transform: "translateX(0px) translateY(0px) rotate(0deg)" },
          "25%": { transform: "translateX(-15px) translateY(-10px) rotate(90deg)" },
          "50%": { transform: "translateX(20px) translateY(-20px) rotate(180deg)" },
          "75%": { transform: "translateX(10px) translateY(-5px) rotate(270deg)" },
        },
        "float-5": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg) scale(1)" },
          "33%": { transform: "translateY(-25px) rotate(60deg) scale(0.9)" },
          "66%": { transform: "translateY(-15px) rotate(300deg) scale(1.1)" },
        },
        "float-6": {
          "0%, 100%": { transform: "translateX(0px) translateY(0px) rotate(0deg)" },
          "20%": { transform: "translateX(10px) translateY(-10px) rotate(72deg)" },
          "40%": { transform: "translateX(-5px) translateY(-25px) rotate(144deg)" },
          "60%": { transform: "translateX(15px) translateY(-20px) rotate(216deg)" },
          "80%": { transform: "translateX(-10px) translateY(-5px) rotate(288deg)" },
        },
        "float-reverse": {
          "0%, 100%": { transform: "translateY(0px) rotate(360deg)" },
          "50%": { transform: "translateY(-15px) rotate(180deg)" },
        },
        "slide-in-from-top-4": {
          "0%": { transform: "translateY(-16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in-0": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "float-diagonal": {
          "0%, 100%": { transform: "translate(0px, 0px) rotate(0deg)" },
          "25%": { transform: "translate(50px, -30px) rotate(90deg)" },
          "50%": { transform: "translate(100px, 0px) rotate(180deg)" },
          "75%": { transform: "translate(50px, 30px) rotate(270deg)" },
        },
        "float-spiral": {
          "0%": { transform: "translate(0px, 0px) rotate(0deg) scale(1)" },
          "25%": { transform: "translate(30px, -30px) rotate(90deg) scale(1.1)" },
          "50%": { transform: "translate(0px, -60px) rotate(180deg) scale(0.9)" },
          "75%": { transform: "translate(-30px, -30px) rotate(270deg) scale(1.1)" },
          "100%": { transform: "translate(0px, 0px) rotate(360deg) scale(1)" },
        },
        "float-pulse": {
          "0%, 100%": { transform: "scale(1) rotate(0deg)", opacity: "0.3" },
          "50%": { transform: "scale(1.3) rotate(180deg)", opacity: "0.1" },
        },
        "rain": {
          "0%": { transform: "translateY(-100vh) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { transform: "translateY(100vh) rotate(360deg)", opacity: "0" },
        },
        "rain-diagonal": {
          "0%": { transform: "translateY(-100vh) translateX(-50px) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { transform: "translateY(100vh) translateX(50px) rotate(180deg)", opacity: "0" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}