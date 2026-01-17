'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Sparkles, TrendingUp, Target, Zap, Heart, Trophy, Brain, Download, Share2, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'
import { apiClient } from '@/lib/api'

interface DiagnosisData {
  skillScore: number      // 技能分
  fitnessScore: number    // 体能分
  diligenceScore: number  // 勤奋度
  winRate: number         // 胜率
  growthScore: number     // 成长值
}

// AI 诊断评语生成
function generateDiagnosis(data: DiagnosisData) {
  const { skillScore, fitnessScore, diligenceScore, winRate, growthScore } = data
  const avgScore = (skillScore + fitnessScore + diligenceScore + winRate + growthScore) / 5

  // 整体评级
  let overallGrade = ''
  let gradeColor = ''
  let gradeEmoji = ''
  if (avgScore >= 85) {
    overallGrade = '卓越'
    gradeColor = 'from-yellow-400 to-orange-500'
    gradeEmoji = '🏆'
  } else if (avgScore >= 70) {
    overallGrade = '优秀'
    gradeColor = 'from-green-400 to-emerald-500'
    gradeEmoji = '⭐'
  } else if (avgScore >= 55) {
    overallGrade = '良好'
    gradeColor = 'from-blue-400 to-indigo-500'
    gradeEmoji = '👍'
  } else {
    overallGrade = '潜力股'
    gradeColor = 'from-purple-400 to-pink-500'
    gradeEmoji = '🌱'
  }

  // 找出最强和最弱维度
  const dimensions = [
    { name: '技能', score: skillScore, icon: '🎯' },
    { name: '体能', score: fitnessScore, icon: '💪' },
    { name: '勤奋', score: diligenceScore, icon: '📚' },
    { name: '胜率', score: winRate, icon: '🏆' },
    { name: '成长', score: growthScore, icon: '📈' },
  ]
  const sorted = [...dimensions].sort((a, b) => b.score - a.score)
  const strongest = sorted[0]
  const weakest = sorted[sorted.length - 1]

  // 生成个性化评语
  const comments: string[] = []
  
  if (skillScore >= 80) {
    comments.push('技术动作规范，击球质量高，已具备较强的实战能力')
  } else if (skillScore >= 60) {
    comments.push('基本技术掌握良好，建议加强高级技术的练习')
  } else {
    comments.push('技术基础需要加强，建议多进行基础动作的反复练习')
  }

  if (fitnessScore >= 80) {
    comments.push('体能状态优秀，能够支撑高强度的比赛和训练')
  } else if (fitnessScore >= 60) {
    comments.push('体能水平中等，建议增加有氧训练提升耐力')
  } else {
    comments.push('体能是短板，需要制定系统的体能训练计划')
  }

  if (diligenceScore >= 80) {
    comments.push('学习态度非常积极，课堂参与度高，是同学们的榜样')
  } else if (diligenceScore >= 60) {
    comments.push('学习态度良好，保持这种状态继续努力')
  } else {
    comments.push('建议提高课堂专注度，积极参与练习活动')
  }

  if (winRate >= 70) {
    comments.push('比赛表现出色，心理素质稳定，具备竞技潜力')
  } else if (winRate >= 50) {
    comments.push('比赛胜率中等，建议加强战术意识和临场应变能力')
  } else {
    comments.push('比赛经验需要积累，多参加对抗练习提升实战能力')
  }

  if (growthScore >= 80) {
    comments.push('进步速度很快，学习能力强，未来可期')
  } else if (growthScore >= 60) {
    comments.push('稳步进步中，继续保持会有更大突破')
  } else {
    comments.push('成长空间很大，找到适合自己的学习方法是关键')
  }

  // 训练建议
  const suggestions: { title: string; content: string; priority: 'high' | 'medium' | 'low' }[] = []
  
  if (skillScore < 70) {
    suggestions.push({
      title: '技术强化训练',
      content: '每天进行30分钟基础动作练习，重点关注握拍、步法和击球点',
      priority: 'high'
    })
  }
  if (fitnessScore < 70) {
    suggestions.push({
      title: '体能提升计划',
      content: '每周3次有氧运动（跑步/跳绳），每次30分钟以上',
      priority: 'high'
    })
  }
  if (winRate < 60) {
    suggestions.push({
      title: '实战对抗训练',
      content: '多参加班级内部比赛，积累比赛经验，提升心理素质',
      priority: 'medium'
    })
  }
  if (growthScore < 60) {
    suggestions.push({
      title: '学习方法优化',
      content: '观看教学视频回顾动作要领，记录每次练习的问题和改进',
      priority: 'medium'
    })
  }
  if (suggestions.length === 0) {
    suggestions.push({
      title: '保持优势',
      content: '继续保持当前的训练强度，可以尝试更高难度的技术挑战',
      priority: 'low'
    })
  }

  return {
    overallGrade,
    gradeColor,
    gradeEmoji,
    avgScore: Math.round(avgScore),
    strongest,
    weakest,
    comments,
    suggestions,
    dimensions
  }
}

export default function DiagnosisPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [diagnosisData, setDiagnosisData] = useState<DiagnosisData | null>(null)
  const [diagnosis, setDiagnosis] = useState<ReturnType<typeof generateDiagnosis> | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))
    fetchDiagnosisData()
  }, [])

  const fetchDiagnosisData = async () => {
    setLoading(true)
    try {
      // 模拟从API获取数据，实际应该从后端获取
      const res = await apiClient.get<{ profile: any }>('/users/profile')
      
      // 生成五维数据（实际应该从后端计算）
      const data: DiagnosisData = {
        skillScore: (res.data?.profile?.avgTechnicalLevel || 3) * 20 + Math.floor(Math.random() * 10),
        fitnessScore: 65 + Math.floor(Math.random() * 25),
        diligenceScore: res.data?.profile?.participationRate || 70 + Math.floor(Math.random() * 20),
        winRate: 45 + Math.floor(Math.random() * 40),
        growthScore: 55 + Math.floor(Math.random() * 35),
      }
      
      setDiagnosisData(data)
      setDiagnosis(generateDiagnosis(data))
    } catch (error) {
      console.error('Failed to fetch diagnosis data:', error)
      // 使用默认数据
      const defaultData: DiagnosisData = {
        skillScore: 72,
        fitnessScore: 68,
        diligenceScore: 85,
        winRate: 58,
        growthScore: 76,
      }
      setDiagnosisData(defaultData)
      setDiagnosis(generateDiagnosis(defaultData))
    } finally {
      setLoading(false)
    }
  }

  const regenerate = async () => {
    setGenerating(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    await fetchDiagnosisData()
    setGenerating(false)
  }

  if (loading || !diagnosis || !diagnosisData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <p className="text-gray-600">AI 正在分析你的学习数据...</p>
        </div>
      </div>
    )
  }

  const radarData = diagnosis.dimensions.map(d => ({
    subject: d.name,
    value: d.score,
    fullMark: 100
  }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pb-8 overflow-y-auto">
      {/* 顶部导航 */}
      <div className="bg-white/80 backdrop-blur border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => router.back()} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-gray-800 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
            AI 个人诊断书
          </h1>
          <button onClick={regenerate} disabled={generating} className="p-2 -mr-2">
            <RefreshCw className={`w-5 h-5 text-purple-600 ${generating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="px-4 py-6 space-y-5">
        {/* 诊断报告头部 */}
        <div className={`bg-gradient-to-r ${diagnosis.gradeColor} rounded-3xl p-6 text-white shadow-xl`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm mb-1">综合评级</p>
              <div className="flex items-center">
                <span className="text-4xl font-bold">{diagnosis.overallGrade}</span>
                <span className="text-5xl ml-3">{diagnosis.gradeEmoji}</span>
              </div>
              <p className="text-white/90 text-sm mt-2">综合得分 {diagnosis.avgScore} 分</p>
            </div>
            <div className="text-right">
              <p className="text-white/80 text-xs">诊断时间</p>
              <p className="text-white text-sm font-medium">{new Date().toLocaleDateString('zh-CN')}</p>
              <p className="text-white/80 text-xs mt-2">学员</p>
              <p className="text-white text-sm font-medium">{user?.name || '同学'}</p>
            </div>
          </div>
        </div>

        {/* 五维雷达图 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-2 flex items-center">
            <Target className="w-5 h-5 mr-2 text-purple-500" />
            五维能力分析
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Radar name="能力值" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          
          {/* 五维数值 */}
          <div className="grid grid-cols-5 gap-2 mt-4">
            {diagnosis.dimensions.map((dim, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl mb-1">{dim.icon}</div>
                <p className="text-xs text-gray-500">{dim.name}</p>
                <p className={`text-lg font-bold ${
                  dim.score >= 80 ? 'text-green-600' : 
                  dim.score >= 60 ? 'text-blue-600' : 'text-orange-600'
                }`}>{dim.score}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 优势与短板 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-100">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mr-2">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-green-800">最强项</span>
            </div>
            <div className="text-center py-2">
              <span className="text-3xl">{diagnosis.strongest.icon}</span>
              <p className="font-bold text-green-700 mt-1">{diagnosis.strongest.name}</p>
              <p className="text-2xl font-bold text-green-600">{diagnosis.strongest.score}分</p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-4 border border-orange-100">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center mr-2">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-orange-800">待提升</span>
            </div>
            <div className="text-center py-2">
              <span className="text-3xl">{diagnosis.weakest.icon}</span>
              <p className="font-bold text-orange-700 mt-1">{diagnosis.weakest.name}</p>
              <p className="text-2xl font-bold text-orange-600">{diagnosis.weakest.score}分</p>
            </div>
          </div>
        </div>

        {/* AI 诊断评语 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-500" />
            AI 诊断评语
          </h3>
          <div className="space-y-3">
            {diagnosis.comments.map((comment, i) => (
              <div key={i} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-600 text-xs font-bold">{i + 1}</span>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 训练建议 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center">
            <Heart className="w-5 h-5 mr-2 text-pink-500" />
            个性化训练建议
          </h3>
          <div className="space-y-3">
            {diagnosis.suggestions.map((suggestion, i) => (
              <div key={i} className={`p-4 rounded-xl border ${
                suggestion.priority === 'high' ? 'bg-red-50 border-red-200' :
                suggestion.priority === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                'bg-green-50 border-green-200'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">{suggestion.title}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    suggestion.priority === 'high' ? 'bg-red-200 text-red-700' :
                    suggestion.priority === 'medium' ? 'bg-yellow-200 text-yellow-700' :
                    'bg-green-200 text-green-700'
                  }`}>
                    {suggestion.priority === 'high' ? '重点' : suggestion.priority === 'medium' ? '建议' : '保持'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm">{suggestion.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 底部操作 */}
        <div className="flex space-x-3">
          <button className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-medium flex items-center justify-center shadow-lg">
            <Download className="w-5 h-5 mr-2" />
            保存报告
          </button>
          <button className="flex-1 py-3 bg-white text-purple-600 border border-purple-200 rounded-xl font-medium flex items-center justify-center">
            <Share2 className="w-5 h-5 mr-2" />
            分享给老师
          </button>
        </div>

        {/* 免责声明 */}
        <p className="text-center text-xs text-gray-400 mt-4">
          本诊断报告由 AI 根据学习数据自动生成，仅供参考
        </p>
      </div>
    </div>
  )
}
