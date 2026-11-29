/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './admin.html', './post.html', './src/**/*.{vue,js,ts}'],

  // 项目自带 CSS reset 和设计系统，禁用 preflight 避免样式被冲掉
  corePlugins: {
    preflight: false,
    container: false,
  },

  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-soft': 'var(--bg-soft)',
        surface: 'var(--surface)',
        'surface-strong': 'var(--surface-strong)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        text: 'var(--text)',
        'text-secondary': 'var(--text-secondary)',
        'text-faint': 'var(--text-faint)',
        accent: 'var(--accent)',
        'accent-2': 'var(--accent-2)',
        'accent-3': 'var(--accent-3)',
        'accent-soft': 'var(--accent-soft)',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
      },
      borderRadius: {
        lg: 'var(--radius-lg)',
        md: 'var(--radius-md)',
        sm: 'var(--radius-sm)',
      },
    },
  },

  plugins: [],
}
