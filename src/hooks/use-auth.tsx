'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { User, AuthResult } from '@/types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  setRole: (role: 'student' | 'teacher') => void
}

interface RegisterData {
  username: string
  email: string
  password: string
  name: string
  role: 'student' | 'teacher'
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // 检查本地存储中的用户信息
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('auth_token')
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const response = await apiClient.post<AuthResult>('/auth/login', {
        username,
        password,
      })
      
      if (response.success && response.data) {
        const { user, token, refreshToken } = response.data
        localStorage.setItem('auth_token', token)
        localStorage.setItem('refresh_token', refreshToken)
        localStorage.setItem('user', JSON.stringify(user))
        setUser(user as User)
        
        // 根据角色跳转
        if (user.role === 'student') {
          router.push('/student')
        } else {
          router.push('/teacher')
        }
      }
    } catch (error) {
      throw error
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await apiClient.post('/auth/register', data)
      if (response.success) {
        // 注册成功后自动登录
        await login(data.username, data.password)
      }
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setUser(null)
    router.push('/')
  }

  const setRole = (role: 'student' | 'teacher') => {
    // 用于演示模式，不需要真正登录
    const demoUser: User = {
      id: 'demo-user',
      username: role === 'student' ? 'demo_student' : 'demo_teacher',
      email: `demo_${role}@example.com`,
      name: role === 'student' ? '演示学生' : '演示教师',
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    localStorage.setItem('user', JSON.stringify(demoUser))
    setUser(demoUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        setRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}