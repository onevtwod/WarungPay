interface CacheEntry<T> {
    data: T;
    timestamp: number;
    ttl: number;
}

export class CacheService {
    private static memoryCache = new Map<string, CacheEntry<any>>();
    private static readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

    static set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
        this.memoryCache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }

    static get<T>(key: string): T | null {
        const entry = this.memoryCache.get(key);

        if (!entry) {
            return null;
        }

        const now = Date.now();
        if (now - entry.timestamp > entry.ttl) {
            this.memoryCache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    static delete(key: string): boolean {
        return this.memoryCache.delete(key);
    }

    static clear(): void {
        this.memoryCache.clear();
    }

    static has(key: string): boolean {
        const entry = this.memoryCache.get(key);
        if (!entry) return false;

        const now = Date.now();
        if (now - entry.timestamp > entry.ttl) {
            this.memoryCache.delete(key);
            return false;
        }

        return true;
    }

    static getStats(): {
        size: number;
        keys: string[];
        memoryUsage: number;
    } {
        const keys = Array.from(this.memoryCache.keys());
        const memoryUsage = JSON.stringify(Array.from(this.memoryCache.entries())).length;

        return {
            size: this.memoryCache.size,
            keys,
            memoryUsage
        };
    }

    static cleanup(): void {
        const now = Date.now();
        for (const [key, entry] of this.memoryCache.entries()) {
            if (now - entry.timestamp > entry.ttl) {
                this.memoryCache.delete(key);
            }
        }
    }
}

// Cache decorator for functions
export function cached<T extends (...args: any[]) => any>(
    ttl: number = CacheService.DEFAULT_TTL,
    keyGenerator?: (...args: Parameters<T>) => string
) {
    return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
        const method = descriptor.value;

        descriptor.value = async function (...args: Parameters<T>) {
            const key = keyGenerator
                ? keyGenerator(...args)
                : `${propertyName}_${JSON.stringify(args)}`;

            const cached = CacheService.get<ReturnType<T>>(key);
            if (cached !== null) {
                return cached;
            }

            const result = await method.apply(this, args);
            CacheService.set(key, result, ttl);
            return result;
        };

        return descriptor;
    };
}

// React hook for caching (requires React import)
export function useCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = CacheService.DEFAULT_TTL
): { data: T | null; loading: boolean; error: Error | null; refetch: () => Promise<void> } {
    // This would require React import, but we'll keep it as a utility function
    // for now to avoid circular dependencies
    throw new Error('useCache requires React and should be used in components');
}

// Cleanup expired entries every 5 minutes
setInterval(() => {
    CacheService.cleanup();
}, 5 * 60 * 1000);
