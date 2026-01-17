/**
 * 训练中心 (原AI私教页面)
 * 极简苹果风重构版
 */

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Upload,
  Dumbbell,
  History,
  ChevronRight,
  BookOpen,
  Compass,
  User,
  Camera,
  Video
} from 'lucide-react'
import { useAICoach } from '@/hooks/use-ai-coach'
import { AnalysisResults } from '@/components/student/analysis-results'
import { HistoryViewer } from '@/components/student/history-viewer'
import { MovementAnalysis } from '@/lib/shared-types/ai-coach'

type TabType = 'analysis' | 'history'

export default function AICoachPage() {
  const [activeTab, setActiveTab] = useState<TabType>('analysis')
  const [studentId] = useState('student-123')
  const [currentAnalysis, setCurrentAnalysis] = useState<MovementAnalysis | null>(null)
  const [history, setHistory] = useState<MovementAnalysis[]>([])

  const {
    analyzeVideo,
    videoAnalysisLoading,
    analyzeImage,
    imageAnalysisLoading,
    getHistory,
    historyLoading,
  } = useAICoach()

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    const result = await getHistory(studentId)
    if (result) setHistory(result)
  }

  const handleVideoUpload = async (file: File) => {
    const result = await analyzeVideo(file, studentId)
    if (result) {
      setCurrentAnalysis(result)
      await loadHistory()
    }
  }

  const handleImageUpload = async (file: File) => {
    const result = await analyzeImage(file, studentId)
    if (result) {
      const analysis: MovementAnalysis = {
        id: result.id,
        studentId: result.studentId,
        videoUrl: result.imageUrl,
        timestamp: result.timestamp,
        issues: [],
        overallScore: 85,
        recommendations: result.recommendations,
      }
      setCurrentAnalysis(analysis)
      await loadHistory()
    }
  }

  const handleSelectHistoryItem = (analysis: MovementAnalysis) => {
    setCurrentAnalysis(analysis)
    setActiveTab('analysis')
  }

  // 底部Tab配置
  const bottomTabs = [
    { id: 'learn', icon: BookOpen, label: '学习', href: '/student' },
    { id: 'train', icon: Dumbbell, label: '训练', href: '/student/ai-coach' },
    { id: 'discover', icon: Compass, label: '发现', href: '/student/leaderboard' },
    { id: 'profile', icon: User, label: '我的', href: '/student/profile' },
  ]

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="content-wrapper py-4">
          <h1 className="text-xl font-bold text-gray-900">训练中心</h1>
        </div>
      </header>

      {/* 主内容 */}
      <main className="content-wrapper py-6 space-y-8">
        {/* 页面标题 */}
        <div>
          <h2 className="page-title">AI 动作分析</h2>
          <p className="text-muted mt-1">上传视频或图片，获取专业动作反馈</p>
        </div>

        {/* Segment Control */}
        <div className="segment-control">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`segment-item ${activeTab === 'analysis' ? 'active' : ''}`}
          >
            动作分析
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`segment-item ${activeTab === 'history' ? 'active' : ''}`}
          >
            历史记录
          </button>
        </div>

        {/* 分析上传区 */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {/* 上传卡片 */}
            <div className="grid grid-cols-2 gap-4">
              {/* 视频上传 */}
              <label className="card-interactive cursor-pointer block text-center">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
                  className="hidden"
                  disabled={videoAnalysisLoading}
                />
                {videoAnalysisLoading ? (
                  <div className="spinner mx-auto mb-3" />
                ) : (
                  <Video className="w-8 h-8 text-primary-500 mx-auto mb-3" />
                )}
                <h4 className="font-medium text-gray-900">上传视频</h4>
                <p className="text-xs text-gray-500 mt-1">完整动作分析</p>
              </label>

              {/* 图片上传 */}
              <label className="card-interactive cursor-pointer block text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                  className="hidden"
                  disabled={imageAnalysisLoading}
                />
                {imageAnalysisLoading ? (
                  <div className="spinner mx-auto mb-3" />
                ) : (
                  <Camera className="w-8 h-8 text-primary-500 mx-auto mb-3" />
                )}
                <h4 className="font-medium text-gray-900">上传图片</h4>
                <p className="text-xs text-gray-500 mt-1">姿势快速检测</p>
              </label>
            </div>

            {/* 分析结果 */}
            {currentAnalysis && (
              <div className="animate-slide-up">
                <AnalysisResults analysis={currentAnalysis} />
              </div>
            )}

            {/* 今日推荐练习入口 */}
            <Link href="/student/recommend" className="card-interactive block">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
                    <Dumbbell className="w-6 h-6 text-primary-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">今日推荐练习</h4>
                    <p className="text-xs text-gray-500">个性化训练方案</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </div>
            </Link>
          </div>
        )}

        {/* 历史记录 */}
        {activeTab === 'history' && (
          <div>
            {historyLoading ? (
              <div className="py-12 text-center">
                <div className="spinner mx-auto mb-3" />
                <p className="text-muted">加载中...</p>
              </div>
            ) : history.length > 0 ? (
              <HistoryViewer
                analyses={history}
                onSelectAnalysis={handleSelectHistoryItem}
              />
            ) : (
              <div className="py-12 text-center">
                <History className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-500">暂无分析记录</p>
                <p className="text-xs text-gray-400 mt-1">上传视频开始您的第一次分析</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 底部Tab导航 */}
      <nav className="bottom-nav">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {bottomTabs.map((tab) => {
            const isActive = tab.id === 'train'
            const Icon = tab.icon
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-6 h-6" strokeWidth={isActive ? 2 : 1.5} />
                <span className={`text-xs ${isActive ? 'font-medium' : ''}`}>
                  {tab.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
