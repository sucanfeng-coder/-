'use client'

import { 
  Target, 
  Clock, 
  TrendingUp, 
  PlayCircle, 
  CheckCircle2,
  Award,
  Dumbbell,
  Calendar
} from 'lucide-react'
import { TrainingPrescription as TrainingPrescriptionType, Exercise } from '@/lib/shared-types/ai-coach'

export interface TrainingPrescriptionProps {
  prescription: TrainingPrescriptionType
  className?: string
}

/**
 * TrainingPrescription Component
 * Displays personalized training prescription with exercises,
 * focus areas, and duration
 * 
 * Requirements: 2.4
 */
export function TrainingPrescription({ prescription, className = '' }: TrainingPrescriptionProps) {
  
  const getDifficultyColor = (difficulty: TrainingPrescriptionType['difficulty']): string => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700'
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700'
      case 'advanced':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getDifficultyLabel = (difficulty: TrainingPrescriptionType['difficulty']): string => {
    const labels: Record<TrainingPrescriptionType['difficulty'], string> = {
      beginner: '初级',
      intermediate: '中级',
      advanced: '高级'
    }
    return labels[difficulty] || difficulty
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-2 flex items-center">
              <Dumbbell className="w-6 h-6 mr-2 text-blue-600" />
              个性化训练方案
            </h3>
            <p className="text-sm text-gray-600 flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              生成时间: {new Date(prescription.generatedAt).toLocaleString('zh-CN')}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(prescription.difficulty)}`}>
              {getDifficultyLabel(prescription.difficulty)}
            </span>
            <span className="flex items-center text-sm text-gray-600 bg-white px-3 py-1 rounded-full">
              <Clock className="w-4 h-4 mr-1" />
              {prescription.duration}
            </span>
          </div>
        </div>

        {/* Focus Areas */}
        {prescription.focusAreas.length > 0 && (
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-semibold text-gray-800 mb-3 flex items-center text-sm">
              <Target className="w-4 h-4 mr-2 text-orange-500" />
              重点训练领域
            </h4>
            <div className="flex flex-wrap gap-2">
              {prescription.focusAreas.map((area, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-200"
                >
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Exercises Section */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="font-bold text-gray-800 flex items-center mb-4">
          <Award className="w-5 h-5 mr-2 text-purple-600" />
          训练动作
          <span className="ml-2 text-sm text-gray-500 font-normal">
            ({prescription.exercises.length} 个动作)
          </span>
        </h3>

        <div className="space-y-4">
          {prescription.exercises.map((exercise, index) => (
            <ExerciseCard key={index} exercise={exercise} index={index} />
          ))}
        </div>
      </div>
    </div>
  )
}

interface ExerciseCardProps {
  exercise: Exercise
  index: number
}

function ExerciseCard({ exercise, index }: ExerciseCardProps) {
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-5 border border-gray-200 hover:shadow-md transition-shadow">
      {/* Exercise Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start flex-1">
          <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold text-sm mr-3 flex-shrink-0">
            {index + 1}
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-gray-800 text-lg mb-1">{exercise.name}</h4>
            <p className="text-sm text-gray-600">{exercise.description}</p>
          </div>
        </div>
        {exercise.videoUrl && (
          <button
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium ml-3"
            onClick={() => window.open(exercise.videoUrl, '_blank')}
          >
            <PlayCircle className="w-4 h-4" />
            观看视频
          </button>
        )}
      </div>

      {/* Exercise Details */}
      <div className="flex items-center gap-4 mb-3 text-sm">
        <span className="flex items-center text-gray-600">
          <Clock className="w-4 h-4 mr-1 text-blue-600" />
          <span className="font-medium">{exercise.duration}</span> 分钟
        </span>
        {exercise.repetitions && (
          <span className="flex items-center text-gray-600">
            <TrendingUp className="w-4 h-4 mr-1 text-green-600" />
            <span className="font-medium">{exercise.repetitions}</span> 次
          </span>
        )}
      </div>

      {/* Focus Points */}
      {exercise.focusPoints.length > 0 && (
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <h5 className="font-medium text-gray-700 mb-2 flex items-center text-sm">
            <CheckCircle2 className="w-4 h-4 mr-1 text-green-600" />
            训练要点
          </h5>
          <ul className="space-y-1.5">
            {exercise.focusPoints.map((point, pointIndex) => (
              <li key={pointIndex} className="flex items-start text-sm text-gray-600">
                <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default TrainingPrescription
