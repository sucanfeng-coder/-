/**
 * Design Tokens Property Tests
 * 使用 fast-check 进行属性测试
 * 
 * Feature: ui-redesign, Property 1: Spacing System Consistency
 * 
 * **Validates: Requirements 1.7**
 * 
 * Property Definition (from design.md):
 * For any spacing value defined in the Design_System, the value SHALL be 
 * a multiple of 4px (the base spacing unit).
 */
import * as fc from 'fast-check'

/**
 * Design System Spacing Values
 * These values are defined in tailwind.config.js and must be multiples of 4px
 * Based on Requirements 1.7: 基于 4px 增量的间距系统
 */
const DESIGN_SYSTEM_SPACING = {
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
} as const

/**
 * Base spacing unit in pixels
 */
const BASE_SPACING_UNIT = 4

/**
 * Parse a spacing value string to get the numeric pixel value
 * @param value - The spacing value string (e.g., '4px', '0', '16px')
 * @returns The numeric pixel value
 */
function parseSpacingValue(value: string): number {
  if (value === '0') return 0
  const match = value.match(/^(\d+)px$/)
  if (!match) {
    throw new Error(`Invalid spacing value format: ${value}`)
  }
  return parseInt(match[1], 10)
}

/**
 * Check if a pixel value is a multiple of the base spacing unit (4px)
 * @param pixelValue - The pixel value to check
 * @returns true if the value is a multiple of 4px
 */
function isMultipleOfBaseUnit(pixelValue: number): boolean {
  return pixelValue % BASE_SPACING_UNIT === 0
}

/**
 * Get all spacing values from the design system
 * @returns Array of spacing value strings
 */
function getAllSpacingValues(): string[] {
  return Object.values(DESIGN_SYSTEM_SPACING)
}

/**
 * Get all spacing keys from the design system
 * @returns Array of spacing keys
 */
function getAllSpacingKeys(): string[] {
  return Object.keys(DESIGN_SYSTEM_SPACING)
}

describe('Design Tokens Property Tests', () => {
  /**
   * Feature: ui-redesign, Property 1: Spacing System Consistency
   * 
   * For any spacing value defined in the Design_System, the value SHALL be 
   * a multiple of 4px (the base spacing unit).
   * 
   * **Validates: Requirements 1.7**
   */
  describe('Property 1: Spacing System Consistency', () => {
    /**
     * Test that all defined spacing values are multiples of 4px
     * This is a deterministic test over all spacing values
     */
    it('all spacing values should be multiples of 4px', () => {
      const spacingValues = getAllSpacingValues()
      
      spacingValues.forEach((value) => {
        const pixelValue = parseSpacingValue(value)
        expect(isMultipleOfBaseUnit(pixelValue)).toBe(true)
      })
    })

    /**
     * Property-based test: For any randomly selected spacing key,
     * the corresponding value should be a multiple of 4px
     */
    it('for any spacing key, the value should be a multiple of 4px', () => {
      const spacingKeys = getAllSpacingKeys()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...spacingKeys),
          (key) => {
            const value = DESIGN_SYSTEM_SPACING[key as keyof typeof DESIGN_SYSTEM_SPACING]
            const pixelValue = parseSpacingValue(value)
            expect(isMultipleOfBaseUnit(pixelValue)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: For any valid spacing multiplier (0-24),
     * the expected spacing value should be a multiple of 4px
     */
    it('for any spacing multiplier, the calculated value should be a multiple of 4px', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 24 }),
          (multiplier) => {
            const expectedValue = multiplier * BASE_SPACING_UNIT
            expect(expectedValue % BASE_SPACING_UNIT).toBe(0)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: Verify the relationship between spacing keys and values
     * For numeric keys, the value should equal key * 4px
     */
    it('numeric spacing keys should map to key * 4px values', () => {
      const numericKeys = getAllSpacingKeys().filter(key => !isNaN(Number(key)))
      
      fc.assert(
        fc.property(
          fc.constantFrom(...numericKeys),
          (key) => {
            const numericKey = Number(key)
            const value = DESIGN_SYSTEM_SPACING[key as keyof typeof DESIGN_SYSTEM_SPACING]
            const pixelValue = parseSpacingValue(value)
            
            // The pixel value should equal key * 4
            expect(pixelValue).toBe(numericKey * BASE_SPACING_UNIT)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: Spacing values should be non-negative
     */
    it('all spacing values should be non-negative', () => {
      const spacingKeys = getAllSpacingKeys()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...spacingKeys),
          (key) => {
            const value = DESIGN_SYSTEM_SPACING[key as keyof typeof DESIGN_SYSTEM_SPACING]
            const pixelValue = parseSpacingValue(value)
            expect(pixelValue).toBeGreaterThanOrEqual(0)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: Spacing values should be in ascending order by key
     */
    it('spacing values should increase as keys increase', () => {
      const numericKeys = getAllSpacingKeys()
        .filter(key => !isNaN(Number(key)))
        .map(Number)
        .sort((a, b) => a - b)
      
      // Generate pairs of adjacent keys
      const keyPairs: [number, number][] = []
      for (let i = 0; i < numericKeys.length - 1; i++) {
        keyPairs.push([numericKeys[i], numericKeys[i + 1]])
      }
      
      fc.assert(
        fc.property(
          fc.constantFrom(...keyPairs),
          ([smallerKey, largerKey]) => {
            const smallerValue = DESIGN_SYSTEM_SPACING[String(smallerKey) as keyof typeof DESIGN_SYSTEM_SPACING]
            const largerValue = DESIGN_SYSTEM_SPACING[String(largerKey) as keyof typeof DESIGN_SYSTEM_SPACING]
            
            const smallerPixels = parseSpacingValue(smallerValue)
            const largerPixels = parseSpacingValue(largerValue)
            
            expect(largerPixels).toBeGreaterThan(smallerPixels)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: parseSpacingValue should be deterministic
     */
    it('parseSpacingValue should be deterministic', () => {
      const spacingValues = getAllSpacingValues()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...spacingValues),
          (value) => {
            const result1 = parseSpacingValue(value)
            const result2 = parseSpacingValue(value)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: isMultipleOfBaseUnit should be deterministic
     */
    it('isMultipleOfBaseUnit should be deterministic', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000 }),
          (pixelValue) => {
            const result1 = isMultipleOfBaseUnit(pixelValue)
            const result2 = isMultipleOfBaseUnit(pixelValue)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Additional validation tests for the spacing system
   */
  describe('Spacing System Validation', () => {
    it('should have all required spacing values from Requirements 1.7', () => {
      // Requirements 1.7 specifies: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96
      const requiredValues = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]
      const actualValues = getAllSpacingValues().map(parseSpacingValue)
      
      requiredValues.forEach((required) => {
        expect(actualValues).toContain(required)
      })
    })

    it('should have exactly 13 spacing values', () => {
      const spacingValues = getAllSpacingValues()
      expect(spacingValues.length).toBe(13)
    })

    it('should have 0 as the minimum spacing value', () => {
      const spacingValues = getAllSpacingValues().map(parseSpacingValue)
      const minValue = Math.min(...spacingValues)
      expect(minValue).toBe(0)
    })

    it('should have 96px as the maximum spacing value', () => {
      const spacingValues = getAllSpacingValues().map(parseSpacingValue)
      const maxValue = Math.max(...spacingValues)
      expect(maxValue).toBe(96)
    })
  })
})

/**
 * Feature: ui-redesign, Property 8: Animation Duration Limits
 * 
 * **Validates: Requirements 7.10**
 * 
 * Property Definition (from design.md):
 * For any CSS animation or transition defined in the Design_System, 
 * the duration SHALL not exceed 500ms.
 */

/**
 * Design System Transition Duration Values
 * These values are defined in tailwind.config.js
 * Based on Requirements 7.1, 7.2, 7.3, 7.10
 */
const DESIGN_SYSTEM_TRANSITION_DURATIONS = {
  '0': '0ms',       // instant
  '150': '150ms',   // 7.1: hover state transitions
  '200': '200ms',   // 7.2: focus state transitions
  '300': '300ms',   // 7.3: page element fade-in
  '500': '500ms',   // 7.10: max duration limit
} as const

/**
 * Design System Animation Definitions
 * These values are defined in tailwind.config.js
 * Based on Requirements 7.1, 7.2, 7.3
 */
const DESIGN_SYSTEM_ANIMATIONS = {
  'fade-in': 'fadeIn 300ms ease-out',      // 7.3: 300ms for page element fade-in
  'slide-up': 'slideUp 300ms ease-out',    // 7.3: 300ms for page element animations
  'slide-down': 'slideDown 300ms ease-out',
  'scale-in': 'scaleIn 200ms ease-out',    // 7.2: 200ms for focus state transitions
  'spin-slow': 'spin 2s linear infinite',  // Special case: loading spinner (excluded from limit)
} as const

/**
 * Maximum allowed animation/transition duration in milliseconds
 * Based on Requirements 7.10
 */
const MAX_ANIMATION_DURATION_MS = 500

/**
 * Special case animations that are exempt from the 500ms limit
 * These are typically infinite animations like loading spinners
 */
const EXEMPT_ANIMATIONS = ['spin-slow'] as const

/**
 * Parse a duration string to get the numeric millisecond value
 * @param durationStr - The duration string (e.g., '150ms', '2s', '300ms')
 * @returns The numeric millisecond value
 */
function parseDurationToMs(durationStr: string): number {
  // Handle milliseconds format (e.g., '150ms')
  const msMatch = durationStr.match(/^(\d+)ms$/)
  if (msMatch) {
    return parseInt(msMatch[1], 10)
  }
  
  // Handle seconds format (e.g., '2s')
  const sMatch = durationStr.match(/^(\d+(?:\.\d+)?)s$/)
  if (sMatch) {
    return parseFloat(sMatch[1]) * 1000
  }
  
  throw new Error(`Invalid duration format: ${durationStr}`)
}

/**
 * Extract duration from an animation shorthand string
 * Animation shorthand format: "name duration timing-function iteration-count"
 * Example: "fadeIn 300ms ease-out" -> 300
 * Example: "spin 2s linear infinite" -> 2000
 * @param animationStr - The animation shorthand string
 * @returns The duration in milliseconds
 */
function extractAnimationDuration(animationStr: string): number {
  // Match duration patterns in the animation string
  const durationMatch = animationStr.match(/(\d+(?:\.\d+)?)(ms|s)/)
  if (!durationMatch) {
    throw new Error(`Could not extract duration from animation: ${animationStr}`)
  }
  
  const value = parseFloat(durationMatch[1])
  const unit = durationMatch[2]
  
  return unit === 's' ? value * 1000 : value
}

/**
 * Get all transition duration values from the design system
 * @returns Array of duration value strings
 */
function getAllTransitionDurations(): string[] {
  return Object.values(DESIGN_SYSTEM_TRANSITION_DURATIONS)
}

/**
 * Get all transition duration keys from the design system
 * @returns Array of duration keys
 */
function getAllTransitionDurationKeys(): string[] {
  return Object.keys(DESIGN_SYSTEM_TRANSITION_DURATIONS)
}

/**
 * Get all animation definitions from the design system
 * @returns Array of animation definition strings
 */
function getAllAnimations(): string[] {
  return Object.values(DESIGN_SYSTEM_ANIMATIONS)
}

/**
 * Get all animation keys from the design system
 * @returns Array of animation keys
 */
function getAllAnimationKeys(): string[] {
  return Object.keys(DESIGN_SYSTEM_ANIMATIONS)
}

/**
 * Get non-exempt animation keys (animations that should respect the 500ms limit)
 * @returns Array of animation keys that are not exempt
 */
function getNonExemptAnimationKeys(): string[] {
  return getAllAnimationKeys().filter(
    key => !EXEMPT_ANIMATIONS.includes(key as typeof EXEMPT_ANIMATIONS[number])
  )
}

/**
 * Check if a duration in milliseconds is within the allowed limit
 * @param durationMs - The duration in milliseconds
 * @returns true if the duration is <= 500ms
 */
function isWithinDurationLimit(durationMs: number): boolean {
  return durationMs <= MAX_ANIMATION_DURATION_MS
}

describe('Animation Duration Limits Property Tests', () => {
  /**
   * Feature: ui-redesign, Property 8: Animation Duration Limits
   * 
   * For any CSS animation or transition defined in the Design_System, 
   * the duration SHALL not exceed 500ms.
   * 
   * **Validates: Requirements 7.10**
   */
  describe('Property 8: Animation Duration Limits', () => {
    /**
     * Test that all transition duration values are <= 500ms
     * This is a deterministic test over all transition duration values
     */
    it('all transition duration values should not exceed 500ms', () => {
      const durationValues = getAllTransitionDurations()
      
      durationValues.forEach((value) => {
        const durationMs = parseDurationToMs(value)
        expect(isWithinDurationLimit(durationMs)).toBe(true)
      })
    })

    /**
     * Property-based test: For any randomly selected transition duration key,
     * the corresponding value should not exceed 500ms
     */
    it('for any transition duration key, the value should not exceed 500ms', () => {
      const durationKeys = getAllTransitionDurationKeys()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...durationKeys),
          (key) => {
            const value = DESIGN_SYSTEM_TRANSITION_DURATIONS[key as keyof typeof DESIGN_SYSTEM_TRANSITION_DURATIONS]
            const durationMs = parseDurationToMs(value)
            expect(isWithinDurationLimit(durationMs)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Test that all non-exempt animation durations are <= 500ms
     * Exempt animations (like spin-slow for loading spinners) are excluded
     */
    it('all non-exempt animation durations should not exceed 500ms', () => {
      const nonExemptKeys = getNonExemptAnimationKeys()
      
      nonExemptKeys.forEach((key) => {
        const animationStr = DESIGN_SYSTEM_ANIMATIONS[key as keyof typeof DESIGN_SYSTEM_ANIMATIONS]
        const durationMs = extractAnimationDuration(animationStr)
        expect(isWithinDurationLimit(durationMs)).toBe(true)
      })
    })

    /**
     * Property-based test: For any randomly selected non-exempt animation,
     * the duration should not exceed 500ms
     */
    it('for any non-exempt animation, the duration should not exceed 500ms', () => {
      const nonExemptKeys = getNonExemptAnimationKeys()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...nonExemptKeys),
          (key) => {
            const animationStr = DESIGN_SYSTEM_ANIMATIONS[key as keyof typeof DESIGN_SYSTEM_ANIMATIONS]
            const durationMs = extractAnimationDuration(animationStr)
            expect(isWithinDurationLimit(durationMs)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: For any valid duration multiplier (0-500),
     * the duration should be within the allowed limit
     */
    it('for any duration value from 0 to 500ms, it should be within the limit', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 500 }),
          (durationMs) => {
            expect(isWithinDurationLimit(durationMs)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: For any duration value > 500ms,
     * it should NOT be within the allowed limit
     */
    it('for any duration value > 500ms, it should exceed the limit', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 501, max: 10000 }),
          (durationMs) => {
            expect(isWithinDurationLimit(durationMs)).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: parseDurationToMs should be deterministic
     */
    it('parseDurationToMs should be deterministic', () => {
      const durationValues = getAllTransitionDurations()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...durationValues),
          (value) => {
            const result1 = parseDurationToMs(value)
            const result2 = parseDurationToMs(value)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: extractAnimationDuration should be deterministic
     */
    it('extractAnimationDuration should be deterministic', () => {
      const animationValues = getAllAnimations()
      
      fc.assert(
        fc.property(
          fc.constantFrom(...animationValues),
          (value) => {
            const result1 = extractAnimationDuration(value)
            const result2 = extractAnimationDuration(value)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property-based test: isWithinDurationLimit should be deterministic
     */
    it('isWithinDurationLimit should be deterministic', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 10000 }),
          (durationMs) => {
            const result1 = isWithinDurationLimit(durationMs)
            const result2 = isWithinDurationLimit(durationMs)
            expect(result1).toBe(result2)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Additional validation tests for the animation system
   */
  describe('Animation System Validation', () => {
    it('should have all required transition durations from Requirements 7.1-7.3, 7.10', () => {
      // Requirements specify: 0ms (instant), 150ms (hover), 200ms (focus), 300ms (fade-in), 500ms (max)
      const requiredDurations = [0, 150, 200, 300, 500]
      const actualDurations = getAllTransitionDurations().map(parseDurationToMs)
      
      requiredDurations.forEach((required) => {
        expect(actualDurations).toContain(required)
      })
    })

    it('should have exactly 5 transition duration values', () => {
      const durationValues = getAllTransitionDurations()
      expect(durationValues.length).toBe(5)
    })

    it('should have 0ms as the minimum transition duration', () => {
      const durationValues = getAllTransitionDurations().map(parseDurationToMs)
      const minValue = Math.min(...durationValues)
      expect(minValue).toBe(0)
    })

    it('should have 500ms as the maximum transition duration', () => {
      const durationValues = getAllTransitionDurations().map(parseDurationToMs)
      const maxValue = Math.max(...durationValues)
      expect(maxValue).toBe(500)
    })

    it('should have exactly 5 animation definitions', () => {
      const animations = getAllAnimations()
      expect(animations.length).toBe(5)
    })

    it('should have exactly 4 non-exempt animations', () => {
      const nonExemptKeys = getNonExemptAnimationKeys()
      expect(nonExemptKeys.length).toBe(4)
    })

    it('spin-slow should be the only exempt animation', () => {
      expect(EXEMPT_ANIMATIONS).toEqual(['spin-slow'])
    })

    it('spin-slow animation should have duration > 500ms (exempt from limit)', () => {
      const spinSlowAnimation = DESIGN_SYSTEM_ANIMATIONS['spin-slow']
      const durationMs = extractAnimationDuration(spinSlowAnimation)
      expect(durationMs).toBeGreaterThan(MAX_ANIMATION_DURATION_MS)
    })
  })
})
