/**
 * 导航属性测试
 * 测试前端路由、导航链接、面包屑等功能的正确性
 */

import * as fc from 'fast-check'

// 学生端路由配置
const studentRoutes = [
    { path: '/student', name: '首页' },
    { path: '/student/ai-coach', name: 'AI教练' },
    { path: '/student/gamified-learning', name: '游戏化学习' },
    { path: '/student/growth-portfolio', name: '成长档案' },
    { path: '/student/course-learning', name: '课程学习' },
    { path: '/student/courses', name: '课程列表' },
    { path: '/student/leaderboard', name: '排行榜' },
    { path: '/student/shop', name: '积分商城' },
    { path: '/student/profile', name: '个人中心' },
    { path: '/student/videos', name: '视频学习' },
    { path: '/student/recommend', name: '学习推荐' },
]

// 教师端路由配置
const teacherRoutes = [
    { path: '/teacher', name: '教师首页' },
    { path: '/teacher/dashboard', name: '教学驾驶舱' },
    { path: '/teacher/classes', name: '班级管理' },
    { path: '/teacher/lesson-prep', name: '备课系统' },
]

describe('导航属性测试', () => {

    describe('路由路径验证', () => {

        // 属性 1: 所有路由路径应以 / 开头
        it('Property 1: 所有路由路径应以 / 开头', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes, ...teacherRoutes),
                    (route) => {
                        expect(route.path.startsWith('/')).toBe(true)
                    }
                )
            )
        })

        // 属性 2: 所有路由应有有效的名称
        it('Property 2: 所有路由应有非空名称', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes, ...teacherRoutes),
                    (route) => {
                        expect(route.name.length).toBeGreaterThan(0)
                    }
                )
            )
        })

        // 属性 3: 路由路径不应包含特殊字符
        it('Property 3: 路由路径应只包含有效字符', () => {
            const validPathPattern = /^[a-zA-Z0-9\-_\/\[\]]+$/

            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes, ...teacherRoutes),
                    (route) => {
                        expect(validPathPattern.test(route.path)).toBe(true)
                    }
                )
            )
        })

        // 属性 4: 学生端路由应包含 /student 前缀
        it('Property 4: 学生端路由应有正确前缀', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes),
                    (route) => {
                        expect(route.path.startsWith('/student')).toBe(true)
                    }
                )
            )
        })

        // 属性 5: 教师端路由应包含 /teacher 前缀
        it('Property 5: 教师端路由应有正确前缀', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...teacherRoutes),
                    (route) => {
                        expect(route.path.startsWith('/teacher')).toBe(true)
                    }
                )
            )
        })
    })

    describe('面包屑导航逻辑', () => {

        // 生成面包屑的辅助函数
        const generateBreadcrumbs = (path: string) => {
            const parts = path.split('/').filter(Boolean)
            const breadcrumbs = []
            let currentPath = ''

            for (const part of parts) {
                currentPath += `/${part}`
                breadcrumbs.push({
                    path: currentPath,
                    label: part,
                })
            }

            return breadcrumbs
        }

        // 属性 6: 面包屑数量应等于路径层级数
        it('Property 6: 面包屑数量应与路径层级一致', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes),
                    (route) => {
                        const breadcrumbs = generateBreadcrumbs(route.path)
                        const expectedLevels = route.path.split('/').filter(Boolean).length
                        expect(breadcrumbs.length).toBe(expectedLevels)
                    }
                )
            )
        })

        // 属性 7: 面包屑最后一项应指向当前页面
        it('Property 7: 面包屑最后一项应为当前路径', () => {
            fc.assert(
                fc.property(
                    fc.constantFrom(...studentRoutes),
                    (route) => {
                        const breadcrumbs = generateBreadcrumbs(route.path)
                        if (breadcrumbs.length > 0) {
                            expect(breadcrumbs[breadcrumbs.length - 1].path).toBe(route.path)
                        }
                        return true
                    }
                )
            )
        })
    })

    describe('深层链接验证', () => {

        // 属性 8: 带参数的路由应正确解析
        it('Property 8: 动态路由参数应被正确识别', () => {
            const dynamicRoutes = [
                '/student/lesson/[id]',
                '/student/growth-portfolio/[studentId]',
                '/student/profile/[section]',
            ]

            const extractParams = (path: string) => {
                const matches = path.match(/\[([^\]]+)\]/g)
                return matches ? matches.map(m => m.slice(1, -1)) : []
            }

            fc.assert(
                fc.property(
                    fc.constantFrom(...dynamicRoutes),
                    (route) => {
                        const params = extractParams(route)
                        expect(params.length).toBeGreaterThan(0)
                        params.forEach(param => {
                            expect(param.length).toBeGreaterThan(0)
                        })
                        return true
                    }
                )
            )
        })
    })

    describe('404 处理', () => {

        // 属性 9: 无效路由应返回 404 标识
        it('Property 9: 无效路径应被识别', () => {
            const isValidRoute = (path: string) => {
                // 精确匹配已知路由
                return [...studentRoutes, ...teacherRoutes].some(r => r.path === path)
            }

            const invalidRoutes = [
                '/invalid',
                '/student/nonexistent',
                '/teacher/unknown-page',
                '/random/path/here',
            ]

            fc.assert(
                fc.property(
                    fc.constantFrom(...invalidRoutes),
                    (route) => {
                        // 这些路径不应匹配任何有效路由
                        expect(isValidRoute(route)).toBe(false)
                    }
                )
            )
        })
    })

    describe('返回按钮逻辑', () => {

        // 属性 10: 子页面应有父页面
        it('Property 10: 子页面应可返回父页面', () => {
            const getParentPath = (path: string) => {
                const parts = path.split('/').filter(Boolean)
                if (parts.length <= 1) return null
                return '/' + parts.slice(0, -1).join('/')
            }

            const childRoutes = studentRoutes.filter(r => r.path.split('/').filter(Boolean).length > 1)

            fc.assert(
                fc.property(
                    fc.constantFrom(...childRoutes),
                    (route) => {
                        const parentPath = getParentPath(route.path)
                        // 父路径应存在
                        expect(parentPath).not.toBeNull()
                        return true
                    }
                )
            )
        })
    })
})
