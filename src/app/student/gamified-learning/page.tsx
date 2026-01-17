'use client'

import { useState, useEffect } from 'react'
import { Card, Button } from '@/lib/shared-ui'
import { Trophy, Star, Lock, ArrowLeft } from 'lucide-react'
import { useGamifiedLearning } from '@/hooks/use-gamified-learning'
import { AchievementNotificationManager } from '@/components/student/achievement-notification'
import { 
  BridgeIn, 
  ObjectiveDisplay, 
  PreAssessment, 
  ParticipatoryLearning,
  PostAssessment,
  SummaryView 
} from '@/components/student/boppps'
import type { 
  LearningProgress, 
  LevelDetails, 
  LevelSession,
  AssessmentResult,
  Achievement,
  BOPPPSStageType
} from '@/lib/shared-types'

type ViewMode = 'list' | 'level'

export default function GamifiedLearningPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [progress, setProgress] = useState<LearningProgress | null>(null)
  const [currentLevel, setCurrentLevel] = useState<LevelDetails | null>(null)
  const [session, setSession] = useState<LevelSession | null>(null)
  const [currentStageIndex, setCurrentStageIndex] = useState(0)
  const [preAssessmentResult, setPreAssessmentResult] = useState<AssessmentResult | null>(null)
  const [postAssessmentResult, setPostAssessmentResult] = useState<AssessmentResult | null>(null)
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([])
  
  const { 
    loading, 
    error, 
    getProgress, 
    getLevelDetails, 
    startLevel,
    completeStage,
    submitAssessment,
    completeLevel
  } = useGamifiedLearning()

  // Mock student ID - in real app, get from auth context
  const studentId = 'student-1'

  // Load progress on mount
  useEffect(() => {
    loadProgress()
  }, [])

  const loadProgress = async () => {
    const data = await getProgress(studentId)
    if (data) {
      setProgress(data)
    }
  }

  const handleStartLevel = async (levelId: string) => {
    const levelDetails = await getLevelDetails(levelId)
    if (!levelDetails) return

    const levelSession = await startLevel(studentId, levelId)
    if (!levelSession) return

    setCurrentLevel(levelDetails)
    setSession(levelSession)
    setCurrentStageIndex(0)
    setPreAssessmentResult(null)
    setPostAssessmentResult(null)
    setViewMode('level')
  }

  const handleStageComplete = async (stageData?: any) => {
    if (!session || !currentLevel) return

    const currentStage = currentLevel.stages[currentStageIndex]
    
    // Complete the stage
    const success = await completeStage(session.id, currentStage.type, stageData || {})
    if (!success) return

    // Move to next stage
    if (currentStageIndex < currentLevel.stages.length - 1) {
      setCurrentStageIndex(prev => prev + 1)
    }
  }

  const handlePreAssessmentSubmit = async (answers: Record<string, number>) => {
    if (!session) return

    const result = await submitAssessment(session.id, 'pre', answers)
    if (result) {
      setPreAssessmentResult(result)
      handleStageComplete(answers)
    }
  }

  const handlePostAssessmentSubmit = async (answers: Record<string, number>) => {
    if (!session) return

    const result = await submitAssessment(session.id, 'post', answers)
    if (result) {
      setPostAssessmentResult(result)
      handleStageComplete(answers)
    }
  }

  const handleLevelComplete = async () => {
    if (!session) return

    const completion = await completeLevel(session.id)
    if (completion) {
      // Add new achievements to notification queue
      if (completion.achievementsUnlocked.length > 0) {
        setNewAchievements(prev => [...prev, ...completion.achievementsUnlocked])
      }
      
      // Reload progress
      await loadProgress()
      
      // Return to level list
      setViewMode('list')
      setCurrentLevel(null)
      setSession(null)
    }
  }

  const handleBackToList = () => {
    setViewMode('list')
    setCurrentLevel(null)
    setSession(null)
    setCurrentStageIndex(0)
  }

  const renderStage = () => {
    if (!currentLevel || !session) return null

    const stage = currentLevel.stages[currentStageIndex]

    switch (stage.type) {
      case 'bridge-in':
        return (
          <BridgeIn
            content={stage.content}
            onComplete={() => handleStageComplete()}
          />
        )
      
      case 'objective':
        return (
          <ObjectiveDisplay
            content={stage.content}
            onComplete={() => handleStageComplete()}
          />
        )
      
      case 'pre-assessment':
        return (
          <PreAssessment
            content={stage.content}
            onComplete={handlePreAssessmentSubmit}
          />
        )
      
      case 'participatory':
        return (
          <ParticipatoryLearning
            content={stage.content}
            onComplete={() => handleStageComplete()}
          />
        )
      
      case 'post-assessment':
        return (
          <PostAssessment
            content={stage.content}
            onComplete={handlePostAssessmentSubmit}
          />
        )
      
      case 'summary':
        if (!preAssessmentResult || !postAssessmentResult) return null
        return (
          <SummaryView
            content={{
              title: currentLevel.title,
              preAssessmentResult,
              postAssessmentResult,
              keyLearnings: currentLevel.learningObjectives,
              achievementsUnlocked: [],
              pointsEarned: 100,
              nextLevelUnlocked: true
            }}
            onComplete={handleLevelComplete}
          />
        )
      
      default:
        return <div>Unknown stage type</div>
    }
  }

  if (viewMode === 'level') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={handleBackToList}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回关卡列表
          </Button>

          {/* Stage progress indicator */}
          {currentLevel && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold">{currentLevel.title}</h2>
                <span className="text-sm text-gray-600">
                  阶段 {currentStageIndex + 1} / {currentLevel.stages.length}
                </span>
              </div>
              <div className="flex space-x-2">
                {currentLevel.stages.map((_, index) => (
                  <div
                    key={index}
                    className={`flex-1 h-2 rounded-full ${
                      index < currentStageIndex
                        ? 'bg-green-500'
                        : index === currentStageIndex
                        ? 'bg-blue-500'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Current stage */}
          {loading ? (
            <Card className="p-12 text-center">
              <div className="loading-spinner w-12 h-12 mx-auto mb-4" />
              <p className="text-gray-600">加载中...</p>
            </Card>
          ) : error ? (
            <Card className="p-12 text-center">
              <p className="text-red-600">{error}</p>
            </Card>
          ) : (
            renderStage()
          )}
        </div>

        {/* Achievement notifications */}
        <AchievementNotificationManager
          achievements={newAchievements}
          onDismiss={(id) => setNewAchievements(prev => prev.filter(a => a.id !== id))}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">游戏闯关</h1>
          <p className="text-gray-600">通过 BOPPPS 教学模式,系统化学习羽毛球技能</p>
        </div>

        {/* Progress Overview */}
        {progress && (
          <Card className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-1">学习进度</h3>
                <p className="text-gray-600">
                  已完成 {progress.completedLevels.length} / {progress.availableLevels.length} 关
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-1" />
                  <p className="text-sm text-gray-600">{progress.totalPoints} 积分</p>
                </div>
                <div className="text-center">
                  <Star className="w-8 h-8 text-blue-500 mx-auto mb-1" />
                  <p className="text-sm text-gray-600">{progress.achievements.length} 成就</p>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Level List */}
        {loading && !progress ? (
          <Card className="p-12 text-center">
            <div className="loading-spinner w-12 h-12 mx-auto mb-4" />
            <p className="text-gray-600">加载关卡中...</p>
          </Card>
        ) : error ? (
          <Card className="p-12 text-center">
            <p className="text-red-600">{error}</p>
            <Button onClick={loadProgress} className="mt-4">
              重试
            </Button>
          </Card>
        ) : progress ? (
          <div className="grid gap-4">
            {progress.availableLevels.map((levelNum) => {
              const isCompleted = progress.completedLevels.includes(levelNum)
              const isUnlocked = levelNum <= progress.currentLevel + 1
              
              return (
                <Card key={levelNum} className="hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${
                        isUnlocked ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {isUnlocked ? levelNum : <Lock className="w-6 h-6" />}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">第 {levelNum} 关</h3>
                        <p className="text-gray-600">
                          {isCompleted ? '已完成' : isUnlocked ? '可以开始' : '未解锁'}
                        </p>
                      </div>
                    </div>
                    <Button 
                      disabled={!isUnlocked || loading}
                      onClick={() => handleStartLevel(`level-${levelNum}`)}
                    >
                      {isCompleted ? '重新学习' : '开始学习'}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : null}
      </div>

      {/* Achievement notifications */}
      <AchievementNotificationManager
        achievements={newAchievements}
        onDismiss={(id) => setNewAchievements(prev => prev.filter(a => a.id !== id))}
      />
    </div>
  )
}
