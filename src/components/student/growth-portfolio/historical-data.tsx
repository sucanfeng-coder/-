'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts'
import type { PerformanceData } from '@/lib/shared-types/growth-portfolio'

interface HistoricalDataProps {
  data: PerformanceData[]
  title?: string
  showTimeSpent?: boolean
}

export function HistoricalData({ data, title = '历史表现', showTimeSpent = true }: HistoricalDataProps) {
  // Transform data for chart
  const chartData = data.map((item) => ({
    date: new Date(item.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
    fullDate: new Date(item.date).toLocaleDateString('zh-CN'),
    score: item.score,
    activities: item.activitiesCompleted,
    timeSpent: item.timeSpent,
    skillsCount: item.skillsImproved.length,
  }))

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 mb-2">{data.fullDate}</p>
          <div className="space-y-1 text-sm">
            <p className="text-blue-600">分数: {data.score}</p>
            <p className="text-green-600">完成活动: {data.activities}</p>
            {showTimeSpent && <p className="text-purple-600">学习时长: {data.timeSpent}分钟</p>}
            <p className="text-orange-600">提升技能: {data.skillsCount}项</p>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      
      {/* Main Performance Chart */}
      <div className="mb-6">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              tick={{ fill: '#6b7280', fontSize: 12 }} 
            />
            <YAxis 
              domain={[0, 100]} 
              tick={{ fill: '#6b7280', fontSize: 12 }}
              label={{ value: '分数', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="score" 
              stroke="#3b82f6" 
              strokeWidth={2}
              fill="url(#colorScore)"
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Activity and Time Spent Chart */}
      {showTimeSpent && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">活动与学习时长</h4>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#6b7280', fontSize: 11 }} 
              />
              <YAxis 
                yAxisId="left"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                label={{ value: '活动数', angle: -90, position: 'insideLeft', style: { fill: '#6b7280', fontSize: 11 } }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                label={{ value: '时长(分钟)', angle: 90, position: 'insideRight', style: { fill: '#6b7280', fontSize: 11 } }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="activities" 
                name="完成活动" 
                stroke="#10b981" 
                strokeWidth={2} 
                dot={{ fill: '#10b981', r: 3 }}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="timeSpent" 
                name="学习时长" 
                stroke="#8b5cf6" 
                strokeWidth={2} 
                dot={{ fill: '#8b5cf6', r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-blue-600 mb-1">平均分数</p>
          <p className="text-lg font-bold text-blue-700">
            {(chartData.reduce((sum, d) => sum + d.score, 0) / chartData.length).toFixed(1)}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-green-600 mb-1">总活动数</p>
          <p className="text-lg font-bold text-green-700">
            {chartData.reduce((sum, d) => sum + d.activities, 0)}
          </p>
        </div>
        {showTimeSpent && (
          <div className="bg-purple-50 rounded-lg p-3">
            <p className="text-xs text-purple-600 mb-1">总时长</p>
            <p className="text-lg font-bold text-purple-700">
              {Math.round(chartData.reduce((sum, d) => sum + d.timeSpent, 0) / 60)}h
            </p>
          </div>
        )}
        <div className="bg-orange-50 rounded-lg p-3">
          <p className="text-xs text-orange-600 mb-1">提升技能</p>
          <p className="text-lg font-bold text-orange-700">
            {chartData.reduce((sum, d) => sum + d.skillsCount, 0)}
          </p>
        </div>
      </div>
    </div>
  )
}
