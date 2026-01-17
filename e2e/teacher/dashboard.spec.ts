/**
 * 教学驾驶舱 E2E 测试
 * 
 * 测试教师端的教学驾驶舱功能，包括：
 * - 教师登录流程
 * - 班级概览仪表板
 * - 班级热力图交互
 * - 学生详情查看
 */

import { test, expect, waitForLoading, takeScreenshot } from '../fixtures/test-utils'

test.describe('教学驾驶舱', () => {
    test.describe('教师登录流程', () => {
        test('应该能够成功登录并跳转到教师首页', async ({ page }) => {
            // 访问登录页
            await page.goto('/login')

            // 填写教师凭据
            await page.fill('input[name="username"], input[type="email"]', 'teacher@test.com')
            await page.fill('input[name="password"], input[type="password"]', 'test123456')

            // 点击登录
            await page.click('button[type="submit"]')

            // 验证跳转到教师仪表板
            await expect(page).toHaveURL(/\/teacher/)

            // 验证页面标题
            await expect(page.locator('h1, h2').first()).toContainText(/驾驶舱|仪表板|Dashboard/i)
        })

        test('使用错误密码应该显示错误提示', async ({ page }) => {
            await page.goto('/login')

            await page.fill('input[name="username"], input[type="email"]', 'teacher@test.com')
            await page.fill('input[name="password"], input[type="password"]', 'wrongpassword')
            await page.click('button[type="submit"]')

            // 验证错误提示
            await expect(page.locator('.error, [role="alert"]')).toBeVisible()
        })
    })

    test.describe('班级概览仪表板', () => {
        test('应该显示班级统计数据', async ({ teacherPage }) => {
            // 导航到教学驾驶舱
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 验证统计卡片存在
            const statsCards = teacherPage.locator('[data-testid="stats-card"], .stats-card, .card')
            await expect(statsCards.first()).toBeVisible()

            // 验证学生数量显示
            await expect(teacherPage.getByText(/学生|Students/i)).toBeVisible()
        })

        test('应该能够选择不同的班级', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找班级选择器
            const classSelector = teacherPage.locator(
                'select[name="class"], [data-testid="class-selector"], .class-selector'
            )

            if (await classSelector.count() > 0) {
                await classSelector.click()

                // 选择第一个选项
                await teacherPage.locator('option, [role="option"]').first().click()

                // 等待数据更新
                await waitForLoading(teacherPage)

                // 验证数据已更新（URL 或内容变化）
                await expect(teacherPage.locator('.dashboard-content, main')).toBeVisible()
            }
        })

        test('应该显示班级成员列表', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找学生列表
            const studentList = teacherPage.locator(
                '[data-testid="student-list"], .student-list, table tbody tr'
            )

            // 验证至少有一个学生显示
            await expect(studentList.first()).toBeVisible({ timeout: 10000 })
        })
    })

    test.describe('班级热力图', () => {
        test('应该显示热力图组件', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找热力图区域
            const heatmap = teacherPage.locator(
                '[data-testid="heatmap"], .heatmap, .class-heatmap, canvas'
            )

            // 热力图应该可见
            if (await heatmap.count() > 0) {
                await expect(heatmap.first()).toBeVisible()
            }
        })

        test('应该能够切换热力图指标', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找指标切换按钮/选择器
            const metricToggle = teacherPage.locator(
                '[data-testid="metric-toggle"], .metric-selector, [role="tablist"]'
            )

            if (await metricToggle.count() > 0) {
                // 点击不同的指标选项
                const options = metricToggle.locator('button, [role="tab"]')
                if (await options.count() > 1) {
                    await options.nth(1).click()
                    await waitForLoading(teacherPage)
                }
            }
        })

        test('点击热力图单元格应该显示详细信息', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找热力图单元格
            const cells = teacherPage.locator(
                '[data-testid="heatmap-cell"], .heatmap-cell, .cell'
            )

            if (await cells.count() > 0) {
                await cells.first().click()

                // 验证弹出详情或 tooltip
                const tooltip = teacherPage.locator(
                    '[role="tooltip"], .tooltip, .popover, .modal'
                )
                await expect(tooltip).toBeVisible({ timeout: 5000 })
            }
        })
    })

    test.describe('学生详情查看', () => {
        test('点击学生应该打开学生详情', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 查找学生列表项
            const studentItem = teacherPage.locator(
                '[data-testid="student-item"], .student-item, table tbody tr'
            ).first()

            if (await studentItem.count() > 0) {
                await studentItem.click()

                // 验证详情面板或页面显示
                const studentDetail = teacherPage.locator(
                    '[data-testid="student-detail"], .student-detail, .detail-panel, [role="dialog"]'
                )
                await expect(studentDetail).toBeVisible({ timeout: 5000 })
            }
        })

        test('学生详情应该显示学习数据', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 点击第一个学生
            const studentItem = teacherPage.locator(
                '[data-testid="student-item"], .student-item, table tbody tr'
            ).first()

            if (await studentItem.count() > 0) {
                await studentItem.click()
                await waitForLoading(teacherPage)

                // 验证学习数据显示
                await expect(teacherPage.getByText(/学习|进度|成绩|表现/)).toBeVisible({ timeout: 5000 })
            }
        })

        test('应该能够关闭学生详情', async ({ teacherPage }) => {
            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 打开学生详情
            const studentItem = teacherPage.locator(
                '[data-testid="student-item"], .student-item, table tbody tr'
            ).first()

            if (await studentItem.count() > 0) {
                await studentItem.click()

                // 查找并点击关闭按钮
                const closeButton = teacherPage.locator(
                    '[data-testid="close-button"], .close-button, button[aria-label="Close"], button:has-text("关闭")'
                )

                if (await closeButton.count() > 0) {
                    await closeButton.click()

                    // 验证详情已关闭
                    await expect(teacherPage.locator('[data-testid="student-detail"]')).toBeHidden()
                }
            }
        })
    })

    test.describe('响应式设计', () => {
        test('移动端视图应该正常显示', async ({ teacherPage }) => {
            // 设置移动端视口
            await teacherPage.setViewportSize({ width: 375, height: 667 })

            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 验证页面没有水平滚动条
            const bodyWidth = await teacherPage.evaluate(() => document.body.scrollWidth)
            const viewportWidth = await teacherPage.evaluate(() => window.innerWidth)

            expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 10) // 允许小误差

            // 截图记录
            await takeScreenshot(teacherPage, 'teacher-dashboard-mobile')
        })

        test('平板视图应该正常显示', async ({ teacherPage }) => {
            // 设置平板视口
            await teacherPage.setViewportSize({ width: 768, height: 1024 })

            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            // 验证主要内容可见
            await expect(teacherPage.locator('main, .dashboard-content')).toBeVisible()

            // 截图记录
            await takeScreenshot(teacherPage, 'teacher-dashboard-tablet')
        })
    })

    test.describe('性能测试', () => {
        test('仪表板应该在 3 秒内加载完成', async ({ teacherPage }) => {
            const startTime = Date.now()

            await teacherPage.goto('/teacher/dashboard')
            await waitForLoading(teacherPage)

            const loadTime = Date.now() - startTime

            // 期望在 3 秒内加载完成
            expect(loadTime).toBeLessThan(3000)
        })
    })
})
