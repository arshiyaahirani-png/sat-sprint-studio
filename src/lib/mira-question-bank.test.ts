import { describe, expect, it } from 'vitest';
import { findAppQuestion } from './mira-question-bank';

describe('Mira app question lookup', () => {
  it('returns an answer and explanation source for a question in the app bank', () => {
    const item = findAppQuestion(
      'The curator’s arrangement of the paintings was not arbitrary; each canvas was placed to provoke a conversation between neighboring artists.',
    );

    expect(item?.topic).toBe('Words in Context');
    expect(item?.answer).toBe('provoke');
    expect(item?.explanation).toContain('deliberate placement');
  });

  it('does not answer questions that are not in the app bank', () => {
    expect(findAppQuestion('How do I solve a completely unrelated geometry problem?')).toBeNull();
  });

  it('does not treat a short common word as a matching question', () => {
    expect(findAppQuestion('the')).toBeNull();
  });
});
