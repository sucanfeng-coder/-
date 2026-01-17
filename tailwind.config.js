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
        // 背景色系 - 纯白为主
        white: '#FFFFFF',
        background: {
          primary: '#FFFFFF',    // 主背景
          secondary: '#FAFAFA',  // 次级背景
          tertiary: '#F5F5F5',   // 三级背景
        },
        
        // 灰色系 - 精致层次 (9 级灰阶)
        gray: {
          50: '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          400: '#A3A3A3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        
        // 品牌色 - 靛蓝 (单一强调色，9 级色阶)
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',   // 主色
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        
        // 语义色 - 成功
        success: {
          50: '#F0FDF4',
          500: '#22C55E',
          600: '#16A34A',
        },
        
        // 语义色 - 警告
        warning: {
          50: '#FFFBEB',
          500: '#F59E0B',
          600: '#D97706',
        },
        
        // 语义色 - 错误
        error: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
        
        // 保留 surface 用于向后兼容 (可选)
        surface: {
          0: '#FFFFFF',      // 纯白背景
          50: '#FAFAFA',     // 二级背景
          100: '#F5F5F5',    // 三级背景
          200: '#E5E5E5',    // 边框
          300: '#D4D4D4',    // 禁用边框
          400: '#A3A3A3',    // 占位符
          500: '#737373',    // 副文字
          600: '#525252',    // 标签
          700: '#404040',    // 二级文字
          800: '#262626',    // 主文字
          900: '#171717',    // 标题
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '16px', letterSpacing: '0' }],
        'sm': ['14px', { lineHeight: '20px', letterSpacing: '0' }],
        'base': ['16px', { lineHeight: '24px', letterSpacing: '0' }],
        'lg': ['18px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
        'xl': ['20px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
        '2xl': ['24px', { lineHeight: '32px', letterSpacing: '-0.02em' }],
        '3xl': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em' }],
        '4xl': ['36px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
        '5xl': ['48px', { lineHeight: '48px', letterSpacing: '-0.02em' }],
      },
      spacing: {
        // 基于 4px 增量的间距系统 (Requirements 1.7)
        0: '0',
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '20px',
        6: '24px',
        8: '32px',
        9: '36px',
        10: '40px',
        11: '44px',
        12: '48px',
        13: '52px',
        16: '64px',
        20: '80px',
        24: '96px',
      },
      borderRadius: {
        // 圆角系统 (Requirements 1.8)
        none: '0',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        full: '9999px',
      },
      boxShadow: {
        // 阴影系统 (Requirements 1.9) - 精致微妙的阴影
        'none': 'none',
        'xs': '0 1px 2px rgba(0, 0, 0, 0.04)',
        'sm': '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
        'DEFAULT': '0 4px 6px rgba(0, 0, 0, 0.04), 0 2px 4px rgba(0, 0, 0, 0.03)',
        'md': '0 6px 12px rgba(0, 0, 0, 0.05), 0 4px 6px rgba(0, 0, 0, 0.03)',
        'lg': '0 12px 24px rgba(0, 0, 0, 0.06), 0 8px 12px rgba(0, 0, 0, 0.04)',
      },
      animation: {
        // 动画系统 (Requirements 7.1, 7.2, 7.3)
        'fade-in': 'fadeIn 300ms ease-out',      // 7.3: 300ms for page element fade-in
        'slide-up': 'slideUp 300ms ease-out',    // 7.3: 300ms for page element animations
        'slide-down': 'slideDown 300ms ease-out',
        'scale-in': 'scaleIn 200ms ease-out',    // 7.2: 200ms for focus state transitions
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      // 过渡持续时间 (Requirements 7.1, 7.2, 7.3, 7.10)
      transitionDuration: {
        '0': '0ms',       // instant
        '150': '150ms',   // 7.1: hover state transitions
        '200': '200ms',   // 7.2: focus state transitions
        '300': '300ms',   // 7.3: page element fade-in
        '500': '500ms',   // 7.10: max duration limit
      },
      // 过渡缓动函数 (Requirements 7.4, 7.5)
      transitionTimingFunction: {
        'DEFAULT': 'cubic-bezier(0.4, 0, 0.2, 1)',      // default easing
        'in': 'cubic-bezier(0.4, 0, 1, 1)',             // 7.5: ease-in for exit animations
        'out': 'cubic-bezier(0, 0, 0.2, 1)',            // 7.4: ease-out for enter animations
        'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',       // inOut easing
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',  // spring easing for bouncy effects
      },
    },
  },
  plugins: [],
}