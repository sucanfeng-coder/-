/**
 * 教学工具 E2E 测试
 * 
 * 测试教师端的教学工具功能，包括：
 * - 课程准备工具
 * - 资源管理器
 * - 实时活动监控
 * - 视频管理
 */

import { test, expect, waitForLoading, takeScreenshot } from '../fixtures/test-utils'

test.describe('课程准备工具', () => {
    test('应该能够访问课程页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/courses')
        await waitForLoading(teacherPage)

        // 验证页面标题
        await expect(teacherPage.locator('h1, h2').first()).toContainText(/课程|Course/i)
    })

    test('应该显示课程列表', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/courses')
        await waitForLoading(teacherPage)

        // 查找课程列表
        const courseList = teacherPage.locator(
            '[data-testid="course-list"], .course-list, .courses, table tbody tr, .card'
        )

        // 验证有课程显示
        await expect(courseList.first()).toBeVisible({ timeout: 10000 })
    })

    test('应该能够查看课程详情', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/courses')
        await waitForLoading(teacherPage)

        // 点击第一个课程
        const courseItem = teacherPage.locator(
            '[data-testid="course-item"], .course-item, .course-card, table tbody tr'
        ).first()

        if (await courseItem.count() > 0) {
            await courseItem.click()
            await waitForLoading(teacherPage)

            // 验证详情页面加载
            await expect(teacherPage.getByText(/课时|内容|目标|Overview/i)).toBeVisible({ timeout: 5000 })
        }
    })

    test('应该能够准备课程内容', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/courses')
        await waitForLoading(teacherPage)

        // 查找课程准备按钮
        const prepButton = teacherPage.locator(
            'button:has-text("准备"), button:has-text("编辑"), [data-testid="prep-button"]'
        )

        if (await prepButton.count() > 0) {
            await prepButton.first().click()
            await waitForLoading(teacherPage)

            // 验证准备界面打开
            await expect(teacherPage.locator('form, .editor, .prep-panel')).toBeVisible()
        }
    })
})

test.describe('资源管理器', () => {
    test('应该能够访问资源页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/resources')
        await waitForLoading(teacherPage)

        // 验证页面加载
        await expect(teacherPage.getByText(/资源|Resource/i)).toBeVisible()
    })

    test('应该显示资源列表', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/resources')
        await waitForLoading(teacherPage)

        // 查找资源列表
        const resourceList = teacherPage.locator(
            '[data-testid="resource-list"], .resource-list, .resources, .grid'
        )

        await expect(resourceList).toBeVisible({ timeout: 10000 })
    })

    test('应该能够按类型筛选资源', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/resources')
        await waitForLoading(teacherPage)

        // 查找筛选器
        const filter = teacherPage.locator(
            'select[name="type"], [data-testid="type-filter"], .filter-select, [role="combobox"]'
        )

        if (await filter.count() > 0) {
            await filter.click()

            // 选择一个选项
            const option = teacherPage.locator('option, [role="option"]').nth(1)
            if (await option.count() > 0) {
                await option.click()
                await waitForLoading(teacherPage)
            }
        }
    })

    test('应该能够搜索资源', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/resources')
        await waitForLoading(teacherPage)

        // 查找搜索框
        const searchInput = teacherPage.locator(
            'input[type="search"], input[placeholder*="搜索"], input[name="search"], [data-testid="search-input"]'
        )

        if (await searchInput.count() > 0) {
            await searchInput.fill('羽毛球')
            await searchInput.press('Enter')
            await waitForLoading(teacherPage)
        }
    })

    test('应该能够预览资源', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/resources')
        await waitForLoading(teacherPage)

        // 点击资源卡片
        const resourceCard = teacherPage.locator(
            '[data-testid="resource-card"], .resource-card, .resource-item'
        ).first()

        if (await resourceCard.count() > 0) {
            await resourceCard.click()

            // 验证预览弹窗或详情页
            const preview = teacherPage.locator(
                '[role="dialog"], .modal, .preview-modal, .resource-preview'
            )
            await expect(preview).toBeVisible({ timeout: 5000 })
        }
    })
})

test.describe('视频管理', () => {
    test('应该能够访问视频页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/videos')
        await waitForLoading(teacherPage)

        // 验证页面加载
        await expect(teacherPage.getByText(/视频|Video/i)).toBeVisible()
    })

    test('应该显示视频列表', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/videos')
        await waitForLoading(teacherPage)

        // 查找视频列表
        const videoList = teacherPage.locator(
            '[data-testid="video-list"], .video-list, .videos, .grid'
        )

        await expect(videoList).toBeVisible({ timeout: 10000 })
    })

    test('应该能够播放视频', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/videos')
        await waitForLoading(teacherPage)

        // 点击第一个视频
        const videoCard = teacherPage.locator(
            '[data-testid="video-card"], .video-card, .video-item'
        ).first()

        if (await videoCard.count() > 0) {
            await videoCard.click()
            await waitForLoading(teacherPage)

            // 验证视频播放器显示
            const player = teacherPage.locator('video, .video-player, [data-testid="video-player"]')
            await expect(player).toBeVisible({ timeout: 5000 })
        }
    })

    test('应该显示视频上传按钮', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/videos')
        await waitForLoading(teacherPage)

        // 查找上传按钮
        const uploadButton = teacherPage.locator(
            'button:has-text("上传"), button:has-text("Upload"), [data-testid="upload-button"]'
        )

        await expect(uploadButton).toBeVisible()
    })
})

test.describe('班级管理', () => {
    test('应该能够访问班级页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/classes')
        await waitForLoading(teacherPage)

        // 验证页面加载
        await expect(teacherPage.getByText(/班级|Class/i)).toBeVisible()
    })

    test('应该显示班级列表', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/classes')
        await waitForLoading(teacherPage)

        // 查找班级列表
        const classList = teacherPage.locator(
            '[data-testid="class-list"], .class-list, .classes, table tbody tr'
        )

        await expect(classList.first()).toBeVisible({ timeout: 10000 })
    })

    test('应该能够查看班级详情', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/classes')
        await waitForLoading(teacherPage)

        // 点击第一个班级
        const classItem = teacherPage.locator(
            '[data-testid="class-item"], .class-item, table tbody tr'
        ).first()

        if (await classItem.count() > 0) {
            await classItem.click()
            await waitForLoading(teacherPage)

            // 验证详情页面加载
            await expect(teacherPage.getByText(/学生|成员|Member/i)).toBeVisible({ timeout: 5000 })
        }
    })

    test('应该能够导入学生数据', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/classes')
        await waitForLoading(teacherPage)

        // 查找导入按钮
        const importButton = teacherPage.locator(
            'button:has-text("导入"), button:has-text("Import"), [data-testid="import-button"]'
        )

        if (await importButton.count() > 0) {
            await importButton.click()

            // 验证导入对话框显示
            const importDialog = teacherPage.locator(
                '[role="dialog"], .modal, .import-modal'
            )
            await expect(importDialog).toBeVisible({ timeout: 5000 })
        }
    })
})

test.describe('数据分析', () => {
    test('应该能够访问分析页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/analytics')
        await waitForLoading(teacherPage)

        // 验证页面加载
        await expect(teacherPage.getByText(/分析|Analytics|统计/i)).toBeVisible()
    })

    test('应该显示数据图表', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/analytics')
        await waitForLoading(teacherPage)

        // 查找图表容器
        const charts = teacherPage.locator(
            'canvas, svg, [data-testid="chart"], .chart, .recharts-wrapper'
        )

        await expect(charts.first()).toBeVisible({ timeout: 10000 })
    })

    test('应该能够切换时间范围', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/analytics')
        await waitForLoading(teacherPage)

        // 查找时间选择器
        const timeRange = teacherPage.locator(
            'select[name="timeRange"], [data-testid="time-range"], .time-selector'
        )

        if (await timeRange.count() > 0) {
            await timeRange.click()

            // 选择一个选项
            const option = teacherPage.locator('option, [role="option"]').nth(1)
            if (await option.count() > 0) {
                await option.click()
                await waitForLoading(teacherPage)
            }
        }
    })

    test('应该能够导出报告', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/analytics')
        await waitForLoading(teacherPage)

        // 查找导出按钮
        const exportButton = teacherPage.locator(
            'button:has-text("导出"), button:has-text("Export"), [data-testid="export-button"]'
        )

        if (await exportButton.count() > 0) {
            await expect(exportButton).toBeVisible()
        }
    })
})

test.describe('页面导航', () => {
    test('应该能够从仪表板导航到各个功能页面', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/dashboard')
        await waitForLoading(teacherPage)

        // 验证导航菜单存在
        const nav = teacherPage.locator('nav, aside, .sidebar, .navigation')
        await expect(nav).toBeVisible()

        // 截图记录导航状态
        await takeScreenshot(teacherPage, 'teacher-navigation')
    })

    test('应该正确显示面包屑导航', async ({ teacherPage }) => {
        await teacherPage.goto('/teacher/classes')
        await waitForLoading(teacherPage)

        // 查找面包屑
        const breadcrumb = teacherPage.locator(
            '[aria-label="breadcrumb"], .breadcrumb, nav ol'
        )

        if (await breadcrumb.count() > 0) {
            await expect(breadcrumb).toBeVisible()
        }
    })
})
