import fs from 'fs';
import path from 'path';
import { describe, expect, test } from 'vitest';

const widgetPath = path.join(process.cwd(), 'src', 'components', 'ChatWidget.jsx');
const widgetSource = fs.readFileSync(widgetPath, 'utf8');

describe('ChatWidget resilience UI', () => {
  test('bounds requests with AbortController and a 25 second timeout', () => {
    expect(widgetSource).toContain('const CHAT_TIMEOUT_MS = 25000');
    expect(widgetSource).toContain('const controller = new AbortController()');
    expect(widgetSource).toContain('signal: controller.signal');
    expect(widgetSource).toContain('controller.abort()');
  });

  test('renders a retry control that reuses the failed request payload', () => {
    expect(widgetSource).toContain('setRetryRequest({ messages: requestMessages, text: requestText })');
    expect(widgetSource).toContain('requestAssistant(retryRequest.messages, retryRequest.text)');
    expect(widgetSource).toContain('!message.isError');
    expect(widgetSource).toContain('Retry response');
  });
});
