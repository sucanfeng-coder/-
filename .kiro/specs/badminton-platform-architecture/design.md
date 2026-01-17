# Design Document: Badminton AI Teaching Platform Architecture Optimization

## Overview

This design document outlines the architectural reorganization of the badminton AI teaching platform. The system will be restructured into a clear modular architecture with four distinct student-facing modules (AI Personal Coach, Gamified Learning, Growth Portfolio, Course Learning) and one teacher-facing cockpit (Teaching Cockpit), all built on a unified backend foundation.

The architecture follows a layered approach:
- **Backend Foundation Layer**: Four core services (Knowledge Graph, AI Agent System, Student Analytics DB, Course Resource DB)
- **API Layer**: RESTful APIs with consistent interfaces
- **Frontend Layer**: Next.js applications with shared components and state management
- **UI Layer**: Consistent design system across all modules

### Key Design Principles

1. **Modularity**: Each frontend module is self-contained with clear boundaries
2. **Consistency**: Unified design system and interaction patterns
3. **Performance**: Optimized data flow with caching and efficient queries
4. **Maintainability**: Shared components and utilities across modules
5. **Scalability**: Backend services can scale independently

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        SP[Student Portal - Next.js]
        TP[Teacher Portal - Next.js]
        
        subgraph "Student Modules"
            M1[AI Personal Coach]
            M2[Gamified Learning]
            M3[Growth Portfolio]
            M4[Course Learning]
        end
        
        subgraph "Teacher Module"
            TC[Teaching Cockpit]
        end
        
        SP --> M1
        SP --> M2
        SP --> M3
        SP --> M4
        TP --> TC
    end
    
    subgraph "API Layer"
        API[Express API Gateway]
    end
    
    subgraph "Backend Foundation"
        KG[Knowledge Graph - Neo4j]
        AI[AI Agent System]
        SA[Student Analytics DB - SQLite]
        CR[Course Resource DB - SQLite]
    end
    
    M1 --> API
    M2 --> API
    M3 --> API
    M4 --> API
    TC --> API
    
    API --> KG
    API --> AI
    API --> SA
    API --> CR
```

### Backend Foundation Architecture

The backend consists of four independent services:

1. **Knowledge Graph Service (Neo4j)**
   - Stores domain knowledge relationships
   - Provides graph traversal APIs
   - Supports course structure navigation
   - Enables recommendation algorithms

2. **AI Agent System**
   - Multimodal analysis (video, image, text)
   - Movement analysis and correction
   - Training prescription generation
   - Chatbot Q&A functionality
   - Integrates with external AI services

3. **Student Analytics Database (SQLite + Prisma)**
   - Student profiles and progress
   - Learning activity logs
   - Assessment results
   - Achievement and points data
   - Performance metrics

4. **Course Resource Database (SQLite + Prisma)**
   - Video materials
   - Text content
   - Interactive resources
   - Teaching materials
   - Resource metadata

### Frontend Architecture

Both portals use Next.js with the following structure:

```
/apps
  /student-portal
    /pages
      /ai-coach
      /gamified-learning
      /growth-portfolio
      /course-learning
    /components
      /shared
      /ai-coach
      /gamified-learning
      /growth-portfolio
      /course-learning
    /lib
      /api-client
      /state-management
      /utils
    /styles
      /design-system
  
  /teacher-portal
    /pages
      /teaching-cockpit
    /components
      /shared
      /teaching-cockpit
    /lib
      /api-client
      /state-management
      /utils
    /styles
      /design-system

/packages
  /shared-ui (shared design system components)
  /shared-types (TypeScript types)
  /shared-utils (utility functions)
```

## Components and Interfaces

### API Gateway Interface

The Express API Gateway provides unified endpoints for all frontend modules:

```typescript
// Base API configuration
interface APIConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
}

// Authentication
interface AuthToken {
  userId: string;
  role: 'student' | 'teacher';
  token: string;
  expiresAt: Date;
}

// API Response wrapper
interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
```

### AI Personal Coach Module

**Components:**
- `VideoUploader`: Handles video file uploads
- `ImageUploader`: Handles image uploads
- `ChatInterface`: AI Q&A chatbot UI
- `AnalysisResults`: Displays movement analysis feedback
- `TrainingPrescription`: Shows personalized training plans
- `HistoryViewer`: Displays past analyses

**API Endpoints:**
```typescript
// Upload and analyze video
POST /api/ai-coach/analyze-video
Request: { videoFile: File, studentId: string }
Response: APIResponse<MovementAnalysis>

// Upload and analyze image
POST /api/ai-coach/analyze-image
Request: { imageFile: File, studentId: string }
Response: APIResponse<TechniqueAnalysis>

// Chat with AI
POST /api/ai-coach/chat
Request: { message: string, studentId: string, conversationId?: string }
Response: APIResponse<ChatResponse>

// Get training prescription
GET /api/ai-coach/prescription/:studentId
Response: APIResponse<TrainingPrescription>

// Get analysis history
GET /api/ai-coach/history/:studentId
Response: APIResponse<AnalysisHistory[]>
```

**Interfaces:**
```typescript
interface MovementAnalysis {
  id: string;
  studentId: string;
  videoUrl: string;
  timestamp: Date;
  issues: MovementIssue[];
  overallScore: number;
  recommendations: string[];
}

interface MovementIssue {
  type: 'posture' | 'footwork' | 'swing' | 'timing';
  severity: 'low' | 'medium' | 'high';
  description: string;
  correctionTips: string[];
  videoTimestamp?: number;
}

interface TrainingPrescription {
  id: string;
  studentId: string;
  generatedAt: Date;
  focusAreas: string[];
  exercises: Exercise[];
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface Exercise {
  name: string;
  description: string;
  videoUrl?: string;
  duration: number;
  repetitions?: number;
  focusPoints: string[];
}

interface ChatResponse {
  message: string;
  conversationId: string;
  timestamp: Date;
  relatedResources?: Resource[];
}
```

### Gamified Learning Module

**Components:**
- `LevelMap`: Displays available levels and progress
- `BOPPPSStage`: Generic component for each BOPPPS stage
- `BridgeIn`: Introduction stage
- `ObjectiveDisplay`: Learning goals stage
- `PreAssessment`: Initial knowledge check
- `ParticipatoryLearning`: Interactive learning activities
- `PostAssessment`: Final knowledge check
- `SummaryView`: Achievement summary
- `AchievementBadge`: Visual achievement display

**API Endpoints:**
```typescript
// Get student's current level and progress
GET /api/gamified-learning/progress/:studentId
Response: APIResponse<LearningProgress>

// Get level details
GET /api/gamified-learning/level/:levelId
Response: APIResponse<LevelDetails>

// Start a level
POST /api/gamified-learning/start-level
Request: { studentId: string, levelId: string }
Response: APIResponse<LevelSession>

// Complete a BOPPPS stage
POST /api/gamified-learning/complete-stage
Request: { sessionId: string, stageType: BOPPPSStage, stageData: any }
Response: APIResponse<StageCompletion>

// Submit assessment
POST /api/gamified-learning/submit-assessment
Request: { sessionId: string, assessmentType: 'pre' | 'post', answers: Answer[] }
Response: APIResponse<AssessmentResult>

// Complete level
POST /api/gamified-learning/complete-level
Request: { sessionId: string }
Response: APIResponse<LevelCompletion>
```

**Interfaces:**
```typescript
interface LearningProgress {
  studentId: string;
  currentLevel: number;
  completedLevels: number[];
  availableLevels: number[];
  totalPoints: number;
  achievements: Achievement[];
}

interface LevelDetails {
  id: string;
  levelNumber: number;
  title: string;
  description: string;
  difficulty: number;
  estimatedDuration: number;
  prerequisites: string[];
  learningObjectives: string[];
  stages: BOPPPSStageConfig[];
}

interface BOPPPSStageConfig {
  type: 'bridge-in' | 'objective' | 'pre-assessment' | 'participatory' | 'post-assessment' | 'summary';
  content: any;
  duration?: number;
}

interface LevelSession {
  id: string;
  studentId: string;
  levelId: string;
  startedAt: Date;
  currentStage: number;
  stageProgress: Record<string, any>;
}

interface AssessmentResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  feedback: string[];
  areasForImprovement: string[];
}

interface LevelCompletion {
  sessionId: string;
  completedAt: Date;
  finalScore: number;
  pointsEarned: number;
  achievementsUnlocked: Achievement[];
  nextLevelUnlocked: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  iconUrl: string;
  unlockedAt: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}
```

### Growth Portfolio Module

**Components:**
- `PortfolioDashboard`: Main overview
- `LearningReports`: Summary reports
- `ProgressChart`: Visual progress tracking
- `PointsDisplay`: Points and rewards
- `SkillRadar`: Skill mastery visualization
- `HistoricalData`: Performance over time
- `FilterControls`: Time period and category filters

**API Endpoints:**
```typescript
// Get complete portfolio data
GET /api/growth-portfolio/:studentId
Response: APIResponse<PortfolioData>

// Get learning reports
GET /api/growth-portfolio/reports/:studentId
Query: { startDate?: string, endDate?: string }
Response: APIResponse<LearningReport[]>

// Get skill mastery data
GET /api/growth-portfolio/skills/:studentId
Response: APIResponse<SkillMastery[]>

// Get historical performance
GET /api/growth-portfolio/performance/:studentId
Query: { period: 'week' | 'month' | 'year' }
Response: APIResponse<PerformanceData[]>
```

**Interfaces:**
```typescript
interface PortfolioData {
  studentId: string;
  summary: PortfolioSummary;
  recentReports: LearningReport[];
  skillMastery: SkillMastery[];
  achievements: Achievement[];
  pointsHistory: PointsHistory[];
}

interface PortfolioSummary {
  totalPoints: number;
  totalAchievements: number;
  levelsCompleted: number;
  hoursLearned: number;
  averageScore: number;
  improvementRate: number;
}

interface LearningReport {
  id: string;
  studentId: string;
  period: { start: Date; end: Date };
  activitiesCompleted: number;
  timeSpent: number;
  topSkills: string[];
  areasForImprovement: string[];
  highlights: string[];
}

interface SkillMastery {
  skillName: string;
  category: string;
  masteryLevel: number; // 0-100
  practiceCount: number;
  lastPracticed: Date;
  trend: 'improving' | 'stable' | 'declining';
}

interface PerformanceData {
  date: Date;
  score: number;
  activitiesCompleted: number;
  timeSpent: number;
  skillsImproved: string[];
}

interface PointsHistory {
  date: Date;
  points: number;
  source: string;
  description: string;
}
```

### Course Learning Module

**Components:**
- `KnowledgeGraphNavigator`: Interactive graph visualization
- `TopicList`: List view of topics
- `VideoPlayer`: Course video player
- `ResourceViewer`: Text and interactive content viewer
- `ProgressTracker`: Course progress indicator
- `RelatedTopics`: Recommended related content

**API Endpoints:**
```typescript
// Get course structure from knowledge graph
GET /api/course-learning/structure
Response: APIResponse<CourseStructure>

// Get topic details
GET /api/course-learning/topic/:topicId
Response: APIResponse<TopicDetails>

// Get topic resources
GET /api/course-learning/resources/:topicId
Response: APIResponse<Resource[]>

// Record progress
POST /api/course-learning/progress
Request: { studentId: string, topicId: string, completed: boolean }
Response: APIResponse<ProgressUpdate>

// Get recommendations
GET /api/course-learning/recommendations/:studentId
Response: APIResponse<TopicRecommendation[]>

// Get student's course progress
GET /api/course-learning/progress/:studentId
Response: APIResponse<CourseProgress>
```

**Interfaces:**
```typescript
interface CourseStructure {
  nodes: TopicNode[];
  edges: TopicRelation[];
  rootTopics: string[];
}

interface TopicNode {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: number;
  estimatedDuration: number;
  completed?: boolean;
}

interface TopicRelation {
  from: string;
  to: string;
  relationType: 'prerequisite' | 'related' | 'advanced' | 'alternative';
}

interface TopicDetails {
  id: string;
  title: string;
  description: string;
  learningObjectives: string[];
  prerequisites: TopicNode[];
  relatedTopics: TopicNode[];
  resources: Resource[];
}

interface Resource {
  id: string;
  type: 'video' | 'text' | 'interactive' | 'quiz';
  title: string;
  url?: string;
  content?: string;
  duration?: number;
  metadata: Record<string, any>;
}

interface CourseProgress {
  studentId: string;
  completedTopics: string[];
  inProgressTopics: string[];
  totalTopics: number;
  completionPercentage: number;
  lastAccessedTopic?: string;
  lastAccessedAt?: Date;
}

interface TopicRecommendation {
  topic: TopicNode;
  reason: string;
  relevanceScore: number;
}
```

### Teaching Cockpit Module

**Components:**
- `CockpitDashboard`: Main teacher dashboard
- `ClassHeatmap`: Visual class performance overview
- `StudentList`: List of students with quick stats
- `StudentDetailView`: Detailed individual student analytics
- `LessonPrepTool`: Lesson preparation assistant
- `ResourceManager`: Teaching resource management
- `RealTimeMonitor`: Live student activity monitoring

**API Endpoints:**
```typescript
// Get class overview
GET /api/teaching-cockpit/class/:classId
Response: APIResponse<ClassOverview>

// Get class heatmap data
GET /api/teaching-cockpit/heatmap/:classId
Query: { metric: 'performance' | 'engagement' | 'progress' }
Response: APIResponse<HeatmapData>

// Get student details
GET /api/teaching-cockpit/student/:studentId
Response: APIResponse<StudentAnalytics>

// Get lesson preparation suggestions
POST /api/teaching-cockpit/lesson-prep
Request: { classId: string, topicId: string, duration: number }
Response: APIResponse<LessonPlan>

// Get teaching resources
GET /api/teaching-cockpit/resources
Query: { category?: string, search?: string }
Response: APIResponse<TeachingResource[]>

// Get real-time activity
GET /api/teaching-cockpit/activity/:classId
Response: APIResponse<StudentActivity[]>
```

**Interfaces:**
```typescript
interface ClassOverview {
  classId: string;
  className: string;
  teacherId: string;
  studentCount: number;
  averagePerformance: number;
  averageEngagement: number;
  completionRate: number;
  recentActivities: ActivitySummary[];
  topPerformers: StudentSummary[];
  needsAttention: StudentSummary[];
}

interface HeatmapData {
  metric: string;
  data: HeatmapCell[];
  scale: { min: number; max: number };
  timestamp: Date;
}

interface HeatmapCell {
  studentId: string;
  studentName: string;
  value: number;
  category?: string;
  details?: string;
}

interface StudentAnalytics {
  studentId: string;
  studentName: string;
  overallProgress: number;
  performanceMetrics: PerformanceMetric[];
  learningPatterns: LearningPattern[];
  strengths: string[];
  weaknesses: string[];
  recentActivities: ActivityDetail[];
  recommendations: TeacherRecommendation[];
}

interface PerformanceMetric {
  name: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  history: { date: Date; value: number }[];
}

interface LearningPattern {
  pattern: string;
  description: string;
  frequency: number;
  impact: 'positive' | 'negative' | 'neutral';
}

interface TeacherRecommendation {
  type: 'intervention' | 'encouragement' | 'challenge';
  priority: 'high' | 'medium' | 'low';
  description: string;
  suggestedActions: string[];
}

interface LessonPlan {
  topicId: string;
  duration: number;
  objectives: string[];
  activities: LessonActivity[];
  resources: TeachingResource[];
  assessmentSuggestions: string[];
}

interface LessonActivity {
  name: string;
  duration: number;
  description: string;
  materials: string[];
}

interface TeachingResource {
  id: string;
  title: string;
  type: 'video' | 'document' | 'presentation' | 'exercise';
  category: string;
  url: string;
  description: string;
  tags: string[];
}

interface StudentActivity {
  studentId: string;
  studentName: string;
  activityType: string;
  status: 'active' | 'idle' | 'completed';
  startedAt: Date;
  progress?: number;
}
```

### Navigation System

**Components:**
- `ModuleNavigator`: Main navigation component
- `NavigationItem`: Individual navigation button
- `NavigationIndicator`: Active module indicator

**Interface:**
```typescript
interface NavigationConfig {
  modules: NavigationModule[];
  currentModule: string;
  onNavigate: (moduleId: string) => void;
}

interface NavigationModule {
  id: string;
  title: string;
  icon: string;
  path: string;
  badge?: number; // notification count
}
```

### Shared Design System

**Components:**
- `Button`: Consistent button styles
- `Card`: Content container
- `Input`: Form inputs
- `Select`: Dropdown selects
- `Modal`: Dialog modals
- `Toast`: Notification toasts
- `Loader`: Loading indicators
- `Chart`: Data visualization components
- `Avatar`: User avatars
- `Badge`: Status badges

**Theme Configuration:**
```typescript
interface Theme {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    fontWeight: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
  };
}
```

## Data Models

### Student Analytics Database Schema

```typescript
// Prisma schema for Student Analytics DB

model Student {
  id            String          @id @default(uuid())
  name          String
  email         String          @unique
  enrolledAt    DateTime        @default(now())
  classId       String?
  class         Class?          @relation(fields: [classId], references: [id])
  
  // Relations
  analyses      MovementAnalysis[]
  prescriptions TrainingPrescription[]
  progress      LearningProgress[]
  achievements  StudentAchievement[]
  activities    LearningActivity[]
  courseProgress CourseProgress[]
  
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
}

model Class {
  id          String    @id @default(uuid())
  name        String
  teacherId   String
  teacher     Teacher   @relation(fields: [teacherId], references: [id])
  students    Student[]
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Teacher {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  classes   Class[]
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model MovementAnalysis {
  id              String   @id @default(uuid())
  studentId       String
  student         Student  @relation(fields: [studentId], references: [id])
  videoUrl        String
  analysisType    String   // 'video' | 'image'
  overallScore    Float
  issues          Json     // MovementIssue[]
  recommendations Json     // string[]
  
  createdAt       DateTime @default(now())
}

model TrainingPrescription {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id])
  focusAreas  Json     // string[]
  exercises   Json     // Exercise[]
  duration    String
  difficulty  String
  
  createdAt   DateTime @default(now())
  expiresAt   DateTime
}

model LearningProgress {
  id              String   @id @default(uuid())
  studentId       String
  student         Student  @relation(fields: [studentId], references: [id])
  currentLevel    Int
  completedLevels Json     // number[]
  totalPoints     Int      @default(0)
  
  updatedAt       DateTime @updatedAt
}

model StudentAchievement {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id])
  achievementId String
  title       String
  description String
  iconUrl     String
  rarity      String
  
  unlockedAt  DateTime @default(now())
}

model LearningActivity {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(fields: [studentId], references: [id])
  activityType String  // 'level' | 'course' | 'ai-coach' | 'assessment'
  activityId  String
  status      String   // 'started' | 'in-progress' | 'completed'
  score       Float?
  timeSpent   Int      // minutes
  metadata    Json?
  
  startedAt   DateTime @default(now())
  completedAt DateTime?
}

model CourseProgress {
  id              String   @id @default(uuid())
  studentId       String
  student         Student  @relation(fields: [studentId], references: [id])
  topicId         String
  completed       Boolean  @default(false)
  timeSpent       Int      @default(0)
  
  lastAccessedAt  DateTime @updatedAt
  completedAt     DateTime?
}

model LevelSession {
  id            String   @id @default(uuid())
  studentId     String
  levelId       String
  currentStage  Int      @default(0)
  stageProgress Json     // Record<string, any>
  
  startedAt     DateTime @default(now())
  completedAt   DateTime?
}

model AssessmentResult {
  id              String   @id @default(uuid())
  studentId       String
  assessmentType  String   // 'pre' | 'post' | 'quiz'
  levelId         String?
  topicId         String?
  score           Float
  totalQuestions  Int
  correctAnswers  Int
  answers         Json     // Answer[]
  feedback        Json     // string[]
  
  completedAt     DateTime @default(now())
}
```

### Course Resource Database Schema

```typescript
// Prisma schema for Course Resource DB

model Topic {
  id              String     @id @default(uuid())
  title           String
  description     String
  category        String
  difficulty      Int
  estimatedDuration Int      // minutes
  learningObjectives Json   // string[]
  
  resources       Resource[]
  
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt
}

model Resource {
  id          String   @id @default(uuid())
  topicId     String
  topic       Topic    @relation(fields: [topicId], references: [id])
  type        String   // 'video' | 'text' | 'interactive' | 'quiz'
  title       String
  url         String?
  content     String?  @db.Text
  duration    Int?     // minutes
  metadata    Json?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Level {
  id              String   @id @default(uuid())
  levelNumber     Int      @unique
  title           String
  description     String
  difficulty      Int
  estimatedDuration Int    // minutes
  prerequisites   Json     // string[]
  learningObjectives Json  // string[]
  stages          Json     // BOPPPSStageConfig[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Achievement {
  id          String   @id @default(uuid())
  title       String
  description String
  iconUrl     String
  rarity      String   // 'common' | 'rare' | 'epic' | 'legendary'
  criteria    Json     // unlock criteria
  
  createdAt   DateTime @default(now())
}

model TeachingResource {
  id          String   @id @default(uuid())
  title       String
  type        String   // 'video' | 'document' | 'presentation' | 'exercise'
  category    String
  url         String
  description String
  tags        Json     // string[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### Knowledge Graph Schema (Neo4j)

```cypher
// Node types
(:Topic {
  id: String,
  title: String,
  description: String,
  category: String,
  difficulty: Integer
})

(:Skill {
  id: String,
  name: String,
  category: String,
  description: String
})

(:Concept {
  id: String,
  name: String,
  definition: String
})

// Relationship types
(:Topic)-[:PREREQUISITE_OF]->(:Topic)
(:Topic)-[:RELATED_TO]->(:Topic)
(:Topic)-[:TEACHES]->(:Skill)
(:Topic)-[:COVERS]->(:Concept)
(:Skill)-[:REQUIRES]->(:Skill)
(:Concept)-[:BUILDS_ON]->(:Concept)
```

## Correctness Properties

Before writing the correctness properties, let me analyze the acceptance criteria for testability using the prework tool.


A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property Reflection

After analyzing all acceptance criteria, I identified the following testable properties and eliminated redundancy:

**Redundancy Analysis:**
- Requirements 3.3-3.7 all test stage transitions in the BOPPPS model. These can be combined into a single comprehensive property about stage sequencing.
- Requirements 5.3 and 5.4 both test resource retrieval for topics. These can be combined into one property about resource retrieval.
- Several requirements about data storage and retrieval follow a round-trip pattern and can be grouped.

**Final Property Set:**
After reflection, the following properties provide unique validation value without redundancy:

### Property 1: Request Routing Correctness
*For any* valid frontend request with a specified service type, the API gateway should route the request to the corresponding backend service (Knowledge Graph, AI Agent, Student Analytics DB, or Course Resource DB).

**Validates: Requirements 1.5**

### Property 2: Video Analysis Completeness
*For any* video upload by a student, the AI Personal Coach should return a MovementAnalysis object containing issues, recommendations, and an overall score.

**Validates: Requirements 2.1**

### Property 3: Image Analysis Completeness
*For any* image upload by a student, the AI Personal Coach should return a TechniqueAnalysis object containing feedback and recommendations.

**Validates: Requirements 2.2**

### Property 4: Chat Response Availability
*For any* text question submitted by a student, the AI Personal Coach should return a ChatResponse with a non-empty message.

**Validates: Requirements 2.3**

### Property 5: Prescription Generation
*For any* completed MovementAnalysis with identified issues, the AI Personal Coach should generate a TrainingPrescription containing exercises targeting those issues.

**Validates: Requirements 2.4**

### Property 6: Analysis Storage Round-Trip
*For any* MovementAnalysis stored in the Student Analytics DB, retrieving the student's history should include that analysis with all its data intact.

**Validates: Requirements 2.5**

### Property 7: History Retrieval Completeness
*For any* student with previous analyses, requesting their training history should return all stored analyses and prescriptions for that student.

**Validates: Requirements 2.6**

### Property 8: BOPPPS Stage Sequencing
*For any* level session, the stages should be presented in the exact order: Bridge-in → Objective → Pre-assessment → Participatory Learning → Post-assessment → Summary, with no stage skipped or reordered.

**Validates: Requirements 3.1, 3.3**

### Property 9: Level Completion Unlocking
*For any* completed level N, the student's available levels should include level N+1 (if it exists), and the student should have at least one new achievement.

**Validates: Requirements 3.8**

### Property 10: Progress Storage Round-Trip
*For any* learning progress data stored in the Student Analytics DB, retrieving the student's progress should return the same level, points, and completed levels.

**Validates: Requirements 3.9**

### Property 11: Progress Display Consistency
*For any* student returning to the Gamified Learning module, the displayed current level and available levels should match the data stored in the Student Analytics DB.

**Validates: Requirements 3.10**

### Property 12: Portfolio Data Retrieval
*For any* student accessing the Growth Portfolio, the system should retrieve and return all learning activities, achievements, and progress data associated with that student ID.

**Validates: Requirements 4.1**

### Property 13: Portfolio Update Consistency
*For any* new learning activity completed by a student, accessing the Growth Portfolio immediately after should include that activity in the displayed data.

**Validates: Requirements 4.6**

### Property 14: Portfolio Filtering Correctness
*For any* filter criteria (time period or skill category), all returned data should match the filter criteria, and no matching data should be excluded.

**Validates: Requirements 4.7**

### Property 15: Topic Resource Retrieval
*For any* topic with associated resources, selecting that topic should retrieve all resources (videos, text, interactive content) linked to that topic ID.

**Validates: Requirements 5.3, 5.4**

### Property 16: Course Progress Round-Trip
*For any* course section completion recorded in the Student Analytics DB, retrieving the student's course progress should show that section as completed.

**Validates: Requirements 5.6**

### Property 17: Knowledge Graph Recommendations
*For any* topic in the knowledge graph, the recommended related topics should all have a relationship (prerequisite, related, advanced, or alternative) to the original topic in the graph.

**Validates: Requirements 5.7**

### Property 18: Teaching Resource Access
*For any* teaching resource in the Course Resource DB, teachers should be able to retrieve that resource through the Teaching Cockpit.

**Validates: Requirements 6.5**

### Property 19: Student Analytics Retrieval
*For any* student selected by a teacher, the Teaching Cockpit should retrieve and display all learning analytics data for that student ID.

**Validates: Requirements 6.6**

### Property 20: Client-Side Navigation
*For any* module navigation action in the Student Portal, the transition should occur without triggering a full page reload (URL changes but no network request for the page HTML).

**Validates: Requirements 7.2**

### Property 21: Session State Preservation
*For any* navigation between modules, all user session data (authentication, preferences, temporary state) should remain unchanged after navigation.

**Validates: Requirements 7.5**

### Property 22: Error Handling Consistency
*For any* error occurring in any module, the error handling pattern (error message format, user feedback, logging) should follow the same structure across all modules.

**Validates: Requirements 8.6**

### Property 23: Backend Error Handling
*For any* backend service communication error, the system should return a properly formatted APIResponse with success=false and an error object containing code and message.

**Validates: Requirements 9.4**

### Property 24: Graceful Degradation
*For any* backend service unavailability, the frontend should display an appropriate user-friendly error message and not crash or show raw error details.

**Validates: Requirements 9.5**

### Property 25: API Authorization
*For any* API endpoint request without valid authentication, the system should return a 401 Unauthorized response and deny access to the resource.

**Validates: Requirements 9.6**

### Property 26: Backward Compatibility
*For any* existing API endpoint from the old architecture, requests to that endpoint should still return valid responses during and after the migration period.

**Validates: Requirements 10.4**

## Error Handling

### Error Categories

The system implements comprehensive error handling across four categories:

1. **Client Errors (4xx)**
   - 400 Bad Request: Invalid input data
   - 401 Unauthorized: Missing or invalid authentication
   - 403 Forbidden: Insufficient permissions
   - 404 Not Found: Resource does not exist
   - 422 Unprocessable Entity: Validation errors

2. **Server Errors (5xx)**
   - 500 Internal Server Error: Unexpected server errors
   - 502 Bad Gateway: Backend service unavailable
   - 503 Service Unavailable: Temporary service outage
   - 504 Gateway Timeout: Backend service timeout

3. **Business Logic Errors**
   - Invalid state transitions (e.g., completing a level before starting it)
   - Prerequisite violations (e.g., accessing a locked level)
   - Data consistency errors (e.g., duplicate submissions)

4. **External Service Errors**
   - AI service failures
   - Database connection errors
   - Neo4j query failures

### Error Handling Strategy

**API Layer:**
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: Date;
  };
}

// Global error handler middleware
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  // Log error
  logger.error({
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date()
  });
  
  // Determine error type and response
  if (err instanceof ValidationError) {
    return res.status(422).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: err.message,
        details: err.details,
        timestamp: new Date()
      }
    });
  }
  
  if (err instanceof AuthenticationError) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_ERROR',
        message: 'Invalid or missing authentication',
        timestamp: new Date()
      }
    });
  }
  
  // Default to 500 for unknown errors
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      timestamp: new Date()
    }
  });
}
```

**Frontend Layer:**
```typescript
// Global error boundary for React components
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error tracking service
    logErrorToService(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}

// API client error handling
async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(endpoint, options);
    const data = await response.json();
    
    if (!data.success) {
      throw new APIError(data.error.code, data.error.message);
    }
    
    return data.data;
  } catch (error) {
    if (error instanceof APIError) {
      // Show user-friendly error message
      showToast({
        type: 'error',
        message: error.message
      });
      throw error;
    }
    
    // Network or unexpected errors
    showToast({
      type: 'error',
      message: 'Unable to connect to the server. Please try again.'
    });
    throw new NetworkError('Network request failed');
  }
}
```

**Graceful Degradation:**
- Cache critical data locally for offline access
- Show cached data with "outdated" indicator when backend is unavailable
- Queue user actions for retry when connection is restored
- Provide clear feedback about system status

**Retry Strategy:**
- Implement exponential backoff for transient failures
- Maximum 3 retry attempts for failed requests
- User-initiated retry option for persistent failures

## Testing Strategy

### Dual Testing Approach

The system requires both unit testing and property-based testing for comprehensive coverage:

**Unit Tests:**
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values, special characters)
- Error conditions and error handling paths
- Integration points between components
- UI component rendering and interactions

**Property-Based Tests:**
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Minimum 100 iterations per property test
- Each test references its design document property

### Property-Based Testing Configuration

**Library Selection:**
- **TypeScript/JavaScript**: Use `fast-check` library
- **Python** (if used for backend services): Use `hypothesis` library

**Test Structure:**
```typescript
import fc from 'fast-check';

// Feature: badminton-platform-architecture, Property 6: Analysis Storage Round-Trip
describe('AI Personal Coach - Analysis Storage', () => {
  it('should preserve all analysis data in round-trip storage and retrieval', () => {
    fc.assert(
      fc.property(
        fc.record({
          studentId: fc.uuid(),
          videoUrl: fc.webUrl(),
          overallScore: fc.float({ min: 0, max: 100 }),
          issues: fc.array(fc.record({
            type: fc.constantFrom('posture', 'footwork', 'swing', 'timing'),
            severity: fc.constantFrom('low', 'medium', 'high'),
            description: fc.string(),
            correctionTips: fc.array(fc.string())
          })),
          recommendations: fc.array(fc.string())
        }),
        async (analysisData) => {
          // Store analysis
          const stored = await storeMovementAnalysis(analysisData);
          
          // Retrieve history
          const history = await getStudentHistory(analysisData.studentId);
          
          // Verify analysis is in history with all data intact
          const retrieved = history.find(a => a.id === stored.id);
          expect(retrieved).toBeDefined();
          expect(retrieved.overallScore).toBe(analysisData.overallScore);
          expect(retrieved.issues).toEqual(analysisData.issues);
          expect(retrieved.recommendations).toEqual(analysisData.recommendations);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Test Configuration:**
- Minimum 100 iterations per property test
- Timeout: 30 seconds per test
- Seed for reproducibility: Use fixed seed for CI/CD
- Shrinking enabled for minimal failing examples

### Unit Test Coverage

**Target Coverage:**
- Line coverage: 80% minimum
- Branch coverage: 75% minimum
- Function coverage: 90% minimum

**Critical Areas for Unit Testing:**
1. API endpoint handlers
2. Data validation functions
3. Authentication and authorization logic
4. Error handling paths
5. UI component rendering
6. State management logic
7. Data transformation functions

### Integration Testing

**Test Scenarios:**
1. End-to-end user flows through each module
2. Cross-module navigation and state preservation
3. Backend service integration
4. Database operations (CRUD)
5. External AI service integration (with mocks)

**Tools:**
- **E2E Testing**: Playwright or Cypress
- **API Testing**: Supertest
- **Database Testing**: In-memory SQLite for tests

### Performance Testing

**Metrics to Monitor:**
- API response time: < 200ms for 95th percentile
- Page load time: < 2 seconds
- Time to interactive: < 3 seconds
- Database query time: < 100ms for 95th percentile

**Load Testing:**
- Simulate 100 concurrent users
- Test sustained load over 10 minutes
- Identify bottlenecks and optimization opportunities

### Testing Workflow

1. **Development**: Write unit tests alongside implementation
2. **Feature Complete**: Write property-based tests for correctness properties
3. **Integration**: Run integration tests for cross-component flows
4. **Pre-deployment**: Run full test suite including E2E tests
5. **Continuous**: Run tests on every commit (CI/CD pipeline)

## Implementation Notes

### Migration Strategy

**Phase 1: Backend Preparation**
1. Ensure all four backend services have stable APIs
2. Implement API gateway with routing logic
3. Set up authentication and authorization
4. Create comprehensive API documentation

**Phase 2: Shared Infrastructure**
1. Create shared design system package
2. Set up shared TypeScript types
3. Implement shared utilities and helpers
4. Create API client library

**Phase 3: Module Implementation**
1. Implement modules in parallel (can be done by different teams)
2. Start with Course Learning (simplest, fewest dependencies)
3. Then AI Personal Coach (most complex AI integration)
4. Then Gamified Learning (complex state management)
5. Then Growth Portfolio (data aggregation)
6. Finally Teaching Cockpit (depends on student data)

**Phase 4: Integration**
1. Implement navigation system
2. Test cross-module flows
3. Optimize data flow and caching
4. Performance testing and optimization

**Phase 5: Migration**
1. Deploy new architecture alongside old system
2. Gradual user migration (feature flags)
3. Monitor for issues
4. Maintain backward compatibility
5. Deprecate old system after successful migration

### Performance Optimization

**Frontend:**
- Code splitting by module
- Lazy loading for non-critical components
- Image optimization and lazy loading
- Implement service worker for offline support
- Use React.memo for expensive components
- Implement virtual scrolling for long lists

**Backend:**
- Database query optimization (indexes, query planning)
- Implement Redis caching for frequently accessed data
- Use connection pooling for database connections
- Implement rate limiting to prevent abuse
- Use CDN for static assets

**Data Flow:**
- Implement GraphQL for flexible data fetching (optional)
- Batch API requests where possible
- Use WebSocket for real-time updates (Teaching Cockpit)
- Implement optimistic UI updates

### Security Considerations

**Authentication:**
- JWT-based authentication
- Refresh token rotation
- Secure token storage (httpOnly cookies)
- Session timeout after inactivity

**Authorization:**
- Role-based access control (student, teacher, admin)
- Resource-level permissions
- API endpoint protection
- Frontend route guards

**Data Protection:**
- Encrypt sensitive data at rest
- Use HTTPS for all communications
- Sanitize user inputs
- Implement CSRF protection
- Rate limiting on sensitive endpoints

**Privacy:**
- GDPR compliance for user data
- Data retention policies
- User data export functionality
- Right to be forgotten implementation

### Monitoring and Observability

**Logging:**
- Structured logging (JSON format)
- Log levels: ERROR, WARN, INFO, DEBUG
- Centralized log aggregation
- Log retention policy

**Metrics:**
- API response times
- Error rates
- User activity metrics
- System resource usage
- Database performance metrics

**Alerting:**
- Error rate thresholds
- Performance degradation alerts
- Service availability monitoring
- Automated incident response

**Analytics:**
- User behavior tracking
- Feature usage statistics
- Learning outcome metrics
- A/B testing framework

### Deployment Strategy

**Infrastructure:**
- Containerized deployment (Docker)
- Kubernetes for orchestration
- Auto-scaling based on load
- Blue-green deployment for zero downtime

**CI/CD Pipeline:**
1. Code commit triggers pipeline
2. Run linting and type checking
3. Run unit tests
4. Run integration tests
5. Build Docker images
6. Deploy to staging environment
7. Run E2E tests on staging
8. Manual approval for production
9. Deploy to production
10. Run smoke tests
11. Monitor for issues

**Rollback Strategy:**
- Keep previous version ready for quick rollback
- Automated rollback on critical errors
- Database migration rollback scripts
- Feature flags for gradual rollout

This design provides a comprehensive blueprint for reorganizing the badminton AI teaching platform into a modular, maintainable, and scalable architecture while preserving all existing functionality and improving user experience.
