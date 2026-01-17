'use client'

import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

interface Node extends d3.SimulationNodeDatum {
  id: string
  name: string
  level: string
  group: number
  size: number
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node
  target: string | Node
  type: string
}

interface KnowledgeGalaxyVizProps {
  nodes: Array<{
    id: string
    name: string
    level: string
    group: number
    size: number
  }>
  links: Array<{
    source: string
    target: string
    type: string
  }>
  width?: number
  height?: number
}

export default function KnowledgeGalaxyViz({ 
  nodes, 
  links, 
  width = 1400, 
  height = 800 
}: KnowledgeGalaxyVizProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [expandedNode, setExpandedNode] = useState<Node | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || !svgRef.current || nodes.length === 0) return

    // 清空之前的内容
    d3.select(svgRef.current).selectAll('*').remove()

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', [0, 0, width, height])
      .on('click', function(event) {
        // 点击背景收起展开的节点
        if (event.target === this) {
          setExpandedNode(null)
          d3.selectAll('.graph-node').style('opacity', 1)
          d3.selectAll('.graph-link')
            .attr('stroke', '#94a3b8')
            .attr('stroke-opacity', 0.3)
            .attr('stroke-width', 1.5)
        }
      })

    // 创建容器组
    const g = svg.append('g')

    // 添加缩放功能
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    svg.call(zoom)

    // 颜色映射
    const colorMap: Record<string, string> = {
      '初级': '#22c55e',
      '中级': '#3b82f6',
      '高级': '#a855f7',
      '错误': '#ef4444',
      '练习': '#06b6d4',
      '纠正': '#10b981',
      'default': '#6b7280'
    }

    // 复制节点和链接数据以避免修改原始数据
    const graphNodes: Node[] = nodes.map(d => ({ ...d }))
    const graphLinks: Link[] = links.map(d => ({ ...d }))

    // 创建力导向模拟（移除斥力，让节点更紧密）
    const simulation = d3.forceSimulation(graphNodes)
      .force('link', d3.forceLink<Node, Link>(graphLinks)
        .id(d => d.id)
        .distance(120))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<Node>().radius(d => d.size + 15))

    // 绘制连接线
    const link = g.append('g')
      .selectAll('line')
      .data(graphLinks)
      .join('line')
      .attr('class', 'graph-link')
      .attr('stroke', '#94a3b8')
      .attr('stroke-opacity', 0.3)
      .attr('stroke-width', 1.5)

    // 绘制节点组
    const node = g.append('g')
      .selectAll<SVGGElement, Node>('g')
      .data(graphNodes)
      .join('g')
      .attr('class', 'graph-node')
      .call(d3.drag<SVGGElement, Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))

    // 添加圆形节点
    node.append('circle')
      .attr('r', d => d.size)
      .attr('fill', d => colorMap[d.level] || colorMap.default)
      .attr('stroke', '#fff')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .style('filter', 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', d.size * 1.3)
          .attr('stroke-width', 5)
        
        setSelectedNode(d)
      })
      .on('mouseout', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', d.size)
          .attr('stroke-width', 3)
      })
      .on('dblclick', function(event, d) {
        event.stopPropagation()
        
        // 切换展开状态
        if (expandedNode?.id === d.id) {
          // 如果已经展开，则收起
          setExpandedNode(null)
          
          // 恢复所有节点和连接的透明度
          d3.selectAll('.graph-node').style('opacity', 1)
          d3.selectAll('.graph-link')
            .attr('stroke', '#94a3b8')
            .attr('stroke-opacity', 0.3)
            .attr('stroke-width', 1.5)
        } else {
          // 展开新节点
          setExpandedNode(d)
          
          // 找到所有相关的节点ID
          const relatedNodeIds = new Set<string>()
          relatedNodeIds.add(d.id)
          
          graphLinks.forEach(link => {
            const sourceId = typeof link.source === 'string' ? link.source : (link.source as Node).id
            const targetId = typeof link.target === 'string' ? link.target : (link.target as Node).id
            
            if (sourceId === d.id) {
              relatedNodeIds.add(targetId)
            }
            if (targetId === d.id) {
              relatedNodeIds.add(sourceId)
            }
          })
          
          // 降低非相关节点的透明度
          d3.selectAll<SVGGElement, Node>('.graph-node')
            .style('opacity', (nodeData) => {
              return relatedNodeIds.has(nodeData.id) ? 1 : 0.2
            })
          
          // 高亮相关连接
          d3.selectAll<SVGLineElement, Link>('.graph-link')
            .attr('stroke', (linkData) => {
              const sourceId = typeof linkData.source === 'string' ? linkData.source : (linkData.source as Node).id
              const targetId = typeof linkData.target === 'string' ? linkData.target : (linkData.target as Node).id
              
              if ((sourceId === d.id || targetId === d.id)) {
                return colorMap[d.level] || colorMap.default
              }
              return '#94a3b8'
            })
            .attr('stroke-opacity', (linkData) => {
              const sourceId = typeof linkData.source === 'string' ? linkData.source : (linkData.source as Node).id
              const targetId = typeof linkData.target === 'string' ? linkData.target : (linkData.target as Node).id
              
              return (sourceId === d.id || targetId === d.id) ? 0.8 : 0.1
            })
            .attr('stroke-width', (linkData) => {
              const sourceId = typeof linkData.source === 'string' ? linkData.source : (linkData.source as Node).id
              const targetId = typeof linkData.target === 'string' ? linkData.target : (linkData.target as Node).id
              
              return (sourceId === d.id || targetId === d.id) ? 3 : 1.5
            })
        }
      })

    // 添加文字标签（在圆圈内，支持多行）
    node.each(function(d) {
      const nodeGroup = d3.select(this)
      const words = d.name.split('')
      const maxCharsPerLine = Math.floor(d.size / 7)
      const lines: string[] = []
      
      // 智能分行
      if (words.length <= maxCharsPerLine) {
        lines.push(d.name)
      } else if (words.length <= maxCharsPerLine * 2) {
        // 两行
        const mid = Math.ceil(words.length / 2)
        lines.push(words.slice(0, mid).join(''))
        lines.push(words.slice(mid).join(''))
      } else {
        // 截断
        lines.push(words.slice(0, maxCharsPerLine - 1).join('') + '...')
      }
      
      const fontSize = Math.max(9, Math.min(14, d.size / 3.5))
      const lineHeight = fontSize * 1.2
      const totalHeight = lines.length * lineHeight
      const startY = -totalHeight / 2 + lineHeight / 2
      
      lines.forEach((line, i) => {
        nodeGroup.append('text')
          .text(line)
          .attr('text-anchor', 'middle')
          .attr('dy', startY + i * lineHeight)
          .attr('font-size', `${fontSize}px`)
          .attr('font-weight', '600')
          .attr('fill', '#fff')
          .style('pointer-events', 'none')
          .style('user-select', 'none')
          .style('text-shadow', '0 1px 3px rgba(0,0,0,0.5)')
      })
    })

    // 更新位置
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as Node).x || 0)
        .attr('y1', d => (d.source as Node).y || 0)
        .attr('x2', d => (d.target as Node).x || 0)
        .attr('y2', d => (d.target as Node).y || 0)

      node.attr('transform', d => `translate(${d.x || 0},${d.y || 0})`)
    })

    // 拖拽函数
    function dragstarted(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      if (!event.active) simulation.alphaTarget(0.3).restart()
      event.subject.fx = event.subject.x
      event.subject.fy = event.subject.y
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      event.subject.fx = event.x
      event.subject.fy = event.y
    }

    function dragended(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
      if (!event.active) simulation.alphaTarget(0)
      event.subject.fx = null
      event.subject.fy = null
    }

    return () => {
      simulation.stop()
    }
  }, [mounted, nodes, links, width, height])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-96 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-xl">
        <div className="text-white">加载中...</div>
      </div>
    )
  }

  return (
    <div className="relative">
      <svg ref={svgRef} className="border border-gray-200 rounded-xl bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900" />
      
      {/* 图例 */}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-xl p-4 shadow-lg">
        <h4 className="text-sm font-bold text-gray-900 mb-3">节点类型</h4>
        <div className="space-y-2">
          {[
            { label: '初级', color: '#22c55e' },
            { label: '中级', color: '#3b82f6' },
            { label: '高级', color: '#a855f7' },
            { label: '错误', color: '#ef4444' },
            { label: '练习', color: '#06b6d4' },
            { label: '纠正', color: '#10b981' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded-full border-2 border-white shadow"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-700">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 操作提示 */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur rounded-xl p-3 shadow-lg">
        <div className="text-xs text-gray-600 space-y-1">
          <div>🖱️ 拖拽节点可移动</div>
          <div>🔍 滚轮可缩放</div>
          <div>👆 悬停查看详情</div>
          <div>👆👆 双击展开关联节点</div>
        </div>
      </div>

      {/* 节点详情卡片 */}
      {selectedNode && (
        <div className="absolute top-4 left-4 bg-white rounded-xl p-4 shadow-xl max-w-xs">
          <h4 className="text-lg font-bold text-gray-900 mb-2">{selectedNode.name}</h4>
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-600">ID:</span>
              <span className="text-gray-900 font-medium">{selectedNode.id}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">级别:</span>
              <span className="text-gray-900 font-medium">{selectedNode.level}</span>
            </div>
            {expandedNode?.id === selectedNode.id && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <span className="text-xs text-purple-600 font-medium">✨ 已展开关联节点</span>
              </div>
            )}
            {!expandedNode && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <span className="text-xs text-gray-500">💡 双击查看关联节点</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
