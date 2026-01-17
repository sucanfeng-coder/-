/**
 * 向后兼容性测试
 * 
 * 验证旧 API 端点能够正确映射到新端点
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals'

// 模拟 Express request 和 response
const mockRequest = (path: string, method: string = 'GET') => ({
    path,
    method,
    url: path,
    ip: '127.0.0.1',
    get: (header: string) => header === 'User-Agent' ? 'test' : undefined,
})

const mockResponse = () => {
    const res: any = {
        headers: {} as Record<string, string>,
        setHeader: function (name: string, value: string) {
            this.headers[name] = value
            return this
        },
    }
    return res
}

const mockNext = () => jest.fn()

// 导入向后兼容中间件
import { backwardCompatibilityMiddleware, getApiMappings } from '../middleware/backward-compatibility'

describe('向后兼容中间件', () => {
    describe('API 映射表', () => {
        it('应该包含所有必要的映射', () => {
            const mappings = getApiMappings()

            expect(mappings.length).toBeGreaterThan(0)

            // 验证关键映射存在
            const patterns = mappings.map(m => m.oldPattern)

            expect(patterns).toContain('/api/old/student/:id')
            expect(patterns).toContain('/api/old/teacher/class/:classId')
            expect(patterns).toContain('/api/old/ai/chat')
        })

        it('每个映射应该有正确的格式', () => {
            const mappings = getApiMappings()

            mappings.forEach(mapping => {
                expect(mapping).toHaveProperty('oldPattern')
                expect(mapping).toHaveProperty('newPattern')
                expect(mapping.oldPattern).toMatch(/^\/api\/old\//)
            })
        })
    })

    describe('路径映射', () => {
        it('应该将学生端点映射到成长档案', () => {
            const req = mockRequest('/api/old/student/123') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/growth-portfolio/123')
            expect(res.headers['X-API-Deprecated']).toBe('true')
            expect(next).toHaveBeenCalled()
        })

        it('应该将教师班级端点映射到教学驾驶舱', () => {
            const req = mockRequest('/api/old/teacher/class/456') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/teaching-cockpit/class/456')
            expect(res.headers['X-API-Deprecated']).toBe('true')
        })

        it('应该将 AI 聊天端点映射到 AI 教练', () => {
            const req = mockRequest('/api/old/ai/chat') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/ai-coach/chat')
        })

        it('应该将游戏进度端点映射到游戏化学习', () => {
            const req = mockRequest('/api/old/game/progress/789') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/gamified-learning/progress/789')
        })

        it('应该将课程结构端点映射到课程学习', () => {
            const req = mockRequest('/api/old/course/structure') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/course-learning/structure')
        })
    })

    describe('非映射路径', () => {
        it('不应该修改新 API 路径', () => {
            const req = mockRequest('/api/growth-portfolio/123') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/growth-portfolio/123')
            expect(res.headers['X-API-Deprecated']).toBeUndefined()
        })

        it('不应该修改其他路径', () => {
            const req = mockRequest('/api/auth/login') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/auth/login')
            expect(res.headers['X-API-Deprecated']).toBeUndefined()
        })
    })

    describe('响应头', () => {
        it('应该设置废弃警告头', () => {
            const req = mockRequest('/api/old/student/123') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(res.headers['X-API-Deprecated']).toBe('true')
            expect(res.headers['X-API-Deprecated-Message']).toContain('已废弃')
            expect(res.headers['X-API-New-Endpoint']).toBe('/api/growth-portfolio/123')
        })
    })

    describe('查询字符串保留', () => {
        it('应该保留原始查询字符串', () => {
            const req = mockRequest('/api/old/student/123') as any
            req.url = '/api/old/student/123?page=1&limit=10'
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/growth-portfolio/123?page=1&limit=10')
        })
    })

    describe('复杂路径参数', () => {
        it('应该正确处理多个路径参数', () => {
            const req = mockRequest('/api/old/student/123/reports') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/growth-portfolio/reports/123')
        })

        it('应该正确处理热力图端点', () => {
            const req = mockRequest('/api/old/teacher/class/456/heatmap') as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe('/api/teaching-cockpit/heatmap/456')
        })
    })
})

describe('向后兼容性 - 全面端点测试', () => {
    const testCases = [
        // 学生成长档案
        { old: '/api/old/student/s1', new: '/api/growth-portfolio/s1' },
        { old: '/api/old/student/s1/reports', new: '/api/growth-portfolio/reports/s1' },
        { old: '/api/old/student/s1/skills', new: '/api/growth-portfolio/skills/s1' },
        { old: '/api/old/student/s1/performance', new: '/api/growth-portfolio/performance/s1' },

        // 教学驾驶舱
        { old: '/api/old/teacher/class', new: '/api/teaching-cockpit/class' },
        { old: '/api/old/teacher/class/c1', new: '/api/teaching-cockpit/class/c1' },
        { old: '/api/old/teacher/class/c1/heatmap', new: '/api/teaching-cockpit/heatmap/c1' },
        { old: '/api/old/teacher/student/s1', new: '/api/teaching-cockpit/student/s1' },

        // AI 教练
        { old: '/api/old/ai/analyze-video', new: '/api/ai-coach/analyze-video' },
        { old: '/api/old/ai/analyze-image', new: '/api/ai-coach/analyze-image' },
        { old: '/api/old/ai/chat', new: '/api/ai-coach/chat' },
        { old: '/api/old/ai/prescription/s1', new: '/api/ai-coach/prescription/s1' },

        // 游戏化学习
        { old: '/api/old/game/progress/s1', new: '/api/gamified-learning/progress/s1' },
        { old: '/api/old/game/level/l1', new: '/api/gamified-learning/level/l1' },
        { old: '/api/old/game/start-level', new: '/api/gamified-learning/start-level' },

        // 课程学习
        { old: '/api/old/course/structure', new: '/api/course-learning/structure' },
        { old: '/api/old/course/topic/t1', new: '/api/course-learning/topic/t1' },
        { old: '/api/old/course/progress', new: '/api/course-learning/progress' },
    ]

    testCases.forEach(({ old, new: expected }) => {
        it(`${old} → ${expected}`, () => {
            const req = mockRequest(old) as any
            const res = mockResponse()
            const next = mockNext()

            backwardCompatibilityMiddleware(req, res, next)

            expect(req.url).toBe(expected)
        })
    })
})
