/**
 * Shared date/time formatting utilities
 */

import { format, formatDistance, formatRelative, parseISO } from 'date-fns'

export const dateTimeUtils = {
  /**
   * Format date to readable string
   */
  formatDate: (date: Date | string, formatStr: string = 'yyyy-MM-dd'): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr)
  },

  /**
   * Format date and time
   */
  formatDateTime: (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, 'yyyy-MM-dd HH:mm:ss')
  },

  /**
   * Format relative time (e.g., "2 hours ago")
   */
  formatRelativeTime: (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return formatDistance(dateObj, new Date(), { addSuffix: true })
  },

  /**
   * Format relative date (e.g., "yesterday at 3:00 PM")
   */
  formatRelativeDate: (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return formatRelative(dateObj, new Date())
  },

  /**
   * Format duration in minutes to readable string
   */
  formatDuration: (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes}分钟`
    }
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  },

  /**
   * Check if date is today
   */
  isToday: (date: Date | string): boolean => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    const today = new Date()
    return (
      dateObj.getDate() === today.getDate() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getFullYear() === today.getFullYear()
    )
  },
}
