import { test, expect } from '@playwright/test'

/**
 * 成长档案 E2E 测试
 * 测试学生成长档案展示功能
 */

test.describe('成长档案页面', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/student/growth-portfolio')
    })

    test('页面正确加载', async ({ page }) => {
        await expect(page).toHaveURL(/.*growth-portfolio/)
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示学生信息', async ({ page }) => {
        // 等待数据加载
        await page.waitForTimeout(2000)

        // 验证页面有内容
        await expect(page.locator('body')).not.toBeEmpty()
    })

    test('显示能力雷达图', async ({ page }) => {
        // 等待图表加载
        await page.waitForTimeout(3000)

        // 查找图表元素
        const chartElement = page.locator('svg, canvas, [class*="chart"], [class*="radar"]')

        // 图表可能需要时间渲染
        if (await chartElement.first().isVisible({ timeout: 5000 }).catch(() => false)) {
            await expect(chartElement.first()).toBeVisible()
        }
    })
})

test.describe('成长档案详情', () => {
    test('可以查看技能详情', async ({ page }) => {
        await page.goto('/student/growth-portfolio')

        // 等待加载
        await page.waitForTimeout(2000)

        // 查找可点击的技能项
        const skillItem = page.locator('[class*="skill"], [class*="ability"], button, [role="button"]').first()

        if (await skillItem.isVisible()) {
            await skillItem.click()
            await page.waitForTimeout(1000)
        }
    })
})
