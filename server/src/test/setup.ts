// Polyfill TextEncoder/TextDecoder for Node.js test environment
import { TextEncoder, TextDecoder } from 'util'
global.TextEncoder = TextEncoder as typeof global.TextEncoder
global.TextDecoder = TextDecoder as typeof global.TextDecoder

import { prisma } from '../utils/database'

// Setup test database
beforeAll(async () => {
  // Connect to test database
  try {
    await prisma.$connect()
  } catch (error) {
    console.log('Database connection skipped for unit tests')
  }
})

// Clean up after each test
afterEach(async () => {
  // Skip cleanup for unit tests that don't use database
  if (!prisma) return

  try {
    // For SQLite, we use different cleanup approach
    const tables = ['test_records', 'motion_analyses', 'learning_progress', 'class_students']
    for (const table of tables) {
      try {
        await prisma.$executeRawUnsafe(`DELETE FROM "${table}"`)
      } catch (error) {
        // Table might not exist or be empty
      }
    }
  } catch (error) {
    // Ignore cleanup errors in unit tests
  }
})

// Cleanup after all tests
afterAll(async () => {
  try {
    await prisma.$disconnect()
  } catch (error) {
    // Ignore disconnect errors
  }
})