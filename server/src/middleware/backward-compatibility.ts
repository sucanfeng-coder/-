/**
 * 向后兼容性中间件
 * 
 * 功能：将旧 API 端点映射到新的模块化 API 端点
 * 用途：确保旧版客户端在迁移期间仍能正常工作
 * 
 * @author 开发者 D
 * @since 2026-01-16
 */

import { Request, Response, NextFunction } from 'express'
import { logger } from '@/utils/logger'

/**
 * API 映射配置接口
 */
interface ApiMapping {
    // 旧端点模式（支持路径参数，如 :id）
    oldPattern: string
    // 新端点模式
    newPattern: string
    // 是否需要日志记录（默认 true）
    logUsage?: boolean
}

/**
 * API 映射表
 * 
 * 将旧的 API 端点映射到新的模块化端点
 * 格式：{ oldPattern: '/api/old/...', newPattern: '/api/new/...' }
 */
const API_MAPPINGS: ApiMapping[] = [
    // 学生成长档案相关
    {
        oldPattern: '/api/old/student/:id',
        newPattern: '/api/growth-portfolio/:id',
    },
    {
        oldPattern: '/api/old/student/:id/reports',
        newPattern: '/api/growth-portfolio/reports/:id',
    },
    {
        oldPattern: '/api/old/student/:id/skills',
        newPattern: '/api/growth-portfolio/skills/:id',
    },
    {
        oldPattern: '/api/old/student/:id/performance',
        newPattern: '/api/growth-portfolio/performance/:id',
    },

    // 教师驾驶舱相关
    {
        oldPattern: '/api/old/teacher/class',
        newPattern: '/api/teaching-cockpit/class',
    },
    {
        oldPattern: '/api/old/teacher/class/:classId',
        newPattern: '/api/teaching-cockpit/class/:classId',
    },
    {
        oldPattern: '/api/old/teacher/class/:classId/heatmap',
        newPattern: '/api/teaching-cockpit/heatmap/:classId',
    },
    {
        oldPattern: '/api/old/teacher/student/:studentId',
        newPattern: '/api/teaching-cockpit/student/:studentId',
    },
    {
        oldPattern: '/api/old/teacher/lesson-prep',
        newPattern: '/api/teaching-cockpit/lesson-prep',
    },
    {
        oldPattern: '/api/old/teacher/resources',
        newPattern: '/api/teaching-cockpit/resources',
    },
    {
        oldPattern: '/api/old/teacher/activity/:classId',
        newPattern: '/api/teaching-cockpit/activity/:classId',
    },

    // AI 教练相关
    {
        oldPattern: '/api/old/ai/analyze-video',
        newPattern: '/api/ai-coach/analyze-video',
    },
    {
        oldPattern: '/api/old/ai/analyze-image',
        newPattern: '/api/ai-coach/analyze-image',
    },
    {
        oldPattern: '/api/old/ai/chat',
        newPattern: '/api/ai-coach/chat',
    },
    {
        oldPattern: '/api/old/ai/prescription/:studentId',
        newPattern: '/api/ai-coach/prescription/:studentId',
    },
    {
        oldPattern: '/api/old/ai/history/:studentId',
        newPattern: '/api/ai-coach/history/:studentId',
    },

    // 游戏化学习相关
    {
        oldPattern: '/api/old/game/progress/:studentId',
        newPattern: '/api/gamified-learning/progress/:studentId',
    },
    {
        oldPattern: '/api/old/game/level/:levelId',
        newPattern: '/api/gamified-learning/level/:levelId',
    },
    {
        oldPattern: '/api/old/game/start-level',
        newPattern: '/api/gamified-learning/start-level',
    },
    {
        oldPattern: '/api/old/game/complete-stage',
        newPattern: '/api/gamified-learning/complete-stage',
    },
    {
        oldPattern: '/api/old/game/submit-assessment',
        newPattern: '/api/gamified-learning/submit-assessment',
    },
    {
        oldPattern: '/api/old/game/complete-level',
        newPattern: '/api/gamified-learning/complete-level',
    },

    // 课程学习相关
    {
        oldPattern: '/api/old/course/structure',
        newPattern: '/api/course-learning/structure',
    },
    {
        oldPattern: '/api/old/course/topic/:topicId',
        newPattern: '/api/course-learning/topic/:topicId',
    },
    {
        oldPattern: '/api/old/course/progress',
        newPattern: '/api/course-learning/progress',
    },
    {
        oldPattern: '/api/old/course/recommendations/:studentId',
        newPattern: '/api/course-learning/recommendations/:studentId',
    },
]

/**
 * 将路径模式转换为正则表达式
 * 例如：'/api/old/student/:id' -> /^\/api\/old\/student\/([^\/]+)$/
 * 
 * @param pattern - 包含路径参数的模式字符串
 * @returns 正则表达式和参数名称数组
 */
function patternToRegex(pattern: string): { regex: RegExp; paramNames: string[] } {
    const paramNames: string[] = []

    // 转义正则特殊字符，但保留 :paramName 格式的参数
    const regexPattern = pattern
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // 转义特殊字符
        .replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, paramName) => {
            paramNames.push(paramName)
            return '([^/]+)' // 匹配非斜杠字符
        })

    return {
        regex: new RegExp(`^${regexPattern}$`),
        paramNames,
    }
}

/**
 * 将新模式中的参数占位符替换为实际值
 * 
 * @param newPattern - 新端点模式
 * @param params - 参数名到值的映射
 * @returns 替换后的实际路径
 */
function replaceParams(newPattern: string, params: Record<string, string>): string {
    let result = newPattern
    for (const [name, value] of Object.entries(params)) {
        result = result.replace(`:${name}`, value)
    }
    return result
}

/**
 * 尝试映射旧 API 路径到新路径
 * 
 * @param originalPath - 原始请求路径
 * @returns 映射结果，如果没有匹配返回 null
 */
function tryMapPath(originalPath: string): { newPath: string; mapping: ApiMapping } | null {
    for (const mapping of API_MAPPINGS) {
        const { regex, paramNames } = patternToRegex(mapping.oldPattern)
        const match = originalPath.match(regex)

        if (match) {
            // 提取路径参数
            const params: Record<string, string> = {}
            paramNames.forEach((name, index) => {
                params[name] = match[index + 1]
            })

            // 构建新路径
            const newPath = replaceParams(mapping.newPattern, params)

            return { newPath, mapping }
        }
    }

    return null
}

/**
 * 向后兼容性中间件
 * 
 * 拦截旧 API 请求，透明地将其重定向到新的模块化 API 端点
 * 同时添加废弃警告响应头，提醒客户端更新
 */
export function backwardCompatibilityMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const originalPath = req.path
    const result = tryMapPath(originalPath)

    if (result) {
        const { newPath, mapping } = result

        // 记录旧 API 使用情况（用于监控迁移进度）
        if (mapping.logUsage !== false) {
            logger.warn(`[API 兼容] 旧 API 调用检测: ${originalPath} -> ${newPath}`, {
                originalPath,
                newPath,
                method: req.method,
                userAgent: req.get('User-Agent'),
                ip: req.ip,
            })
        }

        // 重写请求 URL
        const queryString = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
        req.url = newPath + queryString

        // 添加废弃警告响应头
        res.setHeader('X-API-Deprecated', 'true')
        res.setHeader('X-API-Deprecated-Message',
            `此端点已废弃，请使用新端点: ${newPath}`)
        res.setHeader('X-API-New-Endpoint', newPath)
    }

    next()
}

/**
 * 获取所有 API 映射（用于文档生成或调试）
 */
export function getApiMappings(): ApiMapping[] {
    return [...API_MAPPINGS]
}

/**
 * 添加自定义 API 映射（用于扩展或测试）
 */
export function addApiMapping(mapping: ApiMapping): void {
    API_MAPPINGS.push(mapping)
}

export default backwardCompatibilityMiddleware
