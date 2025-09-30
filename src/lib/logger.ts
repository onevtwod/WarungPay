import { config } from './config';

export enum LogLevel {
    ERROR = 'error',
    WARN = 'warn',
    INFO = 'info',
    DEBUG = 'debug',
}

export interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: string;
    context?: Record<string, any>;
    error?: Error;
    userId?: string;
    merchantId?: string;
    transactionId?: string;
}

class Logger {
    private isDevelopment = config.app.environment === 'development';
    private isDebugMode = config.app.debugMode;

    private formatMessage(entry: LogEntry): string {
        const { level, message, timestamp, context, error } = entry;
        let formatted = `[${timestamp}] ${level.toUpperCase()}: ${message}`;

        if (context && Object.keys(context).length > 0) {
            formatted += ` | Context: ${JSON.stringify(context)}`;
        }

        if (error) {
            formatted += ` | Error: ${error.message}`;
            if (error.stack && this.isDebugMode) {
                formatted += ` | Stack: ${error.stack}`;
            }
        }

        return formatted;
    }

    private shouldLog(level: LogLevel): boolean {
        if (this.isDevelopment) return true;

        // In production, only log WARN and ERROR
        return level === LogLevel.WARN || level === LogLevel.ERROR;
    }

    private log(entry: LogEntry): void {
        if (!this.shouldLog(entry.level)) return;

        const formatted = this.formatMessage(entry);

        switch (entry.level) {
            case LogLevel.ERROR:
                console.error(formatted);
                // In production, you might want to send to external logging service
                this.sendToExternalLogger(entry);
                break;
            case LogLevel.WARN:
                console.warn(formatted);
                break;
            case LogLevel.INFO:
                console.info(formatted);
                break;
            case LogLevel.DEBUG:
                if (this.isDebugMode) {
                    console.debug(formatted);
                }
                break;
        }
    }

    private sendToExternalLogger(entry: LogEntry): void {
        // In production, implement external logging service integration
        // Examples: Sentry, LogRocket, DataDog, etc.
        if (!this.isDevelopment && entry.level === LogLevel.ERROR) {
            // Example: Sentry.captureException(entry.error, { extra: entry.context });
            console.log('Would send to external logger:', entry);
        }
    }

    error(message: string, error?: Error, context?: Record<string, any>): void {
        this.log({
            level: LogLevel.ERROR,
            message,
            timestamp: new Date().toISOString(),
            context,
            error,
        });
    }

    warn(message: string, context?: Record<string, any>): void {
        this.log({
            level: LogLevel.WARN,
            message,
            timestamp: new Date().toISOString(),
            context,
        });
    }

    info(message: string, context?: Record<string, any>): void {
        this.log({
            level: LogLevel.INFO,
            message,
            timestamp: new Date().toISOString(),
            context,
        });
    }

    debug(message: string, context?: Record<string, any>): void {
        this.log({
            level: LogLevel.DEBUG,
            message,
            timestamp: new Date().toISOString(),
            context,
        });
    }

    // Specialized logging methods
    paymentError(message: string, error: Error, context?: Record<string, any>): void {
        this.error(`Payment Error: ${message}`, error, {
            ...context,
            category: 'payment',
        });
    }

    apiError(message: string, error: Error, endpoint: string, context?: Record<string, any>): void {
        this.error(`API Error: ${message}`, error, {
            ...context,
            category: 'api',
            endpoint,
        });
    }

    blockchainError(message: string, error: Error, context?: Record<string, any>): void {
        this.error(`Blockchain Error: ${message}`, error, {
            ...context,
            category: 'blockchain',
        });
    }

    databaseError(message: string, error: Error, operation: string, context?: Record<string, any>): void {
        this.error(`Database Error: ${message}`, error, {
            ...context,
            category: 'database',
            operation,
        });
    }

    userAction(message: string, userId?: string, context?: Record<string, any>): void {
        this.info(`User Action: ${message}`, {
            ...context,
            category: 'user_action',
            userId,
        });
    }

    transactionEvent(message: string, transactionId: string, merchantId?: string, context?: Record<string, any>): void {
        this.info(`Transaction Event: ${message}`, {
            ...context,
            category: 'transaction',
            transactionId,
            merchantId,
        });
    }
}

export const logger = new Logger();

// Utility function for API error responses
export function createApiErrorResponse(message: string, statusCode: number = 500, error?: Error, context?: Record<string, any>) {
    logger.apiError(message, error || new Error(message), 'unknown', context);

    return {
        error: message,
        statusCode,
        timestamp: new Date().toISOString(),
        ...(config.app.debugMode && error && { stack: error.stack }),
    };
}

// Utility function for handling async errors
export function withErrorHandling<T extends any[], R>(
    fn: (...args: T) => Promise<R>,
    context?: Record<string, any>
): (...args: T) => Promise<R> {
    return async (...args: T): Promise<R> => {
        try {
            return await fn(...args);
        } catch (error) {
            logger.error(`Unhandled error in ${fn.name}`, error as Error, {
                ...context,
                functionName: fn.name,
                args: args.length,
            });
            throw error;
        }
    };
}
