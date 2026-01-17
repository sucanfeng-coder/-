# Design Document: UI Redesign

## Overview

本设计文档定义了羽智课堂 UI 重构的完整技术方案。设计风格定位为「极简现代风」，灵感来源于 Linear、Notion、Apple 等顶级产品。核心设计原则：

1. **纯净白底** - 以 #FFFFFF 为主背景，营造干净、专业的视觉感受
2. **精致灰阶** - 使用 9 级灰色系统建立清晰的视觉层级
3. **单一强调色** - 靛蓝色作为唯一品牌色，保持视觉统一
4. **大量留白** - 通过充足的空间感提升高级质感
5. **微妙动效** - 细腻的交互反馈，不喧宾夺主

## Architecture

### 设计系统架构

```
Design System
├── Tokens (设计令牌)
│   ├── Colors (颜色)
│   ├── Typography (字体)
│   ├── Spacing (间距)
│   ├── Radius (圆角)
│   └── Shadows (阴影)
├── Components (组件)
│   ├── Primitives (基础组件)
│   │   ├── Button
│   │   ├── Input
│   │   ├── Badge
│   │   └── Avatar
│   ├── Composites (复合组件)
│   │   ├── Card
│   │   ├── Navigation
│   │   ├── Modal
│   │   └── List
│   └── Patterns (模式组件)
│       ├── PageHeader
│       ├── StatCard
│       └── FeatureCard
├── Layouts (布局)
│   ├── PageContainer
│   ├── ContentWrapper
│   └── Grid System
└── Animations (动效)
    ├── Transitions
    ├── Keyframes
    └── Gestures
```

### 文件结构

```
src/
├── app/
│   ├── globals.css          # 全局样式 + 设计令牌
│   ├── page.tsx             # 落地页
│   ├── student/             # 学生端页面
│   └── teacher/             # 教师端页面
├── components/
│   ├── ui/                  # 基础 UI 组件
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── modal.tsx
│   │   ├── progress.tsx
│   │   ├── skeleton.tsx
│   │   └── index.ts
│   ├── layout/              # 布局组件
│   │   ├── page-container.tsx
│   │   ├── navbar.tsx
│   │   ├── bottom-nav.tsx
│   │   └── sidebar.tsx
│   ├── student/             # 学生端组件
│   └── teacher/             # 教师端组件
└── tailwind.config.js       # Tailwind 配置
```

## Components and Interfaces

### 1. Design Tokens (Tailwind Config)

```typescript
// tailwind.config.js
const designTokens = {
  colors: {
    // 背景色系
    white: '#FFFFFF',
    background: {
      primary: '#FFFFFF',    // 主背景
      secondary: '#FAFAFA',  // 次级背景
      tertiary: '#F5F5F5',   // 三级背景
    },
    
    // 灰色系 - 精致层次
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
    
    // 品牌色 - 靛蓝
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
    
    // 语义色
    success: {
      50: '#F0FDF4',
      500: '#22C55E',
      600: '#16A34A',
    },
    warning: {
      50: '#FFFBEB',
      500: '#F59E0B',
      600: '#D97706',
    },
    error: {
      50: '#FEF2F2',
      500: '#EF4444',
      600: '#DC2626',
    },
  },
  
  fontFamily: {
    sans: ['Inter', 'Noto Sans SC', 'system-ui', 'sans-serif'],
  },
  
  fontSize: {
    xs: ['12px', { lineHeight: '16px', letterSpacing: '0' }],
    sm: ['14px', { lineHeight: '20px', letterSpacing: '0' }],
    base: ['16px', { lineHeight: '24px', letterSpacing: '0' }],
    lg: ['18px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
    xl: ['20px', { lineHeight: '28px', letterSpacing: '-0.01em' }],
    '2xl': ['24px', { lineHeight: '32px', letterSpacing: '-0.02em' }],
    '3xl': ['30px', { lineHeight: '36px', letterSpacing: '-0.02em' }],
    '4xl': ['36px', { lineHeight: '40px', letterSpacing: '-0.02em' }],
    '5xl': ['48px', { lineHeight: '48px', letterSpacing: '-0.02em' }],
  },
  
  spacing: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
    24: '96px',
  },
  
  borderRadius: {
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
    none: 'none',
    xs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)',
    DEFAULT: '0 4px 6px rgba(0, 0, 0, 0.04), 0 2px 4px rgba(0, 0, 0, 0.03)',
    md: '0 6px 12px rgba(0, 0, 0, 0.05), 0 4px 6px rgba(0, 0, 0, 0.03)',
    lg: '0 12px 24px rgba(0, 0, 0, 0.06), 0 8px 12px rgba(0, 0, 0, 0.04)',
  },
};
```

### 2. Button Component Interface

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

// 样式映射
const buttonStyles = {
  primary: 'bg-primary-500 hover:bg-primary-600 active:bg-primary-700 text-white',
  secondary: 'bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-200',
  ghost: 'bg-transparent hover:bg-gray-100 active:bg-gray-200 text-gray-600',
  danger: 'bg-error-500 hover:bg-error-600 active:bg-error-700 text-white',
};

const buttonSizes = {
  sm: 'h-8 px-3 text-sm rounded',
  md: 'h-10 px-4 text-sm rounded-md',
  lg: 'h-12 px-6 text-base rounded-lg',
};
```

### 3. Card Component Interface

```typescript
interface CardProps {
  variant: 'default' | 'interactive' | 'highlight' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

// 样式映射
const cardStyles = {
  default: 'bg-white border border-gray-100 rounded-xl',
  interactive: 'bg-white border border-gray-100 rounded-xl cursor-pointer hover:border-gray-200 hover:shadow-sm transition-all',
  highlight: 'bg-primary-50 border border-primary-100 rounded-xl',
  outline: 'bg-transparent border border-gray-200 rounded-xl',
};

const cardPadding = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};
```

### 4. Input Component Interface

```typescript
interface InputProps {
  type: 'text' | 'email' | 'password' | 'number' | 'search';
  size: 'sm' | 'md' | 'lg';
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  icon?: React.ReactNode;
  onChange?: (value: string) => void;
}

// 基础样式
const inputBase = `
  w-full bg-gray-50 border border-gray-200 rounded-lg
  text-gray-900 placeholder:text-gray-400
  focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100
  disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
  transition-all duration-150
`;

const inputSizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-base',
  lg: 'h-13 px-5 text-lg',
};
```

### 5. Navigation Components

```typescript
// Top Navbar
interface NavbarProps {
  title?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

// Bottom Tab Navigation
interface BottomNavProps {
  items: {
    id: string;
    icon: React.ComponentType;
    label: string;
    href: string;
  }[];
  activeId: string;
}

// Sidebar (Desktop)
interface SidebarProps {
  items: {
    id: string;
    icon: React.ComponentType;
    label: string;
    href: string;
    badge?: number;
  }[];
  activeId: string;
  collapsed?: boolean;
}
```

### 6. Progress Components

```typescript
// Linear Progress Bar
interface ProgressBarProps {
  value: number;      // 0-100
  size: 'sm' | 'md';
  color?: 'primary' | 'success' | 'warning';
  showLabel?: boolean;
}

// Step Progress (Dots)
interface StepProgressProps {
  steps: { id: string; label?: string }[];
  currentStep: number;
  completedSteps: number[];
}

// Circular Progress
interface CircularProgressProps {
  value: number;
  size: 'sm' | 'md' | 'lg';
  strokeWidth?: number;
  showValue?: boolean;
}
```

### 7. Modal Component

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size: 'sm' | 'md' | 'lg' | 'full';
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnOverlayClick?: boolean;
}

// 尺寸映射
const modalSizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  full: 'max-w-full mx-4',
};
```

## Data Models

### Theme Configuration

```typescript
interface ThemeConfig {
  mode: 'light' | 'dark' | 'system';
  primaryColor: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg';
  reducedMotion: boolean;
}

// 默认主题
const defaultTheme: ThemeConfig = {
  mode: 'light',
  primaryColor: '#6366F1',
  borderRadius: 'md',
  reducedMotion: false,
};
```

### Layout Configuration

```typescript
interface LayoutConfig {
  // 响应式断点
  breakpoints: {
    sm: 640;
    md: 768;
    lg: 1024;
    xl: 1280;
  };
  
  // 内容宽度
  contentWidth: {
    mobile: '100%';
    tablet: '720px';
    desktop: '1200px';
  };
  
  // 间距
  pageGutter: {
    mobile: 20;
    tablet: 32;
    desktop: 48;
  };
}
```

### Animation Configuration

```typescript
interface AnimationConfig {
  duration: {
    instant: 0;
    fast: 150;
    normal: 200;
    slow: 300;
    slower: 500;
  };
  
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)';
    in: 'cubic-bezier(0.4, 0, 1, 1)';
    out: 'cubic-bezier(0, 0, 0.2, 1)';
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)';
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  };
}
```



## Page Designs

### Landing Page Structure

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo] 羽智课堂                              [开始使用]    │  ← 浮动导航栏
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    ✨ AI 驱动的智能教学平台                  │  ← 标签
│                                                             │
│                     让羽毛球教学                            │
│                   更智能、更高效                            │  ← 主标题
│                                                             │
│         基于 BOPPPS 教学模型，融合 AI 动作分析              │  ← 副标题
│                                                             │
│              [免费开始使用]    [观看演示]                   │  ← CTA
│                                                             │
│           500+        18         95%                        │  ← 统计
│          活跃学生    教学课时    满意度                      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                       核心功能                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ BOPPPS  │ │ AI 分析  │ │ 全过程   │ │ 班级管理 │       │  ← Bento Grid
│  │  教学   │ │          │ │  评价    │ │          │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
├─────────────────────────────────────────────────────────────┤
│                       学习流程                              │
│     01 ─────── 02 ─────── 03 ─────── 04                    │  ← 时间线
│   观看视频   知识测试   上传视频   练习处方                  │
├─────────────────────────────────────────────────────────────┤
│                     选择你的角色                            │  ← 深色背景
│  ┌─────────────────────┐  ┌─────────────────────┐          │
│  │     我是学生        │  │     我是教师        │          │
│  │  • BOPPPS 学习流程  │  │  • 班级学情分析     │          │
│  │  • AI 动作分析      │  │  • AI 教学建议      │          │
│  │  • 个性化推荐       │  │  • 课程内容管理     │          │
│  │  [开始学习 →]       │  │  [进入工作台 →]     │          │
│  └─────────────────────┘  └─────────────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  [Logo] 羽智课堂                                            │
│  基于 BOPPPS 模型的 AI 羽毛球智能教学系统                   │  ← 页脚
│  © 2024 羽智课堂. All rights reserved.                     │
└─────────────────────────────────────────────────────────────┘
```

### Student Dashboard Structure

```
┌─────────────────────────────────────────┐
│  羽智课堂                          [头像]│  ← 顶部导航
├─────────────────────────────────────────┤
│                                         │
│  Hi, 同学                               │
│  今日学习                               │  ← 问候语
│                                         │
│  ┌─────────────────────────────────────┐│
│  │ 第1周                    进度 2/16  ││
│  │                                     ││
│  │ 正手高远球基础                      ││  ← 当前课程卡片
│  │ 学习标准握拍姿势和挥拍动作          ││
│  │                                     ││
│  │ 继续学习                        →   ││
│  └─────────────────────────────────────┘│
│                                         │
│  课程进度                               │
│  ● ● ● ○ ○ ○ ○ ○ +8更多               │  ← 圆点进度
│  1  2  3  4  5  6  7  8                │
│                                         │
│  本周任务                               │
│  ┌─────────────────────────────────────┐│
│  │ ✓ 完成正手高远球前测                ││
│  │ ✓ 观看教学视频 2 个                 ││  ← 任务列表
│  │ ○ 提交动作练习视频                  ││
│  └─────────────────────────────────────┘│
│                                         │
│  快捷入口                               │
│  ┌────────────┐  ┌────────────┐        │
│  │ 📚 游戏闯关│  │ 💪 智能推荐│        │  ← 快捷入口
│  │ BOPPPS学习 │  │ 个性化方案 │        │
│  └────────────┘  └────────────┘        │
│                                         │
├─────────────────────────────────────────┤
│  [学习]    [训练]    [发现]    [我的]   │  ← 底部导航
└─────────────────────────────────────────┘
```

### Teacher Dashboard Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│  👨‍🏫 教师工作台 ✨                                    [用户名] [退出]│
│  2024春季羽毛球班A · 2024春                                         │
├─────────────────────────────────────────────────────────────────────┤
│  [班级A] [班级B] [班级C]                                            │  ← 班级选择
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │ 班级人数 │ │ 平均分数 │ │ 参与率   │ │ 重点关注 │               │
│  │    32    │ │   85.2   │ │   92%    │ │    2     │               │  ← 统计卡片
│  │   +2 ↑   │ │  +5.3 ↑  │ │  +3% ↑   │ │  需辅导  │               │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘               │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                     Cockpit Dashboard                           ││
│  │  [技能掌握热力图]  [学习进度分布]  [AI 教学建议]                ││  ← 驾驶舱
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│  📊 详细分析                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                     Class Overview                              ││  ← 详细分析
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                     │
│  功能入口                                                           │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │
│  │ 学情   │ │ 课程   │ │ 资源   │ │ 班级   │ │ 视频   │           │  ← 功能菜单
│  │ 分析   │ │ 编辑   │ │ 管理   │ │ 管理   │ │ 库     │           │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘           │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## CSS Architecture

### Global Styles Structure

```css
/* globals.css 结构 */

/* 1. 字体导入 */
@import url('fonts...');

/* 2. Tailwind 指令 */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* 3. CSS 变量 (设计令牌) */
@layer base {
  :root {
    --color-primary: 99 102 241;
    --color-gray-50: 250 250 250;
    /* ... */
  }
}

/* 4. 基础样式重置 */
@layer base {
  html { ... }
  body { ... }
  ::selection { ... }
  :focus-visible { ... }
}

/* 5. 组件样式 */
@layer components {
  .btn-primary { ... }
  .btn-secondary { ... }
  .card { ... }
  .input { ... }
  /* ... */
}

/* 6. 工具类 */
@layer utilities {
  .pb-safe { ... }
  .line-clamp-1 { ... }
  /* ... */
}

/* 7. 动画关键帧 */
@keyframes fadeIn { ... }
@keyframes slideUp { ... }

/* 8. 响应式调整 */
@media (max-width: 768px) { ... }

/* 9. 打印样式 */
@media print { ... }
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis of acceptance criteria, the following correctness properties have been identified for property-based testing:

### Property 1: Spacing System Consistency

*For any* spacing value defined in the Design_System, the value SHALL be a multiple of 4px (the base spacing unit).

**Validates: Requirements 1.7**

### Property 2: Focus Indicator Visibility

*For any* focusable component in the Component_Library, when the component receives keyboard focus, a visible focus ring SHALL be displayed with sufficient contrast against the background.

**Validates: Requirements 2.11, 9.4**

### Property 3: Disabled State Consistency

*For any* component with a disabled prop set to true, the component SHALL have reduced opacity (0.5 or less) and pointer-events set to none.

**Validates: Requirements 2.12**

### Property 4: Section Whitespace

*For any* major section on the Landing_Page, the vertical spacing between sections SHALL be at least 80px.

**Validates: Requirements 3.10**

### Property 5: Personalized Greeting

*For any* logged-in user on the Student_Portal dashboard, the greeting message SHALL contain the user's name.

**Validates: Requirements 4.3**

### Property 6: Class Selector Visibility

*For any* Teacher_Portal with more than one class, a horizontal class selector SHALL be visible in the header area.

**Validates: Requirements 5.6**

### Property 7: Typography Consistency

*For any* body text element, the line-height SHALL be at least 1.5. *For any* heading element with font-size >= 32px, the letter-spacing SHALL be -0.02em or tighter.

**Validates: Requirements 6.8, 6.9**

### Property 8: Animation Duration Limits

*For any* CSS animation or transition defined in the Design_System, the duration SHALL not exceed 500ms.

**Validates: Requirements 7.10**

### Property 9: Touch Target Size

*For any* interactive element (button, link, input) on mobile viewport, the minimum touch target size SHALL be 44x44 pixels.

**Validates: Requirements 8.5**

### Property 10: Color Contrast Compliance

*For any* text-background color combination in the Design_System, normal text (< 18px) SHALL have a contrast ratio of at least 4.5:1, and large text (>= 18px) SHALL have a contrast ratio of at least 3:1.

**Validates: Requirements 9.1, 9.2**

### Property 11: Accessibility Attributes

*For any* interactive component, the component SHALL have either: (a) an associated label element, (b) an aria-label attribute, or (c) an aria-labelledby attribute. *For any* icon-only button, an aria-label SHALL be present.

**Validates: Requirements 9.3, 9.5, 9.8, 9.10**

### Property 12: Error State Indicators

*For any* error state in the Design_System, the error SHALL be indicated by at least one non-color indicator (icon, text, or border pattern) in addition to color.

**Validates: Requirements 9.6**

### Property 13: Interactive Element Spacing

*For any* two adjacent interactive elements, the spacing between them SHALL be at least 8px.

**Validates: Requirements 9.9**

### Property 14: Dark Mode Contrast

*For any* text-background color combination in dark mode, the contrast ratio SHALL meet the same WCAG requirements as light mode (4.5:1 for normal text, 3:1 for large text).

**Validates: Requirements 10.4**

### Property 15: Theme Persistence

*For any* user theme preference change, the preference SHALL be persisted to localStorage and restored on subsequent page loads.

**Validates: Requirements 10.7**

## Error Handling

### Component Error States

1. **Input Validation Errors**
   - Display error message below input field
   - Change border color to error-500
   - Add error icon to the right of input
   - Maintain error state until user corrects input

2. **Loading Failures**
   - Display skeleton placeholders during loading
   - Show error message with retry button on failure
   - Provide fallback content when possible

3. **Network Errors**
   - Display toast notification for transient errors
   - Show inline error message for form submissions
   - Provide offline indicator when connection is lost

4. **Empty States**
   - Display helpful illustration and message
   - Provide action button to resolve empty state
   - Use consistent empty state pattern across pages

### Graceful Degradation

1. **Animation Fallbacks**
   - Disable animations when prefers-reduced-motion is set
   - Ensure functionality works without animations
   - Provide instant state changes as fallback

2. **Font Fallbacks**
   - Define system font stack as fallback
   - Ensure layout doesn't shift when fonts load
   - Use font-display: swap for web fonts

3. **Color Fallbacks**
   - Ensure information is conveyed without color
   - Provide text labels alongside color indicators
   - Support high contrast mode

## Testing Strategy

### Unit Testing

Unit tests will verify specific component behaviors and edge cases:

1. **Component Rendering Tests**
   - Verify each component variant renders correctly
   - Test disabled, loading, and error states
   - Verify accessibility attributes are present

2. **Style Verification Tests**
   - Verify design token values match specifications
   - Test responsive breakpoint behavior
   - Verify animation durations and timing functions

3. **Integration Tests**
   - Test component composition patterns
   - Verify page layouts render correctly
   - Test navigation flows

### Property-Based Testing

Property-based tests will verify universal properties across all inputs using **fast-check** library:

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: **Feature: ui-redesign, Property {number}: {property_text}**

**Test Categories:**

1. **Design Token Properties**
   - Property 1: Spacing consistency
   - Property 8: Animation duration limits
   - Property 10: Color contrast compliance
   - Property 14: Dark mode contrast

2. **Component Properties**
   - Property 2: Focus indicator visibility
   - Property 3: Disabled state consistency
   - Property 9: Touch target size
   - Property 11: Accessibility attributes
   - Property 12: Error state indicators
   - Property 13: Interactive element spacing

3. **Layout Properties**
   - Property 4: Section whitespace
   - Property 7: Typography consistency

4. **Feature Properties**
   - Property 5: Personalized greeting
   - Property 6: Class selector visibility
   - Property 15: Theme persistence

### Visual Regression Testing

- Use Playwright for screenshot comparison
- Test key pages at multiple viewport sizes
- Compare against baseline screenshots
- Run on CI for pull requests

### Accessibility Testing

- Use axe-core for automated accessibility checks
- Test keyboard navigation flows
- Verify screen reader compatibility
- Test color contrast programmatically
