import { logger } from './logger';

export interface BetaTester {
    id: string;
    email: string;
    name: string;
    businessType: string;
    signupDate: Date;
    status: 'active' | 'inactive' | 'suspended';
    feedback: BetaFeedback[];
    usage: {
        totalTransactions: number;
        lastActive: Date;
        featuresUsed: string[];
    };
}

export interface BetaFeedback {
    id: string;
    testerId: string;
    feature: string;
    rating: number; // 1-5
    comment: string;
    category: 'bug' | 'feature_request' | 'improvement' | 'general';
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    submittedAt: Date;
    resolvedAt?: Date;
}

export interface BetaTestSession {
    id: string;
    testerId: string;
    startTime: Date;
    endTime?: Date;
    actions: BetaTestAction[];
    issues: string[];
    completed: boolean;
}

export interface BetaTestAction {
    id: string;
    sessionId: string;
    action: string;
    timestamp: Date;
    duration?: number;
    success: boolean;
    metadata?: Record<string, any>;
}

export class BetaTestingService {
    private static testers: BetaTester[] = [];
    private static feedback: BetaFeedback[] = [];
    private static sessions: BetaTestSession[] = [];
    private static readonly MAX_FEEDBACK_PER_TESTER = 50;

    static async registerTester(testerData: Omit<BetaTester, 'id' | 'signupDate' | 'feedback' | 'usage'>): Promise<string> {
        const tester: BetaTester = {
            ...testerData,
            id: this.generateId(),
            signupDate: new Date(),
            feedback: [],
            usage: {
                totalTransactions: 0,
                lastActive: new Date(),
                featuresUsed: []
            }
        };

        this.testers.push(tester);

        logger.info('Beta tester registered', {
            testerId: tester.id,
            email: tester.email,
            businessType: tester.businessType
        });

        return tester.id;
    }

    static async submitFeedback(feedbackData: Omit<BetaFeedback, 'id' | 'submittedAt'>): Promise<string> {
        const feedback: BetaFeedback = {
            ...feedbackData,
            id: this.generateId(),
            submittedAt: new Date()
        };

        this.feedback.push(feedback);

        // Add to tester's feedback array
        const tester = this.testers.find(t => t.id === feedback.testerId);
        if (tester) {
            tester.feedback.push(feedback);

            // Keep only recent feedback
            if (tester.feedback.length > this.MAX_FEEDBACK_PER_TESTER) {
                tester.feedback = tester.feedback.slice(-this.MAX_FEEDBACK_PER_TESTER);
            }
        }

        logger.info('Beta feedback submitted', {
            feedbackId: feedback.id,
            testerId: feedback.testerId,
            feature: feedback.feature,
            category: feedback.category,
            priority: feedback.priority
        });

        return feedback.id;
    }

    static async startTestSession(testerId: string): Promise<string> {
        const session: BetaTestSession = {
            id: this.generateId(),
            testerId,
            startTime: new Date(),
            actions: [],
            issues: [],
            completed: false
        };

        this.sessions.push(session);

        logger.info('Beta test session started', {
            sessionId: session.id,
            testerId
        });

        return session.id;
    }

    static async endTestSession(sessionId: string): Promise<void> {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            session.endTime = new Date();
            session.completed = true;

            // Update tester's last active time
            const tester = this.testers.find(t => t.id === session.testerId);
            if (tester) {
                tester.usage.lastActive = new Date();
            }

            logger.info('Beta test session ended', {
                sessionId,
                testerId: session.testerId,
                duration: session.endTime.getTime() - session.startTime.getTime(),
                actionsCount: session.actions.length,
                issuesCount: session.issues.length
            });
        }
    }

    static async recordTestAction(sessionId: string, action: Omit<BetaTestAction, 'id' | 'sessionId' | 'timestamp'>): Promise<void> {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            const testAction: BetaTestAction = {
                ...action,
                id: this.generateId(),
                sessionId,
                timestamp: new Date()
            };

            session.actions.push(testAction);

            // Update tester's feature usage
            const tester = this.testers.find(t => t.id === session.testerId);
            if (tester && !tester.usage.featuresUsed.includes(action.action)) {
                tester.usage.featuresUsed.push(action.action);
            }
        }
    }

    static async reportIssue(sessionId: string, issue: string): Promise<void> {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            session.issues.push(issue);

            logger.warn('Beta test issue reported', {
                sessionId,
                testerId: session.testerId,
                issue
            });
        }
    }

    static getTester(testerId: string): BetaTester | null {
        return this.testers.find(t => t.id === testerId) || null;
    }

    static getAllTesters(): BetaTester[] {
        return [...this.testers];
    }

    static getActiveTesters(): BetaTester[] {
        return this.testers.filter(t => t.status === 'active');
    }

    static getFeedback(filters?: {
        category?: string;
        priority?: string;
        status?: string;
        testerId?: string;
    }): BetaFeedback[] {
        let filtered = [...this.feedback];

        if (filters) {
            if (filters.category) {
                filtered = filtered.filter(f => f.category === filters.category);
            }
            if (filters.priority) {
                filtered = filtered.filter(f => f.priority === filters.priority);
            }
            if (filters.status) {
                filtered = filtered.filter(f => f.status === filters.status);
            }
            if (filters.testerId) {
                filtered = filtered.filter(f => f.testerId === filters.testerId);
            }
        }

        return filtered.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    }

    static getSessions(testerId?: string): BetaTestSession[] {
        if (testerId) {
            return this.sessions.filter(s => s.testerId === testerId);
        }
        return [...this.sessions];
    }

    static getAnalytics(): {
        totalTesters: number;
        activeTesters: number;
        totalFeedback: number;
        openIssues: number;
        averageRating: number;
        topFeatures: Array<{ feature: string; count: number }>;
        topIssues: Array<{ issue: string; count: number }>;
    } {
        const totalTesters = this.testers.length;
        const activeTesters = this.testers.filter(t => t.status === 'active').length;
        const totalFeedback = this.feedback.length;
        const openIssues = this.feedback.filter(f => f.status === 'open').length;

        const averageRating = this.feedback.length > 0
            ? this.feedback.reduce((sum, f) => sum + f.rating, 0) / this.feedback.length
            : 0;

        // Top features
        const featureCounts = new Map<string, number>();
        this.feedback.forEach(f => {
            const count = featureCounts.get(f.feature) || 0;
            featureCounts.set(f.feature, count + 1);
        });
        const topFeatures = Array.from(featureCounts.entries())
            .map(([feature, count]) => ({ feature, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        // Top issues
        const issueCounts = new Map<string, number>();
        this.sessions.forEach(s => {
            s.issues.forEach(issue => {
                const count = issueCounts.get(issue) || 0;
                issueCounts.set(issue, count + 1);
            });
        });
        const topIssues = Array.from(issueCounts.entries())
            .map(([issue, count]) => ({ issue, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        return {
            totalTesters,
            activeTesters,
            totalFeedback,
            openIssues,
            averageRating,
            topFeatures,
            topIssues
        };
    }

    static async updateFeedbackStatus(feedbackId: string, status: BetaFeedback['status']): Promise<void> {
        const feedback = this.feedback.find(f => f.id === feedbackId);
        if (feedback) {
            feedback.status = status;
            if (status === 'resolved' || status === 'closed') {
                feedback.resolvedAt = new Date();
            }

            logger.info('Beta feedback status updated', {
                feedbackId,
                status,
                testerId: feedback.testerId
            });
        }
    }

    static async updateTesterStatus(testerId: string, status: BetaTester['status']): Promise<void> {
        const tester = this.testers.find(t => t.id === testerId);
        if (tester) {
            tester.status = status;

            logger.info('Beta tester status updated', {
                testerId,
                status,
                email: tester.email
            });
        }
    }

    static generateId(): string {
        return Math.random().toString(36).substr(2, 9);
    }

    static async exportData(): Promise<{
        testers: BetaTester[];
        feedback: BetaFeedback[];
        sessions: BetaTestSession[];
        analytics: any;
    }> {
        return {
            testers: this.testers,
            feedback: this.feedback,
            sessions: this.sessions,
            analytics: this.getAnalytics()
        };
    }
}
