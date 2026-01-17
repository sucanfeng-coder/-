'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { apiClient } from '@/lib/api'

interface CacheItem<T> {
  data: T
  timestamp: number
  expiresAt: number
}

// 内存缓存
const cache = new Map<string, CacheItem<any>>()

// 默认缓存时间 5 分钟
const DEFAULT_TTL = 5 * 60 * 1000

export function useApiCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: { ttl?: number; enabled?: boolean } = {}
) {
  const { ttl = DEFAULT_TTL, enabled = true } = options
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const fetchingRef = useRef(false)

  const fetchData = useCallback(async (force = false) => {
    if (!enabled) return

    // 检查缓存
    const cached = cache.get(key)
    if (!force && cached && cached.expiresAt > Date.now()) {
      setData(cached.data)
      setLoading(false)
      return
    }

    // 防止重复请求
    if (fetchingRef.current) return
    fetchingRef.current = true

    setLoading(true)
    setError(null)

    try {
      const result = await fetcher()
      const cacheItem: CacheItem<T> = {
        data: result,
        timestamp: Date.now(),
        expiresAt: Date.now() + ttl,
      }
      cache.set(key, cacheItem)
      setData(result)
    } catch (err) {
      setError(err as Error)
      // 如果有旧缓存，使用旧数据
      if (cached) {
        setData(cached.data)
      }
    } finally {
      setLoading(false)
      fetchingRef.current = false
    }
  }, [key, fetcher, ttl, enabled])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refresh = useCallback(() => fetchData(true), [fetchData])
  const invalidate = useCallback(() => cache.delete(key), [key])

  return { data, loading, error, refresh, invalidate }
}

// 清除所有缓存
export function clearAllCache() {
  cache.clear()
}

// 清除指定前缀的缓存
export function clearCacheByPrefix(prefix: string) {
  const keysToDelete: string[] = []
  cache.forEach((_, key) => {
    if (key.startsWith(prefix)) {
      keysToDelete.push(key)
    }
  })
  keysToDelete.forEach(key => cache.delete(key))
}

// 简化的 GET 请求 hook
export function useCachedGet<T>(url: string, options?: { ttl?: number; enabled?: boolean }) {
  return useApiCache<T>(
    `GET:${url}`,
    async () => {
      const res = await apiClient.get<T>(url)
      if (res.success && res.data) return res.data
      throw new Error(res.message || 'Request failed')
    },
    options
  )
}
