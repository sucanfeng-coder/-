'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, Lock, UserCircle, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react'
import { apiClient } from '@/lib/api'

type AuthMode = 'login' | 'register'

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    role: 'STUDENT' as 'STUDENT' | 'TEACHER',
  })

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('auth_token')
    if (storedUser && token) {
      const userData = JSON.parse(storedUser)
      router.push(userData.role === 'TEACHER' ? '/teacher' : '/student')
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (mode === 'register') {
        const res = await apiClient.post('/auth/register', formData)
        if (res.success) {
          setMode('login')
          setError('')
          alert('注册成功！请登录')
        }
      } else {
        const res = await apiClient.post<{ user: any; token: string }>('/auth/login', {
          username: formData.username,
          password: formData.password,
        })
        if (res.success && res.data) {
          localStorage.setItem('auth_token', res.data.token)
          localStorage.setItem('user', JSON.stringify(res.data.user))
          router.push(res.data.user.role === 'TEACHER' ? '/teacher' : '/student')
        }
      }
    } catch (err: any) {
      setError(err.message || '操作失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo 区域 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-500 rounded-2xl shadow-lg mb-6">
            <span className="text-4xl">🏸</span>
          </div>
          <h1 className="text-3xl font-bold text-surface-900">羽智课堂</h1>
          <p className="text-surface-500 mt-2 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-500" />
            AI 羽毛球教学系统
          </p>
        </div>

        {/* 登录卡片 */}
        <div className="card p-8">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-surface-900">
              {mode === 'login' ? '欢迎回来' : '创建账号'}
            </h2>
            <p className="text-surface-500 text-sm mt-1">
              {mode === 'login' ? '登录以继续学习之旅' : '注册开始你的智能学习'}
            </p>
          </div>

          {error && (
            <div className="bg-danger-50 text-danger-600 p-4 rounded-lg mb-4 text-sm border border-danger-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 用户名 */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="input pl-12"
                  placeholder="请输入用户名"
                  required
                  minLength={3}
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                {/* 邮箱 */}
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">邮箱</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input pl-12"
                      placeholder="请输入邮箱"
                      required
                    />
                  </div>
                </div>

                {/* 姓名 */}
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">姓名</label>
                  <div className="relative">
                    <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input pl-12"
                      placeholder="请输入真实姓名"
                      required
                    />
                  </div>
                </div>

                {/* 身份选择 */}
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">身份</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'STUDENT', label: '学生', icon: '🎓', desc: '学习羽毛球' },
                      { value: 'TEACHER', label: '教师', icon: '👨‍🏫', desc: '管理班级' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: opt.value as any })}
                        className={`p-4 rounded-lg border-2 text-center transition-all ${formData.role === opt.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-surface-200 hover:border-primary-200 bg-white'
                          }`}
                      >
                        <span className="text-2xl block mb-1">{opt.icon}</span>
                        <p className="font-medium text-surface-800 text-sm">{opt.label}</p>
                        <p className="text-xs text-surface-500 mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 密码 */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input pl-12"
                  placeholder="请输入密码（至少6位）"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 mt-2"
            >
              {loading ? (
                <>
                  <div className="spinner" />
                  处理中...
                </>
              ) : (
                <>
                  {mode === 'login' ? '登 录' : '注 册'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* 切换模式 */}
          <div className="mt-6 text-center">
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
              className="text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors inline-flex items-center gap-1"
            >
              {mode === 'login' ? (
                <>没有账号？立即注册 <ArrowRight className="w-4 h-4" /></>
              ) : (
                <><ArrowLeft className="w-4 h-4" /> 已有账号？立即登录</>
              )}
            </button>
          </div>

          {/* 测试账号 */}
          {mode === 'login' && (
            <div className="mt-6 p-4 bg-surface-50 rounded-lg text-sm">
              <p className="font-medium text-surface-700 mb-3 flex items-center gap-2">
                🔑 测试账号
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-lg p-3 border border-surface-100">
                  <p className="text-xs text-surface-400 mb-1">👨‍🏫 教师</p>
                  <p className="font-mono text-xs text-surface-700">teacher1</p>
                  <p className="font-mono text-xs text-surface-500">teacher123</p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-surface-100">
                  <p className="text-xs text-surface-400 mb-1">🎓 学生</p>
                  <p className="font-mono text-xs text-surface-700">student1</p>
                  <p className="font-mono text-xs text-surface-500">student123</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-surface-400 text-xs mt-8">
          © 2024 羽智课堂 · 智能教学
        </p>
      </div>
    </div>
  )
}
