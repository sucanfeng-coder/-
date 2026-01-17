/**
 * 性能基准测试脚本
 * 测试关键 API 端点的响应时间和并发处理能力
 * 
 * 运行方式: npx ts-node src/scripts/performance-benchmark.ts
 */

import axios, { AxiosError } from 'axios'

// 配置
const BASE_URL = process.env.API_URL || 'http://localhost:3001'
const TEST_TOKEN = process.env.TEST_TOKEN || '' // 需要配置有效的 JWT token

// 测试结果类型
interface TestResult {
    endpoint: string
    method: string
    avgTime: number
    minTime: number
    maxTime: number
    p95Time: number
    successRate: number
    totalRequests: number
    errors: number
}

// 颜色输出
const colors = {
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m',
}

// 计算百分位数
function percentile(arr: number[], p: number): number {
    if (arr.length === 0) return 0
    const sorted = [...arr].sort((a, b) => a - b)
    const index = Math.ceil((p / 100) * sorted.length) - 1
    return sorted[Math.max(0, index)]
}

// 单个请求测试
async function makeRequest(
    method: 'GET' | 'POST',
    endpoint: string,
    data?: object
): Promise<{ duration: number; success: boolean; error?: string }> {
    const startTime = Date.now()

    try {
        const config = {
            headers: TEST_TOKEN ? { Authorization: `Bearer ${TEST_TOKEN}` } : {},
            timeout: 10000,
        }

        if (method === 'GET') {
            await axios.get(`${BASE_URL}${endpoint}`, config)
        } else {
            await axios.post(`${BASE_URL}${endpoint}`, data, config)
        }

        return {
            duration: Date.now() - startTime,
            success: true,
        }
    } catch (error) {
        const axiosError = error as AxiosError
        return {
            duration: Date.now() - startTime,
            success: false,
            error: axiosError.message,
        }
    }
}

// 运行基准测试
async function runBenchmark(
    name: string,
    method: 'GET' | 'POST',
    endpoint: string,
    numRequests: number = 100,
    data?: object
): Promise<TestResult> {
    console.log(`\n${colors.cyan}运行测试: ${name}${colors.reset}`)
    console.log(`  端点: ${method} ${endpoint}`)
    console.log(`  请求数: ${numRequests}`)

    const durations: number[] = []
    let errors = 0

    // 串行执行请求
    for (let i = 0; i < numRequests; i++) {
        const result = await makeRequest(method, endpoint, data)
        if (result.success) {
            durations.push(result.duration)
        } else {
            errors++
        }

        // 显示进度
        if ((i + 1) % 10 === 0) {
            process.stdout.write(`  进度: ${i + 1}/${numRequests}\r`)
        }
    }
    console.log() // 换行

    const avgTime = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0

    return {
        endpoint,
        method,
        avgTime: Math.round(avgTime * 100) / 100,
        minTime: Math.min(...durations, 0),
        maxTime: Math.max(...durations, 0),
        p95Time: Math.round(percentile(durations, 95) * 100) / 100,
        successRate: ((numRequests - errors) / numRequests) * 100,
        totalRequests: numRequests,
        errors,
    }
}

// 并发测试
async function runConcurrentTest(
    name: string,
    method: 'GET' | 'POST',
    endpoint: string,
    concurrency: number = 10,
    data?: object
): Promise<TestResult> {
    console.log(`\n${colors.cyan}运行并发测试: ${name}${colors.reset}`)
    console.log(`  端点: ${method} ${endpoint}`)
    console.log(`  并发数: ${concurrency}`)

    const startTime = Date.now()

    // 并发执行所有请求
    const promises = Array(concurrency).fill(null).map(() =>
        makeRequest(method, endpoint, data)
    )

    const results = await Promise.all(promises)
    const totalTime = Date.now() - startTime

    const durations = results.filter(r => r.success).map(r => r.duration)
    const errors = results.filter(r => !r.success).length

    const avgTime = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0

    console.log(`  总耗时: ${totalTime}ms`)

    return {
        endpoint,
        method,
        avgTime: Math.round(avgTime * 100) / 100,
        minTime: Math.min(...durations, 0),
        maxTime: Math.max(...durations, 0),
        p95Time: Math.round(percentile(durations, 95) * 100) / 100,
        successRate: ((concurrency - errors) / concurrency) * 100,
        totalRequests: concurrency,
        errors,
    }
}

// 打印结果
function printResult(result: TestResult, threshold: number = 200) {
    const status = result.avgTime < threshold
        ? `${colors.green}✓ 通过${colors.reset}`
        : `${colors.red}✗ 超时${colors.reset}`

    console.log(`
  ${status}
  平均响应时间: ${result.avgTime}ms
  最小响应时间: ${result.minTime}ms
  最大响应时间: ${result.maxTime}ms
  P95 响应时间: ${result.p95Time}ms
  成功率: ${result.successRate.toFixed(1)}%
  错误数: ${result.errors}
`)
}

// 打印汇总报告
function printSummary(results: TestResult[]) {
    console.log('\n' + '='.repeat(60))
    console.log(`${colors.cyan}📊 性能测试汇总报告${colors.reset}`)
    console.log('='.repeat(60))

    console.log('\n| 端点 | 方法 | 平均时间(ms) | P95(ms) | 成功率 |')
    console.log('|------|------|--------------|---------|--------|')

    for (const r of results) {
        const statusIcon = r.avgTime < 200 ? '✅' : (r.avgTime < 500 ? '⚠️' : '❌')
        console.log(`| ${r.endpoint.substring(0, 30).padEnd(30)} | ${r.method.padEnd(4)} | ${r.avgTime.toString().padStart(12)} | ${r.p95Time.toString().padStart(7)} | ${r.successRate.toFixed(0)}% ${statusIcon} |`)
    }

    const avgAll = results.reduce((sum, r) => sum + r.avgTime, 0) / results.length
    const totalErrors = results.reduce((sum, r) => sum + r.errors, 0)

    console.log('\n' + '-'.repeat(60))
    console.log(`总体平均响应时间: ${avgAll.toFixed(2)}ms`)
    console.log(`总错误数: ${totalErrors}`)
    console.log(`测试时间: ${new Date().toISOString()}`)
    console.log('='.repeat(60))
}

// 主函数
async function main() {
    console.log(`
${colors.cyan}╔═══════════════════════════════════════╗
║       后端性能基准测试                  ║
║       Badminton AI Teaching System    ║
╚═══════════════════════════════════════╝${colors.reset}

目标服务: ${BASE_URL}
`)

    const results: TestResult[] = []

    // 测试健康检查端点
    console.log('\n📌 测试 1: 健康检查端点')
    const healthResult = await runBenchmark('Health Check', 'GET', '/api/health', 20)
    printResult(healthResult, 50)
    results.push(healthResult)

    // 测试 Dashboard API
    console.log('\n📌 测试 2: Dashboard 总览端点')
    const dashboardResult = await runBenchmark('Dashboard Overview', 'GET', '/api/dashboard/overview', 20)
    printResult(dashboardResult, 200)
    results.push(dashboardResult)

    // 测试学生学情统计
    console.log('\n📌 测试 3: 学生学情统计端点')
    const studentStatsResult = await runBenchmark('Student Learning Stats', 'GET', '/api/dashboard/student-learning-stats', 20)
    printResult(studentStatsResult, 200)
    results.push(studentStatsResult)

    // 测试课程资源统计
    console.log('\n📌 测试 4: 课程资源统计端点')
    const resourceStatsResult = await runBenchmark('Course Resources Stats', 'GET', '/api/dashboard/course-resources-stats', 20)
    printResult(resourceStatsResult, 200)
    results.push(resourceStatsResult)

    // 并发测试
    console.log('\n📌 测试 5: Dashboard 并发测试 (10 并发)')
    const concurrentResult = await runConcurrentTest('Dashboard Concurrent', 'GET', '/api/dashboard/overview', 10)
    printResult(concurrentResult, 500)
    results.push(concurrentResult)

    // 打印汇总报告
    printSummary(results)

    // 判断整体结果
    const passed = results.every(r => r.successRate >= 80 && r.avgTime < 500)

    if (passed) {
        console.log(`\n${colors.green}✅ 所有性能测试通过！${colors.reset}`)
        process.exit(0)
    } else {
        console.log(`\n${colors.red}❌ 部分性能测试未达标${colors.reset}`)
        process.exit(1)
    }
}

// 运行测试
main().catch(console.error)
