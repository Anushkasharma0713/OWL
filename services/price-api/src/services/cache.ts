import { CacheStats } from '../types';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class MemoryCache<T> {
  private entry: CacheEntry<T> | null = null;
  private readonly ttlMs: number;

  constructor(ttlMs: number) {
    this.ttlMs = ttlMs;
  }

  get(): T | null {
    if (!this.entry) return null;
    if (Date.now() >= this.entry.expiresAt) {
      this.entry = null;
      return null;
    }
    return this.entry.value;
  }

  set(value: T): void {
    this.entry = {
      value,
      expiresAt: Date.now() + this.ttlMs,
    };
  }

  clear(): void {
    this.entry = null;
  }

  stats(): CacheStats {
    const hasEntry = this.entry !== null && Date.now() < (this.entry?.expiresAt ?? 0);
    return {
      enabled: true,
      ttlMs: this.ttlMs,
      hasEntry,
      expiresInMs: hasEntry ? Math.max(0, (this.entry?.expiresAt ?? 0) - Date.now()) : 0,
    };
  }
}

export { MemoryCache };
