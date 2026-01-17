'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Edit, Trash2, BookOpen, Video, FileText, ChevronRight, Sparkles, Save, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

interface Lesson {
  id: string
  weekNumber: number
  title: string
  technique: string
  objectives?: string
  videoUrl?: string
  content?: string
}

interface Course {
  id: string
  name: string
  description?: string
  lessons: Lesson[]
}

export default function CourseManagementPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState<'course' | 'lesson'>('course')
  const [editingItem, setEditingItem] = useState<any>(null)

  useEffect(() => { fetchCourses() }, [])

  const fetchCourses = async () => {
    try {
      const res = await apiClient.get<{ courses: Course[] }>('/courses')
      if (res.success && res.data) {
        setCourses(res.data.courses)
        if (res.data.courses.length > 0) {
          setSelectedCourse(res.data.courses[0])
        }
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('确定要删除这个课时吗？')) return
    try {
      await apiClient.delete(`/lessons/${lessonId}`)
      if (selectedCourse) {
        setSelectedCourse({
          ...selectedCourse,
          lessons: selectedCourse.lessons.filter(l => l.id !== lessonId)
        })
      }
    } catch (error) {
      alert('删除失败')
    }
  }

  const openAddCourseModal = () => {
    setEditingItem(null)
    setModalType('course')
    setShowModal(true)
  }

  const openAddLessonModal = () => {
    setEditingItem(null)
    setModalType('lesson')
    setShowModal(true)
  }

  const openEditLessonModal = (lesson: Lesson) => {
    setEditingItem(lesson)
    setModalType('lesson')
    setShowModal(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">加载课程中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/teacher')} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                课程内容管理
                <Sparkles className="w-5 h-5 text-blue-500" />
              </h1>
              <p className="text-gray-500 text-sm">编辑课程和课时内容</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <button onClick={openAddLessonModal}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all">
              <Plus className="w-4 h-4" />
              <span className="font-medium">添加课时</span>
            </button>
            <button onClick={openAddCourseModal}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
              <Plus className="w-4 h-4" />
              <span className="font-medium">新建课程</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 课程列表 */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                课程列表
              </h3>
              <div className="space-y-3">
                {courses.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">暂无课程</p>
                  </div>
                ) : courses.map((course, idx) => (
                  <div key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-300 animate-fadeIn ${
                      selectedCourse?.id === course.id
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg'
                        : 'bg-gradient-to-r from-gray-50 to-white border border-gray-100 hover:shadow-md'
                    }`}
                    style={{ animationDelay: `${idx * 0.05}s` }}>
                    <p className="font-semibold">{course.name}</p>
                    <p className={`text-sm ${selectedCourse?.id === course.id ? 'text-white/80' : 'text-gray-500'}`}>
                      {course.lessons.length} 个课时
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 课时列表 */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                  课时内容
                  {selectedCourse && <span className="ml-2 text-sm text-gray-500">({selectedCourse.lessons.length}个)</span>}
                </h3>
              </div>

              <div className="space-y-3">
                {!selectedCourse ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">请先选择一个课程</p>
                  </div>
                ) : selectedCourse.lessons.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">暂无课时</p>
                    <button onClick={openAddLessonModal} className="mt-3 text-blue-600 text-sm font-medium">
                      + 添加第一个课时
                    </button>
                  </div>
                ) : selectedCourse.lessons.map((lesson, idx) => (
                  <div key={lesson.id}
                    className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all animate-fadeIn group"
                    style={{ animationDelay: `${idx * 0.03}s` }}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                          <span className="text-blue-600 font-bold">{lesson.weekNumber}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{lesson.title}</p>
                          <p className="text-sm text-gray-500 mt-1">{lesson.technique}</p>
                          <div className="flex items-center space-x-3 mt-2">
                            {lesson.videoUrl && (
                              <span className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                <Video className="w-3 h-3 mr-1" /> 有视频
                              </span>
                            )}
                            <span className="text-xs text-gray-400">第{lesson.weekNumber}周</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditLessonModal(lesson)}
                          className="p-2 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteLesson(lesson.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 模态框 */}
      {showModal && (
        <LessonModal
          type={modalType}
          editingItem={editingItem}
          courseId={selectedCourse?.id}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchCourses() }}
        />
      )}
    </div>
  )
}


function LessonModal({ type, editingItem, courseId, onClose, onSuccess }: {
  type: 'course' | 'lesson'
  editingItem?: any
  courseId?: string
  onClose: () => void
  onSuccess: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [courseForm, setCourseForm] = useState({
    name: '',
    description: '',
  })
  const [lessonForm, setLessonForm] = useState({
    weekNumber: editingItem?.weekNumber || 1,
    title: editingItem?.title || '',
    technique: editingItem?.technique || '正手高远球',
    objectives: editingItem?.objectives || '',
    videoUrl: editingItem?.videoUrl || '',
    content: editingItem?.content || '',
  })

  const techniques = ['正手高远球', '反手高远球', '发球', '杀球', '吊球', '搓球', '挑球', '步伐移动']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (type === 'course') {
        await apiClient.post('/courses', courseForm)
      } else {
        if (editingItem) {
          await apiClient.put(`/lessons/${editingItem.id}`, lessonForm)
        } else {
          await apiClient.post('/lessons', { ...lessonForm, courseId })
        }
      }
      onSuccess()
    } catch (error) {
      alert('操作失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-slideIn">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            {type === 'course' ? '新建课程' : (editingItem ? '编辑课时' : '添加课时')}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'course' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">课程名称</label>
                <input type="text" value={courseForm.name} onChange={e => setCourseForm({...courseForm, name: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="如：羽毛球基础技术课程" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">课程描述</label>
                <textarea value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  rows={3} placeholder="课程简介..." />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">周次</label>
                  <input type="number" value={lessonForm.weekNumber} onChange={e => setLessonForm({...lessonForm, weekNumber: Number(e.target.value)})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                    min={1} max={20} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">技术动作</label>
                  <select value={lessonForm.technique} onChange={e => setLessonForm({...lessonForm, technique: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50">
                    {techniques.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">课时标题</label>
                <input type="text" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="如：正手高远球基础技术" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">学习目标</label>
                <textarea value={lessonForm.objectives} onChange={e => setLessonForm({...lessonForm, objectives: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  rows={2} placeholder="本节课的学习目标..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">视频链接（可选）</label>
                <input type="url" value={lessonForm.videoUrl} onChange={e => setLessonForm({...lessonForm, videoUrl: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">课程内容</label>
                <textarea value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-gray-50 focus:bg-white"
                  rows={4} placeholder="详细的课程内容..." />
              </div>
            </>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2">
            <Save className="w-4 h-4" />
            <span>{loading ? '保存中...' : '保存'}</span>
          </button>
        </form>
      </div>
    </div>
  )
}
