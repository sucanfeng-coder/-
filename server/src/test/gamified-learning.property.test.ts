/**
 * 游戏化学习模块属性测试
 * 使用 fast-check 进行属性测试，验证 BOPPPS 学习流程的 API 端点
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

import gamifiedLearningRouter from '../routes/gamified-learning'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())
    app.use('/api/gamified-learning', gamifiedLearningRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('Gamified Learning API 属性测试', () => {

    describe('GET /api/gamified-learning/progress/:studentId', () => {

        // 属性 1: 任意 studentId 都应该返回进度信息
        it('Property 1: 任意 studentId 应返回有效进度', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/gamified-learning/progress/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 2: 进度响应应包含必要字段
        it('Property 2: 进度应包含 currentLevel, completedLevels, totalPoints', async () => {
            const response = await request(app)
                .get('/api/gamified-learning/progress/test-student')

            const data = response.body.data
            expect(data).toHaveProperty('currentLevel')
            expect(data).toHaveProperty('completedLevels')
            expect(data).toHaveProperty('availableLevels')
            expect(data).toHaveProperty('totalPoints')
            expect(data).toHaveProperty('achievements')
            expect(typeof data.currentLevel).toBe('number')
            expect(Array.isArray(data.completedLevels)).toBe(true)
        })

        // 属性 3: totalPoints 应该是非负数
        it('Property 3: totalPoints 应为非负数', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 20 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/gamified-learning/progress/${encodeURIComponent(studentId)}`)

                        expect(response.body.data.totalPoints).toBeGreaterThanOrEqual(0)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('GET /api/gamified-learning/level/:levelId', () => {

        // 属性 4: 任意正整数 levelId 应返回关卡详情
        it('Property 4: 正整数 levelId 应返回关卡详情', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.integer({ min: 1, max: 100 }),
                    async (levelId) => {
                        const response = await request(app)
                            .get(`/api/gamified-learning/level/${levelId}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 5: 关卡详情应包含 BOPPPS 阶段
        it('Property 5: 关卡应包含 stages 数组', async () => {
            const response = await request(app)
                .get('/api/gamified-learning/level/1')

            const data = response.body.data
            expect(data).toHaveProperty('stages')
            expect(Array.isArray(data.stages)).toBe(true)
            expect(data.stages.length).toBeGreaterThan(0)
        })

        // 属性 6: 每个阶段应有 type 和 duration
        it('Property 6: 每个阶段应有 type 和 duration', async () => {
            const response = await request(app)
                .get('/api/gamified-learning/level/1')

            const stages = response.body.data.stages
            stages.forEach((stage: any) => {
                expect(stage).toHaveProperty('type')
                expect(stage).toHaveProperty('duration')
                expect(typeof stage.duration).toBe('number')
            })
        })
    })

    describe('POST /api/gamified-learning/start-level', () => {

        // 属性 7: 缺少必填字段应返回 400
        it('Property 7: 缺少 studentId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/start-level')
                .send({ levelId: '1' })

            expect(response.status).toBe(400)
        })

        // 属性 8: 缺少 levelId 应返回 400
        it('Property 8: 缺少 levelId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/start-level')
                .send({ studentId: 'test-student' })

            expect(response.status).toBe(400)
        })

        // 属性 9: 有效请求应返回 201 和 sessionId
        it('Property 9: 有效请求应返回 201 和 session', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    fc.string({ minLength: 1, maxLength: 10 }),
                    async (studentId, levelId) => {
                        const response = await request(app)
                            .post('/api/gamified-learning/start-level')
                            .send({ studentId, levelId })

                        expect(response.status).toBe(201)
                        expect(response.body.data).toHaveProperty('id')
                        expect(response.body.data).toHaveProperty('startedAt')
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('POST /api/gamified-learning/complete-stage', () => {

        // 属性 10: 缺少必填字段应返回 400
        it('Property 10: 缺少 sessionId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/complete-stage')
                .send({ stageType: 'bridge-in' })

            expect(response.status).toBe(400)
        })

        // 属性 11: 有效请求应返回成功
        it('Property 11: 有效完成阶段请求应成功', async () => {
            const stageTypes = ['bridge-in', 'objective', 'pre-assessment', 'participatory', 'post-assessment', 'summary']

            for (const stageType of stageTypes) {
                const response = await request(app)
                    .post('/api/gamified-learning/complete-stage')
                    .send({ sessionId: 'test-session', stageType, stageData: {} })

                expect(response.status).toBe(200)
                expect(response.body.data).toHaveProperty('completed')
            }
        })
    })

    describe('POST /api/gamified-learning/submit-assessment', () => {

        // 属性 12: 缺少必填字段应返回 400
        it('Property 12: 缺少必填字段应返回 400', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/submit-assessment')
                .send({ sessionId: 'test' })

            expect(response.status).toBe(400)
        })

        // 属性 13: 有效评估提交应返回分数
        it('Property 13: 有效评估应返回 score 和 feedback', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.constantFrom('pre', 'post', 'quiz'),
                    fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
                    async (assessmentType, answers) => {
                        const response = await request(app)
                            .post('/api/gamified-learning/submit-assessment')
                            .send({ sessionId: 'test-session', assessmentType, answers })

                        expect(response.status).toBe(200)
                        expect(response.body.data).toHaveProperty('score')
                        expect(response.body.data).toHaveProperty('totalQuestions')
                        expect(response.body.data).toHaveProperty('correctAnswers')
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 14: 分数应在合理范围内
        it('Property 14: 分数应在 0-100 范围内', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/submit-assessment')
                .send({ sessionId: 'test', assessmentType: 'pre', answers: ['a', 'b'] })

            const data = response.body.data
            expect(data.score).toBeGreaterThanOrEqual(0)
            expect(data.score).toBeLessThanOrEqual(100)
            expect(data.correctAnswers).toBeLessThanOrEqual(data.totalQuestions)
        })
    })

    describe('POST /api/gamified-learning/complete-level', () => {

        // 属性 15: 缺少 sessionId 应返回 400
        it('Property 15: 缺少 sessionId 应返回 400', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/complete-level')
                .send({})

            expect(response.status).toBe(400)
        })

        // 属性 16: 有效完成请求应返回奖励信息
        it('Property 16: 完成关卡应返回 pointsEarned 和 achievements', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (sessionId) => {
                        const response = await request(app)
                            .post('/api/gamified-learning/complete-level')
                            .send({ sessionId })

                        expect(response.status).toBe(200)
                        expect(response.body.data).toHaveProperty('pointsEarned')
                        expect(response.body.data).toHaveProperty('achievementsUnlocked')
                        expect(response.body.data).toHaveProperty('nextLevelUnlocked')
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 17: pointsEarned 应为非负数
        it('Property 17: pointsEarned 应为非负数', async () => {
            const response = await request(app)
                .post('/api/gamified-learning/complete-level')
                .send({ sessionId: 'test-session' })

            expect(response.body.data.pointsEarned).toBeGreaterThanOrEqual(0)
        })
    })
})
