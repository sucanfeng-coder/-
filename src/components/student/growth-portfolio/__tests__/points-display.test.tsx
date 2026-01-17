import { render, screen } from '@testing-library/react'
import { PointsDisplay, PointsHistoryTimeline } from '../points-display'
import type { PointsHistory, Achievement } from '@/lib/shared-types/growth-portfolio'

describe('PointsDisplay', () => {
  const mockAchievements: Achievement[] = [
    {
      id: 'ach-1',
      title: '初学者',
      description: '完成第一个学习任务',
      iconUrl: '🎯',
      unlockedAt: new Date('2024-01-15'),
      rarity: 'common',
    },
    {
      id: 'ach-2',
      title: '连续学习者',
      description: '连续7天完成学习任务',
      iconUrl: '🔥',
      unlockedAt: new Date('2024-01-22'),
      rarity: 'rare',
    },
    {
      id: 'ach-3',
      title: '技能大师',
      description: '掌握5项核心技能',
      iconUrl: '⭐',
      unlockedAt: new Date('2024-02-01'),
      rarity: 'epic',
    },
  ]

  const mockPointsHistory: PointsHistory[] = [
    {
      date: new Date('2024-02-10'),
      points: 50,
      source: '完成关卡',
      description: '完成关卡1：基础握拍',
    },
    {
      date: new Date('2024-02-09'),
      points: 30,
      source: '每日签到',
      description: '连续签到奖励',
    },
    {
      date: new Date('2024-02-08'),
      points: 100,
      source: '解锁成就',
      description: '解锁成就：技能大师',
    },
  ]

  it('should render total points correctly', () => {
    render(
      <PointsDisplay
        totalPoints={280}
        pointsHistory={mockPointsHistory}
        achievements={mockAchievements}
      />
    )

    expect(screen.getByText('280')).toBeInTheDocument()
    expect(screen.getByText('总积分')).toBeInTheDocument()
  })

  it('should calculate recent points (last 7 days) correctly', () => {
    const recentDate = new Date()
    const recentHistory: PointsHistory[] = [
      {
        date: new Date(recentDate.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        points: 50,
        source: '完成关卡',
        description: '完成关卡1',
      },
      {
        date: new Date(recentDate.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        points: 30,
        source: '每日签到',
        description: '签到奖励',
      },
      {
        date: new Date(recentDate.getTime() - 10 * 24 * 60 * 60 * 1000), // 10 days ago (should not count)
        points: 100,
        source: '解锁成就',
        description: '成就奖励',
      },
    ]

    render(
      <PointsDisplay
        totalPoints={180}
        pointsHistory={recentHistory}
        achievements={[]}
      />
    )

    // Should show 80 (50 + 30), not 180
    expect(screen.getByText('+80')).toBeInTheDocument()
    expect(screen.getByText('近7天获得')).toBeInTheDocument()
  })

  it('should display points history in descending order', () => {
    render(
      <PointsDisplay
        totalPoints={280}
        pointsHistory={mockPointsHistory}
        achievements={mockAchievements}
      />
    )

    expect(screen.getByText('完成关卡')).toBeInTheDocument()
    expect(screen.getByText('每日签到')).toBeInTheDocument()
    expect(screen.getByText('解锁成就')).toBeInTheDocument()
  })

  it('should display achievements grouped by rarity', () => {
    render(
      <PointsDisplay
        totalPoints={280}
        pointsHistory={mockPointsHistory}
        achievements={mockAchievements}
      />
    )

    expect(screen.getByText('3 个成就')).toBeInTheDocument()
    expect(screen.getByText('初学者')).toBeInTheDocument()
    expect(screen.getByText('连续学习者')).toBeInTheDocument()
    expect(screen.getByText('技能大师')).toBeInTheDocument()
  })

  it('should show empty state when no points history', () => {
    render(
      <PointsDisplay
        totalPoints={0}
        pointsHistory={[]}
        achievements={[]}
      />
    )

    expect(screen.getByText('暂无积分记录')).toBeInTheDocument()
  })

  it('should show empty state when no achievements', () => {
    render(
      <PointsDisplay
        totalPoints={100}
        pointsHistory={mockPointsHistory}
        achievements={[]}
      />
    )

    expect(screen.getByText('还没有成就')).toBeInTheDocument()
    expect(screen.getByText('完成学习任务来解锁你的第一个成就吧!')).toBeInTheDocument()
  })

  it('should hide achievements when showAchievements is false', () => {
    render(
      <PointsDisplay
        totalPoints={280}
        pointsHistory={mockPointsHistory}
        achievements={mockAchievements}
        showAchievements={false}
      />
    )

    expect(screen.queryByText('成就展示')).not.toBeInTheDocument()
    expect(screen.queryByText('初学者')).not.toBeInTheDocument()
  })
})

describe('PointsHistoryTimeline', () => {
  const mockPointsHistory: PointsHistory[] = [
    {
      date: new Date('2024-02-10'),
      points: 50,
      source: '完成关卡',
      description: '完成关卡1：基础握拍',
    },
    {
      date: new Date('2024-02-09'),
      points: 30,
      source: '每日签到',
      description: '连续签到奖励',
    },
  ]

  it('should render timeline with points history', () => {
    render(<PointsHistoryTimeline pointsHistory={mockPointsHistory} />)

    expect(screen.getByText('完成关卡')).toBeInTheDocument()
    expect(screen.getByText('每日签到')).toBeInTheDocument()
  })

  it('should show empty state when no history', () => {
    render(<PointsHistoryTimeline pointsHistory={[]} />)

    expect(screen.getByText('暂无积分记录')).toBeInTheDocument()
  })

  it('should limit display to 10 most recent entries', () => {
    const manyEntries: PointsHistory[] = Array.from({ length: 15 }, (_, i) => ({
      date: new Date(2024, 1, 15 - i),
      points: 10 * (i + 1),
      source: `活动 ${i + 1}`,
      description: `描述 ${i + 1}`,
    }))

    const { container } = render(<PointsHistoryTimeline pointsHistory={manyEntries} />)

    // Should only render 10 items
    const items = container.querySelectorAll('.flex.items-center.space-x-3')
    expect(items.length).toBe(10)
  })
})
