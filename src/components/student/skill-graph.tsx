'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import dynamic from 'next/dynamic'
import { X, ZoomIn, ZoomOut, Maximize2, CheckCircle2, Lock, TrendingUp, Zap } from 'lucide-react'

// 动态导入 ForceGraph2D 以避免 SSR 问题
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
        <p className="text-sm text-gray-500">加载图谱中...</p>
      </div>
    </div>
  )
})

// 类型定义
interface SkillNode {
  id: string
  name: string
  level: string
  mastery: number
  status: 'mastered' | 'learning' | 'locked' | 'available'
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
  vx?: number
  vy?: number
  fx?: number
  fy?: number
  [key: string]: any
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  type: 'prereq' | 'related' | 'contributes'
  [key: string]: any
}

interface SkillGraphProps {
  data: SkillGraph
  onNodeClick?: (node: SkillNode) => void
  width?: number
  height?: number
  className?: string
}

// 获取节点颜色
const getNodeColor = (node: SkillNode): string => {
  switch (node.status) {
    case 'mastered':
      return '#22c55e' // green-500
    case 'learning':
      return '#3b82f6' // blue-500
    case 'available':
      return '#eab308' // yellow-500
    case 'locked':
      return '#9ca3af' // gray-400
    default:
      return '#9ca3af'
  }
}

// 获取节点边框颜色（基于掌握度）
const getNodeBorderColor = (node: SkillNode): string => {
  if (node.mastery >= 0.8) return '#16a34a' // green-600
  if (node.mastery >= 0.5) return '#2563eb' // blue-600
  if (node.mastery >= 0.3) return '#ca8a04' // yellow-600
  return '#6b7280' // gray-500
}

// 获取节点大小（基于级别）
const getNodeSize = (node: SkillNode): number => {
  switch (node.level) {
    case '高级':
      return 12
    case '中级':
      return 10
    case '初级':
      return 8
    default:
      return 8
  }
}

export function SkillGraphVisualization({
  data,
  onNodeClick,
  width = 600,
  height = 400,
  className = ''
}: SkillGraphProps) {
  const graphRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null)
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; links: GraphLink[] }>({
    nodes: [],
    links: []
  })
  const [dimensions, setDimensions] = useState({ width, height })

  // 转换数据格式
  useEffect(() => {
    if (data) {
      const nodes: GraphNode[] = data.nodes.map(node => ({
        ...node
      }))

      const links: GraphLink[] = data.edges.map(edge => ({
        source: edge.source,
        target: edge.target,
        type: edge.type
      }))

      setGraphData({ nodes, links })
    }
  }, [data])

  // 响应式尺寸
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setDimensions({
          width: rect.width || width,
          height: rect.height || height
        })
      }
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [width, height])

  // 节点点击处理
  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(node as SkillNode)
    onNodeClick?.(node as SkillNode)
  }, [onNodeClick])

  // 缩放控制
  const handleZoomIn = () => {
    if (graphRef.current) {
      graphRef.current.zoom(graphRef.current.zoom() * 1.3, 300)
    }
  }

  const handleZoomOut = () => {
    if (graphRef.current) {
      graphRef.current.zoom(graphRef.current.zoom() / 1.3, 300)
    }
  }

  const handleFitView = () => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400, 50)
    }
  }

  // 自定义节点绘制
  const nodeCanvasObject = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const size = getNodeSize(node)
    const color = getNodeColor(node)
    const borderColor = getNodeBorderColor(node)
    const fontSize = Math.max(10 / globalScale, 3)
    const label = node.name

    // 绘制节点圆形
    ctx.beginPath()
    ctx.arc(node.x || 0, node.y || 0, size, 0, 2 * Math.PI)
    ctx.fillStyle = color
    ctx.fill()

    // 绘制边框（表示掌握度）
    ctx.strokeStyle = borderColor
    ctx.lineWidth = 2 / globalScale
    ctx.stroke()

    // 绘制掌握度环
    if (node.mastery > 0 && node.status !== 'locked') {
      ctx.beginPath()
      ctx.arc(
        node.x || 0,
        node.y || 0,
        size + 3,
        -Math.PI / 2,
        -Math.PI / 2 + (2 * Math.PI * node.mastery)
      )
      ctx.strokeStyle = '#22c55e'
      ctx.lineWidth = 2 / globalScale
      ctx.stroke()
    }

    // 绘制标签
    ctx.font = `${fontSize}px Sans-Serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = '#374151'
    ctx.fillText(label, node.x || 0, (node.y || 0) + size + 4)
  }, [])

  // 自定义连线绘制
  const linkCanvasObject = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const source = link.source as GraphNode
    const target = link.target as GraphNode

    if (!source.x || !source.y || !target.x || !target.y) return

    ctx.beginPath()
    ctx.moveTo(source.x, source.y)
    ctx.lineTo(target.x, target.y)

    // 根据边类型设置不同样式
    if (link.type === 'prereq') {
      // 前置依赖：灰色实线
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1.5 / globalScale
      ctx.setLineDash([])
    } else if (link.type === 'contributes') {
      // 贡献关系：紫色点划线
      ctx.strokeStyle = '#a855f7'
      ctx.lineWidth = 1.5 / globalScale
      ctx.setLineDash([8 / globalScale, 3 / globalScale, 2 / globalScale, 3 / globalScale])
    } else {
      // 相关关系：浅灰虚线
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 1 / globalScale
      ctx.setLineDash([5 / globalScale, 5 / globalScale])
    }

    ctx.stroke()
    ctx.setLineDash([])

    // 绘制箭头（前置依赖和贡献关系）
    if (link.type === 'prereq' || link.type === 'contributes') {
      const angle = Math.atan2(target.y - source.y, target.x - source.x)
      const arrowLength = 8 / globalScale
      const targetSize = getNodeSize(target as SkillNode)

      const arrowX = target.x - Math.cos(angle) * (targetSize + 5)
      const arrowY = target.y - Math.sin(angle) * (targetSize + 5)

      ctx.beginPath()
      ctx.moveTo(arrowX, arrowY)
      ctx.lineTo(
        arrowX - arrowLength * Math.cos(angle - Math.PI / 6),
        arrowY - arrowLength * Math.sin(angle - Math.PI / 6)
      )
      ctx.lineTo(
        arrowX - arrowLength * Math.cos(angle + Math.PI / 6),
        arrowY - arrowLength * Math.sin(angle + Math.PI / 6)
      )
      ctx.closePath()
      ctx.fillStyle = link.type === 'contributes' ? '#a855f7' : '#94a3b8'
      ctx.fill()
    }
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'mastered':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case 'learning':
        return <TrendingUp className="w-4 h-4 text-blue-500" />
      case 'available':
        return <Zap className="w-4 h-4 text-yellow-500" />
      case 'locked':
        return <Lock className="w-4 h-4 text-gray-400" />
      default:
        return null
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'mastered':
        return '已掌握'
      case 'learning':
        return '学习中'
      case 'available':
        return '可学习'
      case 'locked':
        return '未解锁'
      default:
        return status
    }
  }

  return (
    <div ref={containerRef} className={`relative bg-white rounded-xl overflow-hidden ${className}`}>
      {/* 图谱画布 */}
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        width={dimensions.width}
        height={dimensions.height}
        nodeCanvasObject={nodeCanvasObject}
        linkCanvasObject={linkCanvasObject}
        onNodeClick={handleNodeClick}
        nodeRelSize={8}
        linkDirectionalArrowLength={0}
        linkDirectionalArrowRelPos={1}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
        cooldownTicks={100}
        onEngineStop={() => graphRef.current?.zoomToFit(400, 50)}
      />

      {/* 控制按钮 */}
      <div className="absolute top-3 right-3 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          title="放大"
        >
          <ZoomIn className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          title="缩小"
        >
          <ZoomOut className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={handleFitView}
          className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          title="适应视图"
        >
          <Maximize2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* 图例 */}
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-lg shadow-sm border border-gray-200 p-3">
        <div className="text-xs font-medium text-gray-700 mb-2">图例</div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-600">已掌握</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-gray-600">学习中</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-gray-600">可学习</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
            <span className="text-gray-600">未解锁</span>
          </div>
          <div className="border-t border-gray-200 my-1.5 pt-1.5">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-6 h-0.5 bg-gray-400"></div>
              <span className="text-gray-600">前置依赖</span>
            </div>
            <div className="flex items-center gap-2 text-xs mt-1">
              <div className="w-6 h-0.5 bg-purple-500" style={{ background: 'repeating-linear-gradient(90deg, #a855f7 0, #a855f7 4px, transparent 4px, transparent 6px)' }}></div>
              <span className="text-gray-600">贡献战术</span>
            </div>
          </div>
        </div>
      </div>

      {/* 节点详情弹窗 */}
      {selectedNode && (
        <div className="absolute top-3 left-3 bg-white rounded-xl shadow-lg border border-gray-200 p-4 max-w-xs">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              {getStatusIcon(selectedNode.status)}
              <h4 className="font-semibold text-gray-800">{selectedNode.name}</h4>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">级别</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                selectedNode.level === '高级' ? 'bg-purple-100 text-purple-700' :
                selectedNode.level === '中级' ? 'bg-blue-100 text-blue-700' :
                'bg-green-100 text-green-700'
              }`}>
                {selectedNode.level}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">状态</span>
              <span className="text-gray-700">{getStatusText(selectedNode.status)}</span>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-gray-500">掌握度</span>
                <span className="text-gray-700 font-medium">{Math.round(selectedNode.mastery * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all"
                  style={{ width: `${selectedNode.mastery * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SkillGraphVisualization
