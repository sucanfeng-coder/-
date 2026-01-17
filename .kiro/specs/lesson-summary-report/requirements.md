# Requirements Document: Lesson Summary Report

## Introduction

This document specifies the requirements for a lesson summary report feature in the badminton teaching system. The feature generates a comprehensive, visualized post-lesson summary report for students following the BOPPPS teaching model's Summary step. The report displays learning outcomes, skill analysis, point statistics, and personalized recommendations.

## Glossary

- **BOPPPS**: A teaching model consisting of Bridge-in, Objective, Pre-test, Participatory Learning, Post-test, and Summary
- **Summary_System**: The system component responsible for generating and displaying lesson summary reports
- **Three_Dimensional_Goals**: Knowledge, Skills, and Literacy dimensions used to evaluate student learning
- **Pre_Test**: Assessment conducted before the lesson to establish baseline knowledge
- **Post_Test**: Assessment conducted after the lesson to measure learning gains
- **Motion_Analysis**: Technical analysis of student's badminton movements and techniques
- **Point_System**: Gamification system that awards points for various learning activities
- **Skill_Mastery**: Measurement of student proficiency in specific badminton techniques
- **Learning_Progress**: Record of student's progress through learning stages and time spent
- **Lesson_Summary**: A comprehensive report containing all summary data for a completed lesson
- **Student**: A user enrolled in the badminton teaching system
- **Lesson**: A single teaching session following the BOPPPS model

## Requirements

### Requirement 1: Data Model for Lesson Summary

**User Story:** As a system architect, I want a dedicated data model for lesson summaries, so that all summary report data can be stored and retrieved efficiently.

#### Acceptance Criteria

1. THE Summary_System SHALL store lesson summary records with a unique identifier, lesson reference, student reference, and creation timestamp
2. THE Summary_System SHALL store three-dimensional goal scores (knowledge, skills, literacy) as numeric values between 0 and 100
3. THE Summary_System SHALL store pre-test and post-test scores with knowledge growth rate calculation
4. THE Summary_System SHALL store skill analysis data including technical level, learning stage, key issues, and strength movements
5. THE Summary_System SHALL store point statistics including points earned in current lesson, cumulative points, and rank change
6. THE Summary_System SHALL store time distribution data for each BOPPPS stage
7. THE Summary_System SHALL store personalized recommendations as text fields
8. THE Summary_System SHALL establish foreign key relationships to Lesson and Student entities

### Requirement 2: Generate Lesson Summary Report

**User Story:** As a teacher, I want the system to automatically generate a comprehensive summary report when a lesson is completed, so that students receive immediate feedback on their learning.

#### Acceptance Criteria

1. WHEN a lesson reaches the Summary stage, THE Summary_System SHALL aggregate data from TestRecord, MotionAnalysis, PointRecord, LearningProgress, and SkillMastery tables
2. WHEN calculating knowledge score, THE Summary_System SHALL compute the score based on post-test results and improvement rate from pre-test
3. WHEN calculating skills score, THE Summary_System SHALL compute the score based on motion analysis technical level and practice completion rate
4. WHEN calculating literacy score, THE Summary_System SHALL compute the score based on class participation rate and self-evaluation
5. WHEN generating the summary, THE Summary_System SHALL calculate total points earned during the current lesson across all BOPPPS stages
6. WHEN generating the summary, THE Summary_System SHALL compute the student's class rank based on cumulative points
7. WHEN generating the summary, THE Summary_System SHALL calculate time spent in each BOPPPS stage
8. THE Summary_System SHALL persist the generated summary to the database with all computed metrics

### Requirement 3: Retrieve Lesson Summary Report

**User Story:** As a student, I want to view my lesson summary report, so that I can understand my learning outcomes and areas for improvement.

#### Acceptance Criteria

1. WHEN a student requests a lesson summary, THE Summary_System SHALL retrieve the summary record for the specified lesson and student
2. IF no summary exists for the requested lesson, THEN THE Summary_System SHALL return an appropriate error response
3. THE Summary_System SHALL return the complete summary data including all scores, statistics, and recommendations
4. THE Summary_System SHALL format the response data according to the API specification

### Requirement 4: Retrieve Student Summary History

**User Story:** As a student, I want to view my historical lesson summaries, so that I can track my learning progress over time.

#### Acceptance Criteria

1. WHEN a student requests their summary history, THE Summary_System SHALL retrieve all summary records for that student ordered by creation date descending
2. THE Summary_System SHALL include basic lesson information (title, date) with each summary record
3. THE Summary_System SHALL support pagination for large result sets
4. THE Summary_System SHALL return an empty list if the student has no summary records

### Requirement 5: Display Learning Overview

**User Story:** As a student, I want to see a learning overview section in my summary report, so that I can quickly understand my overall performance.

#### Acceptance Criteria

1. THE Summary_System SHALL display the lesson title, completion date, and duration
2. THE Summary_System SHALL display an overall evaluation rating based on the three-dimensional goal scores
3. THE Summary_System SHALL display a summary statement describing the student's performance
4. THE Summary_System SHALL use clear visual hierarchy to emphasize key information

### Requirement 6: Display Three-Dimensional Goals Radar Chart

**User Story:** As a student, I want to see my three-dimensional goal scores visualized as a radar chart, so that I can easily compare my performance across knowledge, skills, and literacy dimensions.

#### Acceptance Criteria

1. THE Summary_System SHALL render a radar chart with three axes representing knowledge, skills, and literacy
2. THE Summary_System SHALL plot the student's scores on each axis with values from 0 to 100
3. THE Summary_System SHALL use the existing LearningRadarChart component for visualization
4. THE Summary_System SHALL display numeric score values alongside the visual representation

### Requirement 7: Display Knowledge Mastery Comparison

**User Story:** As a student, I want to see a comparison between my pre-test and post-test scores, so that I can measure my knowledge improvement.

#### Acceptance Criteria

1. THE Summary_System SHALL display pre-test and post-test scores side by side
2. THE Summary_System SHALL calculate and display the knowledge growth rate as a percentage
3. THE Summary_System SHALL use a bar chart or similar visualization to compare the scores
4. THE Summary_System SHALL highlight positive growth with appropriate visual indicators

### Requirement 8: Display Skill Training Analysis

**User Story:** As a student, I want to see detailed analysis of my skill training, so that I can understand my technical strengths and areas needing improvement.

#### Acceptance Criteria

1. THE Summary_System SHALL display the student's current technical level for analyzed skills
2. THE Summary_System SHALL display the student's learning stage (e.g., beginner, intermediate, advanced)
3. THE Summary_System SHALL list key issues identified during motion analysis
4. THE Summary_System SHALL list strength movements where the student performed well
5. THE Summary_System SHALL organize the information in a clear, scannable format

### Requirement 9: Display Points and Achievements

**User Story:** As a student, I want to see my point statistics and achievements, so that I can track my gamification progress and motivation.

#### Acceptance Criteria

1. THE Summary_System SHALL display points earned during the current lesson
2. THE Summary_System SHALL display the student's cumulative total points
3. THE Summary_System SHALL display the student's current class rank
4. THE Summary_System SHALL display rank change compared to the previous lesson (up, down, or unchanged)
5. THE Summary_System SHALL use visual indicators (icons, colors) to make achievements prominent

### Requirement 10: Display Personalized Recommendations

**User Story:** As a student, I want to receive personalized recommendations for my next lesson, so that I can focus my learning efforts effectively.

#### Acceptance Criteria

1. THE Summary_System SHALL display focus areas for the next lesson based on current performance
2. THE Summary_System SHALL provide learning path recommendations tailored to the student's skill level
3. THE Summary_System SHALL present recommendations in clear, actionable language
4. WHERE AI-powered recommendation generation is available, THE Summary_System SHALL use AI to generate personalized suggestions

### Requirement 11: Display Time Distribution Analysis

**User Story:** As a student, I want to see how my time was distributed across lesson stages, so that I can understand my learning patterns.

#### Acceptance Criteria

1. THE Summary_System SHALL display time spent in each BOPPPS stage (Bridge-in, Objective, Pre-test, Participatory Learning, Post-test, Summary)
2. THE Summary_System SHALL visualize the time distribution using a chart or progress bars
3. THE Summary_System SHALL calculate and display the total lesson duration
4. THE Summary_System SHALL highlight stages where the student spent the most time

### Requirement 12: API Endpoint for Generating Summary

**User Story:** As a system integrator, I want a REST API endpoint to generate lesson summaries, so that the frontend can trigger summary generation.

#### Acceptance Criteria

1. THE Summary_System SHALL expose a POST endpoint at /api/lessons/:lessonId/summary
2. WHEN the endpoint receives a valid request, THE Summary_System SHALL generate a summary for the specified lesson and authenticated student
3. IF the lesson does not exist, THEN THE Summary_System SHALL return a 404 error response
4. IF a summary already exists for the lesson and student, THEN THE Summary_System SHALL return the existing summary without regenerating
5. THE Summary_System SHALL return the generated summary data with a 201 status code on successful creation
6. THE Summary_System SHALL return appropriate error responses for validation failures

### Requirement 13: API Endpoint for Retrieving Summary

**User Story:** As a system integrator, I want a REST API endpoint to retrieve lesson summaries, so that the frontend can display summary reports.

#### Acceptance Criteria

1. THE Summary_System SHALL expose a GET endpoint at /api/lessons/:lessonId/summary
2. WHEN the endpoint receives a valid request, THE Summary_System SHALL return the summary for the specified lesson and authenticated student
3. IF no summary exists, THEN THE Summary_System SHALL return a 404 error response
4. THE Summary_System SHALL return the summary data with a 200 status code on success

### Requirement 14: API Endpoint for Student Summary History

**User Story:** As a system integrator, I want a REST API endpoint to retrieve a student's summary history, so that the frontend can display historical reports.

#### Acceptance Criteria

1. THE Summary_System SHALL expose a GET endpoint at /api/students/:userId/summaries
2. WHEN the endpoint receives a valid request, THE Summary_System SHALL return all summaries for the specified student
3. THE Summary_System SHALL support query parameters for pagination (page, limit)
4. THE Summary_System SHALL return summaries ordered by creation date descending
5. THE Summary_System SHALL return an empty array if the student has no summaries
6. THE Summary_System SHALL return the summary list with a 200 status code on success

### Requirement 15: Class Rank Calculation

**User Story:** As a student, I want my class rank to be calculated accurately, so that I can see how I compare to my peers.

#### Acceptance Criteria

1. WHEN calculating class rank, THE Summary_System SHALL query all students in the same class
2. THE Summary_System SHALL order students by cumulative points in descending order
3. THE Summary_System SHALL assign rank positions starting from 1 for the highest points
4. THE Summary_System SHALL handle tied scores by assigning the same rank to students with equal points
5. THE Summary_System SHALL calculate rank change by comparing current rank to the rank from the previous lesson summary

### Requirement 16: Data Validation and Error Handling

**User Story:** As a system administrator, I want robust data validation and error handling, so that the system remains stable and provides clear error messages.

#### Acceptance Criteria

1. WHEN receiving API requests, THE Summary_System SHALL validate all required parameters
2. IF required data is missing from source tables, THEN THE Summary_System SHALL use default values or skip optional sections
3. IF database operations fail, THEN THE Summary_System SHALL return appropriate error responses with descriptive messages
4. THE Summary_System SHALL log errors for debugging and monitoring purposes
5. THE Summary_System SHALL handle concurrent requests safely without data corruption
