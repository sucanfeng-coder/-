/**
 * 纠错建议服务属性测试
 * 
 * Feature: neo4j-knowledge-graph-integration
 * Property 2: 纠错链路完整性
 * Validates: Requirements 2.1, 2.2, 2.3, 2.4
 * 
 * 对于任意包含错误标签的练习记录，系统返回的纠错建议应该包含完整的链路：
 * Mistake 节点 → Correction 节点 → Drill 节点（如果存在），
 * 且每个节点都包含必要的描述信息
 */
import * as fc from 'fast-check'

// ============ 数据类型定义 ============

interface Mistake {
  id: string
  name: string
  category: string
  description: string
}

interface Correction {
  id: string
  name: string
  method: string
}

interface Drill {
  id: string
  name: string
  duration_min: number
  intensity: '低' | '中' | '高'
  setup: string
}

interface CorrectionGraph {
  mistakes: Mistake[]
  corrections: Correction[]
  drills: Drill[]
  // 关系映射
  fixedByMap: Map<string, string[]>      // mistakeId -> correctionIds
  practiceWithMap: Map<string, string[]> // correctionId -> drillIds
}

interface CorrectionSuggestion {
  mistake: Mistake
  correction: Correction | null
  recommendedDrills: Drill[]
  priority: number
}

interface CorrectionChain {
  mistake: Mistake
  corrections: Correction[]
  drills: Drill[]
  estimatedPracticeTime: number
}

// ============ 数据生成器 ============

const mistakeArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 30 }),
  category: fc.constantFrom('关键错误', '常见错误', '轻微错误'),
  description: fc.string({ minLength: 1, maxLength: 100 })
})

const correctionArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 30 }),
  method: fc.string({ minLength: 1, maxLength: 100 })
})

const drillArbitrary = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 30 }),
  duration_min: fc.integer({ min: 5, max: 60 }),
  intensity: fc.constantFrom('低', '中', '高') as fc.Arbitrary<'低' | '中' | '高'>,
  setup: fc.string({ minLength: 1, maxLength: 100 })
})

/**
 * 纠错图谱生成器
 */
const correctionGraphArbitrary = fc.tuple(
  fc.array(mistakeArbitrary, { minLength: 1, maxLength: 5 }),
  fc.array(correctionArbitrary, { minLength: 1, maxLength: 5 }),
  fc.array(drillArbitrary, { minLength: 1, maxLength: 5 })
).chain(([mistakes, corrections, drills]) => {
  // 生成 FIXED_BY 关系
  const fixedByArbitrary = fc.array(
    fc.tuple(
      fc.integer({ min: 0, max: mistakes.length - 1 }),
      fc.integer({ min: 0, max: corrections.length - 1 })
    ),
    { maxLength: mistakes.length * 2 }
  )
  
  // 生成 PRACTICE_WITH 关系
  const practiceWithArbitrary = fc.array(
    fc.tuple(
      fc.integer({ min: 0, max: corrections.length - 1 }),
      fc.integer({ min: 0, max: drills.length - 1 })
    ),
    { maxLength: corrections.length * 2 }
  )
  
  return fc.tuple(fixedByArbitrary, practiceWithArbitrary).map(([fixedByRels, practiceWithRels]) => {
    const fixedByMap = new Map<string, string[]>()
    const practiceWithMap = new Map<string, string[]>()
    
    for (const [mistakeIdx, correctionIdx] of fixedByRels) {
      const mistakeId = mistakes[mistakeIdx].id
      const correctionId = corrections[correctionIdx].id
      
      if (!fixedByMap.has(mistakeId)) {
        fixedByMap.set(mistakeId, [])
      }
      if (!fixedByMap.get(mistakeId)!.includes(correctionId)) {
        fixedByMap.get(mistakeId)!.push(correctionId)
      }
    }
    
    for (const [correctionIdx, drillIdx] of practiceWithRels) {
      const correctionId = corrections[correctionIdx].id
      const drillId = drills[drillIdx].id
      
      if (!practiceWithMap.has(correctionId)) {
        practiceWithMap.set(correctionId, [])
      }
      if (!practiceWithMap.get(correctionId)!.includes(drillId)) {
        practiceWithMap.get(correctionId)!.push(drillId)
      }
    }
    
    return {
      mistakes,
      corrections,
      drills,
      fixedByMap,
      practiceWithMap
    } as CorrectionGraph
  })
})

// ============ 纯函数实现（用于测试） ============

/**
 * 获取纠错建议（纯函数实现）
 */
function getCorrectionSuggestions(
  graph: CorrectionGraph,
  errorTags: string[]
): CorrectionSuggestion[] {
  const { mistakes, corrections, drills, fixedByMap, practiceWithMap } = graph
  
  // 创建查找映射
  const correctionById = new Map(corrections.map(c => [c.id, c]))
  const drillById = new Map(drills.map(d => [d.id, d]))
  
  const suggestions: CorrectionSuggestion[] = []
  
  for (const mistake of mistakes) {
    // 检查是否匹配错误标签
    const matches = errorTags.some(tag => 
      mistake.name.includes(tag) ||
      mistake.category.includes(tag) ||
      mistake.description.includes(tag)
    )
    
    if (!matches && errorTags.length > 0) continue
    
    // 获取纠正方法
    const correctionIds = fixedByMap.get(mistake.id) || []
    const correction = correctionIds.length > 0 
      ? correctionById.get(correctionIds[0]) || null
      : null
    
    // 获取推荐练习
    const recommendedDrills: Drill[] = []
    for (const correctionId of correctionIds) {
      const drillIds = practiceWithMap.get(correctionId) || []
      for (const drillId of drillIds) {
        const drill = drillById.get(drillId)
        if (drill && !recommendedDrills.some(d => d.id === drill.id)) {
          recommendedDrills.push(drill)
        }
      }
    }
    
    // 计算优先级
    const priority = mistake.category === '关键错误' ? 1 
      : mistake.category === '常见错误' ? 2 
      : 3
    
    suggestions.push({
      mistake,
      correction,
      recommendedDrills,
      priority
    })
  }
  
  return suggestions.sort((a, b) => a.priority - b.priority)
}

/**
 * 获取完整纠错链路（纯函数实现）
 */
function getCorrectionChain(
  graph: CorrectionGraph,
  mistakeId: string
): CorrectionChain | null {
  const { mistakes, corrections, drills, fixedByMap, practiceWithMap } = graph
  
  const mistake = mistakes.find(m => m.id === mistakeId)
  if (!mistake) return null
  
  const correctionById = new Map(corrections.map(c => [c.id, c]))
  const drillById = new Map(drills.map(d => [d.id, d]))
  
  const correctionIds = fixedByMap.get(mistakeId) || []
  const chainCorrections: Correction[] = []
  const chainDrills: Drill[] = []
  
  for (const correctionId of correctionIds) {
    const correction = correctionById.get(correctionId)
    if (correction) {
      chainCorrections.push(correction)
      
      const drillIds = practiceWithMap.get(correctionId) || []
      for (const drillId of drillIds) {
        const drill = drillById.get(drillId)
        if (drill && !chainDrills.some(d => d.id === drill.id)) {
          chainDrills.push(drill)
        }
      }
    }
  }
  
  const estimatedPracticeTime = chainDrills.reduce(
    (total, drill) => total + drill.duration_min,
    0
  )
  
  return {
    mistake,
    corrections: chainCorrections,
    drills: chainDrills,
    estimatedPracticeTime
  }
}

// ============ 属性测试 ============

describe('Correction Chain Completeness Properties', () => {
  /**
   * Property 2: 纠错链路完整性
   * 
   * 对于任意包含错误标签的练习记录，系统返回的纠错建议应该包含完整的链路
   */
  it('Property 2: 纠错建议应该包含完整的链路信息', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        fc.array(fc.string({ minLength: 1, maxLength: 10 }), { minLength: 1, maxLength: 3 }),
        (graph, errorTags) => {
          const suggestions = getCorrectionSuggestions(graph, errorTags)
          
          for (const suggestion of suggestions) {
            // 验证 Mistake 节点包含必要信息
            if (!suggestion.mistake.id || 
                !suggestion.mistake.name || 
                !suggestion.mistake.description) {
              return false
            }
            
            // 如果有 Correction，验证其包含必要信息
            if (suggestion.correction) {
              if (!suggestion.correction.id || 
                  !suggestion.correction.name || 
                  !suggestion.correction.method) {
                return false
              }
            }
            
            // 验证所有 Drill 都包含必要信息
            for (const drill of suggestion.recommendedDrills) {
              if (!drill.id || !drill.name || drill.duration_min === undefined) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 2.1: 纠错链路应该遵循正确的关系路径
   */
  it('Property 2.1: 推荐的练习应该通过 FIXED_BY -> PRACTICE_WITH 路径关联', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        (graph) => {
          for (const mistake of graph.mistakes) {
            const chain = getCorrectionChain(graph, mistake.id)
            if (!chain) continue
            
            // 验证所有 Correction 都通过 FIXED_BY 关系关联
            const validCorrectionIds = graph.fixedByMap.get(mistake.id) || []
            for (const correction of chain.corrections) {
              if (!validCorrectionIds.includes(correction.id)) {
                return false
              }
            }
            
            // 验证所有 Drill 都通过 PRACTICE_WITH 关系关联
            const validDrillIds = new Set<string>()
            for (const correctionId of validCorrectionIds) {
              const drillIds = graph.practiceWithMap.get(correctionId) || []
              drillIds.forEach(id => validDrillIds.add(id))
            }
            
            for (const drill of chain.drills) {
              if (!validDrillIds.has(drill.id)) {
                return false
              }
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 2.2: 练习时间估算应该是所有练习时长的总和
   */
  it('Property 2.2: 练习时间估算应该等于所有练习时长的总和', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        (graph) => {
          for (const mistake of graph.mistakes) {
            const chain = getCorrectionChain(graph, mistake.id)
            if (!chain) continue
            
            const expectedTime = chain.drills.reduce(
              (total, drill) => total + drill.duration_min,
              0
            )
            
            if (chain.estimatedPracticeTime !== expectedTime) {
              return false
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 2.3: 纠错建议应该按优先级排序
   */
  it('Property 2.3: 纠错建议应该按优先级排序（关键错误 > 常见错误 > 轻微错误）', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        fc.array(fc.string({ minLength: 1, maxLength: 10 }), { maxLength: 3 }),
        (graph, errorTags) => {
          const suggestions = getCorrectionSuggestions(graph, errorTags)
          
          // 验证排序
          for (let i = 1; i < suggestions.length; i++) {
            if (suggestions[i].priority < suggestions[i - 1].priority) {
              return false
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  /**
   * Property 2.4: 纠错链路中的练习不应该重复
   */
  it('Property 2.4: 纠错链路中的练习不应该重复', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        (graph) => {
          for (const mistake of graph.mistakes) {
            const chain = getCorrectionChain(graph, mistake.id)
            if (!chain) continue
            
            const drillIds = chain.drills.map(d => d.id)
            const uniqueDrillIds = new Set(drillIds)
            
            if (drillIds.length !== uniqueDrillIds.size) {
              return false
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})

describe('Correction Suggestion Matching Properties', () => {
  /**
   * Property: 匹配的错误应该包含错误标签中的关键词
   */
  it('返回的错误应该与错误标签匹配', () => {
    fc.assert(
      fc.property(
        correctionGraphArbitrary,
        (graph) => {
          // 使用图谱中实际存在的错误名称作为标签
          if (graph.mistakes.length === 0) return true
          
          const errorTag = graph.mistakes[0].name.substring(0, 3)
          const suggestions = getCorrectionSuggestions(graph, [errorTag])
          
          // 如果有结果，每个结果都应该匹配标签
          for (const suggestion of suggestions) {
            const matches = 
              suggestion.mistake.name.includes(errorTag) ||
              suggestion.mistake.category.includes(errorTag) ||
              suggestion.mistake.description.includes(errorTag)
            
            if (!matches) {
              return false
            }
          }
          
          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
