'use client'

import { useRef, useEffect, useCallback } from 'react'

interface SwipeOptions {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  threshold?: number
  enabled?: boolean
}

export function useSwipe<T extends HTMLElement>(options: SwipeOptions) {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold = 50,
    enabled = true,
  } = options

  const ref = useRef<T>(null)
  const startX = useRef(0)
  const startY = useRef(0)
  const startTime = useRef(0)

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled) return
    startX.current = e.touches[0].clientX
    startY.current = e.touches[0].clientY
    startTime.current = Date.now()
  }, [enabled])

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!enabled) return
    
    const endX = e.changedTouches[0].clientX
    const endY = e.changedTouches[0].clientY
    const deltaX = endX - startX.current
    const deltaY = endY - startY.current
    const deltaTime = Date.now() - startTime.current

    // 只处理快速滑动（500ms 内）
    if (deltaTime > 500) return

    const absX = Math.abs(deltaX)
    const absY = Math.abs(deltaY)

    // 水平滑动
    if (absX > absY && absX > threshold) {
      if (deltaX > 0) {
        onSwipeRight?.()
      } else {
        onSwipeLeft?.()
      }
    }
    // 垂直滑动
    else if (absY > absX && absY > threshold) {
      if (deltaY > 0) {
        onSwipeDown?.()
      } else {
        onSwipeUp?.()
      }
    }
  }, [enabled, threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown])

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    element.addEventListener('touchstart', handleTouchStart, { passive: true })
    element.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchend', handleTouchEnd)
    }
  }, [enabled, handleTouchStart, handleTouchEnd])

  return ref
}

// 简化版：只检测左右滑动
export function useHorizontalSwipe<T extends HTMLElement>(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  enabled = true
) {
  return useSwipe<T>({ onSwipeLeft, onSwipeRight, enabled })
}
