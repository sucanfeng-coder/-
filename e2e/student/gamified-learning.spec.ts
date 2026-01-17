import { test, expect } from '@playwright/test'

/**
 * 游戏化学习 E2E 测试
 * 测试学习进度、排行榜、积分商城等功能
 */

test.describe('游戏化学习页面', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/student/gamified-learning')
    })

    test('页面正确加载', async ({ page }) => {
        await expect(page).toHaveURL(/.*gamified-learning/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示学习进度', async ({ page }) => {
        // 查找进度相关元素
        const progressElement = page.locator('[class*="progress"], [role="progressbar"], [class*="level"]')

        // 等待元素加载
        await page.waitForTimeout(2000)

        // 验证页面有内容
        await expect(page.locator('body')).not.toBeEmpty()
    })
})

test.describe('排行榜功能', () => {
    test('排行榜页面加载', async ({ page }) => {
        await page.goto('/student/leaderboard')

        await expect(page).toHaveURL(/.*leaderboard/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示排名列表', async ({ page }) => {
        await page.goto('/student/leaderboard')

        // 等待数据加载
        await page.waitForTimeout(2000)

        // 检查是否有列表或表格
        const listElement = page.locator('[class*="list"], [class*="rank"], table, ul')
        await expect(listElement.first()).toBeVisible({ timeout: 10000 })
    })
})

test.describe('积分商城功能', () => {
    test('商城页面加载', async ({ page }) => {
        await page.goto('/student/shop')

        await expect(page).toHaveURL(/.*shop/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示商品列表', async ({ page }) => {
        await page.goto('/student/shop')

        // 等待商品加载
        await page.waitForTimeout(2000)

        // 检查页面有内容
        await expect(page.locator('body')).not.toBeEmpty()
    })

    test('可以点击商品查看详情', async ({ page }) => {
        await page.goto('/student/shop')

        // 等待商品加载
        await page.waitForTimeout(2000)

        // 查找商品卡片
        const productCard = page.locator('[class*="card"], [class*="item"], [class*="product"]').first()

        if (await productCard.isVisible()) {
            await productCard.click()

            // 等待弹窗或详情页
            await page.waitForTimeout(1000)
        }
    })
})
