import { NextRequest, NextResponse } from 'next/server';
import { BetaTestingService } from '@/lib/beta-testing';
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
        const action = searchParams.get('action') || 'analytics';
        const testerId = searchParams.get('testerId');
        const category = searchParams.get('category');
        const priority = searchParams.get('priority');
        const status = searchParams.get('status');

        let result: any;

        switch (action) {
            case 'analytics':
                result = BetaTestingService.getAnalytics();
                break;

            case 'testers':
                if (testerId) {
                    result = BetaTestingService.getTester(testerId);
                } else {
                    result = BetaTestingService.getAllTesters();
                }
                break;

            case 'active-testers':
                result = BetaTestingService.getActiveTesters();
                break;

            case 'feedback':
                result = BetaTestingService.getFeedback({
                    category: category || undefined,
                    priority: priority || undefined,
                    status: status || undefined,
                    testerId: testerId || undefined
                });
                break;

            case 'sessions':
                result = BetaTestingService.getSessions(testerId || undefined);
                break;

            case 'export':
                result = await BetaTestingService.exportData();
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid action parameter' },
                    { status: 400 }
                );
        }

        return NextResponse.json(result);
    } catch (error) {
        logger.error('Beta testing API error:', error as Error);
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
        const { action, data } = body;

        let result: any;

        switch (action) {
            case 'register-tester':
                result = await BetaTestingService.registerTester(data);
                break;

            case 'submit-feedback':
                result = await BetaTestingService.submitFeedback(data);
                break;

            case 'start-session':
                result = await BetaTestingService.startTestSession(data.testerId);
                break;

            case 'end-session':
                await BetaTestingService.endTestSession(data.sessionId);
                result = { success: true };
                break;

            case 'record-action':
                await BetaTestingService.recordTestAction(data.sessionId, data.action);
                result = { success: true };
                break;

            case 'report-issue':
                await BetaTestingService.reportIssue(data.sessionId, data.issue);
                result = { success: true };
                break;

            case 'update-feedback-status':
                await BetaTestingService.updateFeedbackStatus(data.feedbackId, data.status);
                result = { success: true };
                break;

            case 'update-tester-status':
                await BetaTestingService.updateTesterStatus(data.testerId, data.status);
                result = { success: true };
                break;

            default:
                return NextResponse.json(
                    { error: 'Invalid action parameter' },
                    { status: 400 }
                );
        }

        return NextResponse.json(result);
    } catch (error) {
        logger.error('Beta testing POST API error:', error as Error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
