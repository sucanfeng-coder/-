import { render, screen } from '@testing-library/react'
import { SkillRadar } from '../skill-radar'
import type { SkillMastery } from '@/lib/shared-types/growth-portfolio'

describe('SkillRadar', () => {
  const mockData: SkillMastery[] = [
    {
      skillName: '发球',
      category: '基础技术',
      masteryLevel: 85,
      practiceCount: 50,
      lastPracticed: new Date('2024-01-01'),
      trend: 'improving',
    },
    {
      skillName: '接发球',
      category: '基础技术',
      masteryLevel: 75,
      practiceCount: 40,
      lastPracticed: new Date('2024-01-02'),
      trend: 'stable',
    },
    {
      skillName: '扣球',
      category: '进攻技术',
      masteryLevel: 65,
      practiceCount: 30,
      lastPracticed: new Date('2024-01-03'),
      trend: 'declining',
    },
  ]

  it('renders with data', () => {
    render(<SkillRadar data={mockData} />)
    expect(screen.getByText('技能掌握度')).toBeInTheDocument()
  })

  it('renders with custom title', () => {
    render(<SkillRadar data={mockData} title="技能分析" />)
    expect(screen.getByText('技能分析')).toBeInTheDocument()
  })

  it('renders trend legend', () => {
    render(<SkillRadar data={mockData} />)
    expect(screen.getByText('提升中')).toBeInTheDocument()
    expect(screen.getByText('稳定')).toBeInTheDocument()
    expect(screen.getByText('下降')).toBeInTheDocument()
  })

  it('renders with empty data', () => {
    render(<SkillRadar data={[]} />)
    expect(screen.getByText('技能掌握度')).toBeInTheDocument()
  })

  it('handles single skill', () => {
    const singleSkill = [mockData[0]]
    render(<SkillRadar data={singleSkill} />)
    expect(screen.getByText('技能掌握度')).toBeInTheDocument()
  })
})
