'use client'

import { Card, Button } from '@/lib/shared-ui'
import { Trophy, TrendingUp, Star, Award } from 'lucide-react'
import type { AssessmentResult, Achievement } from '@/lib/shared-types'

interface SummaryViewProps {
  content: {
    title: string
    preAssessmentResult: AssessmentResult
    postAssessmentResult: AssessmentResult
    keyLearnings: string[]
    achievementsUnlocked: Achievement[]
    pointsEarned: number
    nextLevelUnlocked: boolean
  }
  onComplete: () => void
}

/**
 * SummaryView Component - Sixth stage of BOPPPS model
 * Shows achievement summary and learning outcomes
 */
export function SummaryView({ content, onComplete }: SummaryViewProps) {
  const improvement = content.postAssessmentResult.score - content.preAssessmentResult.score
  const improvementPercentage = ((improvement / content.preAssessmentResult.totalQuestions) * 100).toFixed(1)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Trophy className="w-8 h-8 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">总结 Summary</h2>
        </div>

        <div className="space-y-6">
          {/* Congratulations */}
          <div className="text-center py-6">
            <h3 className="text-3xl font-bold text-gray-900 mb-2">🎉 恭喜完成本关！</h3>
            <p className="text-gray-600">{content.title}</p>
          </div>

          {/* Performance comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-blue-50 border-blue-200">
              <div className="text-center">
                <p className="text-sm text-blue-600 mb-1">前测成绩</p>
                <p className="text-3xl font-bold text-blue-900">
                  {content.preAssessmentResult.score}
                </p>
                <p className="text-sm text-blue-600">
                  {content.preAssessmentResult.correctAnswers} / {content.preAssessmentResult.totalQuestions} 题
                </p>
              </div>
            </Card>

            <Card className="bg-green-50 border-green-200">
              <div className="text-center">
                <p className="text-sm text-green-600 mb-1">后测成绩</p>
                <p className="text-3xl font-bold text-green-900">
                  {content.postAssessmentResult.score}
                </p>
                <p className="text-sm text-green-600">
                  {content.postAssessmentResult.correctAnswers} / {content.postAssessmentResult.totalQuestions} 题
                </p>
              </div>
            </Card>

            <Card className="bg-purple-50 border-purple-200">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                  <p className="text-sm text-purple-600">进步幅度</p>
                </div>
                <p className="text-3xl font-bold text-purple-900">
                  {improvement > 0 ? '+' : ''}{improvement}
                </p>
                <p className="text-sm text-purple-600">
                  提升 {improvementPercentage}%
                </p>
              </div>
            </Card>
          </div>

          {/* Points earned */}
          <Card className="bg-yellow-50 border-yellow-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Star className="w-8 h-8 text-yellow-600" />
                <div>
                  <p className="font-semibold text-gray-900">获得积分</p>
                  <p className="text-sm text-gray-600">本关学习奖励</p>
                </div>
              </div>
              <p className="text-3xl font-bold text-yellow-600">+{content.pointsEarned}</p>
            </div>
          </Card>

          {/* Achievements unlocked */}
          {content.achievementsUnlocked.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold mb-3 flex items-center space-x-2">
                <Award className="w-5 h-5 text-purple-500" />
                <span>解锁成就</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {content.achievementsUnlocked.map((achievement) => (
                  <Card
                    key={achievement.id}
                    className={`border-2 ${
                      achievement.rarity === 'legendary'
                        ? 'border-yellow-400 bg-yellow-50'
                        : achievement.rarity === 'epic'
                        ? 'border-purple-400 bg-purple-50'
                        : achievement.rarity === 'rare'
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-300 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-3xl">{achievement.iconUrl || '🏆'}</div>
                      <div>
                        <p className="font-semibold text-gray-900">{achievement.title}</p>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Key learnings */}
          <div>
            <h4 className="text-lg font-semibold mb-3">关键要点</h4>
            <Card className="bg-gray-50">
              <ul className="space-y-2">
                {content.keyLearnings.map((learning, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span className="text-gray-700">{learning}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Next level notification */}
          {content.nextLevelUnlocked && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg p-6 text-center">
              <p className="text-xl font-bold mb-2">🎊 新关卡已解锁！</p>
              <p className="text-blue-100">继续挑战下一关，提升你的技能</p>
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onComplete} size="lg">
          {content.nextLevelUnlocked ? '前往下一关' : '返回关卡列表'}
        </Button>
      </div>
    </div>
  )
}
