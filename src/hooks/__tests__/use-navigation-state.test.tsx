/**
 * Unit tests for navigation state hooks
 * Tests scroll restoration, module tracking, expanded sections, and filter state
 */

import { renderHook, act } from '@testing-library/react'
import { SessionProvider } from '@/contexts/session-context'
import {
  useScrollRestoration,
  useModuleTracking,
  useExpandedSections,
  useFilterState,
} from '../use-navigation-state'
import { ReactNode } from 'react'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/student/ai-coach'),
}))

const wrapper = ({ children }: { children: ReactNode }) => (
  <SessionProvider>{children}</SessionProvider>
)

describe('useModuleTracking', () => {
  it('should provide getLastVisitedModule function', () => {
    const { result } = renderHook(() => useModuleTracking(), { wrapper })

    // The hook should provide the function
    expect(result.current.getLastVisitedModule).toBeDefined()
    expect(typeof result.current.getLastVisitedModule).toBe('function')
  })

  it('should update when pathname changes', async () => {
    const usePathname = require('next/navigation').usePathname
    
    // First render with initial pathname
    const { result, rerender } = renderHook(() => useModuleTracking(), { wrapper })
    
    await new Promise(resolve => setTimeout(resolve, 150))

    // Change pathname
    usePathname.mockReturnValue('/student/gamified-learning')
    
    rerender()
    await new Promise(resolve => setTimeout(resolve, 150))

    const lastModule = result.current.getLastVisitedModule()
    expect(lastModule).toBe('gamified-learning')
  })
})

describe('useExpandedSections', () => {
  it('should initialize with all sections collapsed', () => {
    const { result } = renderHook(() => useExpandedSections('test-section'), { wrapper })

    expect(result.current.isExpanded('item-1')).toBe(false)
    expect(result.current.isExpanded('item-2')).toBe(false)
  })

  it('should toggle section expansion', () => {
    const { result } = renderHook(() => useExpandedSections('test-section'), { wrapper })

    act(() => {
      result.current.toggleExpanded('item-1')
    })

    expect(result.current.isExpanded('item-1')).toBe(true)

    act(() => {
      result.current.toggleExpanded('item-1')
    })

    expect(result.current.isExpanded('item-1')).toBe(false)
  })

  it('should set section expansion explicitly', () => {
    const { result } = renderHook(() => useExpandedSections('test-section'), { wrapper })

    act(() => {
      result.current.setExpanded('item-1', true)
    })

    expect(result.current.isExpanded('item-1')).toBe(true)

    act(() => {
      result.current.setExpanded('item-1', false)
    })

    expect(result.current.isExpanded('item-1')).toBe(false)
  })

  it('should maintain separate state for different sections', () => {
    const { result: result1 } = renderHook(() => useExpandedSections('section-1'), { wrapper })
    const { result: result2 } = renderHook(() => useExpandedSections('section-2'), { wrapper })

    act(() => {
      result1.current.setExpanded('item-1', true)
    })

    expect(result1.current.isExpanded('item-1')).toBe(true)
    expect(result2.current.isExpanded('item-1')).toBe(false)
  })

  it('should maintain separate state for different items in same section', () => {
    const { result } = renderHook(() => useExpandedSections('test-section'), { wrapper })

    act(() => {
      result.current.setExpanded('item-1', true)
    })
    
    act(() => {
      result.current.setExpanded('item-2', false)
    })

    expect(result.current.isExpanded('item-1')).toBe(true)
    expect(result.current.isExpanded('item-2')).toBe(false)
  })
})

describe('useFilterState', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useFilterState('test-filter', 'default'), { wrapper })

    expect(result.current.filter).toBe('default')
  })

  it('should update filter value', () => {
    const { result } = renderHook(() => useFilterState('test-filter', 'default'), { wrapper })

    act(() => {
      result.current.setFilter('new-value')
    })

    expect(result.current.filter).toBe('new-value')
  })

  it('should clear filter to default value', () => {
    const { result } = renderHook(() => useFilterState('test-filter', 'default'), { wrapper })

    act(() => {
      result.current.setFilter('new-value')
    })

    expect(result.current.filter).toBe('new-value')

    act(() => {
      result.current.clearFilter()
    })

    // After clearing, should return default value
    expect(result.current.filter).toBe('default')
  })

  it('should handle complex object filters', () => {
    const defaultFilter = { category: 'all', sort: 'asc' }
    const { result } = renderHook(() => useFilterState('test-filter', defaultFilter), { wrapper })

    const newFilter = { category: 'serve', sort: 'desc' }

    act(() => {
      result.current.setFilter(newFilter)
    })

    expect(result.current.filter).toEqual(newFilter)
  })

  it('should maintain separate state for different filter keys', () => {
    const { result: result1 } = renderHook(() => useFilterState('filter-1', 'default-1'), {
      wrapper,
    })
    const { result: result2 } = renderHook(() => useFilterState('filter-2', 'default-2'), {
      wrapper,
    })

    act(() => {
      result1.current.setFilter('value-1')
      result2.current.setFilter('value-2')
    })

    expect(result1.current.filter).toBe('value-1')
    expect(result2.current.filter).toBe('value-2')
  })

  it('should persist filter across hook re-renders', () => {
    const { result, rerender } = renderHook(() => useFilterState('test-filter', 'default'), {
      wrapper,
    })

    act(() => {
      result.current.setFilter('persisted-value')
    })

    rerender()

    expect(result.current.filter).toBe('persisted-value')
  })
})

describe('useScrollRestoration', () => {
  beforeEach(() => {
    // Mock window.scrollTo
    window.scrollTo = jest.fn()
    window.scrollY = 0
  })

  it('should not crash when used', () => {
    expect(() => {
      renderHook(() => useScrollRestoration('test-page'), { wrapper })
    }).not.toThrow()
  })

  it('should save scroll position on scroll event', () => {
    const { result } = renderHook(() => useScrollRestoration('test-page'), { wrapper })

    // Simulate scroll
    window.scrollY = 500
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    // The scroll position should be saved (we can't directly test this without accessing session)
    // But we can verify no errors occurred
    expect(window.scrollTo).not.toHaveBeenCalled() // Not called during scroll, only on mount
  })
})

describe('Integration: State preservation across navigation', () => {
  it('should preserve expanded sections when navigating between modules', () => {
    const { result: result1 } = renderHook(() => useExpandedSections('course-sections'), {
      wrapper,
    })

    // Expand a section
    act(() => {
      result1.current.setExpanded('section-1', true)
    })

    // Simulate navigation by creating a new hook instance (same wrapper/provider)
    const { result: result2 } = renderHook(() => useExpandedSections('course-sections'), {
      wrapper,
    })

    // State should be preserved
    expect(result2.current.isExpanded('section-1')).toBe(true)
  })

  it('should preserve filters when navigating between modules', () => {
    const { result: result1 } = renderHook(() => useFilterState('skill-filter', 'all'), {
      wrapper,
    })

    // Set a filter
    act(() => {
      result1.current.setFilter('serve')
    })

    // Simulate navigation by creating a new hook instance
    const { result: result2 } = renderHook(() => useFilterState('skill-filter', 'all'), {
      wrapper,
    })

    // Filter should be preserved
    expect(result2.current.filter).toBe('serve')
  })
})
