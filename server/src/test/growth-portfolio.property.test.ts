/**
 * 成长档案模块属性测试
 * 测试学生档案、技能掌握、成就和学习报告 API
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

// Mock authorization middleware to allow all requests through
jest.mock('../middleware/authorization', () => ({
    requireTeacherOrStudentOwner: () => (_req: any, _res: any, next: any) => next(),
    requireTeacher: () => (_req: any, _res: any, next: any) => next(),
    requireAdmin: () => (_req: any, _res: any, next: any) => next(),
    requirePermission: () => (_req: any, _res: any, next: any) => next(),
}))

import growthPortfolioRouter from '../routes/growth-portfolio'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())

    app.use('/api/growth-portfolio', growthPortfolioRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('Growth Portfolio API 属性测试', () => {

    describe('GET /api/growth-portfolio/:studentId', () => {

        // 属性 1: 任意 studentId 都应返回档案数据
        it('Property 1: 任意 studentId 应返回有效档案', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 50 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/growth-portfolio/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(response.body.success).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 2: 档案响应应包含必要字段
        it('Property 2: 档案应包含 summary, skillMastery, achievements', async () => {
            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const data = response.body.data
            expect(data).toHaveProperty('summary')
            expect(data).toHaveProperty('skillMastery')
            expect(data).toHaveProperty('achievements')
            expect(data).toHaveProperty('pointsHistory')
        })

        // 属性 3: summary 应包含统计信息
        it('Property 3: summary 应包含 totalPoints 和 averageScore', async () => {
            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const summary = response.body.data.summary
            expect(summary).toHaveProperty('totalPoints')
            expect(summary).toHaveProperty('averageScore')
            expect(typeof summary.totalPoints).toBe('number')
            expect(typeof summary.averageScore).toBe('number')
        })

        // 属性 4: 日期过滤参数应被接受
        it('Property 4: 日期过滤参数应正常工作', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }),
                    fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }),
                    async (startDate, endDate) => {
                        const response = await request(app)
                            .get('/api/growth-portfolio/test-student')
                            .query({
                                startDate: startDate.toISOString(),
                                endDate: endDate.toISOString()
                            })

                        expect(response.status).toBe(200)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 5: 分类过滤应被接受
        it('Property 5: category 过滤参数应正常工作', async () => {
            const categories = ['发球技术', '击球技术', '步法技术', 'all']

            for (const category of categories) {
                const response = await request(app)
                    .get('/api/growth-portfolio/test-student')
                    .query({ category })

                expect(response.status).toBe(200)
            }
        })
    })

    describe('GET /api/growth-portfolio/reports/:studentId', () => {

        // 属性 6: 报告请求应返回数组
        it('Property 6: 报告应返回数组', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/growth-portfolio/reports/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(Array.isArray(response.body.data)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('GET /api/growth-portfolio/skills/:studentId', () => {

        // 属性 7: 技能掌握请求应返回数组
        it('Property 7: 技能掌握应返回数组', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 1, maxLength: 30 }),
                    async (studentId) => {
                        const response = await request(app)
                            .get(`/api/growth-portfolio/skills/${encodeURIComponent(studentId)}`)

                        expect(response.status).toBe(200)
                        expect(Array.isArray(response.body.data)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('GET /api/growth-portfolio/performance/:studentId', () => {

        // 属性 8: 性能历史请求应返回数组
        it('Property 8: 性能历史应返回数组', async () => {
            const periods = ['week', 'month', 'year']

            for (const period of periods) {
                const response = await request(app)
                    .get('/api/growth-portfolio/performance/test-student')
                    .query({ period })

                expect(response.status).toBe(200)
                expect(Array.isArray(response.body.data)).toBe(true)
            }
        })

        // 属性 9: 性能数据应包含日期和分数
        it('Property 9: 每条记录应有 date 和 score', async () => {
            const response = await request(app)
                .get('/api/growth-portfolio/performance/test-student')
                .query({ period: 'week' })

            const data = response.body.data
            if (data.length > 0) {
                data.forEach((record: any) => {
                    expect(record).toHaveProperty('date')
                    expect(record).toHaveProperty('score')
                })
            }
        })
    })

    describe('成就数据验证', () => {

        // 属性 10: 成就应有必要字段
        it('Property 10: 成就应包含 id, title, rarity', async () => {
            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const achievements = response.body.data.achievements
            if (achievements.length > 0) {
                achievements.forEach((ach: any) => {
                    expect(ach).toHaveProperty('id')
                    expect(ach).toHaveProperty('title')
                    expect(ach).toHaveProperty('rarity')
                })
            }
        })

        // 属性 11: 稀有度应在有效范围内
        it('Property 11: rarity 应为有效值', async () => {
            const validRarities = ['common', 'rare', 'epic', 'legendary']

            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const achievements = response.body.data.achievements
            achievements.forEach((ach: any) => {
                expect(validRarities).toContain(ach.rarity)
            })
        })
    })

    describe('技能掌握数据验证', () => {

        // 属性 12: masteryLevel 应在 0-100 范围内
        it('Property 12: masteryLevel 应在 0-100 范围内', async () => {
            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const skills = response.body.data.skillMastery
            skills.forEach((skill: any) => {
                expect(skill.masteryLevel).toBeGreaterThanOrEqual(0)
                expect(skill.masteryLevel).toBeLessThanOrEqual(100)
            })
        })

        // 属性 13: trend 应为有效值
        it('Property 13: trend 应为 improving/stable/declining', async () => {
            const validTrends = ['improving', 'stable', 'declining']

            const response = await request(app)
                .get('/api/growth-portfolio/test-student')

            const skills = response.body.data.skillMastery
            skills.forEach((skill: any) => {
                expect(validTrends).toContain(skill.trend)
            })
        })
    })
})
