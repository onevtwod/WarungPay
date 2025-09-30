import { logger } from './logger';

export interface PerformanceMetrics {
    responseTime: number;
    memoryUsage: number;
    cpuUsage: number;
    requestCount: number;
    errorCount: number;
    timestamp: number;
}

export interface ErrorMetrics {
    errorType: string;
    message: string;
    stack?: string;
    userId?: string;
    requestId?: string;
    timestamp: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface UserMetrics {
    userId: string;
    action: string;
    timestamp: number;
    sessionId: string;
    metadata?: Record<string, any>;
}

export class MonitoringService {
    private static metrics: PerformanceMetrics[] = [];
    private static errors: ErrorMetrics[] = [];
    private static userActions: UserMetrics[] = [];
    private static readonly MAX_METRICS = 1000;
    private static readonly MAX_ERRORS = 500;
    private static readonly MAX_USER_ACTIONS = 2000;

    static recordPerformance(metrics: Omit<PerformanceMetrics, 'timestamp'>): void {
        const fullMetrics: PerformanceMetrics = {
            ...metrics,
            timestamp: Date.now()
        };

        this.metrics.push(fullMetrics);

        // Keep only recent metrics
        if (this.metrics.length > this.MAX_METRICS) {
            this.metrics = this.metrics.slice(-this.MAX_METRICS);
        }

        // Log performance issues
        if (metrics.responseTime > 5000) { // 5 seconds
            logger.warn('Slow response detected', {
                responseTime: metrics.responseTime,
                memoryUsage: metrics.memoryUsage
            });
        }

        if (metrics.memoryUsage > 100 * 1024 * 1024) { // 100MB
            logger.warn('High memory usage detected', {
                memoryUsage: metrics.memoryUsage,
                responseTime: metrics.responseTime
            });
        }
    }

    static recordError(error: Omit<ErrorMetrics, 'timestamp'>): void {
        const fullError: ErrorMetrics = {
            ...error,
            timestamp: Date.now()
        };

        this.errors.push(fullError);

        // Keep only recent errors
        if (this.errors.length > this.MAX_ERRORS) {
            this.errors = this.errors.slice(-this.MAX_ERRORS);
        }

        // Log critical errors immediately
        if (error.severity === 'critical') {
            logger.error('Critical error recorded', {
                errorType: error.errorType,
                message: error.message,
                userId: error.userId,
                requestId: error.requestId
            });
        }
    }

    static recordUserAction(action: Omit<UserMetrics, 'timestamp'>): void {
        const fullAction: UserMetrics = {
            ...action,
            timestamp: Date.now()
        };

        this.userActions.push(fullAction);

        // Keep only recent actions
        if (this.userActions.length > this.MAX_USER_ACTIONS) {
            this.userActions = this.userActions.slice(-this.MAX_USER_ACTIONS);
        }

        // Log important user actions
        const importantActions = ['payment_completed', 'subscription_upgraded', 'error_occurred'];
        if (importantActions.includes(action.action)) {
            logger.info('Important user action recorded', {
                userId: action.userId,
                action: action.action,
                sessionId: action.sessionId
            });
        }
    }

    static getPerformanceMetrics(timeRange?: { start: number; end: number }): PerformanceMetrics[] {
        if (!timeRange) {
            return [...this.metrics];
        }

        return this.metrics.filter(
            metric => metric.timestamp >= timeRange.start && metric.timestamp <= timeRange.end
        );
    }

    static getErrorMetrics(timeRange?: { start: number; end: number }): ErrorMetrics[] {
        if (!timeRange) {
            return [...this.errors];
        }

        return this.errors.filter(
            error => error.timestamp >= timeRange.start && error.timestamp <= timeRange.end
        );
    }

    static getUserMetrics(timeRange?: { start: number; end: number }): UserMetrics[] {
        if (!timeRange) {
            return [...this.userActions];
        }

        return this.userActions.filter(
            action => action.timestamp >= timeRange.start && action.timestamp <= timeRange.end
        );
    }

    static getHealthStatus(): {
        status: 'healthy' | 'warning' | 'critical';
        metrics: {
            avgResponseTime: number;
            errorRate: number;
            memoryUsage: number;
            activeUsers: number;
        };
        alerts: string[];
    } {
        const now = Date.now();
        const last5Minutes = now - (5 * 60 * 1000);

        const recentMetrics = this.getPerformanceMetrics({ start: last5Minutes, end: now });
        const recentErrors = this.getErrorMetrics({ start: last5Minutes, end: now });
        const recentUsers = this.getUserMetrics({ start: last5Minutes, end: now });

        const avgResponseTime = recentMetrics.length > 0
            ? recentMetrics.reduce((sum, m) => sum + m.responseTime, 0) / recentMetrics.length
            : 0;

        const errorRate = recentMetrics.length > 0
            ? (recentErrors.length / recentMetrics.length) * 100
            : 0;

        const memoryUsage = recentMetrics.length > 0
            ? recentMetrics[recentMetrics.length - 1].memoryUsage
            : 0;

        const activeUsers = new Set(recentUsers.map(u => u.userId)).size;

        const alerts: string[] = [];
        let status: 'healthy' | 'warning' | 'critical' = 'healthy';

        if (avgResponseTime > 3000) {
            alerts.push('High response time detected');
            status = 'warning';
        }

        if (errorRate > 5) {
            alerts.push('High error rate detected');
            status = 'critical';
        }

        if (memoryUsage > 200 * 1024 * 1024) { // 200MB
            alerts.push('High memory usage detected');
            status = status === 'healthy' ? 'warning' : status;
        }

        const criticalErrors = recentErrors.filter(e => e.severity === 'critical');
        if (criticalErrors.length > 0) {
            alerts.push(`${criticalErrors.length} critical errors in the last 5 minutes`);
            status = 'critical';
        }

        return {
            status,
            metrics: {
                avgResponseTime,
                errorRate,
                memoryUsage,
                activeUsers
            },
            alerts
        };
    }

    static generateReport(timeRange: { start: number; end: number }): {
        summary: {
            totalRequests: number;
            totalErrors: number;
            totalUsers: number;
            avgResponseTime: number;
            errorRate: number;
        };
        topErrors: Array<{ errorType: string; count: number }>;
        topActions: Array<{ action: string; count: number }>;
        performanceTrends: Array<{ timestamp: number; avgResponseTime: number; errorCount: number }>;
    } {
        const metrics = this.getPerformanceMetrics(timeRange);
        const errors = this.getErrorMetrics(timeRange);
        const userActions = this.getUserMetrics(timeRange);

        const totalRequests = metrics.length;
        const totalErrors = errors.length;
        const totalUsers = new Set(userActions.map(u => u.userId)).size;
        const avgResponseTime = totalRequests > 0
            ? metrics.reduce((sum, m) => sum + m.responseTime, 0) / totalRequests
            : 0;
        const errorRate = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;

        // Top errors
        const errorCounts = new Map<string, number>();
        errors.forEach(error => {
            const count = errorCounts.get(error.errorType) || 0;
            errorCounts.set(error.errorType, count + 1);
        });
        const topErrors = Array.from(errorCounts.entries())
            .map(([errorType, count]) => ({ errorType, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        // Top actions
        const actionCounts = new Map<string, number>();
        userActions.forEach(action => {
            const count = actionCounts.get(action.action) || 0;
            actionCounts.set(action.action, count + 1);
        });
        const topActions = Array.from(actionCounts.entries())
            .map(([action, count]) => ({ action, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        // Performance trends (hourly buckets)
        const hourlyBuckets = new Map<number, { responseTimes: number[]; errorCount: number }>();
        const hourMs = 60 * 60 * 1000;

        metrics.forEach(metric => {
            const hour = Math.floor(metric.timestamp / hourMs) * hourMs;
            if (!hourlyBuckets.has(hour)) {
                hourlyBuckets.set(hour, { responseTimes: [], errorCount: 0 });
            }
            hourlyBuckets.get(hour)!.responseTimes.push(metric.responseTime);
        });

        errors.forEach(error => {
            const hour = Math.floor(error.timestamp / hourMs) * hourMs;
            if (hourlyBuckets.has(hour)) {
                hourlyBuckets.get(hour)!.errorCount++;
            }
        });

        const performanceTrends = Array.from(hourlyBuckets.entries())
            .map(([timestamp, data]) => ({
                timestamp,
                avgResponseTime: data.responseTimes.length > 0
                    ? data.responseTimes.reduce((sum, time) => sum + time, 0) / data.responseTimes.length
                    : 0,
                errorCount: data.errorCount
            }))
            .sort((a, b) => a.timestamp - b.timestamp);

        return {
            summary: {
                totalRequests,
                totalErrors,
                totalUsers,
                avgResponseTime,
                errorRate
            },
            topErrors,
            topActions,
            performanceTrends
        };
    }

    static async exportMetrics(format: 'json' | 'csv' = 'json'): Promise<string> {
        const data = {
            performance: this.metrics,
            errors: this.errors,
            userActions: this.userActions,
            exportedAt: new Date().toISOString()
        };

        if (format === 'csv') {
            // Convert to CSV format
            const csvLines = ['timestamp,type,data'];

            this.metrics.forEach(metric => {
                csvLines.push(`${metric.timestamp},performance,"${JSON.stringify(metric).replace(/"/g, '""')}"`);
            });

            this.errors.forEach(error => {
                csvLines.push(`${error.timestamp},error,"${JSON.stringify(error).replace(/"/g, '""')}"`);
            });

            this.userActions.forEach(action => {
                csvLines.push(`${action.timestamp},user_action,"${JSON.stringify(action).replace(/"/g, '""')}"`);
            });

            return csvLines.join('\n');
        }

        return JSON.stringify(data, null, 2);
    }

    static clearOldData(maxAge: number = 24 * 60 * 60 * 1000): void { // 24 hours
        const cutoff = Date.now() - maxAge;

        this.metrics = this.metrics.filter(m => m.timestamp > cutoff);
        this.errors = this.errors.filter(e => e.timestamp > cutoff);
        this.userActions = this.userActions.filter(a => a.timestamp > cutoff);

        logger.info('Cleared old monitoring data', {
            metricsRemaining: this.metrics.length,
            errorsRemaining: this.errors.length,
            userActionsRemaining: this.userActions.length
        });
    }
}

// Auto-cleanup old data every hour
setInterval(() => {
    MonitoringService.clearOldData();
}, 60 * 60 * 1000);
