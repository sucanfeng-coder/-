import { Request, Response, NextFunction } from 'express';
/**
 * API Gateway middleware for routing and logging
 */
export declare const apiGatewayMiddleware: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Service routing helper
 * Maps request paths to backend services
 */
export declare enum BackendService {
    KNOWLEDGE_GRAPH = "knowledge-graph",
    AI_AGENT = "ai-agent",
    STUDENT_ANALYTICS = "student-analytics",
    COURSE_RESOURCE = "course-resource"
}
export declare function getServiceForRoute(path: string): BackendService;
//# sourceMappingURL=api-gateway.d.ts.map