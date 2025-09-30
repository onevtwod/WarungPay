import { NextRequest, NextResponse } from 'next/server';
import { logger } from './logger';

export interface SecurityConfig {
    rateLimiting: {
        enabled: boolean;
        windowMs: number;
        maxRequests: number;
    };
    cors: {
        enabled: boolean;
        origins: string[];
    };
    headers: {
        enabled: boolean;
        policies: Record<string, string>;
    };
    inputValidation: {
        enabled: boolean;
        maxLength: number;
        allowedPatterns: RegExp[];
    };
}

export class SecurityService {
    private static readonly DEFAULT_CONFIG: SecurityConfig = {
        rateLimiting: {
            enabled: true,
            windowMs: 15 * 60 * 1000, // 15 minutes
            maxRequests: 100
        },
        cors: {
            enabled: true,
            origins: process.env.NODE_ENV === 'production'
                ? ['https://warungpay.com', 'https://www.warungpay.com']
                : ['http://localhost:3000', 'http://localhost:3001']
        },
        headers: {
            enabled: true,
            policies: {
                'X-Frame-Options': 'DENY',
                'X-Content-Type-Options': 'nosniff',
                'X-XSS-Protection': '1; mode=block',
                'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
                'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://api.coingecko.com https://api.mainnet-beta.solana.com;",
                'Referrer-Policy': 'strict-origin-when-cross-origin',
                'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
            }
        },
        inputValidation: {
            enabled: true,
            maxLength: 10000,
            allowedPatterns: [
                /^[a-zA-Z0-9\s\-_.,@]+$/, // Basic alphanumeric with common symbols
                /^[0-9]+(\.[0-9]{1,2})?$/, // Currency amounts
                /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/ // Email
            ]
        }
    };

    private static rateLimitStore = new Map<string, { count: number; resetTime: number }>();

    static async validateRequest(request: NextRequest): Promise<{
        isValid: boolean;
        error?: string;
        statusCode?: number;
    }> {
        try {
            // Rate limiting
            if (this.DEFAULT_CONFIG.rateLimiting.enabled) {
                const rateLimitResult = await this.checkRateLimit(request);
                if (!rateLimitResult.isValid) {
                    return rateLimitResult;
                }
            }

            // CORS validation
            if (this.DEFAULT_CONFIG.cors.enabled) {
                const corsResult = this.validateCORS(request);
                if (!corsResult.isValid) {
                    return corsResult;
                }
            }

            // Input validation
            if (this.DEFAULT_CONFIG.inputValidation.enabled) {
                const inputResult = await this.validateInput(request);
                if (!inputResult.isValid) {
                    return inputResult;
                }
            }

            // Security headers
            this.addSecurityHeaders(request);

            return { isValid: true };
        } catch (error) {
            logger.error('Security validation error:', error as Error);
            return {
                isValid: false,
                error: 'Security validation failed',
                statusCode: 500
            };
        }
    }

    private static async checkRateLimit(request: NextRequest): Promise<{
        isValid: boolean;
        error?: string;
        statusCode?: number;
    }> {
        const clientIP = this.getClientIP(request);
        const now = Date.now();
        const windowMs = this.DEFAULT_CONFIG.rateLimiting.windowMs;
        const maxRequests = this.DEFAULT_CONFIG.rateLimiting.maxRequests;

        const key = `rate_limit_${clientIP}`;
        const current = this.rateLimitStore.get(key);

        if (!current || now > current.resetTime) {
            // Reset or create new entry
            this.rateLimitStore.set(key, {
                count: 1,
                resetTime: now + windowMs
            });
            return { isValid: true };
        }

        if (current.count >= maxRequests) {
            logger.warn('Rate limit exceeded', { clientIP, count: current.count });
            return {
                isValid: false,
                error: 'Rate limit exceeded. Please try again later.',
                statusCode: 429
            };
        }

        // Increment counter
        current.count++;
        this.rateLimitStore.set(key, current);

        return { isValid: true };
    }

    private static validateCORS(request: NextRequest): {
        isValid: boolean;
        error?: string;
        statusCode?: number;
    } {
        const origin = request.headers.get('origin');
        const allowedOrigins = this.DEFAULT_CONFIG.cors.origins;

        if (origin && !allowedOrigins.includes(origin)) {
            logger.warn('CORS violation', { origin, allowedOrigins });
            return {
                isValid: false,
                error: 'CORS policy violation',
                statusCode: 403
            };
        }

        return { isValid: true };
    }

    private static async validateInput(request: NextRequest): Promise<{
        isValid: boolean;
        error?: string;
        statusCode?: number;
    }> {
        try {
            // Check request size
            const contentLength = request.headers.get('content-length');
            if (contentLength && parseInt(contentLength) > this.DEFAULT_CONFIG.inputValidation.maxLength) {
                return {
                    isValid: false,
                    error: 'Request too large',
                    statusCode: 413
                };
            }

            // Validate JSON payload if present
            if (request.method === 'POST' || request.method === 'PUT') {
                const contentType = request.headers.get('content-type');
                if (contentType?.includes('application/json')) {
                    const body = await request.clone().text();

                    // Check for potential XSS or injection attempts
                    const dangerousPatterns = [
                        /<script/i,
                        /javascript:/i,
                        /on\w+\s*=/i,
                        /eval\s*\(/i,
                        /expression\s*\(/i
                    ];

                    for (const pattern of dangerousPatterns) {
                        if (pattern.test(body)) {
                            logger.warn('Potential XSS attempt detected', { body: body.substring(0, 100) });
                            return {
                                isValid: false,
                                error: 'Invalid input detected',
                                statusCode: 400
                            };
                        }
                    }
                }
            }

            return { isValid: true };
        } catch (error) {
            logger.error('Input validation error:', error as Error);
            return {
                isValid: false,
                error: 'Input validation failed',
                statusCode: 400
            };
        }
    }

    private static addSecurityHeaders(request: NextRequest): void {
        // This would be implemented in middleware
        // For now, we'll just log the security headers that should be added
        logger.info('Security headers should be added', {
            headers: this.DEFAULT_CONFIG.headers.policies
        });
    }

    private static getClientIP(request: NextRequest): string {
        const forwarded = request.headers.get('x-forwarded-for');
        const realIP = request.headers.get('x-real-ip');

        if (forwarded) {
            return forwarded.split(',')[0].trim();
        }

        if (realIP) {
            return realIP;
        }

        return request.ip || 'unknown';
    }

    static sanitizeInput(input: string): string {
        return input
            .replace(/[<>]/g, '') // Remove potential HTML tags
            .replace(/javascript:/gi, '') // Remove javascript: protocol
            .replace(/on\w+\s*=/gi, '') // Remove event handlers
            .trim();
    }

    static validateEmail(email: string): boolean {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    }

    static validateWalletAddress(address: string): boolean {
        // Basic Solana wallet address validation (44 characters, base58)
        const solanaAddressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
        return solanaAddressRegex.test(address);
    }

    static generateSecureToken(length: number = 32): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        const array = new Uint8Array(length);
        crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            result += chars[array[i] % chars.length];
        }

        return result;
    }

    static async hashPassword(password: string): Promise<string> {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    static async verifyPassword(password: string, hash: string): Promise<boolean> {
        const passwordHash = await this.hashPassword(password);
        return passwordHash === hash;
    }

    static createSecurityResponse(error: string, statusCode: number = 400): NextResponse {
        return NextResponse.json(
            {
                error,
                timestamp: new Date().toISOString(),
                requestId: this.generateSecureToken(16)
            },
            {
                status: statusCode,
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            }
        );
    }

    static async auditLog(
        action: string,
        userId?: string,
        details?: Record<string, any>
    ): Promise<void> {
        try {
            logger.info('Security audit log', {
                action,
                userId,
                details,
                timestamp: new Date().toISOString(),
                ip: 'unknown', // Would be passed from request context
                userAgent: 'unknown' // Would be passed from request context
            });
        } catch (error) {
            console.error('Failed to write audit log:', error);
        }
    }
}
