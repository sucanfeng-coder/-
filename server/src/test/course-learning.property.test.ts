/**
 * 课程学习模块属性测试
 * 测试课程结构、主题详情、进度记录和推荐 API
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

import courseLearningRouter from '../routes/course-learning'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())

    app.use('/api/course-learning', courseLearningRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('Course Learning API 属性测试', () => {

    describe('GET /api/course-learning/structure', () => {

        // 属性 1: 课程结构请求应返回有效响应
        it('Property 1: 课程结构应返回 200', async () => {
            const response = await request(app)
                .get('/api/course-learning/structure')

            expect(response.status).toBe(200)
            expect(response.body.success).toBe(true)
        })

        // 属性 2: 结构应包含 nodes 和 edges
        it('Property 2: 结构应包含 nodes, edges, rootTopics', async () => {
            const response = await request(app)
                .get('/api/course-learning/structure')

            const data = response.body.data
            expect(data).toHaveProperty('nodes')
            expect(data).toHaveProperty('edges')
            expect(data).toHaveProperty('rootTopics')
            expect(Array.isArray(data.nodes)).toBe(true)
            expect(Array.isArray(data.edges)).toBe(true)
        })

        // 属性 3: GET 请求应该是幂等的
        it('Property 3: GET 请求应是幂等的', async () => {
            const response1 = await request(app).get('/api/course-learning/structure')
            const response2 = await request(app).get('/api/course-learning/structure')

            expect(response1.status).toBe(response2.status)
            expect(response1.body.success).toBe(response2.body.success)
        })
    })

    describe('GET /api/course-learning/topic/:topicId', () => {

        // 属性 4: 任意 topicId 应返回主题详情
        it('Property 4: 任意 topicId 应返回主题详情', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (topicId) => {
                        const response = await request(app)
                            .get(`/api/course-learning/topic/${encodeURIComponent(topicId)}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 5: 主题详情应包含必要字段
        it('Property 5: 主题应包含 title, description, learningObjectives', async () => {
            const response = await request(app)
                .get('/api/course-learning/topic/test-topic')

            const data = response.body.data
            expect(data).toHaveProperty('id')
            expect(data).toHaveProperty('title')
            expect(data).toHaveProperty('description')
            expect(data).toHaveProperty('learningObjectives')
            expect(data).toHaveProperty('prerequisites')
            expect(data).toHaveProperty('resources')
        })
    })

    describe('GET /api/course-learning/resources/:topicId', () => {

        // 属性 6: 资源请求应返回数组
        it('Property 6: 资源应返回数组', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    async (topicId) => {
                        const response = await request(app)
                            .get(`/api/course-learning/resources/${encodeURIComponent(topicId)}`)

                        expect(response.status).toBe(200)
                        expect(Array.isArray(response.body.data)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('POST /api/course-learning/progress', () => {

        // 属性 7: 缺少 studentId 应返回 400
        it('Property 7: 缺少 studentId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/course-learning/progress')
                .send({ topicId: 'test-topic' })

            expect(response.status).toBe(400)
        })

        // 属性 8: 缺少 topicId 应返回 400
        it('Property 8: 缺少 topicId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/course-learning/progress')
                .send({ studentId: 'test-student' })

            expect(response.status).toBe(400)
        })

        // 属性 9: 有效请求应返回成功
        it('Property 9: 有效进度记录应返回 200', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    fc.string({ minLength: 1, maxLength: 30 }),
                    fc.boolean(),
                    async (studentId, topicId, completed) => {
                        const response = await request(app)
                            .post('/api/course-learning/progress')
                            .send({ studentId, topicId, completed })

                        expect(response.status).toBe(200)
                        expect(response.body.data).toHaveProperty('studentId')
                        expect(response.body.data).toHaveProperty('topicId')
                        expect(response.body.data).toHaveProperty('updatedAt')
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 10: completed 字段应正确反映输入
        it('Property 10: completed 应正确反映输入值', async () => {
            const testCases = [true, false]

            for (const completed of testCases) {
                const response = await request(app)
                    .post('/api/course-learning/progress')
                    .send({ studentId: 'test', topicId: 'topic-1', completed })

                expect(response.body.data.completed).toBe(completed)
            }
        })
    })

    describe('GET /api/course-learning/recommendations/:studentId', () => {

        // 属性 11: 推荐请求应返回数组
        it('Property 11: 推荐应返回数组', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/course-learning/recommendations/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(Array.isArray(response.body.data)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('GET /api/course-learning/progress/:studentId', () => {

        // 属性 12: 进度查询应返回有效响应
        it('Property 12: 进度查询应返回有效响应', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/course-learning/progress/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 13: 进度应包含必要字段
        it('Property 13: 进度应包含 completedTopics 和 completionPercentage', async () => {
            const response = await request(app)
                .get('/api/course-learning/progress/test-student')

            const data = response.body.data
            expect(data).toHaveProperty('studentId')
            expect(data).toHaveProperty('completedTopics')
            expect(data).toHaveProperty('inProgressTopics')
            expect(data).toHaveProperty('totalTopics')
            expect(data).toHaveProperty('completionPercentage')
        })

        // 属性 14: completionPercentage 应在 0-100 范围内
        it('Property 14: completionPercentage 应在 0-100 范围内', async () => {
            const response = await request(app)
                .get('/api/course-learning/progress/test-student')

            const percentage = response.body.data.completionPercentage
            expect(percentage).toBeGreaterThanOrEqual(0)
            expect(percentage).toBeLessThanOrEqual(100)
        })
    })
})
