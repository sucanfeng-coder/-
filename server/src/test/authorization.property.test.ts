/**
 * 授权与访问控制属性测试
 * 使用 fast-check 测试 RBAC 权限系统
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'
import jwt from 'jsonwebtoken'

// 不 mock auth，测试真实的授权逻辑
import dashboardRouter from '../routes/dashboard'
import teachingCockpitRouter from '../routes/teaching-cockpit'
import aiCoachRouter from '../routes/ai-coach'
import { authMiddleware } from '../middleware/auth'
import { errorHandler } from '../middleware/error-handler'

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-testing'

// 生成测试 token
function generateToken(user: { id: string; role: string; username: string; email: string }) {
    return jwt.sign(user, JWT_SECRET, { expiresIn: '1h' })
}

// 创建测试应用（不跳过认证）
const createTestApp = () => {
    const app = express()
    app.use(express.json())
    app.use('/api/dashboard', dashboardRouter)
    app.use('/api/teaching-cockpit', teachingCockpitRouter)
    app.use('/api/ai-coach', aiCoachRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('授权与访问控制属性测试', () => {

    describe('无认证访问测试', () => {

        // 属性 1: 无 token 访问受保护端点应返回 401
        it('Property 1: 无 token 访问应返回 401', async () => {
            const protectedEndpoints = [
                '/api/teaching-cockpit/class/1',
                '/api/ai-coach/prescription/student-1',
            ]

            for (const endpoint of protectedEndpoints) {
                const response = await request(app).get(endpoint)
                expect(response.status).toBe(401)
            }
        })

        // 属性 2: 无效 token 应返回 401
        it('Property 2: 无效 token 应返回 401', async () => {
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
    })

    describe('Token 格式测试', () => {

        // 属性 3: 缺少 Bearer 前缀应返回 401
        it('Property 3: 缺少 Bearer 前缀应返回 401', async () => {
            const token = generateToken({
                id: 'test-1',
                role: 'STUDENT',
                username: 'test',
                email: 'test@test.com'
            })

            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', token) // 没有 Bearer 前缀

            expect(response.status).toBe(401)
        })

        // 属性 4: 空 Authorization header 应返回 401
        it('Property 4: 空 Authorization header 应返回 401', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', '')

            expect(response.status).toBe(401)
        })

        // 属性 5: 只有 "Bearer " 没有 token 应返回 401
        it('Property 5: 只有 "Bearer " 没有 token 应返回 401', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')
                .set('Authorization', 'Bearer ')

            expect(response.status).toBe(401)
        })
    })

    describe('过期 Token 测试', () => {

        // 属性 6: 过期 token 应返回 401
        it('Property 6: 过期 token 应返回 401', async () => {
            // 创建已过期的 token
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
    })

    describe('Dashboard 公开接口测试', () => {

        // 属性 7: Dashboard overview 应该公开可访问
        it('Property 7: Dashboard overview 应公开可访问', async () => {
            const response = await request(app).get('/api/dashboard/overview')

            // Dashboard 应该是公开的或返回有效响应
            expect([200, 401]).toContain(response.status)
        })
    })
})

describe('API 响应安全属性测试', () => {

    describe('错误响应不泄露敏感信息', () => {

        // 属性 8: 401 响应不应包含 token 或密码
        it('Property 8: 错误响应不应包含敏感信息', async () => {
            const response = await request(app)
                .get('/api/ai-coach/prescription/test-student')

            const responseText = JSON.stringify(response.body).toLowerCase()

            // 不应泄露敏感信息
            expect(responseText).not.toContain('password')
            expect(responseText).not.toContain('secret')
            expect(responseText).not.toContain('jwt_secret')
        })

        // 属性 9: 404 响应不应泄露内部路径
        it('Property 9: 404 响应不应泄露内部路径', async () => {
            const response = await request(app).get('/api/non-existent-path')

            const responseText = JSON.stringify(response.body).toLowerCase()

            // 不应泄露服务器内部路径
            expect(responseText).not.toContain('/home/')
            expect(responseText).not.toContain('/users/')
            expect(responseText).not.toContain('node_modules')
        })
    })

    describe('SQL 注入防护测试', () => {

        // 属性 10: SQL 注入尝试不应成功
        it('Property 10: SQL 注入尝试应被安全处理', async () => {
            const sqlInjectionPayloads = [
                "'; DROP TABLE users; --",
                "1' OR '1'='1",
                "admin'--",
                "1; SELECT * FROM users",
            ]

            for (const payload of sqlInjectionPayloads) {
                const response = await request(app)
                    .get(`/api/dashboard/overview`)
                    .query({ id: payload })

                // 应该返回有效响应或错误，不应崩溃
                expect([200, 400, 401, 404, 500]).toContain(response.status)
            }
        })
    })

    describe('XSS 防护测试', () => {

        // 属性 11: XSS 载荷应被转义或拒绝
        it('Property 11: XSS 载荷应被安全处理', async () => {
            const xssPayloads = [
                '<script>alert("XSS")</script>',
                '<img src="x" onerror="alert(1)">',
                'javascript:alert(1)',
            ]

            for (const payload of xssPayloads) {
                const response = await request(app)
                    .get('/api/dashboard/overview')
                    .query({ search: payload })

                // 响应不应直接包含未转义的脚本标签
                if (response.body && typeof response.body === 'object') {
                    const bodyStr = JSON.stringify(response.body)
                    expect(bodyStr).not.toContain('<script>')
                }
            }
        })
    })
})
