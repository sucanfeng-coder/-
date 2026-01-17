'use client'

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts'

interface RadarChartProps {
  data: { subject: string; value: number; fullMark?: number }[]
  title?: string
}

export function LearningRadarChart({ data, title }: RadarChartProps) {
  return (
    <div className="w-full">
      {title && <h3 className="text-center font-medium mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height={250}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <Radar name="学习表现" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.5} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface CompareRadarChartProps {
  preData: { subject: string; value: number }[]
  postData: { subject: string; value: number }[]
  title?: string
}

export function CompareRadarChart({ preData, postData, title }: CompareRadarChartProps) {
  const mergedData = preData.map((item, i) => ({
    subject: item.subject,
    pre: item.value,
    post: postData[i]?.value || 0,
  }))

  return (
    <div className="w-full">
      {title && <h3 className="text-center font-medium mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={mergedData}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <Radar name="前测" dataKey="pre" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
          <Radar name="后测" dataKey="post" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
