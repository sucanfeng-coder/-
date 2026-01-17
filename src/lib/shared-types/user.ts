/**
 * User and authentication types
 */

export type UserRole = 'STUDENT' | 'TEACHER'

export interface User {
  id: string
  username: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

export interface Student extends User {
  role: 'STUDENT'
  classId?: string
  enrolledAt: Date
}

export interface Teacher extends User {
  role: 'TEACHER'
}

export interface AuthToken {
  userId: string
  role: UserRole
  token: string
  expiresAt: Date
}
