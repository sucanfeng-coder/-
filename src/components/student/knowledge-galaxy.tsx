'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { ZoomIn, ZoomOut, Maximize2, Star, Trophy, Target, Zap, Lock, Move, Info } from 'lucide-react'

// 动态导入 ForceGraph2D
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mx-auto"></div>
        <p className="text-purple-600 mt-4 text-sm">加载知识星球...</p>
      </div>
    </div>
  )
})

interface SkillNode {
  id: string
  name: string
  level: string
  mastery: number
  status: 'mastered' | 'learning' | 'locked' | 'available'
  description?: string
}

interface SkillEdge {
  source: string
  target: string
  type: 'prereq' | 'related' | 'contributes'
}

interface SkillGraph {
  nodes: SkillNode[]
  edges: SkillEdge[]
}

interface GraphNode extends SkillNode {
  x?: number
  y?: number
  fx?: number | undefined
  fy?: number | undefined
  __highlighted?: boolean
  orbitRadius?: number
  orbitAngle?: number
  orbitIndex?: number
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  type: string
  __highlighted?: boolean
}

interface KnowledgeGalaxyProps {
  data: SkillGraph
  onNodeClick?: (node: SkillNode) => void
  className?: string
}

// 不同级别/类型的颜色和大小配置 - 太阳系风格（浅色背景优化）
const LEVEL_CONFIG: Record<string, { 
  color: string
  glow: string
  ring: string
  size: number
  orbitIndex: number
}> = {
  // 核心技能 - 太阳（金色，最大）
  '初级': { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.9)', ring: '#fbbf24', size: 22, orbitIndex: 1 },
  // 中级技能 - 地球（蓝色）
  '中级': { color: '#2563eb', glow: 'rgba(37, 99, 235, 0.8)', ring: '#3b82f6', size: 16, orbitIndex: 2 },
  // 高级技能 - 火星（红色）
  '高级': { color: '#dc2626', glow: 'rgba(220, 38, 38, 0.8)', ring: '#ef4444', size: 14, orbitIndex: 3 },
  // 错误节点 - 紫色小行星
  '错误': { color: '#9333ea', glow: 'rgba(147, 51, 234, 0.7)', ring: '#a855f7', size: 10, orbitIndex: 4 },
  // 练习节点 - 青色
  '练习': { color: '#0891b2', glow: 'rgba(8, 145, 178, 0.7)', ring: '#06b6d4', size: 8, orbitIndex: 5 },
  // 纠正方法 - 绿色
  '纠正': { color: '#16a34a', glow: 'rgba(22, 163, 74, 0.7)', ring: '#22c55e', size: 9, orbitIndex: 6 },
  // 默认
  'default': { color: '#4b5563', glow: 'rgba(75, 85, 99, 0.6)', ring: '#6b7280', size: 10, orbitIndex: 7 },
}

// 轨道半径配置
const ORBIT_RADII = [0, 60, 110, 160, 210, 260, 310, 360]

export function KnowledgeGalaxy({ data, onNodeClick, className = '' }: KnowledgeGalaxyProps) {
  const graphRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set())
  const [highlightedLinks, setHighlightedLinks] = useState<Set<string>>(new Set())
  const [dimensions, setDimensions] = useState({ width: 400, height: 500 })
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] }>({ nodes: [], links: [] })
  const [isDragging, setIsDragging] = useState(false)
  const animationRef = useRef<number>(0)
  const [time, setTime] = useState(0)

  // 转换数据 - 太阳系环形布局
  useEffect(() => {
    if (data && data.nodes.length > 0) {
      // 按级别分组
      const levelGroups: Record<string, SkillNode[]> = {}
      data.nodes.forEach(n => {
        const level = n.level || 'default'
        if (!levelGroups[level]) levelGroups[level] = []
        levelGroups[level].push(n)
      })

      const nodes: GraphNode[] = []
      
      // 为每个级别的节点分配轨道位置
      Object.entries(levelGroups).forEach(([level, levelNodes]) => {
        const config = LEVEL_CONFIG[level] || LEVEL_CONFIG['default']
        const orbitRadius = ORBIT_RADII[config.orbitIndex] || 200
        const nodeCount = levelNodes.length
        
        levelNodes.forEach((n, i) => {
          // 均匀分布在轨道上，加入随机偏移
          const baseAngle = (i / nodeCount) * Math.PI * 2
          const angleOffset = (Math.random() - 0.5) * 0.3 // 随机偏移
          const angle = baseAngle + angleOffset
          
          // 轨道半径也加入一些随机变化
          const radiusOffset = (Math.random() - 0.5) * 20
          const finalRadius = orbitRadius + radiusOffset
          
          nodes.push({
            ...n,
            x: Math.cos(angle) * finalRadius,
            y: Math.sin(angle) * finalRadius,
            fx: Math.cos(angle) * finalRadius,
            fy: Math.sin(angle) * finalRadius,
            orbitRadius: finalRadius,
            orbitAngle: angle,
            orbitIndex: config.orbitIndex,
          })
        })
      })
      
      setGraphData({
        nodes,
        links: data.edges.map(e => ({ source: e.source, target: e.target, type: e.type }))
      })
    }
  }, [data])

  // 轨道动画
  useEffect(() => {
    let lastTime = 0
    const animate = (currentTime: number) => {
      if (currentTime - lastTime > 50) { // 每50ms更新一次
        setTime(t => t + 0.002)
        lastTime = currentTime
      }
      animationRef.current = requestAnimationFrame(animate)
    }
    animationRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationRef.current)
  }, [])

  // 响应式尺寸
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setDimensions({ width: rect.width || 400, height: rect.height || 500 })
      }
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  // 获取节点关联的所有节点和边
  const getConnectedElements = useCallback((nodeId: string) => {
    const connectedNodes = new Set<string>([nodeId])
    const connectedLinks = new Set<string>()
    
    graphData.links.forEach(link => {
      const sourceId = typeof link.source === 'string' ? link.source : link.source.id
      const targetId = typeof link.target === 'string' ? link.target : link.target.id
      
      if (sourceId === nodeId || targetId === nodeId) {
        connectedNodes.add(sourceId)
        connectedNodes.add(targetId)
        connectedLinks.add(`${sourceId}-${targetId}`)
      }
    })
    
    return { connectedNodes, connectedLinks }
  }, [graphData.links])

  // 获取节点配置
  const getNodeConfig = useCallback((node: SkillNode) => {
    return LEVEL_CONFIG[node.level] || LEVEL_CONFIG['default']
  }, [])

  // 绘制节点 - 行星风格
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const n = node as GraphNode
    const x = n.x || 0
    const y = n.y || 0
    const isHighlighted = highlightedNodes.has(n.id)
    const isDimmed = highlightedNodes.size > 0 && !isHighlighted
    const config = getNodeConfig(n)
    const size = config.size * (isHighlighted ? 1.3 : 1)

    ctx.save()
    
    if (isDimmed) {
      ctx.globalAlpha = 0.25
    }

    // 外发光效果
    const glowSize = size * (isHighlighted ? 3.5 : 2.5)
    const gradient = ctx.createRadialGradient(x, y, size * 0.5, x, y, glowSize)
    gradient.addColorStop(0, config.glow)
    gradient.addColorStop(0.5, config.glow.replace(/[\d.]+\)$/, '0.2)'))
    gradient.addColorStop(1, 'transparent')
    ctx.beginPath()
    ctx.arc(x, y, glowSize, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    // 行星主体 - 3D效果
    const planetGradient = ctx.createRadialGradient(
      x - size * 0.3, y - size * 0.3, 0,
      x + size * 0.2, y + size * 0.2, size * 1.2
    )
    planetGradient.addColorStop(0, config.ring)
    planetGradient.addColorStop(0.5, config.color)
    planetGradient.addColorStop(1, config.color.replace(/^#/, '#0'))
    
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fillStyle = planetGradient
    ctx.fill()
    
    // 添加边框使节点更明显
    ctx.strokeStyle = config.color
    ctx.lineWidth = 2 / globalScale
    ctx.stroke()

    // 高光点
    ctx.beginPath()
    ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.25, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fill()

    // 小高光
    ctx.beginPath()
    ctx.arc(x - size * 0.15, y - size * 0.45, size * 0.1, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fill()

    // 行星环（仅对初级技能 - 类似土星）
    if (n.level === '初级' && size > 15) {
      ctx.beginPath()
      ctx.ellipse(x, y, size * 1.8, size * 0.4, Math.PI * 0.1, 0, Math.PI * 2)
      ctx.strokeStyle = `${config.ring}80`
      ctx.lineWidth = 2 / globalScale
      ctx.stroke()
    }

    // 掌握度光环
    if (n.mastery > 0) {
      ctx.beginPath()
      ctx.arc(x, y, size + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n.mastery)
      ctx.strokeStyle = '#22c55e'
      ctx.lineWidth = 3 / globalScale
      ctx.lineCap = 'round'
      ctx.stroke()
    }

    // 高亮边框
    if (isHighlighted) {
      ctx.beginPath()
      ctx.arc(x, y, size + 8, 0, Math.PI * 2)
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2 / globalScale
      ctx.setLineDash([4 / globalScale, 4 / globalScale])
      ctx.stroke()
      ctx.setLineDash([])
    }

    // 名称标签
    ctx.globalAlpha = isDimmed ? 0.25 : 1
    const fontSize = Math.max(9 / globalScale, 7)
    ctx.font = `bold ${fontSize}px "PingFang SC", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    // 文字背景
    const textWidth = ctx.measureText(n.name).width
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.fillRect(x - textWidth / 2 - 3, y + size + 8, textWidth + 6, fontSize + 4)
    
    // 文字
    ctx.fillStyle = '#1f2937'
    ctx.fillText(n.name, x, y + size + 12 + fontSize / 2)

    ctx.restore()
  }, [highlightedNodes, getNodeConfig])

  // 绘制连线 - 流光效果
  const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const source = link.source as GraphNode
    const target = link.target as GraphNode
    if (!source.x || !target.x) return

    const linkId = `${source.id}-${target.id}`
    const isHighlighted = highlightedLinks.has(linkId)
    const isDimmed = highlightedLinks.size > 0 && !isHighlighted

    ctx.save()
    
    if (isDimmed) {
      ctx.globalAlpha = 0.1
    }

    // 曲线连接
    const midX = (source.x + target.x!) / 2
    const midY = (source.y! + target.y!) / 2
    const offset = 20 * (link.type === 'prereq' ? 1 : 0.5)
    const ctrlX = midX + offset * Math.sin(Math.atan2(target.y! - source.y!, target.x! - source.x))
    const ctrlY = midY - offset * Math.cos(Math.atan2(target.y! - source.y!, target.x! - source.x))

    ctx.beginPath()
    ctx.moveTo(source.x, source.y!)
    ctx.quadraticCurveTo(ctrlX, ctrlY, target.x!, target.y!)
    
    // 根据类型设置颜色
    const colors: Record<string, string> = {
      'prereq': isHighlighted ? 'rgba(251, 191, 36, 0.8)' : 'rgba(251, 191, 36, 0.3)',
      'related': isHighlighted ? 'rgba(147, 197, 253, 0.8)' : 'rgba(147, 197, 253, 0.25)',
      'contributes': isHighlighted ? 'rgba(134, 239, 172, 0.8)' : 'rgba(134, 239, 172, 0.25)',
    }
    
    ctx.strokeStyle = colors[link.type] || colors['related']
    ctx.lineWidth = (isHighlighted ? 2.5 : 1.5) / globalScale
    
    if (link.type !== 'prereq') {
      ctx.setLineDash([6 / globalScale, 4 / globalScale])
    }
    ctx.stroke()

    ctx.restore()
  }, [highlightedLinks])

  // 绘制轨道环
  const paintOrbits = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.save()
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.15)'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 10])
    
    ORBIT_RADII.slice(1).forEach(radius => {
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()
    })
    
    ctx.restore()
  }, [])

  // 单击高亮关联节点
  const handleNodeClick = useCallback((node: any) => {
    const n = node as GraphNode
    const { connectedNodes, connectedLinks } = getConnectedElements(n.id)
    setHighlightedNodes(connectedNodes)
    setHighlightedLinks(connectedLinks)
    onNodeClick?.(n as SkillNode)
  }, [onNodeClick, getConnectedElements])

  // 拖拽结束
  const handleNodeDragEnd = useCallback((node: any) => {
    setIsDragging(false)
    node.fx = node.x
    node.fy = node.y
  }, [])

  // 背景点击取消高亮
  const handleBackgroundClick = useCallback(() => {
    if (!isDragging) {
      setHighlightedNodes(new Set())
      setHighlightedLinks(new Set())
    }
  }, [isDragging])

  // 统计
  const stats = useMemo(() => {
    const nodes = graphData.nodes
    return {
      mastered: nodes.filter(n => n.status === 'mastered').length,
      learning: nodes.filter(n => n.status === 'learning').length,
      available: nodes.filter(n => n.status === 'available').length,
      locked: nodes.filter(n => n.status === 'locked').length,
      total: nodes.length
    }
  }, [graphData.nodes])

  // 级别统计
  const levelStats = useMemo(() => {
    const counts: Record<string, number> = {}
    graphData.nodes.forEach(n => {
      const level = n.level || 'default'
      counts[level] = (counts[level] || 0) + 1
    })
    return counts
  }, [graphData.nodes])

  return (
    <div ref={containerRef} className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{ background: 'radial-gradient(ellipse at center, #f0f9ff 0%, #e0e7ff 50%, #ddd6fe 100%)' }}>
      
      {/* 星空背景 - 改为浅色点 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="absolute rounded-full bg-indigo-400"
            style={{
              width: Math.random() * 2 + 0.5,
              height: Math.random() * 2 + 0.5,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.3 + 0.1,
              animation: `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`
            }} />
        ))}
      </div>

      {/* 中心太阳光晕 */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-32 h-32 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0.05) 40%, transparent 70%)',
            animation: 'pulse 3s ease-in-out infinite'
          }}
        />
      </div>

      {/* 图谱 */}
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="transparent"
        nodeCanvasObject={paintNode}
        linkCanvasObject={paintLink}
        onNodeClick={handleNodeClick}
        onNodeDrag={() => setIsDragging(true)}
        onNodeDragEnd={handleNodeDragEnd}
        onBackgroundClick={handleBackgroundClick}
        enableNodeDrag={true}
        enablePanInteraction={true}
        enableZoomInteraction={true}
        nodeRelSize={12}
        linkDirectionalArrowLength={0}
        d3AlphaDecay={0.05}
        d3VelocityDecay={0.4}
        cooldownTicks={0}
        warmupTicks={0}
        minZoom={0.3}
        maxZoom={4}
        onRenderFramePre={(ctx) => paintOrbits(ctx)}
        onEngineStop={() => {
          setTimeout(() => graphRef.current?.zoomToFit(400, 60), 100)
        }}
      />

      {/* 标题 */}
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <Star className="w-5 h-5 text-amber-500 animate-pulse" />
        <span className="text-gray-900 font-bold text-sm">知识星系</span>
        <span className="text-gray-600 text-xs">({stats.total}个节点)</span>
      </div>

      {/* 提示 */}
      <div className="absolute top-10 left-3 bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1.5 border border-purple-200">
        <Info className="w-3 h-3 text-purple-600" />
        <span className="text-purple-700 text-xs">点击节点查看关联</span>
      </div>

      {/* 控制按钮 */}
      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <button onClick={() => graphRef.current?.zoom(graphRef.current.zoom() * 1.5, 300)}
          className="p-1.5 bg-white/80 backdrop-blur-sm rounded-lg hover:bg-white transition-colors border border-gray-200 shadow-sm">
          <ZoomIn className="w-4 h-4 text-gray-700" />
        </button>
        <button onClick={() => graphRef.current?.zoom(graphRef.current.zoom() / 1.5, 300)}
          className="p-1.5 bg-white/80 backdrop-blur-sm rounded-lg hover:bg-white transition-colors border border-gray-200 shadow-sm">
          <ZoomOut className="w-4 h-4 text-gray-700" />
        </button>
        <button onClick={() => {
          setHighlightedNodes(new Set())
          setHighlightedLinks(new Set())
          graphRef.current?.zoomToFit(400, 60)
        }}
          className="p-1.5 bg-white/80 backdrop-blur-sm rounded-lg hover:bg-white transition-colors border border-gray-200 shadow-sm">
          <Maximize2 className="w-4 h-4 text-gray-700" />
        </button>
      </div>

      {/* 图例 - 按级别显示 */}
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-xs border border-gray-200 shadow-lg">
        <div className="text-gray-700 mb-2 font-medium">节点类型</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {Object.entries(LEVEL_CONFIG).filter(([k]) => k !== 'default' && levelStats[k]).map(([level, config]) => (
            <div key={level} className="flex items-center gap-2">
              <div 
                className="rounded-full shadow-lg"
                style={{ 
                  width: config.size * 0.6, 
                  height: config.size * 0.6, 
                  backgroundColor: config.color,
                  boxShadow: `0 0 8px ${config.glow}`
                }}
              />
              <span className="text-gray-900">{level}</span>
              <span className="text-gray-500">({levelStats[level] || 0})</span>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-gray-200 flex items-center gap-2 text-gray-600">
          <Move className="w-3 h-3" />
          <span>拖拽移动 · 滚轮缩放</span>
        </div>
      </div>

      {/* CSS动画 */}
      <style jsx>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}

export default KnowledgeGalaxy
