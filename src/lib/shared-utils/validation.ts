/**
 * Shared validation utilities
 */

export const validators = {
  email: (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(value)
  },

  required: (value: any): boolean => {
    if (typeof value === 'string') {
      return value.trim().length > 0
    }
    return value !== null && value !== undefined
  },

  minLength: (value: string, min: number): boolean => {
    return value.length >= min
  },

  maxLength: (value: string, max: number): boolean => {
    return value.length <= max
  },

  number: (value: any): boolean => {
    return !isNaN(Number(value))
  },

  positiveNumber: (value: any): boolean => {
    const num = Number(value)
    return !isNaN(num) && num > 0
  },

  url: (value: string): boolean => {
    try {
      new URL(value)
      return true
    } catch {
      return false
    }
  },
}

export interface ValidationRule {
  validator: (value: any) => boolean
  message: string
}

export function validate(value: any, rules: ValidationRule[]): string | null {
  for (const rule of rules) {
    if (!rule.validator(value)) {
      return rule.message
    }
  }
  return null
}
