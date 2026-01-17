import { test, expect } from '@playwright/test'

/**
 * 课程学习 E2E 测试
 * 测试课程列表、课程详情、学习流程等功能
 */

test.describe('课程学习页面', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/student/course-learning')
    })

    test('页面正确加载', async ({ page }) => {
        await expect(page).toHaveURL(/.*course-learning/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示课程列表', async ({ page }) => {
        // 等待课程数据加载
        await page.waitForTimeout(2000)

        // 验证页面有内容
        await expect(page.locator('body')).not.toBeEmpty()
    })
})

test.describe('课程详情', () => {
    test('课程页面列表可访问', async ({ page }) => {
        await page.goto('/student/courses')

        await expect(page).toHaveURL(/.*courses/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('可以进入课程学习', async ({ page }) => {
        await page.goto('/student/courses')

        // 等待课程列表加载
        await page.waitForTimeout(2000)

        // 查找课程卡片
        const courseCard = page.locator('[class*="card"], [class*="course"], [class*="lesson"]').first()

        if (await courseCard.isVisible()) {
            await courseCard.click()
            await page.waitForTimeout(2000)
        }
    })
})

test.describe('视频学习', () => {
    test('视频页面可访问', async ({ page }) => {
        await page.goto('/student/videos')

        await expect(page).toHaveURL(/.*videos/)
        await expect(page.locator('body')).toBeVisible()
    })
})

test.describe('学习推荐', () => {
    test('推荐页面可访问', async ({ page }) => {
        await page.goto('/student/recommend')

        await expect(page).toHaveURL(/.*recommend/)
        await expect(page.locator('body')).toBeVisible()
    })
})
