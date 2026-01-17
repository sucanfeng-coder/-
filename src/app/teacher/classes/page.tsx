'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Users, Edit, Trash2, UserPlus, Search, X, Sparkles, GraduationCap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { StatsCardsSkeleton, StudentListSkeleton } from '@/components/ui/skeleton'

interface ClassData {
  id: string
  name: string
  semester: string
  description?: string
  _count?: { students: number }
  students?: StudentData[]
}

interface StudentData {
  id: string
  name: string
  username: string
  email: string
}

export default function ClassManagementPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<ClassData[]>([])
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null)
  const [students, setStudents] = useState<StudentData[]>([])
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState<'class' | 'student'>('class')
  const [editingClass, setEditingClass] = useState<ClassData | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => { fetchClasses() }, [])

  const fetchClasses = async () => {
    try {
      const res = await apiClient.get<{ classes: ClassData[] }>('/classes')
      if (res.success && res.data) {
        setClasses(res.data.classes)
        if (res.data.classes.length > 0) {
          setSelectedClass(res.data.classes[0])
          fetchStudents(res.data.classes[0].id)
        }
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async (classId: string) => {
    try {
      const res = await apiClient.get<{ students: StudentData[] }>(`/classes/${classId}/students`)
      if (res.success && res.data) {
        setStudents(res.data.students)
      }
    } catch (error) {
      // 使用模拟数据
      setStudents([
        { id: '1', name: '李明', username: 'student1', email: 'student1@test.com' },
        { id: '2', name: '王芳', username: 'student2', email: 'student2@test.com' },
        { id: '3', name: '张伟', username: 'student3', email: 'student3@test.com' },
        { id: '4', name: '刘洋', username: 'student4', email: 'student4@test.com' },
        { id: '5', name: '陈静', username: 'student5', email: 'student5@test.com' },
      ])
    }
  }

  const handleSelectClass = (cls: ClassData) => {
    setSelectedClass(cls)
    fetchStudents(cls.id)
  }

  const handleDeleteClass = async (id: string) => {
    if (!confirm('确定要删除这个班级吗？')) return
    try {
      await apiClient.delete(`/classes/${id}`)
      setClasses(classes.filter(c => c.id !== id))
      if (selectedClass?.id === id) {
        setSelectedClass(classes[0] || null)
      }
    } catch (error) {
      alert('删除失败')
    }
  }

  const handleRemoveStudent = async (studentId: string) => {
    if (!confirm('确定要将该学生移出班级吗？')) return
    try {
      await apiClient.delete(`/classes/${selectedClass?.id}/students/${studentId}`)
      setStudents(students.filter(s => s.id !== studentId))
    } catch (error) {
      alert('操作失败')
    }
  }

  const openAddClassModal = () => {
    setEditingClass(null)
    setModalType('class')
    setShowModal(true)
  }

  const openEditClassModal = (cls: ClassData) => {
    setEditingClass(cls)
    setModalType('class')
    setShowModal(true)
  }

  const openAddStudentModal = () => {
    setModalType('student')
    setShowModal(true)
  }

  const filteredStudents = students.filter(s => 
    s.name.includes(searchQuery) || s.username.includes(searchQuery)
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
        <div className="container mx-auto">
          <div className="flex items-center space-x-4 mb-8">
            <div className="h-12 w-12 bg-gray-200 rounded-2xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          <StatsCardsSkeleton count={3} />
          <div className="mt-6">
            <StudentListSkeleton count={5} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/teacher')} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                班级管理
                <Sparkles className="w-5 h-5 text-purple-500" />
              </h1>
              <p className="text-gray-500 text-sm">管理班级和学生信息</p>
            </div>
          </div>
          <button onClick={openAddClassModal}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all">
            <Plus className="w-4 h-4" />
            <span className="font-medium">新建班级</span>
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 班级列表 */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                <GraduationCap className="w-5 h-5 mr-2 text-indigo-600" />
                我的班级
              </h3>
              <div className="space-y-3">
                {classes.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">暂无班级</p>
                    <button onClick={openAddClassModal} className="mt-3 text-indigo-600 text-sm font-medium">
                      + 创建第一个班级
                    </button>
                  </div>
                ) : classes.map((cls, idx) => (
                  <div key={cls.id} 
                    onClick={() => handleSelectClass(cls)}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-300 animate-fadeIn ${
                      selectedClass?.id === cls.id 
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
                        : 'bg-gradient-to-r from-gray-50 to-white border border-gray-100 hover:shadow-md'
                    }`}
                    style={{ animationDelay: `${idx * 0.05}s` }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{cls.name}</p>
                        <p className={`text-sm ${selectedClass?.id === cls.id ? 'text-white/80' : 'text-gray-500'}`}>
                          {cls.semester} · {cls._count?.students || 0} 人
                        </p>
                      </div>
                      <div className="flex space-x-1">
                        <button onClick={(e) => { e.stopPropagation(); openEditClassModal(cls) }}
                          className={`p-1.5 rounded-lg transition-colors ${
                            selectedClass?.id === cls.id ? 'hover:bg-white/20' : 'hover:bg-gray-100'
                          }`}>
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteClass(cls.id) }}
                          className={`p-1.5 rounded-lg transition-colors ${
                            selectedClass?.id === cls.id ? 'hover:bg-white/20' : 'hover:bg-red-50 hover:text-red-500'
                          }`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 学生列表 */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-purple-600" />
                  学生列表
                  {selectedClass && <span className="ml-2 text-sm text-gray-500">({filteredStudents.length}人)</span>}
                </h3>
                <button onClick={openAddStudentModal}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-200 transition-colors">
                  <UserPlus className="w-4 h-4" />
                  <span>添加学生</span>
                </button>
              </div>

              {/* 搜索框 */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="搜索学生..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:bg-white transition-all text-sm" />
              </div>

              {/* 学生列表 */}
              <div className="space-y-3">
                {!selectedClass ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">请先选择一个班级</p>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">暂无学生</p>
                  </div>
                ) : filteredStudents.map((student, idx) => (
                  <div key={student.id} 
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all animate-fadeIn"
                    style={{ animationDelay: `${idx * 0.03}s` }}>
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{student.name}</p>
                        <p className="text-sm text-gray-500">{student.username} · {student.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">在读</span>
                      <button onClick={() => handleRemoveStudent(student.id)}
                        className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
        <ClassModal 
          type={modalType} 
          editingClass={editingClass}
          classId={selectedClass?.id}
          onClose={() => setShowModal(false)} 
          onSuccess={() => { setShowModal(false); fetchClasses() }} 
        />
      )}
    </div>
  )
}


function ClassModal({ type, editingClass, classId, onClose, onSuccess }: { 
  type: 'class' | 'student'
  editingClass?: ClassData | null
  classId?: string
  onClose: () => void
  onSuccess: () => void 
}) {
  const [loading, setLoading] = useState(false)
  const [classForm, setClassForm] = useState({
    name: editingClass?.name || '',
    semester: editingClass?.semester || '2024秋',
    description: editingClass?.description || '',
  })
  const [studentForm, setStudentForm] = useState({
    username: '',
    name: '',
    email: '',
    password: 'student123',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (type === 'class') {
        if (editingClass) {
          await apiClient.put(`/classes/${editingClass.id}`, classForm)
        } else {
          await apiClient.post('/classes', classForm)
        }
      } else {
        // 添加学生到班级
        await apiClient.post(`/classes/${classId}/students`, studentForm)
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
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slideIn">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {type === 'class' ? (editingClass ? '编辑班级' : '新建班级') : '添加学生'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'class' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">班级名称</label>
                <input type="text" value={classForm.name} onChange={e => setClassForm({...classForm, name: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="如：2024秋季羽毛球班A" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">学期</label>
                <select value={classForm.semester} onChange={e => setClassForm({...classForm, semester: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                  <option value="2024秋">2024秋季</option>
                  <option value="2024春">2024春季</option>
                  <option value="2025春">2025春季</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">班级描述（可选）</label>
                <textarea value={classForm.description} onChange={e => setClassForm({...classForm, description: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  rows={3} placeholder="班级简介..." />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                <input type="text" value={studentForm.username} onChange={e => setStudentForm({...studentForm, username: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="学生登录用户名" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">姓名</label>
                <input type="text" value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="学生真实姓名" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">邮箱</label>
                <input type="email" value={studentForm.email} onChange={e => setStudentForm({...studentForm, email: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="student@example.com" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">初始密码</label>
                <input type="text" value={studentForm.password} onChange={e => setStudentForm({...studentForm, password: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white"
                  placeholder="初始密码" required />
              </div>
            </>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50">
            {loading ? '处理中...' : (type === 'class' ? (editingClass ? '保存修改' : '创建班级') : '添加学生')}
          </button>
        </form>
      </div>
    </div>
  )
}
