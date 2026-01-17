'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Users, CheckCircle2, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

interface ClassInfo {
  id: string
  name: string
  semester: string
  teacher: { name: string }
  _count?: { students: number }
}

export default function JoinClassPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<ClassInfo[]>([])
  const [myClasses, setMyClasses] = useState<string[]>([])
  const [joining, setJoining] = useState<string | null>(null)

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      // 获取所有班级
      const res = await apiClient.get<{ classes: ClassInfo[] }>('/classes/all')
      if (res.success && res.data) {
        setClasses(res.data.classes)
      }
      // 获取我已加入的班级
      const myRes = await apiClient.get<{ classes: ClassInfo[] }>('/classes/my')
      if (myRes.success && myRes.data) {
        setMyClasses(myRes.data.classes.map(c => c.id))
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleJoinClass = async (classId: string) => {
    setJoining(classId)
    try {
      const res = await apiClient.post(`/classes/${classId}/join`)
      if (res.success) {
        setMyClasses([...myClasses, classId])
        alert('加入班级成功！')
      }
    } catch (error: any) {
      alert(error.message || '加入失败，请重试')
    } finally {
      setJoining(null)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center space-x-4 mb-8">
          <button onClick={() => router.push('/student')} 
            className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
              加入班级
              <Sparkles className="w-5 h-5 text-blue-500" />
            </h1>
            <p className="text-gray-500 text-sm">选择你要加入的班级</p>
          </div>
        </div>

        {classes.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无可加入的班级</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map(cls => {
              const isJoined = myClasses.includes(cls.id)
              return (
                <div key={cls.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    {isJoined && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1" />已加入
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-1">{cls.name}</h3>
                  <p className="text-sm text-gray-500 mb-1">教师：{cls.teacher?.name || '未知'}</p>
                  <p className="text-sm text-gray-500 mb-4">学期：{cls.semester} · {cls._count?.students || 0} 名学生</p>
                  {!isJoined && (
                    <button onClick={() => handleJoinClass(cls.id)} disabled={joining === cls.id}
                      className="w-full py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50">
                      {joining === cls.id ? '加入中...' : '加入班级'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
