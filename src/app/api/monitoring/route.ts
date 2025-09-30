import { NextRequest, NextResponse } from 'next/server';
import { MonitoringService } from '@/lib/monitoring';
import { SecurityService } from '@/lib/security';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    try {
        // Security validation
        const securityResult = await SecurityService.validateRequest(request);
        if (!securityResult.isValid) {
            return SecurityService.createSecurityResponse(
                securityResult.error || 'Security validation failed',
                securityResult.statusCode || 400
            );
        }

        const { searchParams } = new URL(request.url);
        const action = searchParams.get('action') || 'health';
        const timeRange = searchParams.get('timeRange');
        const format = searchParams.get('format') as 'json' | 'csv' || 'json';

        let timeRangeObj: { start: number; end: number } | undefined;
        if (timeRange) {
            const [start, end] = timeRange.split(',').map(t => parseInt(t));
            if (!isNaN(start) && !isNaN(end)) {
                timeRangeObj = { start, end };
            }
        }

        let result: any;

        switch (action) {
            case 'health':
                result = MonitoringService.getHealthStatus();
                break;

            case 'performance':
                result = MonitoringService.getPerformanceMetrics(timeRangeObj);
                break;

            case 'errors':
                result = MonitoringService.getErrorMetrics(timeRangeObj);
                break;

            case 'users':
                result = MonitoringService.getUserMetrics(timeRangeObj);
                break;

            case 'report':
                if (!timeRangeObj) {
                    return NextResponse.json(
                        { error: 'Time range required for report' },
                        { status: 400 }
                    );
                }
                result = MonitoringService.generateReport(timeRangeObj);
                break;

            case 'export':
                result = await MonitoringService.exportMetrics(format);
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid action parameter' },
                    { status: 400 }
                );
        }

        // Record this monitoring request
        MonitoringService.recordUserAction({
            userId: 'system',
            action: 'monitoring_access',
            sessionId: 'system',
            metadata: { action, timeRange, format }
        });

        if (format === 'csv' && action === 'export') {
            return new NextResponse(result, {
                headers: {
                    'Content-Type': 'text/csv',
                    'Content-Disposition': `attachment; filename="monitoring-data-${Date.now()}.csv"`
                }
            });
        }

        return NextResponse.json(result);
    } catch (error) {
        logger.error('Monitoring API error:', error as Error);

        MonitoringService.recordError({
            errorType: 'monitoring_api_error',
            message: (error as Error).message,
            severity: 'high',
            requestId: request.headers.get('x-request-id') || 'unknown'
        });

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        // Security validation
        const securityResult = await SecurityService.validateRequest(request);
        if (!securityResult.isValid) {
            return SecurityService.createSecurityResponse(
                securityResult.error || 'Security validation failed',
                securityResult.statusCode || 400
            );
        }

        const body = await request.json();
        const { type, data } = body;

        switch (type) {
            case 'performance':
                MonitoringService.recordPerformance(data);
                break;

            case 'error':
                MonitoringService.recordError(data);
                break;

            case 'user_action':
                MonitoringService.recordUserAction(data);
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid type parameter' },
                    { status: 400 }
                );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('Monitoring POST API error:', error as Error);

        MonitoringService.recordError({
            errorType: 'monitoring_post_error',
            message: (error as Error).message,
            severity: 'medium',
            requestId: request.headers.get('x-request-id') || 'unknown'
        });

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
