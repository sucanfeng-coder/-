'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { AlertCircle, Users, Target, TrendingDown, RefreshCw, Activity, TrendingUp, BarChart3 } from 'lucide-react'
import { apiClient } from '@/lib/api'

// 类型定义
interface Mistake {
  id: string
  name: string
  category: string
  description: string
}

interface SkillDetail {
  avgMastery: number
  studentCount: number
  commonMistakes: Mistake[]
}

interface ClassHeatmapData {
  skills: string[]
  students: string[]
  data: number[][]
  weakSkills: string[]
  skillDetails: Record<string, SkillDetail>
}

interface StudentInfo {
  id: string
  name: string
}

// 热力图指标类型
export type HeatmapMetric = 'performance' | 'engagement' | 'progress'

interface ClassHeatmapProps {
  classId: string
  studentIds: string[]
  studentNames?: StudentInfo[]  // 可选的学生名字映射
  onSkillClick?: (skillName: string, detail: SkillDetail) => void
  onCellClick?: (studentId: string, skillName: string, value: number) => void  // 新增：单元格点击回调
  metric?: HeatmapMetric  // 新增：指标类型
  className?: string
}

// 获取热力图颜色
const getHeatmapColor = (value: number): string => {
  if (value >= 0.8) return 'bg-green-500'
  if (value >= 0.6) return 'bg-green-400'
  if (value >= 0.4) return 'bg-yellow-400'
  if (value >= 0.2) return 'bg-orange-400'
  return 'bg-red-400'
}

const getHeatmapTextColor = (value: number): string => {
  if (value >= 0.6) return 'text-white'
  return 'text-gray-800'
}

export function ClassHeatmap({
  classId,
  studentIds,
  studentNames,
  onSkillClick,
  onCellClick,
  metric = 'performance',  // 默认为性能指标
  className = ''
}: ClassHeatmapProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [heatmapData, setHeatmapData] = useState<ClassHeatmapData | null>(null)
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [selectedCell, setSelectedCell] = useState<{ studentId: string; skillName: string } | null>(null)
  const [currentMetric, setCurrentMetric] = useState<HeatmapMetric>(metric)

  // 创建学生 ID 到名字的映射
  const studentNameMap = useMemo(() => {
    const map: Record<string, string> = {}
    studentNames?.forEach(s => {
      map[s.id] = s.name
    })
    return map
  }, [studentNames])

  const fetchHeatmapData = useCallback(async () => {
    if (!classId || studentIds.length === 0) {
      setError('缺少班级或学生信息')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // 优先使用 teaching-cockpit API，如果失败则回退到 knowledge-graph API
      let res
      try {
        res = await apiClient.get<ClassHeatmapData>(
          `/teaching-cockpit/heatmap/${classId}?metric=${currentMetric}&studentIds=${studentIds.join(',')}`
        )
      } catch (teachingCockpitError) {
        console.warn('Teaching cockpit API failed, falling back to knowledge-graph API:', teachingCockpitError)
        res = await apiClient.get<ClassHeatmapData>(
          `/knowledge-graph/class-heatmap/${classId}?studentIds=${studentIds.join(',')}`
        )
      }
      
      if (res.success && res.data) {
        setHeatmapData(res.data)
      }
    } catch (err) {
      console.error('Failed to fetch heatmap data:', err)
      setError('获取班级热力图数据失败')
    } finally {
      setLoading(false)
    }
  }, [classId, studentIds, currentMetric])

  useEffect(() => {
    fetchHeatmapData()
  }, [fetchHeatmapData])

  const handleSkillClick = (skillName: string) => {
    setSelectedSkill(skillName === selectedSkill ? null : skillName)
    if (heatmapData?.skillDetails[skillName]) {
      onSkillClick?.(skillName, heatmapData.skillDetails[skillName])
    }
  }

  const handleCellClick = (studentId: string, skillName: string, value: number) => {
    setSelectedCell({ studentId, skillName })
    onCellClick?.(studentId, skillName, value)
  }

  const handleMetricChange = (newMetric: HeatmapMetric) => {
    setCurrentMetric(newMetric)
  }

  // 获取指标显示信息
  const getMetricInfo = (metric: HeatmapMetric) => {
    switch (metric) {
      case 'performance':
        return { label: '学习表现', icon: Target, color: 'blue' }
      case 'engagement':
        return { label: '参与度', icon: Activity, color: 'green' }
      case 'progress':
        return { label: '进步幅度', icon: TrendingUp, color: 'purple' }
    }
  }

  // 计算统计数据
  const stats = useMemo(() => {
    if (!heatmapData) return null
    
    const allValues = heatmapData.data.flat()
    const avgMastery = allValues.length > 0 
      ? allValues.reduce((a, b) => a + b, 0) / allValues.length 
      : 0
    
    return {
      totalSkills: heatmapData.skills.length,
      totalStudents: heatmapData.students.length,
      avgMastery: Math.round(avgMastery * 100),
      weakSkillCount: heatmapData.weakSkills.length
    }
  }, [heatmapData])

  if (loading) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-500 text-sm">加载热力图数据...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <p className="text-gray-700 mb-3">{error}</p>
            <button
              onClick={fetchHeatmapData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              重试
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!heatmapData || heatmapData.skills.length === 0) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-gray-500">
            <Target className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>暂无技能掌握数据</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>
      {/* 头部 */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 flex items-center">
            <Target className="w-5 h-5 mr-2 text-blue-500" />
            班级技能热力图
          </h3>
          <button
            onClick={fetchHeatmapData}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="刷新数据"
          >
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* 指标切换 */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 flex items-center">
            <BarChart3 className="w-4 h-4 mr-1" />
            查看指标：
          </span>
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            {(['performance', 'engagement', 'progress'] as HeatmapMetric[]).map((m) => {
              const info = getMetricInfo(m)
              const Icon = info.icon
              return (
                <button
                  key={m}
                  onClick={() => handleMetricChange(m)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center space-x-1 ${
                    currentMetric === m
                      ? `bg-${info.color}-500 text-white shadow-sm`
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{info.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-4 gap-3 p-4 border-b border-gray-100">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-blue-600">{stats.totalStudents}</p>
            <p className="text-xs text-gray-500 flex items-center justify-center">
              <Users className="w-3 h-3 mr-1" />学生数
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-green-600">{stats.totalSkills}</p>
            <p className="text-xs text-gray-500">技能数</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-purple-600">{stats.avgMastery}%</p>
            <p className="text-xs text-gray-500">平均掌握</p>
          </div>
          <div className="bg-red-50 rounded-lg p-3 text-center">
            <p className="text-xl font-bold text-red-600">{stats.weakSkillCount}</p>
            <p className="text-xs text-gray-500 flex items-center justify-center">
              <TrendingDown className="w-3 h-3 mr-1" />薄弱技能
            </p>
          </div>
        </div>
      )}

      {/* 热力图 */}
      <div className="p-4 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-2 text-left text-xs font-medium text-gray-500 sticky left-0 bg-white">
                学生 / 技能
              </th>
              {heatmapData.skills.map((skill, idx) => (
                <th
                  key={idx}
                  className={`p-2 text-center text-xs font-medium cursor-pointer transition-colors ${
                    heatmapData.weakSkills.includes(skill)
                      ? 'text-red-600 bg-red-50'
                      : selectedSkill === skill
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                  onClick={() => handleSkillClick(skill)}
                  title={`点击查看 ${skill} 详情`}
                >
                  <div className="writing-mode-vertical whitespace-nowrap transform -rotate-45 origin-left translate-x-4">
                    {skill}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
              {heatmapData.students.map((studentId, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-gray-50">
                <td className="p-2 text-sm text-gray-700 font-medium sticky left-0 bg-white border-r border-gray-100">
                  {studentNameMap[studentId] || `学生${rowIdx + 1}`}
                </td>
                {heatmapData.data[rowIdx]?.map((value, colIdx) => {
                  const skillName = heatmapData.skills[colIdx]
                  const isSelected = selectedCell?.studentId === studentId && selectedCell?.skillName === skillName
                  return (
                    <td
                      key={colIdx}
                      className={`p-1 text-center ${
                        selectedSkill === skillName ? 'ring-2 ring-blue-400' : ''
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded flex items-center justify-center text-xs font-medium cursor-pointer transition-all hover:scale-110 hover:shadow-md ${getHeatmapColor(value)} ${getHeatmapTextColor(value)} ${
                          isSelected ? 'ring-2 ring-offset-1 ring-blue-500 scale-110' : ''
                        }`}
                        title={`${studentNameMap[studentId] || studentId} - ${skillName}: ${Math.round(value * 100)}%`}
                        onClick={() => handleCellClick(studentId, skillName, value)}
                      >
                        {Math.round(value * 100)}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 薄弱技能提示 */}
      {heatmapData.weakSkills.length > 0 && (
        <div className="p-4 border-t border-gray-100 bg-red-50">
          <h4 className="font-medium text-red-800 mb-2 flex items-center text-sm">
            <TrendingDown className="w-4 h-4 mr-1" />
            需要重点关注的薄弱技能
          </h4>
          <div className="flex flex-wrap gap-2">
            {heatmapData.weakSkills.map((skill, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium cursor-pointer hover:bg-red-200"
                onClick={() => handleSkillClick(skill)}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 选中技能详情 */}
      {selectedSkill && heatmapData.skillDetails[selectedSkill] && (
        <div className="p-4 border-t border-gray-100 bg-blue-50">
          <h4 className="font-medium text-blue-800 mb-2">{selectedSkill} 详情</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">平均掌握度：</span>
              <span className="font-medium text-blue-700">
                {Math.round(heatmapData.skillDetails[selectedSkill].avgMastery * 100)}%
              </span>
            </div>
            <div>
              <span className="text-gray-600">学习人数：</span>
              <span className="font-medium text-blue-700">
                {heatmapData.skillDetails[selectedSkill].studentCount} 人
              </span>
            </div>
          </div>
          {heatmapData.skillDetails[selectedSkill].commonMistakes.length > 0 && (
            <div className="mt-3">
              <span className="text-gray-600 text-sm">常见错误：</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {heatmapData.skillDetails[selectedSkill].commonMistakes.map((mistake, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">
                    {mistake.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 图例 */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center justify-center space-x-4 text-xs">
          <span className="text-gray-500">掌握度：</span>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-red-400 rounded"></div>
            <span>0-20%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span>20-40%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span>40-60%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span>60-80%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>80-100%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClassHeatmap
