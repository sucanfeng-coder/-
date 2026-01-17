'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Users, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { apiClient } from '@/lib/api'

// 动态导入热力图组件
const ClassHeatmap = dynamic(
  () => import('@/components/teacher/class-heatmap').then(mod => mod.ClassHeatmap),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white rounded-xl p-6 h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-gray-500 text-sm">加载热力图组件...</p>
        </div>
      </div>
    )
  }
)

interface Class {
  id: string
  name: string
  studentCount: number
}

interface Student {
  id: string
  name: string
}

export default function SkillHeatmapPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [classes, setClasses] = useState<Class[]>([])
  const [selectedClass, setSelectedClass] = useState<Class | null>(null)
  const [students, setStudents] = useState<Student[]>([])

  // 获取教师的班级列表
  const fetchClasses = useCallback(async () => {
    try {
      setLoading(true)
      // 教师使用 /classes 获取自己的班级
      const res = await apiClient.get<{ classes: Array<{ id: string; name: string; _count?: { students: number } }> }>('/classes')
      if (res.success && res.data?.classes) {
        const mappedClasses = res.data.classes.map(c => ({
          id: c.id,
          name: c.name,
          studentCount: c._count?.students || 0
        }))
        setClasses(mappedClasses)
        if (mappedClasses.length > 0) {
          setSelectedClass(mappedClasses[0])
        }
      }
    } catch (err) {
      console.error('Failed to fetch classes:', err)
      setError('获取班级列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  // 获取班级学生列表
  const fetchStudents = useCallback(async (classId: string) => {
    try {
      const res = await apiClient.get<{ students: Student[] }>(`/classes/${classId}/students`)
      if (res.success && res.data?.students) {
        setStudents(res.data.students)
      }
    } catch (err) {
      console.error('Failed to fetch students:', err)
      setStudents([])
    }
  }, [])

  useEffect(() => {
    fetchClasses()
  }, [fetchClasses])

  useEffect(() => {
    if (selectedClass) {
      fetchStudents(selectedClass.id)
    }
  }, [selectedClass, fetchStudents])

  const handleClassChange = (classId: string) => {
    const cls = classes.find(c => c.id === classId)
    if (cls) {
      setSelectedClass(cls)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">加载班级数据...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => router.push('/teacher')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => router.push('/teacher')}
              className="p-2 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-gray-800">班级技能热力图</h1>
              <p className="text-gray-500 text-xs md:text-sm">查看班级学生的技能掌握情况</p>
            </div>
          </div>
        </div>

        {/* 班级选择 */}
        {classes.length > 0 && (
          <div className="bg-white/80 backdrop-blur rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
            <div className="flex items-center space-x-4">
              <Users className="w-5 h-5 text-blue-500" />
              <span className="text-gray-700 font-medium">选择班级：</span>
              <select
                value={selectedClass?.id || ''}
                onChange={(e) => handleClassChange(e.target.value)}
                className="flex-1 max-w-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.studentCount} 人)
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* 热力图 */}
        {selectedClass && students.length > 0 ? (
          <ClassHeatmap
            classId={selectedClass.id}
            studentIds={students.map(s => s.id)}
            studentNames={students}
            onSkillClick={(skillName, detail) => {
              console.log('Skill clicked:', skillName, detail)
            }}
          />
        ) : (
          <div className="bg-white rounded-xl p-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {classes.length === 0 ? '您还没有创建班级' : '该班级暂无学生'}
            </p>
            {classes.length === 0 && (
              <button
                onClick={() => router.push('/teacher/classes')}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                创建班级
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
