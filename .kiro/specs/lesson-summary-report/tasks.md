# Implementation Plan: Lesson Summary Report

## Overview

This implementation plan breaks down the lesson summary report feature into discrete, incremental coding tasks. Each task builds on previous work, with testing integrated throughout to validate functionality early. The implementation follows a bottom-up approach: data layer → service layer → API layer → frontend components.

## Tasks

- [ ] 1. Set up database schema and migrations
  - Add LessonSummary model to Prisma schema with all required fields
  - Create database migration for the new model
  - Run migration to update database schema
  - Verify schema with `npx prisma studio`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [ ] 2. Implement core calculation functions
  - [ ] 2.1 Create calculation utility functions
    - Implement `calculateKnowledgeScore(preTest, postTest)` function
    - Implement `calculateSkillsScore(technicalLevel, completionRate)` function
    - Implement `calculateLiteracyScore(participationRate, selfEval)` function
    - Implement `calculateGrowthRate(preScore, postScore)` function
    - Add score clamping logic (0-100 range)
    - _Requirements: 2.2, 2.3, 2.4_
  
  - [ ] 2.2 Write property test for score range validity
    - **Property 1: Score Range Validity**
    - **Validates: Requirements 1.2, 6.2**
  
  - [ ] 2.3 Write property test for knowledge score calculation
    - **Property 2: Knowledge Score Calculation Correctness**
    - **Validates: Requirements 2.2, 7.2**
  
  - [ ] 2.4 Write property test for skills score calculation
    - **Property 3: Skills Score Calculation Correctness**
    - **Validates: Requirements 2.3**
  
  - [ ] 2.5 Write property test for literacy score calculation
    - **Property 4: Literacy Score Calculation Correctness**
    - **Validates: Requirements 2.4**
  
  - [ ] 2.6 Write unit tests for edge cases
    - Test division by zero in growth rate calculation
    - Test negative score clamping
    - Test score > 100 clamping
    - _Requirements: 2.2, 2.3, 2.4_

- [ ] 3. Implement data aggregation service
  - [ ] 3.1 Create SummaryService class with data aggregation methods
    - Implement `aggregateTestRecords(lessonId, userId)` to fetch pre/post test data
    - Implement `aggregateMotionAnalysis(lessonId, userId)` to fetch skill data
    - Implement `aggregatePointRecords(lessonId, userId)` to calculate points
    - Implement `aggregateLearningProgress(lessonId, userId)` to fetch time data
    - Implement `aggregateSkillMastery(lessonId, userId)` to fetch completion data
    - _Requirements: 2.1_
  
  - [ ] 3.2 Write property test for points aggregation
    - **Property 5: Points Aggregation Correctness**
    - **Validates: Requirements 2.5**
  
  - [ ] 3.3 Write property test for time distribution calculation
    - **Property 7: Time Distribution Calculation**
    - **Validates: Requirements 2.7, 11.3**
  
  - [ ] 3.4 Write unit tests for missing data scenarios
    - Test behavior when TestRecord is missing
    - Test behavior when MotionAnalysis is missing
    - Test behavior when PointRecord is empty
    - _Requirements: 16.2_

- [ ] 4. Implement class rank calculation
  - [ ] 4.1 Create rank calculation logic
    - Implement `calculateClassRank(userId)` function
    - Query all students in same class and calculate cumulative points
    - Sort students by points descending and assign ranks
    - Handle tied scores (same rank for equal points)
    - Calculate rank change from previous lesson
    - _Requirements: 2.6, 15.1, 15.2, 15.3, 15.4, 15.5_
  
  - [ ] 4.2 Write property test for class rank ordering
    - **Property 6: Class Rank Ordering**
    - **Validates: Requirements 2.6, 15.2, 15.3, 15.4**
  
  - [ ] 4.3 Write property test for rank change calculation
    - **Property 16: Rank Change Calculation**
    - **Validates: Requirements 15.5**
  
  - [ ] 4.4 Write unit tests for rank edge cases
    - Test single student in class
    - Test all students with same points
    - Test rank change when no previous summary exists
    - _Requirements: 15.2, 15.3, 15.4, 15.5_

- [ ] 5. Implement recommendation generation
  - [ ] 5.1 Create recommendation generator
    - Implement `generateRecommendations(summary)` function
    - Analyze scores to identify weak areas (< 70)
    - Generate focus areas based on weak dimensions
    - Generate learning path advice based on technical level and stage
    - Format recommendations as actionable text
    - _Requirements: 10.1, 10.2_
  
  - [ ] 5.2 Write property test for recommendation generation
    - **Property 17: Recommendation Generation**
    - **Validates: Requirements 10.1, 10.2**
  
  - [ ] 5.3 Write unit tests for recommendation scenarios
    - Test recommendations for low knowledge score
    - Test recommendations for low skills score
    - Test recommendations for low literacy score
    - Test recommendations for all high scores
    - _Requirements: 10.1, 10.2_

- [ ] 6. Implement summary generation service method
  - [ ] 6.1 Create generateSummary method in SummaryService
    - Aggregate data from all source tables
    - Calculate all three-dimensional scores
    - Calculate points and rank data
    - Calculate time distribution
    - Generate recommendations
    - Persist LessonSummary to database
    - Return complete summary object
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_
  
  - [ ] 6.2 Write property test for summary persistence round-trip
    - **Property 8: Summary Persistence Round-Trip**
    - **Validates: Requirements 2.8, 3.1, 13.2**
  
  - [ ] 6.3 Write property test for graceful degradation
    - **Property 21: Graceful Degradation**
    - **Validates: Requirements 16.2**
  
  - [ ] 6.4 Write unit tests for summary generation
    - Test complete summary generation with all data present
    - Test summary generation with partial data
    - Test summary generation with minimal data
    - _Requirements: 2.1, 2.8_

- [ ] 7. Checkpoint - Ensure service layer tests pass
  - Run all service layer tests
  - Verify all calculations are correct
  - Ensure all tests pass, ask the user if questions arise

- [ ] 8. Implement API endpoints
  - [ ] 8.1 Create POST /api/lessons/:lessonId/summary endpoint
    - Set up Express route handler
    - Extract lessonId from params and userId from auth session
    - Validate required parameters
    - Check if summary already exists (return existing if found)
    - Call SummaryService.generateSummary()
    - Return 201 with generated summary
    - Handle errors (404 for missing lesson, 500 for server errors)
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6_
  
  - [ ] 8.2 Create GET /api/lessons/:lessonId/summary endpoint
    - Set up Express route handler
    - Extract lessonId from params and userId from auth session
    - Validate required parameters
    - Call SummaryService.getSummary()
    - Return 200 with summary data
    - Return 404 if summary not found
    - _Requirements: 13.1, 13.2, 13.3, 13.4_
  
  - [ ] 8.3 Create GET /api/students/:userId/summaries endpoint
    - Set up Express route handler
    - Extract userId from params
    - Parse pagination query parameters (page, limit)
    - Validate pagination parameters
    - Call SummaryService.getStudentSummaries()
    - Return 200 with paginated summary list
    - Return empty array if no summaries exist
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_
  
  - [ ] 8.4 Write property test for API idempotence
    - **Property 19: API Idempotence**
    - **Validates: Requirements 12.4**
  
  - [ ] 8.5 Write property test for input validation
    - **Property 20: Input Validation**
    - **Validates: Requirements 16.1**
  
  - [ ] 8.6 Write integration tests for API endpoints
    - Test POST endpoint success case
    - Test POST endpoint with existing summary
    - Test POST endpoint with invalid lesson ID
    - Test GET summary endpoint success case
    - Test GET summary endpoint not found case
    - Test GET summaries endpoint with pagination
    - Test GET summaries endpoint with empty results
    - _Requirements: 12.2, 12.3, 12.4, 13.2, 13.3, 14.2, 14.3, 14.4, 14.5_

- [ ] 9. Update API client and TypeScript types
  - [ ] 9.1 Add TypeScript interfaces to src/types/index.ts
    - Add LessonSummary interface
    - Add PaginatedSummaries interface
    - Add related data structure interfaces
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_
  
  - [ ] 9.2 Add API client methods to src/lib/api.ts
    - Add `generateLessonSummary(lessonId)` method
    - Add `getLessonSummary(lessonId)` method
    - Add `getStudentSummaries(userId, page, limit)` method
    - _Requirements: 12.1, 13.1, 14.1_

- [ ] 10. Checkpoint - Ensure API tests pass
  - Run all API integration tests
  - Test endpoints with Postman or curl
  - Verify error handling works correctly
  - Ensure all tests pass, ask the user if questions arise

- [ ] 11. Implement frontend sub-components
  - [ ] 11.1 Create LearningOverview component
    - Display lesson title, completion date, duration
    - Calculate and display overall evaluation rating
    - Display summary statement
    - Style with Tailwind CSS
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [ ] 11.2 Create ThreeDimensionalGoalsChart component
    - Integrate LearningRadarChart component
    - Format data for radar chart (three axes: knowledge, skills, literacy)
    - Display numeric score values alongside chart
    - _Requirements: 6.1, 6.2, 6.4_
  
  - [ ] 11.3 Create KnowledgeMasteryComparison component
    - Display pre-test and post-test scores side by side
    - Calculate and display growth rate percentage
    - Use bar chart or visual comparison
    - Highlight positive growth with visual indicators
    - _Requirements: 7.1, 7.2, 7.4_
  
  - [ ] 11.4 Create SkillTrainingAnalysis component
    - Display technical level
    - Display learning stage
    - List key issues in scannable format
    - List strength movements
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  
  - [ ] 11.5 Create PointsAndAchievements component
    - Display points earned in current lesson
    - Display cumulative total points
    - Display current class rank
    - Display rank change with directional indicator (up/down arrow)
    - Use icons and colors for visual emphasis
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  
  - [ ] 11.6 Create PersonalizedRecommendations component
    - Display next lesson focus areas
    - Display learning path recommendations
    - Format in clear, actionable layout
    - _Requirements: 10.1, 10.2_
  
  - [ ] 11.7 Create TimeDistribution component
    - Display time spent in each BOPPPS stage
    - Visualize with progress bars or chart
    - Display total lesson duration
    - Highlight stage with maximum time
    - _Requirements: 11.1, 11.3, 11.4_
  
  - [ ] 11.8 Write property test for UI data presence
    - **Property 13: UI Data Presence**
    - **Validates: Requirements 5.1, 5.2, 5.3, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3, 9.4, 11.1**
  
  - [ ] 11.9 Write property test for radar chart data structure
    - **Property 14: Radar Chart Data Structure**
    - **Validates: Requirements 6.1, 6.4**
  
  - [ ] 11.10 Write property test for knowledge comparison display
    - **Property 15: Knowledge Comparison Display**
    - **Validates: Requirements 7.1, 7.4**
  
  - [ ] 11.11 Write property test for time distribution highlighting
    - **Property 18: Time Distribution Highlighting**
    - **Validates: Requirements 11.4**
  
  - [ ] 11.12 Write unit tests for component rendering
    - Test each component renders with valid data
    - Test components handle missing optional data
    - Test components display correct values
    - _Requirements: 5.1, 6.1, 7.1, 8.1, 9.1, 10.1, 11.1_

- [ ] 12. Implement main SummaryStep component
  - [ ] 12.1 Create SummaryStep component
    - Set up component with lessonId and userId props
    - Implement state management (summary, loading, error)
    - Fetch or generate summary on component mount
    - Handle loading and error states
    - Compose all sub-components in layout
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [ ] 12.2 Integrate SummaryStep into lesson page
    - Import SummaryStep component in lesson page
    - Pass lessonId and userId props
    - Add to BOPPPS stage navigation
    - _Requirements: 5.1_
  
  - [ ] 12.3 Write property test for API response completeness
    - **Property 9: API Response Completeness**
    - **Validates: Requirements 3.3, 3.4**
  
  - [ ] 12.4 Write integration tests for SummaryStep
    - Test component fetches summary on mount
    - Test component displays loading state
    - Test component displays error state
    - Test component renders all sub-components with data
    - _Requirements: 3.1, 3.2_

- [ ] 13. Implement summary history feature
  - [ ] 13.1 Create SummaryHistory component
    - Display list of student's historical summaries
    - Show lesson title, date, scores, points, rank for each
    - Implement pagination controls
    - Add navigation to individual summary details
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  
  - [ ] 13.2 Create summary history page route
    - Set up Next.js page at /student/summaries
    - Integrate SummaryHistory component
    - _Requirements: 4.1_
  
  - [ ] 13.3 Write property test for summary history ordering
    - **Property 10: Summary History Ordering**
    - **Validates: Requirements 4.1, 14.4**
  
  - [ ] 13.4 Write property test for summary history completeness
    - **Property 11: Summary History Completeness**
    - **Validates: Requirements 4.2**
  
  - [ ] 13.5 Write property test for pagination correctness
    - **Property 12: Pagination Correctness**
    - **Validates: Requirements 4.3, 14.3**
  
  - [ ] 13.6 Write unit tests for summary history
    - Test history displays with multiple summaries
    - Test history displays empty state
    - Test pagination navigation
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 14. Add error handling and validation
  - [ ] 14.1 Implement comprehensive error handling
    - Add try-catch blocks in all service methods
    - Add error logging with context
    - Return user-friendly error messages
    - _Requirements: 16.3, 16.4_
  
  - [ ] 14.2 Add input validation middleware
    - Validate lessonId format in API routes
    - Validate userId format in API routes
    - Validate pagination parameters (page >= 1, limit <= 100)
    - Return 400 errors for invalid inputs
    - _Requirements: 16.1_
  
  - [ ] 14.3 Write unit tests for error scenarios
    - Test API returns 404 for non-existent lesson
    - Test API returns 404 for non-existent summary
    - Test API returns 400 for invalid parameters
    - Test service handles database errors gracefully
    - _Requirements: 12.3, 13.3, 16.1, 16.3_

- [ ] 15. Final checkpoint and integration testing
  - Run complete test suite (unit + property tests)
  - Test end-to-end flow: complete lesson → generate summary → view summary
  - Test summary history navigation
  - Verify all UI components render correctly
  - Test with various data scenarios (complete data, partial data, missing data)
  - Verify error handling in UI
  - Ensure all tests pass, ask the user if questions arise

- [ ] 16. Update seed data for testing
  - [ ] 16.1 Add sample lesson summary data to seed script
    - Create sample summaries for existing test users
    - Include various score combinations
    - Include different rank scenarios
    - _Requirements: 2.1, 2.8_
  
  - [ ] 16.2 Run seed script and verify data
    - Execute `npm run seed` in server directory
    - Verify summaries appear in Prisma Studio
    - Test API endpoints with seeded data
    - _Requirements: 2.8_

## Notes

- All tasks are required for comprehensive implementation
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: data → service → API → frontend
- All TypeScript code should include proper type annotations
- All components should use Tailwind CSS for styling
- Error handling should be comprehensive and user-friendly
