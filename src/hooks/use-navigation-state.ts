'use client'

import { useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from '@/contexts/session-context'

/**
 * Hook to preserve scroll position across navigation
 * Implements requirement 7.5: Preserve state across navigation
 */
export function useScrollRestoration(key: string) {
  const { updateTempState, getTempState } = useSession()
  const pathname = usePathname()

  // Save scroll position before navigation
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      const scrollPositions = getTempState('scrollPositions') || {}
      updateTempState('scrollPositions', {
        ...scrollPositions,
        [key]: scrollY,
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [key, updateTempState, getTempState])

  // Restore scroll position on mount
  useEffect(() => {
    const scrollPositions = getTempState('scrollPositions') || {}
    const savedPosition = scrollPositions[key]
    
    if (savedPosition !== undefined) {
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        window.scrollTo(0, savedPosition)
      })
    }
  }, [key, getTempState])
}

/**
 * Hook to track the last visited module
 * Implements requirement 7.5: Preserve state across navigation
 */
export function useModuleTracking() {
  const { updateTempState, getTempState } = useSession()
  const pathname = usePathname()

  useEffect(() => {
    if (pathname) {
      // Extract module name from pathname
      const moduleMatch = pathname.match(/\/student\/([^/]+)/)
      if (moduleMatch) {
        const moduleName = moduleMatch[1]
        updateTempState('lastVisitedModule', moduleName)
      }
    }
  }, [pathname, updateTempState])

  const getLastVisitedModule = useCallback(() => {
    return getTempState('lastVisitedModule')
  }, [getTempState])

  return { getLastVisitedModule }
}

/**
 * Hook to manage expanded/collapsed sections state
 * Implements requirement 7.5: Preserve state across navigation
 */
export function useExpandedSections(sectionKey: string) {
  const { updateTempState, getTempState } = useSession()

  const isExpanded = useCallback((itemId: string): boolean => {
    const expandedSections = getTempState('expandedSections') || {}
    const sectionState = expandedSections[sectionKey] || {}
    return sectionState[itemId] || false
  }, [sectionKey, getTempState])

  const toggleExpanded = useCallback((itemId: string) => {
    const expandedSections = getTempState('expandedSections') || {}
    const sectionState = expandedSections[sectionKey] || {}
    
    updateTempState('expandedSections', {
      ...expandedSections,
      [sectionKey]: {
        ...sectionState,
        [itemId]: !sectionState[itemId],
      },
    })
  }, [sectionKey, updateTempState, getTempState])

  const setExpanded = useCallback((itemId: string, expanded: boolean) => {
    const expandedSections = getTempState('expandedSections') || {}
    const sectionState = expandedSections[sectionKey] || {}
    
    updateTempState('expandedSections', {
      ...expandedSections,
      [sectionKey]: {
        ...sectionState,
        [itemId]: expanded,
      },
    })
  }, [sectionKey, updateTempState, getTempState])

  return { isExpanded, toggleExpanded, setExpanded }
}

/**
 * Hook to manage filter state across navigation
 * Implements requirement 7.5: Preserve state across navigation
 */
export function useFilterState<T = any>(filterKey: string, defaultValue: T) {
  const { updateTempState, getTempState } = useSession()

  const getFilter = useCallback((): T => {
    const filters = getTempState('filters') || {}
    return filters[filterKey] !== undefined ? filters[filterKey] : defaultValue
  }, [filterKey, defaultValue, getTempState])

  const setFilter = useCallback((value: T) => {
    const filters = getTempState('filters') || {}
    updateTempState('filters', {
      ...filters,
      [filterKey]: value,
    })
  }, [filterKey, updateTempState, getTempState])

  const clearFilter = useCallback(() => {
    const filters = getTempState('filters') || {}
    const { [filterKey]: _, ...rest } = filters
    updateTempState('filters', rest)
  }, [filterKey, updateTempState, getTempState])

  return { filter: getFilter(), setFilter, clearFilter }
}
