import { MemoryCache } from '../services/cache';

describe('MemoryCache', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns null when empty', () => {
    const cache = new MemoryCache<string>(15_000);
    expect(cache.get()).toBeNull();
  });

  it('stores and returns values within TTL', () => {
    const cache = new MemoryCache<string>(15_000);
    cache.set('CSPR');
    expect(cache.get()).toBe('CSPR');
  });

  it('expires entries after TTL', () => {
    const cache = new MemoryCache<string>(15_000);
    cache.set('CSPR');
    jest.advanceTimersByTime(15_001);
    expect(cache.get()).toBeNull();
  });

  it('reports cache stats', () => {
    const cache = new MemoryCache<string>(15_000);
    cache.set('CSPR');
    const stats = cache.stats();
    expect(stats.enabled).toBe(true);
    expect(stats.hasEntry).toBe(true);
    expect(stats.ttlMs).toBe(15_000);
  });
});
