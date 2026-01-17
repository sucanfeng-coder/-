'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, BookOpen, Target, ClipboardCheck, Dumbbell, BarChart3, FileText, ChevronRight, Sparkles, CheckCircle2, Info, Star, ChevronLeft } from 'lucide-react'
import { LessonProgress } from '@/components/student/lesson-progress'
import { apiClient } from '@/lib/api'
import { LearningRadarChart } from '@/components/charts/radar-chart'
import { useSwipe } from '@/hooks/use-swipe'

type LessonStep = 'introduction' | 'objectives' | 'pretest' | 'practice' | 'posttest' | 'summary'

const steps = [
  { id: 'introduction' as const, name: '导入', icon: BookOpen, color: 'from-blue-500 to-cyan-500' },
  { id: 'objectives' as const, name: '目标', icon: Target, color: 'from-purple-500 to-pink-500' },
  { id: 'pretest' as const, name: '前测', icon: ClipboardCheck, color: 'from-orange-500 to-red-500' },
  { id: 'practice' as const, name: '技能训练', icon: Dumbbell, color: 'from-green-500 to-emerald-500' },
  { id: 'posttest' as const, name: '后测', icon: BarChart3, color: 'from-indigo-500 to-purple-500' },
  { id: 'summary' as const, name: '总结', icon: FileText, color: 'from-pink-500 to-rose-500' },
]

interface LessonData {
  id: string
  title: string
  weekNumber: number
  technique: string
  objectives: string
  learningObjectives: { id: string; dimension: string; description: string }[]
}

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<LessonStep>('introduction')
  const [completedSteps, setCompletedSteps] = useState<string[]>([])
  const [lesson, setLesson] = useState<LessonData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => { fetchLesson() }, [params.id])

  const fetchLesson = async () => {
    try {
      const res = await apiClient.get<{ lesson: LessonData }>(`/lessons/${params.id}`)
      if (res.success && res.data) setLesson(res.data.lesson)
    } catch (error) {
      setLesson({ id: params.id as string, title: '正手高远球基础技术', weekNumber: 4, technique: '正手高远球', objectives: '{}', learningObjectives: [] })
    } finally {
      setLoading(false)
    }
  }

  const handleStepComplete = async () => {
    const newCompleted = [...completedSteps, currentStep]
    setCompletedSteps(newCompleted)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 1500)

    try {
      await apiClient.post(`/lessons/${params.id}/progress`, {
        currentStep: currentStep.toUpperCase(),
        completedSteps: JSON.stringify(newCompleted.map(s => s.toUpperCase())),
      })
    } catch (error) { }

    const currentIndex = steps.findIndex(s => s.id === currentStep)
    if (currentIndex < steps.length - 1) {
      setTimeout(() => setCurrentStep(steps[currentIndex + 1].id), 500)
    }
  }

  const currentStepData = steps.find(s => s.id === currentStep)
  const stepsWithStatus = steps.map(step => ({ ...step, completed: completedSteps.includes(step.id) }))
  const currentIndex = steps.findIndex(s => s.id === currentStep)

  // 手势滑动切换步骤（只能切换到已完成的步骤）
  const goToPrevStep = () => {
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id)
    }
  }

  const goToNextStep = () => {
    if (currentIndex < steps.length - 1 && completedSteps.includes(currentStep)) {
      setCurrentStep(steps[currentIndex + 1].id)
    }
  }

  const swipeRef = useSwipe<HTMLDivElement>({
    onSwipeLeft: goToNextStep,
    onSwipeRight: goToPrevStep,
    threshold: 80,
  })

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
        <p className="text-gray-500">加载课程中...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* 成功提示 */}
      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fadeIn">
          <div className="bg-green-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">完成！进入下一步</span>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-4 md:mb-6 animate-fadeIn">
          <div className="flex items-center space-x-3 md:space-x-4">
            <button onClick={() => router.push('/student')}
              className="p-2 md:p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-base md:text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                第{lesson?.weekNumber}周 · {lesson?.title}
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`inline-flex items-center px-2 md:px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r ${currentStepData?.color} text-white`}>
                  {currentStepData?.name}
                </span>
                <span className="text-gray-500 text-xs md:text-sm hidden sm:inline">当前步骤</span>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur rounded-xl px-3 md:px-4 py-1.5 md:py-2 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 hidden sm:block">完成进度</p>
            <div className="flex items-center space-x-2">
              <div className="w-16 md:w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${(completedSteps.length / steps.length) * 100}%` }} />
              </div>
              <span className="font-bold text-gray-800 text-sm md:text-base">{completedSteps.length}/{steps.length}</span>
            </div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <LessonProgress steps={stepsWithStatus} currentStep={currentStep} onStepClick={(stepId) => setCurrentStep(stepId as LessonStep)} />
        </div>

        {/* 内容区域 - 支持手势滑动 */}
        <div ref={swipeRef} className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 animate-fadeIn relative" style={{ animationDelay: '0.2s' }}>
          {/* 滑动提示 */}
          <div className="absolute top-1/2 -translate-y-1/2 left-2 md:hidden opacity-30">
            {currentIndex > 0 && <ChevronLeft className="w-6 h-6 text-gray-400" />}
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 right-2 md:hidden opacity-30">
            {currentIndex < steps.length - 1 && completedSteps.includes(currentStep) && <ChevronRight className="w-6 h-6 text-gray-400" />}
          </div>

          <StepContent step={currentStep} lesson={lesson} onComplete={handleStepComplete} />

          {/* 移动端步骤导航 */}
          <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100 md:hidden">
            <button onClick={goToPrevStep} disabled={currentIndex === 0}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm ${currentIndex === 0 ? 'text-gray-300' : 'text-gray-600 active:bg-gray-100'}`}>
              <ChevronLeft className="w-4 h-4" />
              <span>上一步</span>
            </button>
            <span className="text-xs text-gray-400">{currentIndex + 1} / {steps.length}</span>
            <button onClick={goToNextStep} disabled={currentIndex === steps.length - 1 || !completedSteps.includes(currentStep)}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm ${currentIndex === steps.length - 1 || !completedSteps.includes(currentStep) ? 'text-gray-300' : 'text-blue-600 active:bg-blue-50'
                }`}>
              <span>下一步</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StepContent({ step, lesson, onComplete }: { step: LessonStep; lesson: LessonData | null; onComplete: () => void }) {
  const content: Record<LessonStep, JSX.Element> = {
    introduction: <IntroductionStep onComplete={onComplete} technique={lesson?.technique || ''} />,
    objectives: <ObjectivesStep onComplete={onComplete} objectives={lesson?.learningObjectives || []} />,
    pretest: <PretestStep onComplete={onComplete} lessonId={lesson?.id} />,
    practice: <PracticeStep onComplete={onComplete} />,
    posttest: <PosttestStep onComplete={onComplete} lessonId={lesson?.id} />,
    summary: <SummaryStep onComplete={onComplete} lessonId={lesson?.id} />,
  }
  return content[step]
}

function IntroductionStep({ onComplete, technique }: { onComplete: () => void; technique: string }) {
  const [answered, setAnswered] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)

  const handleSelect = (idx: number) => {
    setSelected(idx)
    setTimeout(() => setAnswered(true), 300)
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🦅</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">AI文化球探 - 课程导入</h2>
          <p className="text-sm text-gray-500">观看视频，思考问题</p>
        </div>
      </div>

      {/* 提示卡片 */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-start space-x-3">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-800 font-medium">学习提示</p>
          <p className="text-sm text-blue-600">仔细观看视频中的技术动作，思考选手的发力方式和击球时机</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-6">
        <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
          <div className="text-center">
            <span className="text-5xl mb-2 block">🏸</span>
            <span className="text-gray-500">{technique} 精彩比赛回顾</span>
          </div>
        </div>
        <h3 className="font-semibold text-gray-800 mb-2">2024全英公开赛精彩回顾</h3>
        <p className="text-gray-600 text-sm">观看这个精彩的{technique}回合，思考选手是如何运用技术的...</p>
      </div>

      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-5 mb-6 border border-yellow-100">
        <p className="font-semibold text-gray-800 mb-4 flex items-center">
          <span className="text-xl mr-2">🤔</span>
          你认为这板{technique}的关键点是什么？
        </p>
        <div className="space-y-3">
          {['击球点的选择', '身体的转体', '手腕的发力', '步伐的移动'].map((option, i) => (
            <button key={i} onClick={() => handleSelect(i)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${selected === i
                ? 'bg-green-50 border-green-400 shadow-md scale-[1.02]'
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                }`}>
              <div className="flex items-center space-x-3">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${selected === i ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                  {String.fromCharCode(65 + i)}
                </span>
                <span className={selected === i ? 'font-medium text-green-700' : 'text-gray-700'}>{option}</span>
                {selected === i && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      <button onClick={onComplete} disabled={!answered}
        className={`w-full py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${answered
          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}>
        <span>完成导入，进入下一步</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}

function ObjectivesStep({ onComplete, objectives }: { onComplete: () => void; objectives: { id: string; dimension: string; description: string }[] }) {
  const [selected, setSelected] = useState<string[]>([])

  // 目标配置映射
  const dimensionConfig: Record<string, { icon: string; title: string; color: string; defaultDesc: string }> = {
    KNOWLEDGE: { icon: '📚', title: '知识目标', color: 'from-blue-500 to-indigo-500', defaultDesc: '理解技术原理和击球时机' },
    SKILL: { icon: '🎯', title: '技能目标', color: 'from-orange-500 to-red-500', defaultDesc: '能够完成标准动作并达到一定准确度' },
    ATTITUDE: { icon: '💪', title: '素养目标', color: 'from-green-500 to-emerald-500', defaultDesc: '培养积极参与课堂活动的习惯' },
  }

  // 去重：按 dimension 分组，只保留每个维度的第一个目标
  const uniqueObjectives = objectives.length > 0
    ? Object.values(
      objectives.reduce((acc, obj) => {
        if (!acc[obj.dimension]) acc[obj.dimension] = obj
        return acc
      }, {} as Record<string, typeof objectives[0]>)
    )
    : []

  const displayObjectives = uniqueObjectives.length > 0
    ? uniqueObjectives.map(o => {
      const config = dimensionConfig[o.dimension] || dimensionConfig.KNOWLEDGE
      return { ...o, icon: config.icon, title: config.title, color: config.color }
    })
    : Object.entries(dimensionConfig).map(([dimension, config]) => ({
      id: dimension.toLowerCase(),
      dimension,
      description: config.defaultDesc,
      icon: config.icon,
      title: config.title,
      color: config.color,
    }))

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🦉</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">学情伴侣 - 本节课目标</h2>
          <p className="text-sm text-gray-500">选择你最想达成的目标</p>
        </div>
      </div>

      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6 flex items-start space-x-3">
        <Sparkles className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-purple-700">选择目标后，系统会根据你的选择提供个性化学习路径</p>
      </div>

      <div className="space-y-4 mb-6">
        {displayObjectives.map(obj => (
          <div key={obj.id} onClick={() => setSelected(prev => prev.includes(obj.id) ? prev.filter(s => s !== obj.id) : [...prev, obj.id])}
            className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${selected.includes(obj.id)
              ? 'border-purple-400 bg-purple-50 shadow-md scale-[1.02]'
              : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50/50'
              }`}>
            <div className="flex items-center space-x-4">
              <div className={`w-14 h-14 bg-gradient-to-br ${obj.color} rounded-xl flex items-center justify-center shadow-lg`}>
                <span className="text-2xl">{obj.icon}</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{obj.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{obj.description}</p>
              </div>
              {selected.includes(obj.id) && (
                <CheckCircle2 className="w-6 h-6 text-purple-500" />
              )}
            </div>
          </div>
        ))}
      </div>

      <button onClick={onComplete} disabled={selected.length === 0}
        className={`w-full py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${selected.length > 0
          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}>
        <span>确认目标，开始前测</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}


function PretestStep({ onComplete, lessonId }: { onComplete: () => void; lessonId?: string }) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [confidence, setConfidence] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const correctAnswers = ['A', 'A', 'C']
  const questions = [
    { q: '正手高远球的击球点应该在身体的哪个位置？', opts: ['头顶前上方', '身体侧面', '身体后方', '腰部高度'] },
    { q: '高远球的飞行轨迹应该是？', opts: ['高而远', '低而平', '快而直', '慢而低'] },
    { q: '击球时主要发力部位是？', opts: ['手腕', '大臂', '腰腹核心', '小臂'] },
  ]

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const answerData = Object.entries(answers).map(([idx, ans]) => ({
        questionId: `q${idx}`,
        answer: ans,
        isCorrect: ans === correctAnswers[Number(idx)],
      }))
      const score = Math.round(answerData.filter(a => a.isCorrect).length / answerData.length * 100)
      await apiClient.post('/assessments/pretest', { lessonId, answers: answerData, score })
    } catch (error) { }
    setSubmitting(false)
    onComplete()
  }

  const allAnswered = Object.keys(answers).length >= 3 && confidence > 0

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🦉</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">学情伴侣 - 前测</h2>
          <p className="text-sm text-gray-500">测试你的基础知识</p>
        </div>
      </div>

      <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-6 flex items-start space-x-3">
        <Info className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-orange-700">前测帮助了解你的知识基础，请认真作答，不会的题目可以先猜一个</p>
      </div>

      <div className="space-y-6 mb-6">
        {questions.map((q, i) => (
          <div key={i} className="bg-gradient-to-r from-gray-50 to-white rounded-2xl p-5 border border-gray-100">
            <p className="font-medium text-gray-800 mb-4 flex items-start">
              <span className="w-7 h-7 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">{i + 1}</span>
              {q.q}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {q.opts.map((opt, j) => (
                <button key={j} onClick={() => setAnswers({ ...answers, [i]: String.fromCharCode(65 + j) })}
                  className={`p-3 rounded-xl border-2 text-sm text-left transition-all duration-200 ${answers[i] === String.fromCharCode(65 + j)
                    ? 'bg-orange-50 border-orange-400 text-orange-700 font-medium'
                    : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'
                    }`}>
                  <span className="font-medium mr-2">{String.fromCharCode(65 + j)}.</span>{opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 mb-6 border border-blue-100">
        <p className="font-medium text-gray-800 mb-4 flex items-center">
          <Star className="w-5 h-5 text-yellow-500 mr-2" />
          自我评价：你对正手高远球的信心程度？
        </p>
        <div className="flex justify-between gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setConfidence(n)}
              className={`flex-1 h-14 rounded-xl border-2 font-bold transition-all duration-200 ${confidence === n
                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-transparent shadow-lg scale-105'
                : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
                }`}>
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2 px-2">
          <span>完全不会</span>
          <span>非常自信</span>
        </div>
      </div>

      <button onClick={handleSubmit} disabled={!allAnswered || submitting}
        className={`w-full py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${allAnswered && !submitting
          ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}>
        {submitting ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>提交中...</span>
          </>
        ) : (
          <>
            <span>提交前测</span>
            <ChevronRight className="w-5 h-5" />
          </>
        )}
      </button>
    </div>
  )
}

function PracticeStep({ onComplete }: { onComplete: () => void }) {
  const [uploading, setUploading] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type.startsWith('image/')) setPreviewUrl(URL.createObjectURL(file))
    else setPreviewUrl(null)

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('report', file)
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/upload/motion-report', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (data.success) setAnalysis(data.data.analysis)
      else alert(data.message || '上传失败')
    } catch (error) {
      alert('上传失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  const getStageLabel = (stage: string) => ({ 'GENERALIZATION': '泛化期', 'DIFFERENTIATION': '分化期', 'AUTOMATION': '自动化期' }[stage] || stage)

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🦁</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">技能私教 - 动作训练</h2>
          <p className="text-sm text-gray-500">上传动作报告，获取AI分析</p>
        </div>
      </div>

      {!analysis ? (
        <>
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6 flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">上传你的动作截图或多练App报告，AI将分析你的动作并生成个性化练习处方</p>
          </div>

          <div onClick={() => !uploading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${uploading ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-green-400 hover:bg-green-50/50'
              }`}>
            <input ref={fileInputRef} type="file" accept="image/*,.pdf" onChange={handleFileSelect} className="hidden" />
            {uploading ? (
              <div className="animate-pulse">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto mb-4"></div>
                <p className="font-medium text-green-600">AI 正在分析你的动作...</p>
                <p className="text-sm text-gray-500 mt-2">请稍候，这可能需要几秒钟</p>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Dumbbell className="w-10 h-10 text-green-500" />
                </div>
                <p className="font-semibold text-gray-800 mb-2">上传多练App动作分析报告</p>
                <p className="text-sm text-gray-500 mb-4">支持 JPG/PNG/PDF 格式，最大 10MB</p>
                <span className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium shadow-lg">
                  选择文件上传
                </span>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4 mb-6">
          {previewUrl && (
            <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative" style={{ height: '192px' }}>
              <Image
                src={previewUrl}
                alt="上传的报告"
                fill
                className="object-contain bg-gray-50"
                unoptimized
              />
            </div>
          )}

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-5 border border-green-200">
            <div className="flex items-center space-x-2 mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
              <h3 className="font-bold text-green-800">动作处方卡已生成</h3>
            </div>

            <div className="bg-white rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-600">技术等级</span>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map(n => (
                    <div key={n} className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${n <= analysis.technicalLevel ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' : 'bg-gray-100 text-gray-400'
                      }`}>{n}</div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">学习阶段</span>
                <span className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{getStageLabel(analysis.learningStage)}</span>
              </div>

              {analysis.keyIssues?.length > 0 && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium text-gray-700 mb-2">🔍 需要改进：</p>
                  <div className="space-y-2">
                    {analysis.keyIssues.map((issue: string, i: number) => (
                      <div key={i} className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                        <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-xs">{i + 1}</span>
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysis.strengths?.length > 0 && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium text-gray-700 mb-2">✨ 做得好：</p>
                  <div className="space-y-2">
                    {analysis.strengths.map((s: string, i: number) => (
                      <div key={i} className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {analysis.recommendations?.length > 0 && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium text-gray-700 mb-2">📋 练习处方：</p>
                  <div className="space-y-2">
                    {analysis.recommendations.map((rec: any, i: number) => (
                      <div key={i} className="flex justify-between items-center bg-gradient-to-r from-purple-50 to-pink-50 p-3 rounded-xl">
                        <span className="font-medium text-gray-800">{rec.name}</span>
                        <span className="text-sm text-purple-600 font-medium">{rec.sets}组 × {rec.reps}次</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button onClick={() => { setAnalysis(null); setPreviewUrl(null) }} className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1">
            <span>← 重新上传</span>
          </button>
        </div>
      )}

      <button onClick={onComplete} disabled={!analysis}
        className={`w-full py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 mt-6 ${analysis
          ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}>
        <span>完成训练，进入后测</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}


function PosttestStep({ onComplete, lessonId }: { onComplete: () => void; lessonId?: string }) {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const correctAnswers = ['A', 'A']
  const questions = [
    { q: '高远球击球时，身体重心应该如何转移？', opts: ['从后向前', '从前向后', '保持不动', '左右移动'] },
    { q: '完成高远球后，球拍应该收到哪里？', opts: ['身体左侧', '身体右侧', '头顶上方', '身体前方'] },
  ]

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const answerData = Object.entries(answers).map(([idx, ans]) => ({
        questionId: `post_q${idx}`,
        answer: ans,
        isCorrect: ans === correctAnswers[Number(idx)],
      }))
      const score = Math.round(answerData.filter(a => a.isCorrect).length / answerData.length * 100)
      await apiClient.post('/assessments/posttest', { lessonId, answers: answerData, score })
    } catch (error) { }
    setSubmitting(false)
    onComplete()
  }

  const allAnswered = Object.keys(answers).length >= 2

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🦉</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">学情伴侣 - 后测</h2>
          <p className="text-sm text-gray-500">检验学习成果</p>
        </div>
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6 flex items-start space-x-3">
        <Sparkles className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-indigo-700">后测将检验你本节课的学习效果，与前测对比看看进步了多少！</p>
      </div>

      <div className="space-y-6 mb-6">
        {questions.map((q, i) => (
          <div key={i} className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 rounded-2xl p-5 border border-indigo-100">
            <p className="font-medium text-gray-800 mb-4 flex items-start">
              <span className="w-7 h-7 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">{i + 1}</span>
              {q.q}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {q.opts.map((opt, j) => (
                <button key={j} onClick={() => setAnswers({ ...answers, [i]: String.fromCharCode(65 + j) })}
                  className={`p-3 rounded-xl border-2 text-sm text-left transition-all duration-200 ${answers[i] === String.fromCharCode(65 + j)
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-medium'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 bg-white'
                    }`}>
                  <span className="font-medium mr-2">{String.fromCharCode(65 + j)}.</span>{opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleSubmit} disabled={!allAnswered || submitting}
        className={`w-full py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${allAnswered && !submitting
          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}>
        {submitting ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>提交中...</span>
          </>
        ) : (
          <>
            <span>提交后测</span>
            <ChevronRight className="w-5 h-5" />
          </>
        )}
      </button>
    </div>
  )
}

function SummaryStep({ onComplete, lessonId }: { onComplete: () => void; lessonId?: string }) {
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await apiClient.get<{ summary: any }>(`/assessments/summary/${lessonId}`)
        if (res.success && res.data) setSummary(res.data.summary)
      } catch (error) { }
      setLoading(false)
    }
    if (lessonId) fetchSummary()
    else setLoading(false)
  }, [lessonId])

  const preScore = summary?.knowledge?.preScore || 67
  const postScore = summary?.knowledge?.postScore || 85
  const improvement = postScore - preScore
  const skillLevel = summary?.skill?.level || 3
  const engagement = summary?.attitude?.engagement || 100

  // 五维能力数据
  const radarData = [
    { subject: '技能分', value: skillLevel * 20 },
    { subject: '体能分', value: 70 + Math.floor(Math.random() * 20) },
    { subject: '勤奋度', value: engagement },
    { subject: '胜率', value: 50 + Math.floor(Math.random() * 40) },
    { subject: '成长值', value: Math.min(improvement * 5 + 50, 100) },
  ]

  if (loading) return (
    <div className="text-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
      <p className="text-gray-500">生成学习报告...</p>
    </div>
  )

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-xl">🎉</span>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">本节课学习总结</h2>
          <p className="text-sm text-gray-500">查看你的学习成果</p>
        </div>
      </div>

      {/* 成就卡片 */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 text-white mb-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-pink-100 text-sm">恭喜完成本节课学习！</p>
            <p className="text-3xl font-bold mt-1">进步 +{improvement} 分</p>
          </div>
          <div className="text-6xl">🏆</div>
        </div>
      </div>

      {/* 雷达图 */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
        <h3 className="font-semibold text-center mb-2 flex items-center justify-center">
          <Target className="w-5 h-5 mr-2 text-pink-500" />
          五维能力评估
        </h3>
        <LearningRadarChart data={radarData} />
      </div>

      {/* 五维评价 */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 text-center border border-blue-100">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow">
            <span className="text-lg">🎯</span>
          </div>
          <h3 className="font-medium text-gray-700 text-xs mb-1">技能分</h3>
          <div className="text-xl font-bold text-blue-600">{skillLevel * 20}</div>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-3 text-center border border-orange-100">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow">
            <span className="text-lg">💪</span>
          </div>
          <h3 className="font-medium text-gray-700 text-xs mb-1">体能分</h3>
          <div className="text-xl font-bold text-orange-600">{radarData[1].value}</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-3 text-center border border-green-100">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow">
            <span className="text-lg">📚</span>
          </div>
          <h3 className="font-medium text-gray-700 text-xs mb-1">勤奋度</h3>
          <div className="text-xl font-bold text-green-600">{engagement}</div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-3 text-center border border-purple-100">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow">
            <span className="text-lg">🏆</span>
          </div>
          <h3 className="font-medium text-gray-700 text-xs mb-1">胜率</h3>
          <div className="text-xl font-bold text-purple-600">{radarData[3].value}%</div>
        </div>
        <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-3 text-center border border-pink-100">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg flex items-center justify-center mx-auto mb-2 shadow">
            <span className="text-lg">📈</span>
          </div>
          <h3 className="font-medium text-gray-700 text-xs mb-1">成长值</h3>
          <div className="text-xl font-bold text-pink-600">{radarData[4].value}</div>
        </div>
      </div>

      {/* 学习建议 */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-5 mb-6 border border-purple-100">
        <h3 className="font-semibold mb-3 flex items-center">
          <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
          AI 学习建议
        </h3>
        <div className="space-y-2">
          {improvement > 15 ? (
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-green-500">✨</span>
              <span className="text-gray-700">进步显著！继续保持这种学习状态</span>
            </div>
          ) : (
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-blue-500">💡</span>
              <span className="text-gray-700">建议多做课后练习，巩固所学知识</span>
            </div>
          )}
          {skillLevel >= 3 ? (
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-orange-500">🎯</span>
              <span className="text-gray-700">技术水平良好，可以尝试更高难度的练习</span>
            </div>
          ) : (
            <div className="flex items-start space-x-2 text-sm">
              <span className="text-purple-500">🏸</span>
              <span className="text-gray-700">建议加强基础动作练习，注意动作规范性</span>
            </div>
          )}
          <div className="flex items-start space-x-2 text-sm">
            <span className="text-pink-500">📖</span>
            <span className="text-gray-700">推荐观看相关教学视频，加深理解</span>
          </div>
        </div>
      </div>

      <button onClick={() => router.push('/student')}
        className="w-full py-4 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-2">
        <span>完成本节课学习</span>
        <span className="text-xl">🎉</span>
      </button>
    </div>
  )
}
