# Design Document: Lesson Summary Report

## Overview

The Lesson Summary Report feature provides a comprehensive, visualized post-lesson summary for students in the badminton teaching system. This feature implements the final step (Summary) of the BOPPPS teaching model by aggregating data from multiple sources, computing performance metrics, and presenting them in an intuitive, actionable format.

The system follows a three-tier architecture:
1. **Data Layer**: Prisma-based data models and database operations
2. **API Layer**: Express REST endpoints for summary generation and retrieval
3. **Presentation Layer**: Next.js React components with Tailwind CSS styling

Key design principles:
- **Data aggregation**: Combine data from existing tables (TestRecord, MotionAnalysis, PointRecord, LearningProgress, SkillMastery) rather than duplicating data
- **Computed metrics**: Calculate scores and statistics on-demand during summary generation
- **Reusable components**: Leverage existing chart components (LearningRadarChart, BarChart)
- **Progressive enhancement**: Core functionality first, AI-powered recommendations as enhancement

## Architecture

### System Components

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[SummaryStep Component]
        B[LearningRadarChart]
        C[BarChart]
        D[API Client]
    end
    
    subgraph "API Layer"
        E[Summary Routes]
        F[Summary Controller]
        G[Summary Service]
    end
    
    subgraph "Data Layer"
        H[Prisma Client]
        I[LessonSummary Model]
        J[TestRecord Model]
        K[MotionAnalysis Model]
        L[PointRecord Model]
        M[LearningProgress Model]
        N[SkillMastery Model]
    end
    
    A --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    H --> J
    H --> K
    H --> L
    H --> M
    H --> N
    A --> B
    A --> C
```

### Data Flow

1. **Summary Generation Flow**:
   - Frontend triggers POST /api/lessons/:lessonId/summary
   - Summary Service queries source tables (TestRecord, MotionAnalysis, etc.)
   - Service computes three-dimensional scores, rank, and statistics
   - Service persists LessonSummary record to database
   - API returns complete summary data to frontend

2. **Summary Retrieval Flow**:
   - Frontend requests GET /api/lessons/:lessonId/summary
   - Summary Service queries LessonSummary by lessonId and userId
   - API returns cached summary data
   - Frontend renders visualization components

3. **History Retrieval Flow**:
   - Frontend requests GET /api/students/:userId/summaries
   - Summary Service queries all LessonSummary records for user
   - API returns paginated list with lesson metadata
   - Frontend displays summary history

## Components and Interfaces

### Database Schema

#### LessonSummary Model

```prisma
model LessonSummary {
  id                    String   @id @default(cuid())
  lessonId              String
  userId                String
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  
  // Three-dimensional goal scores (0-100)
  knowledgeScore        Float
  skillsScore           Float
  literacyScore         Float
  
  // Knowledge mastery data
  preTestScore          Float?
  postTestScore         Float?
  knowledgeGrowthRate   Float?   // Percentage improvement
  
  // Skill analysis data
  technicalLevel        String?  // e.g., "Beginner", "Intermediate", "Advanced"
  learningStage         String?  // Current learning stage
  keyIssues             String[] // Array of identified issues
  strengthMovements     String[] // Array of strength movements
  
  // Points and achievements
  pointsEarned          Int      // Points earned in this lesson
  cumulativePoints      Int      // Total points accumulated
  classRank             Int?     // Current rank in class
  rankChange            Int?     // Change from previous lesson (positive = up, negative = down)
  
  // Time distribution (in minutes)
  bridgeInTime          Float?
  objectiveTime         Float?
  preTestTime           Float?
  participatoryTime     Float?
  postTestTime          Float?
  summaryTime           Float?
  totalDuration         Float?
  
  // Personalized recommendations
  nextLessonFocus       String?  // Focus areas for next lesson
  learningPathAdvice    String?  // Learning path recommendations
  
  // Relations
  lesson                Lesson   @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  user                  User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([lessonId, userId])
  @@index([userId])
  @@index([lessonId])
}
```

### API Interfaces

#### POST /api/lessons/:lessonId/summary

**Request:**
```typescript
// Path parameter
lessonId: string

// Authentication: userId from session/token
```

**Response (201 Created):**
```typescript
{
  id: string;
  lessonId: string;
  userId: string;
  createdAt: string;
  knowledgeScore: number;
  skillsScore: number;
  literacyScore: number;
  preTestScore?: number;
  postTestScore?: number;
  knowledgeGrowthRate?: number;
  technicalLevel?: string;
  learningStage?: string;
  keyIssues: string[];
  strengthMovements: string[];
  pointsEarned: number;
  cumulativePoints: number;
  classRank?: number;
  rankChange?: number;
  bridgeInTime?: number;
  objectiveTime?: number;
  preTestTime?: number;
  participatoryTime?: number;
  postTestTime?: number;
  summaryTime?: number;
  totalDuration?: number;
  nextLessonFocus?: string;
  learningPathAdvice?: string;
}
```

**Error Responses:**
- 404: Lesson not found
- 409: Summary already exists (returns existing summary)
- 500: Server error

#### GET /api/lessons/:lessonId/summary

**Request:**
```typescript
// Path parameter
lessonId: string

// Authentication: userId from session/token
```

**Response (200 OK):**
```typescript
// Same structure as POST response
```

**Error Responses:**
- 404: Summary not found
- 500: Server error

#### GET /api/students/:userId/summaries

**Request:**
```typescript
// Path parameter
userId: string

// Query parameters
page?: number;    // Default: 1
limit?: number;   // Default: 10
```

**Response (200 OK):**
```typescript
{
  summaries: Array<{
    id: string;
    lessonId: string;
    lessonTitle: string;
    lessonDate: string;
    createdAt: string;
    knowledgeScore: number;
    skillsScore: number;
    literacyScore: number;
    pointsEarned: number;
    cumulativePoints: number;
    classRank?: number;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

### Frontend Components

#### SummaryStep Component

**Location:** `src/components/lesson/SummaryStep.tsx`

**Props:**
```typescript
interface SummaryStepProps {
  lessonId: string;
  userId: string;
}
```

**Component Structure:**
```typescript
export function SummaryStep({ lessonId, userId }: SummaryStepProps) {
  // State management
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Fetch or generate summary on mount
  useEffect(() => {
    fetchOrGenerateSummary();
  }, [lessonId, userId]);
  
  // Render sections
  return (
    <div className="space-y-6">
      <LearningOverview summary={summary} />
      <ThreeDimensionalGoalsChart summary={summary} />
      <KnowledgeMasteryComparison summary={summary} />
      <SkillTrainingAnalysis summary={summary} />
      <PointsAndAchievements summary={summary} />
      <PersonalizedRecommendations summary={summary} />
      <TimeDistribution summary={summary} />
    </div>
  );
}
```

#### Sub-Components

1. **LearningOverview**: Displays lesson info, completion time, overall rating
2. **ThreeDimensionalGoalsChart**: Renders radar chart using LearningRadarChart
3. **KnowledgeMasteryComparison**: Shows pre/post test comparison with bar chart
4. **SkillTrainingAnalysis**: Lists technical level, stage, issues, strengths
5. **PointsAndAchievements**: Displays points, rank, and rank change with icons
6. **PersonalizedRecommendations**: Shows focus areas and learning path advice
7. **TimeDistribution**: Visualizes time spent in each BOPPPS stage

### Service Layer

#### SummaryService

**Location:** `server/src/services/summaryService.ts`

**Key Methods:**

```typescript
class SummaryService {
  // Generate a new summary for a lesson
  async generateSummary(lessonId: string, userId: string): Promise<LessonSummary>
  
  // Get existing summary
  async getSummary(lessonId: string, userId: string): Promise<LessonSummary | null>
  
  // Get student's summary history
  async getStudentSummaries(userId: string, page: number, limit: number): Promise<PaginatedSummaries>
  
  // Private helper methods
  private async calculateKnowledgeScore(lessonId: string, userId: string): Promise<KnowledgeData>
  private async calculateSkillsScore(lessonId: string, userId: string): Promise<SkillsData>
  private async calculateLiteracyScore(lessonId: string, userId: string): Promise<number>
  private async getPointsData(lessonId: string, userId: string): Promise<PointsData>
  private async calculateClassRank(userId: string): Promise<RankData>
  private async getTimeDistribution(lessonId: string, userId: string): Promise<TimeData>
  private async generateRecommendations(summary: Partial<LessonSummary>): Promise<RecommendationData>
}
```

## Data Models

### Core Data Structures

#### LessonSummary (TypeScript Interface)

```typescript
interface LessonSummary {
  id: string;
  lessonId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Scores
  knowledgeScore: number;
  skillsScore: number;
  literacyScore: number;
  
  // Knowledge data
  preTestScore?: number;
  postTestScore?: number;
  knowledgeGrowthRate?: number;
  
  // Skill data
  technicalLevel?: string;
  learningStage?: string;
  keyIssues: string[];
  strengthMovements: string[];
  
  // Points data
  pointsEarned: number;
  cumulativePoints: number;
  classRank?: number;
  rankChange?: number;
  
  // Time data
  bridgeInTime?: number;
  objectiveTime?: number;
  preTestTime?: number;
  participatoryTime?: number;
  postTestTime?: number;
  summaryTime?: number;
  totalDuration?: number;
  
  // Recommendations
  nextLessonFocus?: string;
  learningPathAdvice?: string;
}
```

#### Calculation Data Structures

```typescript
interface KnowledgeData {
  score: number;
  preTestScore?: number;
  postTestScore?: number;
  growthRate?: number;
}

interface SkillsData {
  score: number;
  technicalLevel?: string;
  learningStage?: string;
  keyIssues: string[];
  strengthMovements: string[];
}

interface PointsData {
  pointsEarned: number;
  cumulativePoints: number;
}

interface RankData {
  classRank: number;
  rankChange: number;
}

interface TimeData {
  bridgeInTime?: number;
  objectiveTime?: number;
  preTestTime?: number;
  participatoryTime?: number;
  postTestTime?: number;
  summaryTime?: number;
  totalDuration?: number;
}

interface RecommendationData {
  nextLessonFocus?: string;
  learningPathAdvice?: string;
}

interface PaginatedSummaries {
  summaries: Array<LessonSummary & { lessonTitle: string; lessonDate: Date }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

### Calculation Algorithms

#### Knowledge Score Calculation

```
Input: lessonId, userId
Process:
  1. Query TestRecord for pre-test (type='pre') and post-test (type='post')
  2. If both exist:
     - preTestScore = pre-test score
     - postTestScore = post-test score
     - growthRate = ((postTestScore - preTestScore) / preTestScore) * 100
     - knowledgeScore = (postTestScore * 0.7) + (growthRate * 0.3)
  3. If only post-test exists:
     - knowledgeScore = postTestScore
  4. If neither exists:
     - knowledgeScore = 0
Output: KnowledgeData
```

#### Skills Score Calculation

```
Input: lessonId, userId
Process:
  1. Query MotionAnalysis for latest analysis
  2. Query SkillMastery for completion rate
  3. If motion analysis exists:
     - Extract technicalLevel (map to numeric: Beginner=60, Intermediate=75, Advanced=90)
     - Extract learningStage
     - Extract keyIssues and strengthMovements
  4. If skill mastery exists:
     - completionRate = (completedSkills / totalSkills) * 100
  5. skillsScore = (technicalLevelScore * 0.6) + (completionRate * 0.4)
Output: SkillsData
```

#### Literacy Score Calculation

```
Input: lessonId, userId
Process:
  1. Query LearningProgress for participation data
  2. Query self-evaluation records if available
  3. participationRate = (activitiesCompleted / totalActivities) * 100
  4. selfEvaluationScore = average of self-evaluation ratings
  5. literacyScore = (participationRate * 0.5) + (selfEvaluationScore * 0.5)
  6. If data missing, use default score of 70
Output: number (0-100)
```

#### Points Data Aggregation

```
Input: lessonId, userId
Process:
  1. Query PointRecord WHERE lessonId = lessonId AND userId = userId
  2. pointsEarned = SUM(points) for current lesson
  3. Query PointRecord WHERE userId = userId (all lessons)
  4. cumulativePoints = SUM(points) for all lessons
Output: PointsData
```

#### Class Rank Calculation

```
Input: userId
Process:
  1. Get user's class/group from User table
  2. Query all users in same class
  3. For each user, calculate cumulativePoints from PointRecord
  4. Sort users by cumulativePoints DESC
  5. Assign ranks (1 = highest points)
  6. Find current user's rank
  7. Query previous LessonSummary for user to get previous rank
  8. rankChange = previousRank - currentRank (positive = moved up)
Output: RankData
```

#### Time Distribution Aggregation

```
Input: lessonId, userId
Process:
  1. Query LearningProgress WHERE lessonId = lessonId AND userId = userId
  2. Group by BOPPPS stage
  3. For each stage, calculate time spent (endTime - startTime)
  4. totalDuration = SUM of all stage times
Output: TimeData
```

#### Recommendation Generation

```
Input: Partial<LessonSummary>
Process:
  1. Analyze scores to identify weak areas:
     - If knowledgeScore < 70: focus on knowledge review
     - If skillsScore < 70: focus on skill practice
     - If literacyScore < 70: focus on participation
  2. Analyze keyIssues to generate specific advice
  3. Based on technicalLevel and learningStage, suggest next steps
  4. Format as actionable text
  5. (Optional) If AI service available, use LLM to generate personalized text
Output: RecommendationData
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Score Range Validity

*For any* generated lesson summary, all three-dimensional goal scores (knowledge, skills, literacy) must be numeric values within the range [0, 100].

**Validates: Requirements 1.2, 6.2**

### Property 2: Knowledge Score Calculation Correctness

*For any* pre-test score and post-test score, the calculated knowledge score must equal (postTestScore * 0.7) + (growthRate * 0.3), where growthRate = ((postTestScore - preTestScore) / preTestScore) * 100.

**Validates: Requirements 2.2, 7.2**

### Property 3: Skills Score Calculation Correctness

*For any* technical level (mapped to numeric value) and practice completion rate, the calculated skills score must equal (technicalLevelScore * 0.6) + (completionRate * 0.4).

**Validates: Requirements 2.3**

### Property 4: Literacy Score Calculation Correctness

*For any* participation rate and self-evaluation score, the calculated literacy score must equal (participationRate * 0.5) + (selfEvaluationScore * 0.5).

**Validates: Requirements 2.4**

### Property 5: Points Aggregation Correctness

*For any* set of point records for a lesson, the total points earned must equal the sum of all individual point values for that lesson.

**Validates: Requirements 2.5**

### Property 6: Class Rank Ordering

*For any* set of students with cumulative points, students must be ranked in descending order by points, with rank 1 assigned to the highest points, and students with equal points receiving the same rank.

**Validates: Requirements 2.6, 15.2, 15.3, 15.4**

### Property 7: Time Distribution Calculation

*For any* set of learning progress records for a lesson, the total duration must equal the sum of time spent in all BOPPPS stages.

**Validates: Requirements 2.7, 11.3**

### Property 8: Summary Persistence Round-Trip

*For any* generated lesson summary, saving it to the database and then retrieving it by lessonId and userId must return a summary with identical data values.

**Validates: Requirements 2.8, 3.1, 13.2**

### Property 9: API Response Completeness

*For any* retrieved lesson summary, the API response must include all required fields: id, lessonId, userId, createdAt, knowledgeScore, skillsScore, literacyScore, pointsEarned, cumulativePoints, and all optional fields that have values.

**Validates: Requirements 3.3, 3.4**

### Property 10: Summary History Ordering

*For any* student with multiple lesson summaries, retrieving their summary history must return summaries ordered by creation date in descending order (newest first).

**Validates: Requirements 4.1, 14.4**

### Property 11: Summary History Completeness

*For any* summary in a student's history, the response must include both summary data and joined lesson information (title, date).

**Validates: Requirements 4.2**

### Property 12: Pagination Correctness

*For any* page number and limit value, the returned summaries must be the correct subset based on (page - 1) * limit offset and limit count, and pagination metadata must accurately reflect total count and total pages.

**Validates: Requirements 4.3, 14.3**

### Property 13: UI Data Presence

*For any* rendered summary component, the output must contain all non-null data fields from the summary including lesson title, completion date, duration, all scores, technical level, learning stage, key issues, strength movements, points data, and rank information.

**Validates: Requirements 5.1, 5.2, 5.3, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3, 9.4, 11.1**

### Property 14: Radar Chart Data Structure

*For any* three-dimensional goal scores passed to the radar chart component, the data structure must contain exactly three dimensions (knowledge, skills, literacy) with numeric values.

**Validates: Requirements 6.1, 6.4**

### Property 15: Knowledge Comparison Display

*For any* summary with both pre-test and post-test scores, the rendered comparison must display both scores and the calculated growth rate as a percentage.

**Validates: Requirements 7.1, 7.4**

### Property 16: Rank Change Calculation

*For any* current rank and previous rank, the rank change must equal (previousRank - currentRank), where positive values indicate improvement and negative values indicate decline.

**Validates: Requirements 15.5**

### Property 17: Recommendation Generation

*For any* summary with scores below 70 in any dimension, the recommendations must include focus areas addressing the weak dimensions.

**Validates: Requirements 10.1, 10.2**

### Property 18: Time Distribution Highlighting

*For any* set of BOPPPS stage times, the stage with the maximum time value must be visually highlighted in the rendered output.

**Validates: Requirements 11.4**

### Property 19: API Idempotence

*For any* lesson and student, calling the POST /api/lessons/:lessonId/summary endpoint multiple times must return the same summary (existing summary is returned, not regenerated).

**Validates: Requirements 12.4**

### Property 20: Input Validation

*For any* API request with missing required parameters (lessonId or userId), the system must reject the request and return an error response.

**Validates: Requirements 16.1**

### Property 21: Graceful Degradation

*For any* lesson summary generation where source data is partially missing, the system must successfully generate a summary using default values for missing optional fields without throwing errors.

**Validates: Requirements 16.2**

## Error Handling

### Error Categories

1. **Validation Errors (400 Bad Request)**
   - Missing required parameters (lessonId, userId)
   - Invalid parameter formats (non-numeric IDs, invalid page/limit values)
   - Out-of-range values (negative page numbers, limit > 100)

2. **Not Found Errors (404 Not Found)**
   - Lesson does not exist
   - Summary does not exist for the requested lesson and student
   - Student does not exist

3. **Conflict Errors (409 Conflict)**
   - Summary already exists (handled by returning existing summary)

4. **Server Errors (500 Internal Server Error)**
   - Database connection failures
   - Unexpected calculation errors
   - Data corruption or integrity issues

### Error Response Format

All error responses follow a consistent structure:

```typescript
{
  error: {
    code: string;        // Machine-readable error code
    message: string;     // Human-readable error message
    details?: any;       // Optional additional error details
  }
}
```

### Error Handling Strategies

1. **Input Validation**: Validate all inputs at the API layer before processing
2. **Null Safety**: Use optional chaining and nullish coalescing for safe data access
3. **Default Values**: Provide sensible defaults for missing optional data
4. **Transaction Safety**: Use database transactions for multi-step operations
5. **Logging**: Log all errors with context for debugging
6. **User-Friendly Messages**: Return clear, actionable error messages to clients

### Specific Error Scenarios

**Scenario: Missing Source Data**
- If TestRecord is missing: Use default knowledge score of 0
- If MotionAnalysis is missing: Use default skills score of 60 (beginner level)
- If LearningProgress is missing: Use default literacy score of 70
- If PointRecord is missing: Use 0 for points earned

**Scenario: Calculation Errors**
- If division by zero in growth rate: Set growth rate to 0
- If negative scores result from calculation: Clamp to 0
- If scores exceed 100: Clamp to 100

**Scenario: Concurrent Requests**
- Use database unique constraint on (lessonId, userId) to prevent duplicates
- If duplicate insert fails, retrieve and return existing summary
- Use optimistic locking for rank calculations if needed

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection**: 
- **Backend (TypeScript/Node.js)**: Use `fast-check` library
- **Frontend (React/TypeScript)**: Use `fast-check` with React Testing Library

**Test Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each property test must reference its design document property
- Tag format: `// Feature: lesson-summary-report, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
import fc from 'fast-check';

describe('Lesson Summary - Property Tests', () => {
  // Feature: lesson-summary-report, Property 1: Score Range Validity
  it('should ensure all scores are within 0-100 range', () => {
    fc.assert(
      fc.property(
        fc.record({
          knowledgeScore: fc.float({ min: -50, max: 150 }),
          skillsScore: fc.float({ min: -50, max: 150 }),
          literacyScore: fc.float({ min: -50, max: 150 }),
        }),
        (input) => {
          const summary = generateSummary(input);
          expect(summary.knowledgeScore).toBeGreaterThanOrEqual(0);
          expect(summary.knowledgeScore).toBeLessThanOrEqual(100);
          expect(summary.skillsScore).toBeGreaterThanOrEqual(0);
          expect(summary.skillsScore).toBeLessThanOrEqual(100);
          expect(summary.literacyScore).toBeGreaterThanOrEqual(0);
          expect(summary.literacyScore).toBeLessThanOrEqual(100);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Testing Focus Areas

Unit tests should focus on:

1. **Specific Examples**:
   - Known input/output pairs for calculation functions
   - Typical user scenarios (student completes lesson, views summary)

2. **Edge Cases**:
   - Empty data sets (no test records, no point records)
   - Boundary values (scores at 0, 50, 100)
   - Single-item collections

3. **Error Conditions**:
   - Invalid lesson IDs
   - Missing required data
   - Database connection failures (mocked)

4. **Integration Points**:
   - API endpoint request/response cycles
   - Database query results
   - Component rendering with various data states

### Test Coverage Goals

- **Backend Services**: 90%+ code coverage
- **API Endpoints**: 100% endpoint coverage with success and error cases
- **Frontend Components**: 80%+ coverage with focus on logic and data handling
- **Property Tests**: All 21 properties implemented and passing

### Testing Tools

- **Unit Testing**: Jest
- **Property Testing**: fast-check
- **API Testing**: Supertest
- **Frontend Testing**: React Testing Library, Jest
- **Database Testing**: In-memory SQLite or test database
- **Mocking**: Jest mocks for external dependencies
