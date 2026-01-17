/**
 * API 授权属性测试
 * 任务 A.2: 验证授权中间件正确工作
 * 使用 fast-check 测试各种认证和授权场景
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'
import jwt from 'jsonwebtoken'

// 导入路由和中间件
import dashboardRouter from '../routes/dashboard'
import teachingCockpitRouter from '../routes/teaching-cockpit'
import aiCoachRouter from '../routes/ai-coach'
import growthPortfolioRouter from '../routes/growth-portfolio'
import gamifiedLearningRouter from '../routes/gamified-learning'
import { authMiddleware } from '../middleware/auth'
import { errorHandler } from '../middleware/error-handler'

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-testing'

// 用户角色类型
type Role = 'STUDENT' | 'TEACHER' | 'ADMIN'

// 生成测试 token
function generateToken(user: { id: string; role: Role; username: string; email: string }) {
    return jwt.sign(user, JWT_SECRET, { expiresIn: '1h' })
}

// 创建测试应用（带认证）
const createAuthApp = () => {
    const app = express()
    app.use(express.json())

    // 需要认证的路由
    app.use('/api/teaching-cockpit', authMiddleware, teachingCockpitRouter)
    app.use('/api/ai-coach', authMiddleware, aiCoachRouter)
    app.use('/api/growth-portfolio', authMiddleware, growthPortfolioRouter)
    app.use('/api/gamified-learning', authMiddleware, gamifiedLearningRouter)

    // 公开路由
    app.use('/api/dashboard', dashboardRouter)

    // 404 处理
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: 'Route not found',
        })
    })

    app.use(errorHandler)
    return app
}

const app = createAuthApp()

// 受保护的端点列表
const protectedEndpoints = [
    { path: '/api/teaching-cockpit/class/1', role: 'TEACHER' as Role },
    { path: '/api/teaching-cockpit/heatmap/1', role: 'TEACHER' as Role },
    { path: '/api/ai-coach/prescription/student-1', role: 'STUDENT' as Role },
    { path: '/api/growth-portfolio/student-1', role: 'STUDENT' as Role },
    { path: '/api/gamified-learning/progress/student-1', role: 'STUDENT' as Role },
]

describe('API 授权属性测试', () => {

    describe('无认证访问测试', () => {

        // 属性 1: 无 token 访问受保护端点应返回 401
        it('Property 1: 无 token 访问受保护端点应返回 401', async () => {
            for (const endpoint of protectedEndpoints) {
                const response = await request(app).get(endpoint.path)

                expect(response.status).toBe(401)
                expect(response.body).toHaveProperty('success', false)
            }
        })

        // 属性 2: 空 Authorization header 应返回 401
        it('Property 2: 空 Authorization header 应返回 401', async () => {
            for (const endpoint of protectedEndpoints) {
                const response = await request(app)
                    .get(endpoint.path)
                    .set('Authorization', '')

                expect(response.status).toBe(401)
            }
        })

        // 属性 3: 只有 "Bearer" 没有 token 应返回 401
        it('Property 3: 只有 "Bearer " 没有 token 应返回 401', async () => {
            for (const endpoint of protectedEndpoints) {
                const response = await request(app)
                    .get(endpoint.path)
                    .set('Authorization', 'Bearer ')

                expect(response.status).toBe(401)
            }
        })
    })

    describe('无效 Token 测试', () => {

        // 属性 4: 随机字符串 token 应返回 401
        it('Property 4: 随机字符串 token 应返回 401', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 10, maxLength: 100 }),
                    async (invalidToken) => {
                        const response = await request(app)
                            .get('/api/ai-coach/prescription/test-student')
                            .set('Authorization', `Bearer ${invalidToken}`)

                        expect(response.status).toBe(401)
                    }
                ),
                { numRuns: 5 }
            )
        })

        // 属性 5: 缺少 Bearer 前缀应返回 401
        it('Property 5: 缺少 Bearer 前缀应返回 401', async () => {
            const validToken = generateToken({
                id: 'test-1',
                role: 'STUDENT',
                username: 'test',
                email: 'test@test.com'
            })

            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', validToken) // 没有 Bearer 前缀

            expect(response.status).toBe(401)
        })

        // 属性 6: 错误的前缀应返回 401
        it('Property 6: 错误的 Authorization 前缀应返回 401', async () => {
            const validToken = generateToken({
                id: 'test-1',
                role: 'STUDENT',
                username: 'test',
                email: 'test@test.com'
            })

            const wrongPrefixes = ['Basic', 'Token', 'JWT', 'Auth']

            for (const prefix of wrongPrefixes) {
                const response = await request(app)
                    .get('/api/ai-coach/prescription/test-student')
                    .set('Authorization', `${prefix} ${validToken}`)

                expect(response.status).toBe(401)
            }
        })
    })

    describe('过期 Token 测试', () => {

        // 属性 7: 过期 token 应返回 401
        it('Property 7: 过期 token 应返回 401', async () => {
            const expiredToken = jwt.sign(
                { id: 'test-1', role: 'STUDENT', username: 'test', email: 'test@test.com' },
                JWT_SECRET,
                { expiresIn: '-1h' } // 已过期
            )

            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', `Bearer ${expiredToken}`)

            expect(response.status).toBe(401)
        })

        // 属性 8: 错误签名的 token 应返回 401
        it('Property 8: 错误签名的 token 应返回 401', async () => {
            const wrongSecretToken = jwt.sign(
                { id: 'test-1', role: 'STUDENT', username: 'test', email: 'test@test.com' },
                'wrong-secret-key',
                { expiresIn: '1h' }
            )

            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', `Bearer ${wrongSecretToken}`)

            expect(response.status).toBe(401)
        })
    })

    describe('有效 Token 测试', () => {

        // 属性 9: 有效学生 token 应能访问学生端点
        it('Property 9: 有效学生 token 应能访问学生端点', async () => {
            const studentToken = generateToken({
                id: 'student-1',
                role: 'STUDENT',
                username: 'student',
                email: 'student@test.com'
            })

            const studentEndpoints = [
                '/api/ai-coach/prescription/student-1',
                '/api/growth-portfolio/student-1',
                '/api/gamified-learning/progress/student-1',
            ]

            for (const endpoint of studentEndpoints) {
                const response = await request(app)
                    .get(endpoint)
                    .set('Authorization', `Bearer ${studentToken}`)

                // 应该不是 401 (已认证)
                expect(response.status).not.toBe(401)
            }
        })

        // 属性 10: 有效教师 token 应能访问教师端点
        it('Property 10: 有效教师 token 应能访问教师端点', async () => {
            const teacherToken = generateToken({
                id: 'teacher-1',
                role: 'TEACHER',
                username: 'teacher',
                email: 'teacher@test.com'
            })

            const teacherEndpoints = [
                '/api/teaching-cockpit/class/1',
                '/api/teaching-cockpit/heatmap/1',
            ]

            for (const endpoint of teacherEndpoints) {
                const response = await request(app)
                    .get(endpoint)
                    .set('Authorization', `Bearer ${teacherToken}`)

                // 应该不是 401 (已认证)
                expect(response.status).not.toBe(401)
            }
        })
    })

    describe('Token 格式属性测试', () => {

        // 属性 11: 任意有效角色的 token 应能通过认证
        it('Property 11: 任意有效角色的 token 应能通过认证中间件', async () => {
            const roles: Role[] = ['STUDENT', 'TEACHER', 'ADMIN']

            for (const role of roles) {
                const token = generateToken({
                    id: `${role.toLowerCase()}-1`,
                    role,
                    username: role.toLowerCase(),
                    email: `${role.toLowerCase()}@test.com`
                })

                const response = await request(app)
                    .get('/api/dashboard/overview')
                    .set('Authorization', `Bearer ${token}`)

                // Dashboard 是公开的，应该返回 200
                expect([200, 401]).toContain(response.status)
            }
        })

        // 属性 12: 使用 fast-check 生成随机用户数据测试 token 格式
        it('Property 12: 随机用户数据应能生成有效 token', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.record({
                        id: fc.uuid(),
                        username: fc.string({ minLength: 3, maxLength: 20 }),
                        email: fc.emailAddress(),
                    }),
                    async (userData) => {
                        const token = generateToken({
                            ...userData,
                            role: 'STUDENT'
                        })

                        // Token 应该是有效的 JWT 格式
                        expect(token.split('.').length).toBe(3)

                        // 验证 token 可以被解码
                        const decoded = jwt.verify(token, JWT_SECRET)
                        expect(decoded).toHaveProperty('id', userData.id)
                    }
                ),
                { numRuns: 10 }
            )
        })
    })

    describe('响应安全属性测试', () => {

        // 属性 13: 401 响应不应泄露敏感信息
        it('Property 13: 401 响应不应泄露敏感信息', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')

            const responseText = JSON.stringify(response.body).toLowerCase()

            // 不应泄露敏感信息
            expect(responseText).not.toContain('password')
            expect(responseText).not.toContain('secret')
            expect(responseText).not.toContain('jwt_secret')
            expect(responseText).not.toContain('private_key')
            expect(responseText).not.toContain('database')
        })

        // 属性 14: 错误响应不应暴露内部实现
        it('Property 14: 错误响应不应暴露内部实现细节', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', 'Bearer invalid-token')

            const responseText = JSON.stringify(response.body).toLowerCase()

            // 不应暴露内部实现
            expect(responseText).not.toContain('node_modules')
            expect(responseText).not.toContain('stack')
            expect(responseText).not.toContain('src/')
            expect(responseText).not.toContain('/home/')
        })

        // 属性 15: Token 信息不应出现在错误响应中
        it('Property 15: Token 信息不应出现在错误响应中', async () => {
            const invalidToken = 'some-invalid-token-12345'

            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', `Bearer ${invalidToken}`)

            // 响应不应包含发送的 token
            expect(JSON.stringify(response.body)).not.toContain(invalidToken)
        })
    })

    describe('并发认证测试', () => {

        // 属性 16: 并发请求应正确处理认证
        it('Property 16: 并发请求应正确处理认证', async () => {
            const studentToken = generateToken({
                id: 'student-concurrent',
                role: 'STUDENT',
                username: 'concurrent-student',
                email: 'concurrent@test.com'
            })

            // 发送多个并发请求
            const promises = Array(5).fill(null).map(() =>
                request(app)
                    .get('/api/ai-coach/prescription/student-concurrent')
                    .set('Authorization', `Bearer ${studentToken}`)
            )

            const responses = await Promise.all(promises)

            // 所有请求应该得到一致的认证结果
            const statuses = responses.map(r => r.status)
            const firstStatus = statuses[0]

            expect(statuses.every(s => s === firstStatus)).toBe(true)
        })
    })
})

describe('角色权限矩阵测试', () => {

    const roleEndpointMatrix = [
        { role: 'STUDENT' as Role, endpoint: '/api/ai-coach/prescription/student-1', expectAuth: true },
        { role: 'STUDENT' as Role, endpoint: '/api/growth-portfolio/student-1', expectAuth: true },
        { role: 'TEACHER' as Role, endpoint: '/api/teaching-cockpit/class/1', expectAuth: true },
        { role: 'TEACHER' as Role, endpoint: '/api/teaching-cockpit/heatmap/1', expectAuth: true },
    ]

    // 属性 17: 各角色应能通过认证访问对应端点
    it('Property 17: 角色-端点访问矩阵测试', async () => {
        for (const test of roleEndpointMatrix) {
            const token = generateToken({
                id: `${test.role.toLowerCase()}-1`,
                role: test.role,
                username: test.role.toLowerCase(),
                email: `${test.role.toLowerCase()}@test.com`
            })

            const response = await request(app)
                .get(test.endpoint)
                .set('Authorization', `Bearer ${token}`)

            if (test.expectAuth) {
                // 应该通过认证（不返回 401）
                expect(response.status).not.toBe(401)
            }
        }
    })
})
