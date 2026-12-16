import { describe, expect, test } from 'bun:test';
import { AI_SEARCH_BOTS, AI_TRAINING_BOTS } from './ai-bots';

describe('AI crawler policy', () => {
  test('search and answer bots are allowed', () => {
    expect(AI_SEARCH_BOTS).toContain('OAI-SearchBot');
    expect(AI_SEARCH_BOTS).toContain('PerplexityBot');
    expect(AI_SEARCH_BOTS).toContain('Claude-SearchBot');
  });

  test('model-training crawlers are blocked', () => {
    expect(AI_TRAINING_BOTS).toEqual(
      expect.arrayContaining(['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'])
    );
  });

  test('no bot is on both lists', () => {
    for (const bot of AI_TRAINING_BOTS) expect(AI_SEARCH_BOTS).not.toContain(bot);
  });
});
