'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Search, Edit, Trash2, BookOpen, Dumbbell, FileText, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

type ResourceTab = 'questions' | 'exercises' | 'materials'

interface Question { id: string; content: string; questionType: string; difficultyLevel: number; technique: string; options?: string; correctAnswer?: string }
interface Exercise { id: string; name: string; technique: string; difficultyLevel: number; targetStage: string; description: string; setsReps: string; keyPoints: string }

export default function ResourcesPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<ResourceTab>('questions')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState<Question[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState<'question' | 'exercise'>('question')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [qRes, eRes] = await Promise.all([
        apiClient.get<{ questions: Question[] }>('/resources/questions'),
        apiClient.get<{ exercises: Exercise[] }>('/resources/exercises'),
      ])
      if (qRes.success && qRes.data) setQuestions(qRes.data.questions)
      if (eRes.success && eRes.data) setExercises(eRes.data.exercises)
    } catch (error) {
      console.error('Failed to fetch resources:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (type: 'question' | 'exercise', id: string) => {
    if (!confirm('确定要删除吗？')) return
    try {
      await apiClient.delete(`/resources/${type === 'question' ? 'questions' : 'exercises'}/${id}`)
      if (type === 'question') setQuestions(questions.filter(q => q.id !== id))
      else setExercises(exercises.filter(e => e.id !== id))
    } catch (error) {
      alert('删除失败')
    }
  }

  const openAddModal = (type: 'question' | 'exercise') => {
    setModalType(type)
    setShowModal(true)
  }

  const tabs = [
    { id: 'questions' as const, name: '题库管理', icon: BookOpen, color: 'from-blue-500 to-indigo-600' },
    { id: 'exercises' as const, name: '练习库', icon: Dumbbell, color: 'from-orange-500 to-red-600' },
    { id: 'materials' as const, name: '导入素材', icon: FileText, color: 'from-purple-500 to-pink-600' },
  ]

  const materials = [
    { id: '1', title: '2024全英公开赛精彩回顾', type: '视频', category: '赛事' },
    { id: '2', title: '林丹经典高远球分析', type: '图文', category: '人物' },
  ]

  const getTypeLabel = (type: string) => ({ 'SINGLE_CHOICE': '单选题', 'TRUE_FALSE': '判断题', 'MULTIPLE_CHOICE': '多选题' }[type] || type)
  const getStageLabel = (stage: string) => ({ 'GENERALIZATION': '泛化期', 'DIFFERENTIATION': '分化期', 'AUTOMATION': '自动化期' }[stage] || stage)
  const getDifficultyColor = (level: number) => {
    const colors = ['bg-green-100 text-green-700', 'bg-blue-100 text-blue-700', 'bg-yellow-100 text-yellow-700', 'bg-orange-100 text-orange-700', 'bg-red-100 text-red-700']
    return colors[level - 1] || colors[0]
  }

  const filteredQuestions = questions.filter(q => q.content.includes(searchQuery) || q.technique.includes(searchQuery))
  const filteredExercises = exercises.filter(e => e.name.includes(searchQuery) || e.technique.includes(searchQuery))

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-500">加载资源中...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/teacher')} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">教学资源管理</h1>
              <p className="text-gray-500 text-sm">管理题库、练习库和教学素材</p>
            </div>
          </div>
          <button onClick={() => openAddModal(activeTab === 'questions' ? 'question' : 'exercise')} 
            className="btn-primary flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
            <Plus className="w-4 h-4" />
            <span>新增{activeTab === 'questions' ? '题目' : activeTab === 'exercises' ? '练习' : '素材'}</span>
          </button>
        </div>

        {/* Tab 切换 */}
        <div className="flex space-x-3 mb-6 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${
                activeTab === tab.id 
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105` 
                  : 'bg-white/80 backdrop-blur hover:bg-white text-gray-600 hover:shadow-md border border-gray-100'
              }`}>
              <tab.icon className="w-4 h-4" />
              <span>{tab.name}</span>
              {tab.id === 'questions' && <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">{questions.length}</span>}
              {tab.id === 'exercises' && <span className="ml-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">{exercises.length}</span>}
            </button>
          ))}
        </div>

        {/* 搜索框 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="搜索资源..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:bg-white transition-all" />
          </div>
        </div>

        {/* 内容区域 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6 animate-fadeIn" style={{ animationDelay: '0.3s' }}>
          {activeTab === 'questions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
                  题库列表 <span className="ml-2 text-sm text-gray-500">({filteredQuestions.length}题)</span>
                </h3>
              </div>
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">暂无题目，点击右上角添加</p>
                </div>
              ) : filteredQuestions.map((q, idx) => (
                <div key={q.id} className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 animate-fadeIn" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 leading-relaxed">{q.content}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{getTypeLabel(q.questionType)}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(q.difficultyLevel)}`}>难度 {q.difficultyLevel}</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">{q.technique}</span>
                      </div>
                    </div>
                    <div className="flex space-x-1 ml-4">
                      <button className="p-2 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete('question', q.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'exercises' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <Dumbbell className="w-5 h-5 mr-2 text-orange-600" />
                  练习库 <span className="ml-2 text-sm text-gray-500">({filteredExercises.length}项)</span>
                </h3>
              </div>
              {filteredExercises.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Dumbbell className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">暂无练习，点击右上角添加</p>
                </div>
              ) : filteredExercises.map((ex, idx) => (
                <div key={ex.id} className="p-5 bg-gradient-to-r from-orange-50/50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 animate-fadeIn" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{ex.name}</p>
                      <p className="text-sm text-gray-600 mt-1">{ex.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">{getStageLabel(ex.targetStage)}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(ex.difficultyLevel)}`}>难度 {ex.difficultyLevel}</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">{ex.technique}</span>
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{ex.setsReps}</span>
                      </div>
                    </div>
                    <div className="flex space-x-1 ml-4">
                      <button className="p-2 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete('exercise', ex.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'materials' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-purple-600" />
                  导入素材 <span className="ml-2 text-sm text-gray-500">({materials.length}项)</span>
                </h3>
              </div>
              {materials.map((m, idx) => (
                <div key={m.id} className="p-5 bg-gradient-to-r from-purple-50/50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 animate-fadeIn" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-800">{m.title}</p>
                      <div className="flex space-x-2 mt-3">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">{m.type}</span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{m.category}</span>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button className="p-2 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <AddResourceModal type={modalType} onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); fetchData() }} />
      )}
    </div>
  )
}


function AddResourceModal({ type, onClose, onSuccess }: { type: 'question' | 'exercise'; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [qForm, setQForm] = useState({ content: '', technique: '正手高远球', questionType: 'SINGLE_CHOICE', options: '', correctAnswer: '', difficultyLevel: 1 })
  const [eForm, setEForm] = useState({ name: '', technique: '正手高远球', description: '', difficultyLevel: 1, targetStage: 'GENERALIZATION', setsReps: '3x15', keyPoints: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (type === 'question') {
        await apiClient.post('/resources/questions', { ...qForm, options: JSON.stringify(qForm.options.split('\n').filter(Boolean)) })
      } else {
        await apiClient.post('/resources/exercises', { ...eForm, keyPoints: JSON.stringify(eForm.keyPoints.split('\n').filter(Boolean)) })
      }
      onSuccess()
    } catch (error) {
      alert('添加失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-slideIn">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            新增{type === 'question' ? '题目' : '练习'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'question' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">题目内容</label>
                <textarea value={qForm.content} onChange={e => setQForm({...qForm, content: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" rows={3} required placeholder="请输入题目内容..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">题型</label>
                  <select value={qForm.questionType} onChange={e => setQForm({...qForm, questionType: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                    <option value="SINGLE_CHOICE">单选题</option>
                    <option value="TRUE_FALSE">判断题</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">难度</label>
                  <select value={qForm.difficultyLevel} onChange={e => setQForm({...qForm, difficultyLevel: Number(e.target.value)})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}级</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选项（每行一个）</label>
                <textarea value={qForm.options} onChange={e => setQForm({...qForm, options: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" rows={4} placeholder="选项A&#10;选项B&#10;选项C&#10;选项D" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">正确答案</label>
                <input type="text" value={qForm.correctAnswer} onChange={e => setQForm({...qForm, correctAnswer: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" placeholder="如: A" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">技术动作</label>
                <select value={qForm.technique} onChange={e => setQForm({...qForm, technique: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                  <option value="正手高远球">正手高远球</option>
                  <option value="反手高远球">反手高远球</option>
                  <option value="发球">发球</option>
                  <option value="杀球">杀球</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">练习名称</label>
                <input type="text" value={eForm.name} onChange={e => setEForm({...eForm, name: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" required placeholder="请输入练习名称..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">练习描述</label>
                <textarea value={eForm.description} onChange={e => setEForm({...eForm, description: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" rows={2} required placeholder="请描述练习内容..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">学习阶段</label>
                  <select value={eForm.targetStage} onChange={e => setEForm({...eForm, targetStage: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                    <option value="GENERALIZATION">泛化期</option>
                    <option value="DIFFERENTIATION">分化期</option>
                    <option value="AUTOMATION">自动化期</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">组数次数</label>
                  <input type="text" value={eForm.setsReps} onChange={e => setEForm({...eForm, setsReps: e.target.value})}
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" placeholder="如: 3x15" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">要点提示（每行一个）</label>
                <textarea value={eForm.keyPoints} onChange={e => setEForm({...eForm, keyPoints: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50 focus:bg-white" rows={3} placeholder="注意击球点&#10;保持平衡" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">技术动作</label>
                <select value={eForm.technique} onChange={e => setEForm({...eForm, technique: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all bg-gray-50">
                  <option value="正手高远球">正手高远球</option>
                  <option value="反手高远球">反手高远球</option>
                  <option value="发球">发球</option>
                  <option value="杀球">杀球</option>
                </select>
              </div>
            </>
          )}
          <button type="submit" disabled={loading} 
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? '添加中...' : '确认添加'}
          </button>
        </form>
      </div>
    </div>
  )
}
