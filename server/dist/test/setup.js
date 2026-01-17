"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../utils/database");
// Setup test database
beforeAll(async () => {
    // Connect to test database
    try {
        await database_1.prisma.$connect();
    }
    catch (error) {
        console.log('Database connection skipped for unit tests');
    }
});
// Clean up after each test
afterEach(async () => {
    // Skip cleanup for unit tests that don't use database
    if (!database_1.prisma)
        return;
    try {
        // For SQLite, we use different cleanup approach
        const tables = ['test_records', 'motion_analyses', 'learning_progress', 'class_students'];
        for (const table of tables) {
            try {
                await database_1.prisma.$executeRawUnsafe(`DELETE FROM "${table}"`);
            }
            catch (error) {
                // Table might not exist or be empty
            }
        }
    }
    catch (error) {
        // Ignore cleanup errors in unit tests
    }
});
// Cleanup after all tests
afterAll(async () => {
    try {
        await database_1.prisma.$disconnect();
    }
    catch (error) {
        // Ignore disconnect errors
    }
});
//# sourceMappingURL=setup.js.map