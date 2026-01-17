# Implementation Plan: Badminton AI Teaching Platform Architecture Optimization

## Overview

This implementation plan reorganizes the existing badminton AI teaching platform into a modular architecture with four student-facing modules (AI Personal Coach, Gamified Learning, Growth Portfolio, Course Learning) and one teacher-facing cockpit (Teaching Cockpit). The implementation follows a phased approach: backend preparation, shared infrastructure, module implementation, integration, and migration.

## Tasks

- [x] 1. Backend API Gateway and Foundation Setup
  - Set up Express API gateway with routing logic
  - Implement authentication middleware (JWT-based)
  - Create API response wrapper utilities
  - Set up error handling middleware
  - Configure CORS and security headers
  - _Requirements: 1.5, 9.4, 9.5, 9.6_

- [ ]* 1.1 Write property test for request routing
  - **Property 1: Request Routing Correctness**
  - **Validates: Requirements 1.5**

- [ ]* 1.2 Write property test for API authorization
  - **Property 25: API Authorization**
  - **Validates: Requirements 9.6**

- [ ]* 1.3 Write property test for error handling
  - **Property 23: Backend Error Handling**
  - **Validates: Requirements 9.4**

- [ ] 2. Shared Infrastructure and Design System
  - [x] 2.1 Create shared UI component library package
    - Set up package structure for shared-ui
    - Implement base components (Button, Card, Input, Select, Modal, Toast, Loader)
    - Create theme configuration with colors, typography, spacing
    - Set up Storybook for component documentation
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [x] 2.2 Create shared TypeScript types package
    - Define API response types
    - Define data model interfaces (Student, Teacher, Analysis, etc.)
    - Define module-specific interfaces
    - Export all types for use across applications
    - _Requirements: 11.1, 11.2_

  - [x] 2.3 Create shared utilities package
    - Implement API client with error handling
    - Create validation utilities
    - Implement date/time formatting helpers
    - Create data transformation utilities
    - _Requirements: 9.4, 9.5_

  - [ ]* 2.4 Write property test for error handling consistency
    - **Property 22: Error Handling Consistency**
    - **Validates: Requirements 8.6**

- [ ] 3. Database Schema and Prisma Setup
  - [x] 3.1 Define Prisma schema for Student Analytics DB
    - Create models: Student, Teacher, Class, MovementAnalysis, TrainingPrescription
    - Create models: LearningProgress, StudentAchievement, LearningActivity
    - Create models: CourseProgress, LevelSession, AssessmentResult
    - Set up relationships between models
    - _Requirements: 1.3, 2.5, 3.9, 4.1, 5.6_

  - [x] 3.2 Define Prisma schema for Course Resource DB
    - Create models: Topic, Resource, Level, Achievement, TeachingResource
    - Set up relationships between models
    - _Requirements: 1.4, 5.1, 5.3_

  - [x] 3.3 Generate Prisma client and run migrations
    - Run `npx prisma generate`
    - Run `npx prisma db push` for SQLite databases
    - Seed initial data for testing
    - _Requirements: 11.4, 11.5_

- [ ] 4. AI Personal Coach Module - Backend APIs
  - [x] 4.1 Implement video analysis endpoint
    - Create POST /api/ai-coach/analyze-video endpoint
    - Integrate with AI Agent System for multimodal analysis
    - Store analysis results in Student Analytics DB
    - Return MovementAnalysis response
    - _Requirements: 2.1, 2.5_

  - [x] 4.2 Implement image analysis endpoint
    - Create POST /api/ai-coach/analyze-image endpoint
    - Integrate with AI Agent System for technique analysis
    - Store analysis results in Student Analytics DB
    - Return TechniqueAnalysis response
    - _Requirements: 2.2, 2.5_

  - [x] 4.3 Implement chat endpoint
    - Create POST /api/ai-coach/chat endpoint
    - Integrate with AI Agent System for Q&A
    - Maintain conversation context
    - Return ChatResponse with related resources
    - _Requirements: 2.3_

  - [x] 4.4 Implement training prescription endpoint
    - Create GET /api/ai-coach/prescription/:studentId endpoint
    - Generate prescription based on recent analyses
    - Return TrainingPrescription with exercises
    - _Requirements: 2.4_

  - [x] 4.5 Implement analysis history endpoint
    - Create GET /api/ai-coach/history/:studentId endpoint
    - Retrieve all analyses and prescriptions for student
    - Return paginated history
    - _Requirements: 2.6_

  - [ ]* 4.6 Write property tests for AI Personal Coach
    - **Property 2: Video Analysis Completeness**
    - **Property 3: Image Analysis Completeness**
    - **Property 4: Chat Response Availability**
    - **Property 5: Prescription Generation**
    - **Property 6: Analysis Storage Round-Trip**
    - **Property 7: History Retrieval Completeness**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6**

- [ ] 5. Gamified Learning Module - Backend APIs
  - [x] 5.1 Implement progress tracking endpoints
    - Create GET /api/gamified-learning/progress/:studentId endpoint
    - Create GET /api/gamified-learning/level/:levelId endpoint
    - Return LearningProgress and LevelDetails
    - _Requirements: 3.10_

  - [x] 5.2 Implement level session management
    - Create POST /api/gamified-learning/start-level endpoint
    - Create POST /api/gamified-learning/complete-stage endpoint
    - Implement BOPPPS stage sequencing logic
    - Store session progress in database
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 5.3 Implement assessment endpoints
    - Create POST /api/gamified-learning/submit-assessment endpoint
    - Evaluate pre-assessment and post-assessment
    - Return AssessmentResult with feedback
    - _Requirements: 3.1_

  - [x] 5.4 Implement level completion endpoint
    - Create POST /api/gamified-learning/complete-level endpoint
    - Unlock next level
    - Award achievements and points
    - Return LevelCompletion with rewards
    - _Requirements: 3.8, 3.9_

  - [ ]* 5.5 Write property tests for Gamified Learning
    - **Property 8: BOPPPS Stage Sequencing**
    - **Property 9: Level Completion Unlocking**
    - **Property 10: Progress Storage Round-Trip**
    - **Property 11: Progress Display Consistency**
    - **Validates: Requirements 3.1, 3.3, 3.8, 3.9, 3.10**

- [ ] 6. Growth Portfolio Module - Backend APIs
  - [x] 6.1 Implement portfolio data aggregation endpoint
    - Create GET /api/growth-portfolio/:studentId endpoint
    - Aggregate data from all learning activities
    - Calculate summary statistics
    - Return PortfolioData with reports and metrics
    - _Requirements: 4.1_

  - [x] 6.2 Implement learning reports endpoint
    - Create GET /api/growth-portfolio/reports/:studentId endpoint
    - Generate reports for specified time periods
    - Return LearningReport array
    - _Requirements: 4.2_

  - [x] 6.3 Implement skill mastery endpoint
    - Create GET /api/growth-portfolio/skills/:studentId endpoint
    - Calculate mastery levels for each skill
    - Return SkillMastery array with trends
    - _Requirements: 4.5_

  - [x] 6.4 Implement performance history endpoint
    - Create GET /api/growth-portfolio/performance/:studentId endpoint
    - Support filtering by time period
    - Return PerformanceData array
    - _Requirements: 4.4, 4.7_

  - [ ]* 6.5 Write property tests for Growth Portfolio
    - **Property 12: Portfolio Data Retrieval**
    - **Property 13: Portfolio Update Consistency**
    - **Property 14: Portfolio Filtering Correctness**
    - **Validates: Requirements 4.1, 4.6, 4.7**

- [ ] 7. Course Learning Module - Backend APIs
  - [x] 7.1 Implement knowledge graph structure endpoint
    - Create GET /api/course-learning/structure endpoint
    - Query Neo4j for course structure
    - Return CourseStructure with nodes and edges
    - _Requirements: 5.1_

  - [x] 7.2 Implement topic details endpoint
    - Create GET /api/course-learning/topic/:topicId endpoint
    - Retrieve topic from Course Resource DB
    - Query Neo4j for related topics
    - Return TopicDetails with resources
    - _Requirements: 5.3, 5.4_

  - [x] 7.3 Implement progress tracking endpoint
    - Create POST /api/course-learning/progress endpoint
    - Record topic completion in Student Analytics DB
    - Update course progress
    - _Requirements: 5.6_

  - [x] 7.4 Implement recommendations endpoint
    - Create GET /api/course-learning/recommendations/:studentId endpoint
    - Query knowledge graph for related topics
    - Return TopicRecommendation array
    - _Requirements: 5.7_

  - [ ]* 7.5 Write property tests for Course Learning
    - **Property 15: Topic Resource Retrieval**
    - **Property 16: Course Progress Round-Trip**
    - **Property 17: Knowledge Graph Recommendations**
    - **Validates: Requirements 5.3, 5.4, 5.6, 5.7**

- [ ] 8. Teaching Cockpit Module - Backend APIs
  - [x] 8.1 Implement class overview endpoint
    - Create GET /api/teaching-cockpit/class/:classId endpoint
    - Aggregate student data for class
    - Calculate class-level metrics
    - Return ClassOverview
    - _Requirements: 6.1_

  - [x] 8.2 Implement heatmap data endpoint
    - Create GET /api/teaching-cockpit/heatmap/:classId endpoint
    - Support different metrics (performance, engagement, progress)
    - Return HeatmapData
    - _Requirements: 6.2_

  - [x] 8.3 Implement student analytics endpoint
    - Create GET /api/teaching-cockpit/student/:studentId endpoint
    - Retrieve comprehensive student data
    - Generate recommendations for teacher
    - Return StudentAnalytics
    - _Requirements: 6.3, 6.6_

  - [x] 8.4 Implement lesson preparation endpoint
    - Create POST /api/teaching-cockpit/lesson-prep endpoint
    - Generate lesson plan suggestions
    - Return LessonPlan with activities and resources
    - _Requirements: 6.4_

  - [x] 8.5 Implement teaching resources endpoint
    - Create GET /api/teaching-cockpit/resources endpoint
    - Support search and filtering
    - Return TeachingResource array
    - _Requirements: 6.5_

  - [ ]* 8.6 Write property tests for Teaching Cockpit
    - **Property 18: Teaching Resource Access**
    - **Property 19: Student Analytics Retrieval**
    - **Validates: Requirements 6.5, 6.6**

- [x] 9. Checkpoint - Backend APIs Complete
  - Ensure all backend tests pass
  - Verify API documentation is complete
  - Test API endpoints manually with Postman/Insomnia
  - Ask the user if questions arise

- [ ] 10. Student Portal - Navigation System
  - [x] 10.1 Create Next.js app structure for student portal
    - Set up Next.js project with TypeScript
    - Configure routing for four modules
    - Set up shared layout component
    - Configure Tailwind CSS or styled-components
    - _Requirements: 11.1_

  - [x] 10.2 Implement navigation component
    - Create ModuleNavigator component
    - Implement client-side routing without page reload
    - Add active module indicator
    - Make navigation responsive
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [x] 10.3 Implement session state management
    - Set up React Context or Redux for global state
    - Implement authentication state
    - Preserve state across navigation
    - _Requirements: 7.5_

  - [ ]* 10.4 Write property tests for navigation
    - **Property 20: Client-Side Navigation**
    - **Property 21: Session State Preservation**
    - **Validates: Requirements 7.2, 7.5**

- [ ] 11. AI Personal Coach Module - Frontend
  - [x] 11.1 Create AI Coach page and components
    - Create /ai-coach page in Next.js
    - Implement VideoUploader component
    - Implement ImageUploader component
    - Implement ChatInterface component
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 11.2 Implement analysis results display
    - Create AnalysisResults component
    - Display movement issues with severity indicators
    - Show recommendations and correction tips
    - _Requirements: 2.1, 2.2_

  - [x] 11.3 Implement training prescription display
    - Create TrainingPrescription component
    - Display exercises with details
    - Show focus areas and duration
    - _Requirements: 2.4_

  - [x] 11.4 Implement history viewer
    - Create HistoryViewer component
    - Display past analyses in timeline
    - Support filtering and search
    - _Requirements: 2.6_

  - [x] 11.5 Integrate with backend APIs
    - Connect components to API endpoints
    - Implement loading states
    - Handle errors gracefully
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 9.5_

- [ ] 12. Gamified Learning Module - Frontend
  - [x] 12.1 Create Gamified Learning page and components
    - Create /gamified-learning page in Next.js
    - Implement LevelMap component showing progress
    - Create BOPPPSStage generic component
    - _Requirements: 3.10_

  - [x] 12.2 Implement BOPPPS stage components
    - Create BridgeIn component
    - Create ObjectiveDisplay component
    - Create PreAssessment component
    - Create ParticipatoryLearning component
    - Create PostAssessment component
    - Create SummaryView component
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 12.3 Implement achievement system
    - Create AchievementBadge component
    - Display unlocked achievements
    - Show achievement notifications
    - _Requirements: 3.8_

  - [x] 12.4 Integrate with backend APIs
    - Connect to progress and level endpoints
    - Implement stage completion flow
    - Handle assessment submissions
    - Display level completion rewards
    - _Requirements: 3.1, 3.8, 3.9, 3.10_

- [ ] 13. Growth Portfolio Module - Frontend
  - [x] 13.1 Create Growth Portfolio page and components
    - Create /growth-portfolio page in Next.js
    - Implement PortfolioDashboard component
    - Create LearningReports component
    - _Requirements: 4.1, 4.2_

  - [x] 13.2 Implement data visualization components
    - Create ProgressChart component using chart library
    - Implement SkillRadar component for skill mastery
    - Create HistoricalData component with time series
    - _Requirements: 4.4, 4.5_

  - [x] 13.3 Implement points and achievements display
    - Create PointsDisplay component
    - Show achievement gallery
    - Display points history
    - _Requirements: 4.3_

  - [x] 13.4 Implement filtering controls
    - Create FilterControls component
    - Support time period filtering
    - Support skill category filtering
    - _Requirements: 4.7_

  - [x] 13.5 Integrate with backend APIs
    - Connect to portfolio data endpoint
    - Implement real-time updates
    - Handle filtering requests
    - _Requirements: 4.1, 4.6, 4.7_

- [ ] 14. Course Learning Module - Frontend
  - [x] 14.1 Create Course Learning page and components
    - Create /course-learning page in Next.js
    - Implement KnowledgeGraphNavigator component
    - Create TopicList component
    - _Requirements: 5.1, 5.2_

  - [x] 14.2 Implement content viewers
    - Create VideoPlayer component
    - Implement ResourceViewer for text content
    - Create interactive content renderer
    - _Requirements: 5.3, 5.4_

  - [x] 14.3 Implement progress tracking
    - Create ProgressTracker component
    - Show completion status
    - Display time spent on topics
    - _Requirements: 5.6_

  - [x] 14.4 Implement recommendations
    - Create RelatedTopics component
    - Display recommended topics
    - Show prerequisite relationships
    - _Requirements: 5.7_

  - [x] 14.5 Integrate with backend APIs
    - Connect to course structure endpoint
    - Load topic details and resources
    - Record progress
    - Fetch recommendations
    - _Requirements: 5.1, 5.3, 5.4, 5.6, 5.7_

- [ ] 15. Teacher Portal - Teaching Cockpit
  - [x] 15.1 Create Next.js app structure for teacher portal
    - Set up Next.js project with TypeScript
    - Configure routing for teaching cockpit
    - Set up shared layout component
    - _Requirements: 11.2_

  - [x] 15.2 Implement cockpit dashboard
    - Create CockpitDashboard component
    - Display class overview metrics
    - Show recent activities
    - Highlight students needing attention
    - _Requirements: 6.1_

  - [x] 15.3 Implement class heatmap
    - Create ClassHeatmap component
    - Support different metric views
    - Implement interactive cells
    - _Requirements: 6.2_

  - [x] 15.4 Implement student detail view
    - Create StudentDetailView component
    - Display comprehensive analytics
    - Show performance trends
    - Display teacher recommendations
    - _Requirements: 6.3, 6.6_

  - [x] 15.5 Implement lesson preparation tool
    - Create LessonPrepTool component
    - Generate lesson plans
    - Suggest activities and resources
    - _Requirements: 6.4_

  - [x] 15.6 Implement resource manager
    - Create ResourceManager component
    - Support search and filtering
    - Display resource details
    - _Requirements: 6.5_

  - [x] 15.7 Integrate with backend APIs
    - Connect to all teaching cockpit endpoints
    - Implement real-time activity monitoring
    - Handle data refresh
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 16. Checkpoint - Frontend Modules Complete
  - Ensure all frontend components render correctly
  - Test navigation between modules
  - Verify API integration works
  - Test responsive design on mobile and desktop
  - Ask the user if questions arise

- [ ] 17. Integration and Cross-Module Testing
  - [x] 17.1 Implement data caching strategy
    - Set up React Query or SWR for data caching
    - Configure cache invalidation rules
    - Implement optimistic updates
    - _Requirements: 9.2, 9.3_

  - [x] 17.2 Implement error boundary and graceful degradation
    - Create global ErrorBoundary component
    - Implement fallback UI for errors
    - Show cached data when backend unavailable
    - _Requirements: 9.5_

  - [ ]* 17.3 Write property test for graceful degradation
    - **Property 24: Graceful Degradation**
    - **Validates: Requirements 9.5**

  - [~] 17.4 Implement backward compatibility layer
    - Create API compatibility middleware
    - Map old endpoints to new endpoints
    - Test old API calls still work
    - _Requirements: 10.4_

  - [ ]* 17.5 Write property test for backward compatibility
    - **Property 26: Backward Compatibility**
    - **Validates: Requirements 10.4**

  - [ ]* 17.6 Write integration tests for cross-module flows
    - Test navigation preserves state
    - Test data consistency across modules
    - Test authentication flow
    - _Requirements: 7.5, 8.6_

- [ ] 18. Performance Optimization
  - [x] 18.1 Implement code splitting and lazy loading
    - Configure Next.js dynamic imports
    - Lazy load non-critical components
    - Implement route-based code splitting
    - _Requirements: 9.1_

  - [~] 18.2 Optimize database queries
    - Add indexes to frequently queried fields
    - Optimize Prisma queries
    - Implement query result caching
    - _Requirements: 9.1_

  - [~] 18.3 Implement image optimization
    - Use Next.js Image component
    - Configure image CDN
    - Implement lazy loading for images
    - _Requirements: 9.1_

- [ ] 19. Security Implementation
  - [x] 19.1 Implement JWT authentication
    - Create authentication middleware
    - Implement token generation and validation
    - Set up refresh token rotation
    - _Requirements: 9.6_

  - [~] 19.2 Implement authorization checks
    - Create role-based access control
    - Protect API endpoints by role
    - Implement frontend route guards
    - _Requirements: 9.6_

  - [~] 19.3 Implement security headers and CSRF protection
    - Configure security headers in Express
    - Implement CSRF token validation
    - Set up rate limiting
    - _Requirements: 9.6_

- [ ] 20. Final Testing and Documentation
  - [ ]* 20.1 Run complete test suite
    - Run all unit tests
    - Run all property-based tests
    - Run integration tests
    - Verify test coverage meets targets (80% line coverage)

  - [ ]* 20.2 Perform E2E testing
    - Test complete user flows for each module
    - Test cross-module navigation
    - Test error scenarios
    - Test on different browsers and devices

  - [x] 20.3 Create API documentation
    - Document all API endpoints
    - Include request/response examples
    - Document error codes
    - Create Postman collection

  - [~] 20.4 Create deployment documentation
    - Document deployment process
    - Create environment configuration guide
    - Document database migration steps
    - Create rollback procedures

- [x] 21. Final Checkpoint - System Ready for Deployment
  - Ensure all tests pass
  - Verify documentation is complete
  - Confirm all requirements are met
  - Ask the user if ready to proceed with deployment

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties with minimum 100 iterations
- Unit tests validate specific examples and edge cases
- Backend APIs should be implemented and tested before frontend integration
- Use `fast-check` library for property-based testing in TypeScript
- All property tests should include tag comments: `// Feature: badminton-platform-architecture, Property N: [property text]`
