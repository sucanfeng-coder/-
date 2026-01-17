# Requirements Document

## Introduction

本文档定义了羽智课堂（Badminton AI Teaching Platform）的全面 UI 重构需求。目标是创建一个极简现代风格的设计系统，以纯白背景为主，追求高级、大气、舒适的视觉体验。设计灵感来源于 Linear、Notion、Apple 等顶级产品，面向大学生和教师用户群体。

## Glossary

- **Design_System**: 设计系统，包含颜色、字体、间距、组件等设计规范的统一体系
- **Landing_Page**: 落地页，产品首页，包含产品介绍和角色选择入口
- **Student_Portal**: 学生端，学生使用的学习界面，包含课程学习、AI教练、游戏化学习等功能
- **Teacher_Portal**: 教师端，教师使用的管理界面，包含班级管理、学情分析、课程编辑等功能
- **Component_Library**: 组件库，可复用的 UI 组件集合
- **Color_Token**: 颜色令牌，设计系统中定义的颜色变量
- **Typography_Scale**: 字体比例，定义字体大小、行高、字重的规范
- **Spacing_System**: 间距系统，定义元素间距的规范
- **Responsive_Layout**: 响应式布局，适配不同屏幕尺寸的布局方案
- **Micro_Animation**: 微动效，细微的交互动画效果
- **Visual_Hierarchy**: 视觉层级，通过设计元素建立信息的重要性层次

## Requirements

### Requirement 1: Design System Foundation

**User Story:** As a developer, I want a comprehensive design system, so that I can build consistent and maintainable UI components across the platform.

#### Acceptance Criteria

1. THE Design_System SHALL define a color palette with pure white (#FFFFFF) as the primary background color
2. THE Design_System SHALL define a neutral gray scale with at least 9 levels (50-900) for text and borders
3. THE Design_System SHALL define a single accent color (indigo/blue) with 9 levels for interactive elements
4. THE Design_System SHALL define semantic colors for success, warning, and error states
5. THE Design_System SHALL define a Typography_Scale with font sizes from 12px to 48px with appropriate line heights
6. THE Design_System SHALL use "Inter" for Latin characters and "Noto Sans SC" for Chinese characters
7. THE Design_System SHALL define a Spacing_System based on 4px increments (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96)
8. THE Design_System SHALL define border radius values (4, 8, 12, 16, 20, 24px) for consistent rounded corners
9. THE Design_System SHALL define shadow levels (none, xs, sm, md, lg) with subtle, refined shadows
10. THE Design_System SHALL be implemented in Tailwind CSS configuration

### Requirement 2: Core Component Library

**User Story:** As a developer, I want a set of reusable UI components, so that I can build pages quickly with consistent styling.

#### Acceptance Criteria

1. THE Component_Library SHALL include Button components with variants: primary, secondary, ghost, and icon-only
2. THE Component_Library SHALL include Card components with variants: default, interactive, and highlighted
3. THE Component_Library SHALL include Input components with states: default, focus, error, and disabled
4. THE Component_Library SHALL include Badge components for status indicators and labels
5. THE Component_Library SHALL include Navigation components for top navbar and bottom tab bar
6. THE Component_Library SHALL include Progress indicators: linear bar, circular, and step dots
7. THE Component_Library SHALL include Loading states: spinner, skeleton, and shimmer effects
8. THE Component_Library SHALL include Modal and Dialog components with backdrop blur
9. THE Component_Library SHALL include List and ListItem components for data display
10. THE Component_Library SHALL include Avatar and UserInfo components for user representation
11. WHEN a component receives focus THEN the Component_Library SHALL display a visible focus ring for accessibility
12. WHEN a component is disabled THEN the Component_Library SHALL reduce opacity and prevent interaction

### Requirement 3: Landing Page Design

**User Story:** As a visitor, I want an impressive landing page, so that I can understand the product value and choose my role to enter the platform.

#### Acceptance Criteria

1. THE Landing_Page SHALL display a floating navigation bar with logo, brand name, and CTA button
2. THE Landing_Page SHALL display a hero section with headline, subheadline, and primary CTA
3. THE Landing_Page SHALL display key statistics (active users, courses, satisfaction rate) in the hero section
4. THE Landing_Page SHALL display a features section using a bento grid layout with 4 core features
5. THE Landing_Page SHALL display a learning process section with 4 steps in a timeline format
6. THE Landing_Page SHALL display a role selection section with student and teacher entry cards
7. THE Landing_Page SHALL display a footer with brand info and copyright
8. WHEN a user hovers over interactive elements THEN the Landing_Page SHALL display subtle hover animations
9. WHEN the page loads THEN the Landing_Page SHALL animate elements with staggered fade-in effects
10. THE Landing_Page SHALL use large whitespace (minimum 80px between major sections)

### Requirement 4: Student Portal Design

**User Story:** As a student, I want a clean and intuitive learning interface, so that I can focus on my learning without visual distractions.

#### Acceptance Criteria

1. THE Student_Portal SHALL display a minimal top navigation bar with logo and user avatar
2. THE Student_Portal SHALL display a bottom tab navigation with 4 tabs: Learn, Train, Discover, Profile
3. THE Student_Portal SHALL display a personalized greeting with user name on the dashboard
4. THE Student_Portal SHALL display the current lesson card as the primary focus element
5. THE Student_Portal SHALL display a course progress indicator using dot timeline
6. THE Student_Portal SHALL display weekly tasks with checkbox completion status
7. THE Student_Portal SHALL display quick access cards for gamified learning and AI recommendations
8. WHEN navigating between pages THEN the Student_Portal SHALL use smooth page transitions
9. THE Student_Portal SHALL maintain consistent 20px horizontal padding on mobile
10. THE Student_Portal SHALL use card-based layout for content organization
11. WHEN a student completes a task THEN the Student_Portal SHALL display a subtle success animation
12. THE Student_Portal SHALL support pull-to-refresh gesture on mobile devices

### Requirement 5: Teacher Portal Design

**User Story:** As a teacher, I want a professional dashboard interface, so that I can efficiently manage classes and analyze student performance.

#### Acceptance Criteria

1. THE Teacher_Portal SHALL display a header with workspace title, class selector, and user info
2. THE Teacher_Portal SHALL display statistics cards showing class size, average score, participation rate, and attention alerts
3. THE Teacher_Portal SHALL display a cockpit dashboard with key metrics visualization
4. THE Teacher_Portal SHALL display a detailed analytics section with class overview
5. THE Teacher_Portal SHALL display a function menu grid with icons for: Analytics, Course Editor, Resources, Class Management, Video Library
6. WHEN multiple classes exist THEN the Teacher_Portal SHALL display a horizontal class selector
7. THE Teacher_Portal SHALL use a wider content container (max-width: 1200px) for desktop
8. THE Teacher_Portal SHALL display data changes with trend indicators (up/down arrows)
9. WHEN loading data THEN the Teacher_Portal SHALL display skeleton loading states
10. THE Teacher_Portal SHALL support responsive layout from mobile to desktop

### Requirement 6: Visual Hierarchy and Typography

**User Story:** As a user, I want clear visual hierarchy, so that I can quickly scan and understand the information on each page.

#### Acceptance Criteria

1. THE Visual_Hierarchy SHALL use font weight 700 (bold) for page titles and primary headings
2. THE Visual_Hierarchy SHALL use font weight 600 (semibold) for section titles and card headings
3. THE Visual_Hierarchy SHALL use font weight 500 (medium) for buttons and interactive labels
4. THE Visual_Hierarchy SHALL use font weight 400 (regular) for body text and descriptions
5. THE Visual_Hierarchy SHALL use gray-900 (#0F172A) for primary text
6. THE Visual_Hierarchy SHALL use gray-500 (#64748B) for secondary/muted text
7. THE Visual_Hierarchy SHALL use gray-400 (#94A3B8) for placeholder and disabled text
8. THE Visual_Hierarchy SHALL maintain minimum 1.5 line height for body text readability
9. THE Visual_Hierarchy SHALL use letter-spacing -0.02em for large headings (32px+)
10. WHEN displaying numbers and statistics THEN the Visual_Hierarchy SHALL use tabular figures

### Requirement 7: Micro Animations and Interactions

**User Story:** As a user, I want subtle animations, so that the interface feels responsive and polished without being distracting.

#### Acceptance Criteria

1. THE Micro_Animation SHALL use 150ms duration for hover state transitions
2. THE Micro_Animation SHALL use 200ms duration for focus state transitions
3. THE Micro_Animation SHALL use 300ms duration for page element fade-in animations
4. THE Micro_Animation SHALL use ease-out timing function for enter animations
5. THE Micro_Animation SHALL use ease-in timing function for exit animations
6. WHEN a button is pressed THEN the Micro_Animation SHALL scale it to 0.98 briefly
7. WHEN a card is hovered THEN the Micro_Animation SHALL slightly elevate it with shadow
8. WHEN page content loads THEN the Micro_Animation SHALL stagger element animations by 50-75ms
9. THE Micro_Animation SHALL respect user's prefers-reduced-motion setting
10. THE Micro_Animation SHALL not exceed 500ms total duration for any single animation

### Requirement 8: Responsive Layout System

**User Story:** As a user, I want the interface to work well on any device, so that I can use the platform on mobile, tablet, or desktop.

#### Acceptance Criteria

1. THE Responsive_Layout SHALL define breakpoints at 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
2. THE Responsive_Layout SHALL use single column layout on mobile (< 640px)
3. THE Responsive_Layout SHALL use 2-column grid on tablet (768px - 1024px)
4. THE Responsive_Layout SHALL use multi-column grid on desktop (> 1024px)
5. THE Responsive_Layout SHALL maintain minimum touch target size of 44x44px on mobile
6. THE Responsive_Layout SHALL hide bottom navigation on desktop and show sidebar instead
7. THE Responsive_Layout SHALL adjust font sizes: mobile (14-16px base), desktop (16-18px base)
8. THE Responsive_Layout SHALL use safe area insets for notched devices
9. WHEN viewport width changes THEN the Responsive_Layout SHALL smoothly reflow content
10. THE Responsive_Layout SHALL support both portrait and landscape orientations on tablet

### Requirement 9: Accessibility Compliance

**User Story:** As a user with accessibility needs, I want the interface to be accessible, so that I can use the platform effectively.

#### Acceptance Criteria

1. THE Design_System SHALL maintain minimum 4.5:1 color contrast ratio for normal text
2. THE Design_System SHALL maintain minimum 3:1 color contrast ratio for large text and UI components
3. THE Component_Library SHALL support keyboard navigation for all interactive elements
4. THE Component_Library SHALL provide visible focus indicators on all focusable elements
5. THE Component_Library SHALL include appropriate ARIA labels for screen readers
6. WHEN an error occurs THEN the Design_System SHALL not rely solely on color to convey the error
7. THE Design_System SHALL support text scaling up to 200% without loss of functionality
8. THE Component_Library SHALL ensure form inputs have associated labels
9. THE Design_System SHALL provide sufficient spacing between interactive elements (minimum 8px)
10. WHEN using icons THEN the Component_Library SHALL provide text alternatives or labels

### Requirement 10: Dark Mode Support (Future)

**User Story:** As a user, I want optional dark mode support, so that I can use the platform comfortably in low-light environments.

#### Acceptance Criteria

1. THE Design_System SHALL define dark mode color tokens as CSS custom properties
2. THE Design_System SHALL use gray-900 (#0F172A) as dark mode background
3. THE Design_System SHALL invert the gray scale for dark mode text hierarchy
4. THE Design_System SHALL adjust accent colors for sufficient contrast in dark mode
5. WHEN system preference is dark mode THEN the Design_System SHALL automatically apply dark theme
6. THE Design_System SHALL provide a manual toggle to override system preference
7. THE Design_System SHALL persist user's theme preference in local storage
8. WHEN switching themes THEN the Design_System SHALL animate the transition smoothly
