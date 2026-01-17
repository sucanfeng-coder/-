'use client'

import { useState, useEffect, useCallback } from 'react'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  aiRole?: string
}

interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

const STORAGE_KEY = 'badminton_chat_history'
const MAX_SESSIONS = 20
const MAX_MESSAGES_PER_SESSION = 50

// 生成唯一 ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 从 localStorage 读取
function loadSessions(): ChatSession[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

// 保存到 localStorage
function saveSessions(sessions: ChatSession[]) {
  if (typeof window === 'undefined') return
  try {
    // 限制会话数量
    const trimmed = sessions.slice(0, MAX_SESSIONS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch (e) {
    console.error('Failed to save chat history:', e)
  }
}

export function useChatHistory() {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  // 初始化加载
  useEffect(() => {
    const loaded = loadSessions()
    setSessions(loaded)
    if (loaded.length > 0) {
      setCurrentSessionId(loaded[0].id)
    }
  }, [])

  // 获取当前会话
  const currentSession = sessions.find(s => s.id === currentSessionId) || null

  // 创建新会话
  const createSession = useCallback((title = '新对话') => {
    const newSession: ChatSession = {
      id: generateId(),
      title,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    const updated = [newSession, ...sessions]
    setSessions(updated)
    saveSessions(updated)
    setCurrentSessionId(newSession.id)
    return newSession.id
  }, [sessions])

  // 添加消息
  const addMessage = useCallback((content: string, role: 'user' | 'assistant', aiRole?: string) => {
    if (!currentSessionId) {
      const newId = createSession()
      setCurrentSessionId(newId)
    }

    const message: ChatMessage = {
      id: generateId(),
      role,
      content,
      timestamp: Date.now(),
      aiRole,
    }

    setSessions(prev => {
      const updated = prev.map(session => {
        if (session.id === currentSessionId) {
          const messages = [...session.messages, message].slice(-MAX_MESSAGES_PER_SESSION)
          // 如果是第一条用户消息，用它作为标题
          const title = session.messages.length === 0 && role === 'user' 
            ? content.slice(0, 20) + (content.length > 20 ? '...' : '')
            : session.title
          return { ...session, messages, title, updatedAt: Date.now() }
        }
        return session
      })
      saveSessions(updated)
      return updated
    })

    return message
  }, [currentSessionId, createSession])

  // 删除会话
  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== sessionId)
      saveSessions(updated)
      if (currentSessionId === sessionId) {
        setCurrentSessionId(updated[0]?.id || null)
      }
      return updated
    })
  }, [currentSessionId])

  // 清空所有历史
  const clearAll = useCallback(() => {
    setSessions([])
    setCurrentSessionId(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  // 切换会话
  const switchSession = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId)
  }, [])

  return {
    sessions,
    currentSession,
    currentSessionId,
    createSession,
    addMessage,
    deleteSession,
    clearAll,
    switchSession,
  }
}
