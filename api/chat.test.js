import { describe, expect, test, vi } from 'vitest';
import {
  generateWithFallback,
  isRetryableProviderError,
  retryTransient,
  withTimeout,
} from './chat.js';

describe('chat resilience', () => {
  test('recognizes Gemini capacity and timeout failures as retryable', () => {
    expect(isRetryableProviderError(new Error('503 UNAVAILABLE: high demand'))).toBe(true);
    expect(isRetryableProviderError(Object.assign(new Error('timed out'), { code: 'ETIMEDOUT' }))).toBe(true);
    expect(isRetryableProviderError(new Error('API key is invalid'))).toBe(false);
  });

  test('retries a transient operation', async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error('503 UNAVAILABLE'))
      .mockResolvedValue('ok');

    await expect(retryTransient(operation, { delayMs: 0 })).resolves.toBe('ok');
    expect(operation).toHaveBeenCalledTimes(2);
  });

  test('falls back after the primary model remains busy', async () => {
    const generateContent = vi.fn(({ model }) => {
      if (model === 'primary') return Promise.reject(new Error('503 UNAVAILABLE'));
      return Promise.resolve({ text: 'fallback answer' });
    });
    const ai = { models: { generateContent } };

    const result = await generateWithFallback(ai, { contents: [] }, ['primary', 'fallback']);

    expect(result.model).toBe('fallback');
    expect(result.response.text).toBe('fallback answer');
    expect(generateContent).toHaveBeenCalledTimes(3);
  });

  test('times out a stalled provider call', async () => {
    await expect(withTimeout(new Promise(() => {}), 5)).rejects.toMatchObject({ code: 'ETIMEDOUT' });
  });
});
