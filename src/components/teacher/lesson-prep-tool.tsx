'use client'

import { useState } from 'react'
import { 
  BookOpen, 
  Clock, 
  Target, 
  Lightbulb, 
  FileText, 
  Video, 
  CheckCircle,
  AlertCircle,
  Loader2,
  Plus,
  Download,
  Share2
} from 'lucide-react'
import { apiClient } from '@/lib/api'
import type { LessonPlan, LessonActivity, TeachingResource } from '@/lib/shared-types/teaching-cockpit'

interface LessonPrepToolProps {
  classId: string
  className?: string
}

interface LessonPrepRequest {
  classId: string
  topicId: string
  duration: number
  classLevel?: string
  learningObjectives?: string[]
}

export function LessonPrepTool({ classId, className = '' }: LessonPrepToolProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null)
  
  // Form state
  const [topicId, setTopicId] = useState('')
  const [duration, setDuration] = useState(45)
  const [classLevel, setClassLevel] = useState('beginner')
  const [customObjectives, setCustomObjectives] = useState<string[]>([])
  const [newObjective, setNewObjective] = useState('')

  const handleGeneratePlan = async () => {
    if (!topicId.trim()) {
      setError('Please enter a topic')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const request: LessonPrepRequest = {
        classId,
        topicId: topicId.trim(),
        duration,
        classLevel,
        learningObjectives: customObjectives.length > 0 ? customObjectives : undefined
      }
      
      const response = await apiClient.post<LessonPlan>('/teaching-cockpit/lesson-prep', request)
      
      if (response.success && response.data) {
        setLessonPlan(response.data)
      } else {
        setError('Failed to generate lesson plan')
      }
    } catch (err: any) {
      console.error('Failed to generate lesson plan:', err)
      setError(err.message || 'Failed to generate lesson plan')
    } finally {
      setLoading(false)
    }
  }

  const handleAddObjective = () => {
    if (newObjective.trim() && !customObjectives.includes(newObjective.trim())) {
      setCustomObjectives([...customObjectives, newObjective.trim()])
      setNewObjective('')
    }
  }

  const handleRemoveObjective = (index: number) => {
    setCustomObjectives(customObjectives.filter((_, i) => i !== index))
  }

  const handleReset = () => {
    setTopicId('')
    setDuration(45)
    setClassLevel('beginner')
    setCustomObjectives([])
    setNewObjective('')
    setLessonPlan(null)
    setError(null)
  }

  const handleExport = () => {
    if (!lessonPlan) return
    
    // Create a simple text export of the lesson plan
    const exportText = `
LESSON PLAN
===========

Topic: ${topicId}
Duration: ${lessonPlan.duration} minutes
Class Level: ${classLevel}

LEARNING OBJECTIVES
-------------------
${lessonPlan.objectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}

ACTIVITIES
----------
${lessonPlan.activities.map((activity, i) => `
${i + 1}. ${activity.name} (${activity.duration} min)
   ${activity.description}
   Materials: ${activity.materials.join(', ') || 'None'}
`).join('\n')}

RESOURCES
---------
${lessonPlan.resources.map((resource, i) => `
${i + 1}. ${resource.title} (${resource.type})
   ${resource.description}
   URL: ${resource.url}
`).join('\n')}

ASSESSMENT SUGGESTIONS
----------------------
${lessonPlan.assessmentSuggestions.map((suggestion, i) => `${i + 1}. ${suggestion}`).join('\n')}
    `.trim()

    // Create and download the file
    const blob = new Blob([exportText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lesson-plan-${topicId.replace(/\s+/g, '-').toLowerCase()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-indigo-600" />
              Lesson Preparation Tool
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Generate comprehensive lesson plans with activities and resources
            </p>
          </div>
          {lessonPlan && (
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              New Plan
            </button>
          )}
        </div>

        {/* Input Form */}
        {!lessonPlan && (
          <div className="space-y-4">
            {/* Topic Input */}
            <div>
              <label htmlFor="topic-input" className="block text-sm font-medium text-gray-700 mb-2">
                Topic / Lesson Title *
              </label>
              <input
                id="topic-input"
                type="text"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                placeholder="e.g., Badminton Forehand Technique"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Duration and Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration-select" className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes) *
                </label>
                <select
                  id="duration-select"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                  <option value={120}>120 minutes</option>
                </select>
              </div>

              <div>
                <label htmlFor="level-select" className="block text-sm font-medium text-gray-700 mb-2">
                  Class Level
                </label>
                <select
                  id="level-select"
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>

            {/* Custom Learning Objectives */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Learning Objectives (Optional)
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddObjective()}
                  placeholder="Add a learning objective..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button
                  onClick={handleAddObjective}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
              {customObjectives.length > 0 && (
                <div className="space-y-2">
                  {customObjectives.map((objective, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-indigo-50 rounded-lg border border-indigo-200"
                    >
                      <span className="text-sm text-gray-700">{objective}</span>
                      <button
                        onClick={() => handleRemoveObjective(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGeneratePlan}
              disabled={loading || !topicId.trim()}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Lesson Plan...
                </>
              ) : (
                <>
                  <Lightbulb className="w-5 h-5" />
                  Generate Lesson Plan
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Generated Lesson Plan */}
      {lessonPlan && (
        <div className="space-y-6">
          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export Plan
            </button>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>

          {/* Learning Objectives */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              Learning Objectives
            </h3>
            {lessonPlan.objectives.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Target className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No objectives generated yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {lessonPlan.objectives.map((objective, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200"
                  >
                    <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{objective}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lesson Activities */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Lesson Activities ({lessonPlan.duration} minutes total)
            </h3>
            {lessonPlan.activities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No activities generated yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {lessonPlan.activities.map((activity, index) => (
                  <ActivityCard key={index} activity={activity} index={index} />
                ))}
              </div>
            )}
          </div>

          {/* Teaching Resources */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Recommended Resources
            </h3>
            {lessonPlan.resources.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No resources available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lessonPlan.resources.map((resource, index) => (
                  <ResourceCard key={index} resource={resource} />
                ))}
              </div>
            )}
          </div>

          {/* Assessment Suggestions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-600" />
              Assessment Suggestions
            </h3>
            {lessonPlan.assessmentSuggestions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Lightbulb className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No assessment suggestions available</p>
              </div>
            ) : (
              <div className="space-y-2">
                {lessonPlan.assessmentSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                  >
                    <span className="text-yellow-600 font-bold">{index + 1}.</span>
                    <span className="text-sm text-gray-700">{suggestion}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Activity Card Component
interface ActivityCardProps {
  activity: LessonActivity
  index: number
}

function ActivityCard({ activity, index }: ActivityCardProps) {
  return (
    <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
            {index + 1}
          </div>
          <h4 className="font-semibold text-gray-800">{activity.name}</h4>
        </div>
        <div className="flex items-center gap-1 text-blue-600 text-sm font-medium">
          <Clock className="w-4 h-4" />
          {activity.duration} min
        </div>
      </div>
      <p className="text-sm text-gray-700 mb-3 ml-10">{activity.description}</p>
      {activity.materials.length > 0 && (
        <div className="ml-10">
          <p className="text-xs font-medium text-gray-600 mb-1">Materials needed:</p>
          <div className="flex flex-wrap gap-2">
            {activity.materials.map((material, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-white text-xs text-gray-700 rounded-full border border-blue-300"
              >
                {material}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Resource Card Component
interface ResourceCardProps {
  resource: TeachingResource
}

function ResourceCard({ resource }: ResourceCardProps) {
  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-red-600" />
      case 'document':
        return <FileText className="w-5 h-5 text-blue-600" />
      case 'presentation':
        return <FileText className="w-5 h-5 text-orange-600" />
      case 'exercise':
        return <Target className="w-5 h-5 text-green-600" />
      default:
        return <FileText className="w-5 h-5 text-gray-600" />
    }
  }

  const getResourceColor = (type: string) => {
    switch (type) {
      case 'video':
        return 'bg-red-50 border-red-200'
      case 'document':
        return 'bg-blue-50 border-blue-200'
      case 'presentation':
        return 'bg-orange-50 border-orange-200'
      case 'exercise':
        return 'bg-green-50 border-green-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className={`p-4 rounded-xl border ${getResourceColor(resource.type)}`}>
      <div className="flex items-start gap-3 mb-2">
        {getResourceIcon(resource.type)}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-800 text-sm truncate">{resource.title}</h4>
          <p className="text-xs text-gray-500 capitalize">{resource.type}</p>
        </div>
      </div>
      <p className="text-xs text-gray-600 mb-3">{resource.description}</p>
      {resource.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {resource.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 bg-white text-xs text-gray-600 rounded-full border border-gray-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
      >
        View Resource →
      </a>
    </div>
  )
}

export default LessonPrepTool
