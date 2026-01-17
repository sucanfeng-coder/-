/**
 * AI 教练模块属性测试
 * 使用 fast-check 进行属性测试，验证 API 输入验证、响应格式和边界条件
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'

// Mock auth middleware before importing routes
jest.mock('../middleware/auth', () => ({
    authMiddleware: (req: any, _res: any, next: any) => {
        req.user = { id: 'test-student-1', role: 'STUDENT', username: 'test', email: 'test@test.com' }
        next()
    },
    requireStudent: (_req: any, _res: any, next: any) => next(),
    requireTeacher: (_req: any, _res: any, next: any) => next(),
    requireRole: () => (_req: any, _res: any, next: any) => next(),
}))

import aiCoachRouter from '../routes/ai-coach'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())

    app.use('/api/ai-coach', aiCoachRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('AI Coach API 属性测试', () => {

    describe('POST /api/ai-coach/analyze-video', () => {

        // 属性 1: 任意有效 URL 都应该返回 201 状态码
        it('Property 1: 有效请求应返回 201 状态码', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.webUrl(),
                    async (videoUrl) => {
                        const response = await request(app)
                            .post('/api/ai-coach/analyze-video')
                            .send({ videoUrl })

                        expect(response.status).toBe(201)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 2: 响应应该包含必要字段
        it('Property 2: 响应应包含 id, studentId, timestamp 字段', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.webUrl(),
                    async (videoUrl) => {
                        const response = await request(app)
                            .post('/api/ai-coach/analyze-video')
                            .send({ videoUrl })

                        const data = response.body.data
                        expect(data).toHaveProperty('id')
                        expect(data).toHaveProperty('studentId')
                        expect(data).toHaveProperty('timestamp')
                        expect(data).toHaveProperty('overallScore')
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 3: overallScore 应该在 0-100 之间
        it('Property 3: overallScore 应在合理范围内 (0-100)', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.webUrl(),
                    async (videoUrl) => {
                        const response = await request(app)
                            .post('/api/ai-coach/analyze-video')
                            .send({ videoUrl })

                        const score = response.body.data.overallScore
                        expect(score).toBeGreaterThanOrEqual(0)
                        expect(score).toBeLessThanOrEqual(100)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('POST /api/ai-coach/analyze-image', () => {

        // 属性 4: 任意图片 URL 都应该返回有效响应
        it('Property 4: 图片分析应返回 201 状态码', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.webUrl(),
                    async (imageUrl) => {
                        const response = await request(app)
                            .post('/api/ai-coach/analyze-image')
                            .send({ imageUrl })

                        expect(response.status).toBe(201)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 5: 响应应包含反馈信息
        it('Property 5: 响应应包含 feedback 字段', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.webUrl(),
                    async (imageUrl) => {
                        const response = await request(app)
                            .post('/api/ai-coach/analyze-image')
                            .send({ imageUrl })

                        expect(response.body.data).toHaveProperty('feedback')
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('POST /api/ai-coach/chat', () => {

        // 属性 6: 空消息应返回 400 错误
        it('Property 6: 空消息应返回 400 错误', async () => {
            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send({ message: '' })

            expect(response.status).toBe(400)
        })

        // 属性 7: 缺少消息字段应返回 400 错误
        it('Property 7: 缺少消息字段应返回 400 错误', async () => {
            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send({})

            expect(response.status).toBe(400)
        })

        // 属性 8: 任意非空消息都应该返回有效响应
        it('Property 8: 非空消息应返回 200 状态码', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 1000 }),
                    async (message) => {
                        const response = await request(app)
                            .post('/api/ai-coach/chat')
                            .send({ message })

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 9: 响应应包含 conversationId
        it('Property 9: 响应应包含 conversationId', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 100 }),
                    async (message) => {
                        const response = await request(app)
                            .post('/api/ai-coach/chat')
                            .send({ message })

                        expect(response.body.data).toHaveProperty('conversationId')
                        expect(response.body.data).toHaveProperty('timestamp')
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('GET /api/ai-coach/prescription/:studentId', () => {

        // 属性 10: 任意 studentId 都应该返回训练处方
        it('Property 10: 任意 studentId 应返回有效处方', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/ai-coach/prescription/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 11: 处方响应应包含必要字段
        it('Property 11: 处方应包含 focusAreas, exercises, duration', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')

            const data = response.body.data
            expect(data).toHaveProperty('focusAreas')
            expect(data).toHaveProperty('exercises')
            expect(data).toHaveProperty('duration')
            expect(data).toHaveProperty('difficulty')
            expect(Array.isArray(data.focusAreas)).toBe(true)
            expect(Array.isArray(data.exercises)).toBe(true)
        })

        // 属性 12: GET 请求应该是幂等的
        it('Property 12: GET 请求应具有幂等性', async () => {
            const studentId = 'idempotent-test-student'

            const response1 = await request(app)
                .get(`/api/ai-coach/prescription/${studentId}`)
            const response2 = await request(app)
                .get(`/api/ai-coach/prescription/${studentId}`)

            expect(response1.status).toBe(response2.status)
            // 结构应该相同（时间戳可能不同）
            expect(response1.body.data).toHaveProperty('focusAreas')
            expect(response2.body.data).toHaveProperty('focusAreas')
        })
    })

    describe('GET /api/ai-coach/history/:studentId', () => {

        // 属性 13: 历史记录应返回数组
        it('Property 13: 历史记录应返回数组', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/ai-coach/history/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(Array.isArray(response.body.data)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 14: 分页参数应该被接受
        it('Property 14: 分页参数应被正确处理', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.integer({ min: 1, max: 100 }),
                    fc.integer({ min: 1, max: 50 }),
                    async (page, pageSize) => {
                        const response = await request(app)
                            .get('/api/ai-coach/history/test-student')
                            .query({ page, pageSize })

                        expect(response.status).toBe(200)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })
})
