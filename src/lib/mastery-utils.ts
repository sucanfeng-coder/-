/**
 * 技能掌握度工具函数
 * 提供颜色映射、标签、排序等功能
 */

// 掌握度阈值常量
export const MASTERY_THRESHOLDS = {
  MASTERED: 0.8,    // 已掌握
  PROFICIENT: 0.6,  // 熟练
  LEARNING: 0.3,    // 学习中
} as const

// 颜色定义
export const MASTERY_COLORS = {
  green: {
    bg: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-200',
    progress: 'bg-green-500',
  },
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    border: 'border-blue-200',
    progress: 'bg-blue-500',
  },
  yellow: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    border: 'border-yellow-200',
    progress: 'bg-yellow-500',
  },
  gray: {
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    border: 'border-gray-200',
    progress: 'bg-gray-400',
  },
} as const

export type MasteryColorKey = keyof typeof MASTERY_COLORS

/**
 * 根据掌握度获取颜色键
 * @param mastery 掌握度 (0-1)
 * @returns 颜色键
 */
export function getMasteryColor(mastery: number): MasteryColorKey {
  if (mastery >= MASTERY_THRESHOLDS.MASTERED) return 'green'
  if (mastery >= MASTERY_THRESHOLDS.PROFICIENT) return 'blue'
  if (mastery >= MASTERY_THRESHOLDS.LEARNING) return 'yellow'
  return 'gray'
}

/**
 * 根据掌握度获取标签文本
 * @param mastery 掌握度 (0-1)
 * @returns 标签文本
 */
export function getMasteryLabel(mastery: number): string {
  if (mastery >= MASTERY_THRESHOLDS.MASTERED) return '已掌握'
  if (mastery >= MASTERY_THRESHOLDS.PROFICIENT) return '熟练'
  if (mastery >= MASTERY_THRESHOLDS.LEARNING) return '学习中'
  return '需要加强'
}

/**
 * 判断是否需要加强（掌握度低于60%）
 * @param mastery 掌握度 (0-1)
 * @returns 是否需要加强
 */
export function needsImprovement(mastery: number): boolean {
  return mastery < MASTERY_THRESHOLDS.PROFICIENT
}

/**
 * 获取推荐优先级
 * 优先推荐学习区间 (30%-60%) 的技能
 * @param mastery 掌握度 (0-1)
 * @returns 优先级 (1最高, 4最低)
 */
export function getRecommendationPriority(mastery: number): number {
  // 学习区间 (30%-60%) - 最高优先级
  if (mastery >= MASTERY_THRESHOLDS.LEARNING && mastery < MASTERY_THRESHOLDS.PROFICIENT) {
    return 1
  }
  // 基础薄弱 (<30%) - 次优先级
  if (mastery < MASTERY_THRESHOLDS.LEARNING) {
    return 2
  }
  // 接近掌握 (60%-80%) - 低优先级
  if (mastery >= MASTERY_THRESHOLDS.PROFICIENT && mastery < MASTERY_THRESHOLDS.MASTERED) {
    return 3
  }
  // 已掌握 (>=80%) - 不推荐
  return 4
}

/**
 * 技能数据接口
 */
export interface SkillWithMastery {
  id: string
  name: string
  level?: string
  description?: string
  mastery: number
}

/**
 * 按掌握度升序排序技能
 * @param skills 技能列表
 * @returns 排序后的技能列表
 */
export function sortSkillsByMastery<T extends { mastery: number }>(skills: T[]): T[] {
  return [...skills].sort((a, b) => a.mastery - b.mastery)
}

/**
 * 将掌握度转换为百分比字符串
 * @param mastery 掌握度 (0-1)
 * @returns 百分比字符串
 */
export function formatMasteryPercent(mastery: number): string {
  return `${Math.round(mastery * 100)}%`
}

/**
 * 获取技能等级的样式类
 * @param level 技能等级
 * @returns Tailwind CSS 类名
 */
export function getLevelBadgeClass(level: string): string {
  const levelClasses: Record<string, string> = {
    '初级': 'bg-green-100 text-green-700',
    '中级': 'bg-blue-100 text-blue-700',
    '高级': 'bg-purple-100 text-purple-700',
  }
  return levelClasses[level] || 'bg-gray-100 text-gray-700'
}
