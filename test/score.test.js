'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { scoreHook } = require('../src/index.js');

describe('scoreHook', () => {
  it('scores a strong question hook high', () => {
    const result = scoreHook('Why do most founders post every day and still get zero clients?');
    assert.equal(result.breakdown.length, 25);
    assert.equal(result.breakdown.question, 10);
    assert.equal(result.breakdown.clickbait, 20);
    assert.ok(result.score >= 80, `expected >= 80, got ${result.score}`);
    assert.equal(result.grade, 'Strong');
  });

  it('rewards concrete numbers in clarity and curiosity', () => {
    const withNumber = scoreHook('3 mistakes that cost founders 10 clients a month');
    const withoutNumber = scoreHook('Mistakes that cost founders clients every month');
    assert.ok(withNumber.breakdown.clarity > withoutNumber.breakdown.clarity);
    assert.ok(withNumber.breakdown.curiosity > withoutNumber.breakdown.curiosity);
  });

  it('punishes banned clickbait patterns hard', () => {
    const result = scoreHook("You won't believe this one shocking secret doctors hate!");
    assert.equal(result.breakdown.clickbait, 0);
    // Four banned patterns cost 40 points; the hook still reads fluently,
    // so the total lands in "Needs work", not "Weak".
    assert.ok(result.score < 60, `expected < 60, got ${result.score}`);
    assert.equal(result.grade, 'Needs work');
    assert.match(result.suggestion, /clickbait/i);
  });

  it('punishes ALL CAPS shouting and !!!', () => {
    const result = scoreHook('STOP POSTING EVERY DAY!!! THIS CHANGES EVERYTHING');
    assert.ok(result.breakdown.clickbait < 20);
  });

  it('gives a short hook a low length score', () => {
    const result = scoreHook('Hi.');
    assert.equal(result.breakdown.length, 10);
    assert.ok(result.score < 60);
  });

  it('gives a very long hook a low length score', () => {
    const long = 'Most founders post every day and hope for the best, but hope is not a strategy ' +
      'and posting without positioning is just noise that nobody remembers the next morning ' +
      'when the feed refreshes and your post is gone forever without a single conversation.';
    const result = scoreHook(long);
    assert.equal(result.breakdown.length, 10);
  });

  it('penalises vague words in clarity', () => {
    const vague = scoreHook('This amazing stuff is really just incredible things for you');
    const concrete = scoreHook('Why do 7 out of 10 founders get zero replies to their posts?');
    assert.ok(vague.breakdown.clarity < concrete.breakdown.clarity);
  });

  it('scores an empty hook as 0 with a suggestion', () => {
    const result = scoreHook('   ');
    assert.equal(result.score, 0);
    assert.equal(result.grade, 'Weak');
    assert.deepEqual(result.breakdown, { length: 0, clarity: 0, curiosity: 0, question: 0, clickbait: 0 });
    assert.ok(result.suggestion.length > 0);
  });

  it('always returns a total between 0 and 100 with one suggestion', () => {
    for (const hook of ['Hello world', 'Why?', 'A'.repeat(300), '5 ways to grow']) {
      const result = scoreHook(hook);
      assert.ok(result.score >= 0 && result.score <= 100);
      assert.ok(typeof result.suggestion === 'string' && result.suggestion.length > 0);
    }
  });

  it('throws on non-string input', () => {
    assert.throws(() => scoreHook(42), /must be a string/);
  });
});
