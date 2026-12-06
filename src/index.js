'use strict';

// Score a social-media hook from 0 to 100 across five transparent dimensions.
// The rules are deliberately simple and documented, so a score can always be
// explained: length 25, clarity 25, curiosity 20, question 10, clickbait 20.

const VAGUE_WORDS = [
  'amazing', 'incredible', 'awesome', 'unbelievable', 'stuff', 'things',
  'very', 'just', 'really', 'literally',
];

const BANNED_PATTERNS = [
  /you won't believe/i,
  /shocking/i,
  /doctors hate/i,
  /one weird trick/i,
  /number \d+ will/i,
  /\bsecret\b/i,
  /mind-?blowing/i,
  /jaw-?dropping/i,
  /\binsane\b/i,
  /this one trick/i,
];

const QUESTION_WORDS = ['why', 'how', 'what', 'when', 'which', 'who'];
const CONTRAST_WORDS = ['but', 'without', 'instead', 'stop', 'vs', 'versus'];

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function scoreLength(len) {
  if (len < 20) return 10;
  if (len < 40) return 18;
  if (len <= 120) return 25;
  if (len <= 180) return 18;
  return 10;
}

function scoreClarity(text) {
  let score = 15;
  if (countWords(text) >= 6) score += 5;
  if (/\d/.test(text)) score += 5;
  const lower = text.toLowerCase();
  for (const word of VAGUE_WORDS) {
    if (new RegExp(`\\b${word}\\b`).test(lower)) score -= 5;
  }
  return Math.max(0, Math.min(25, score));
}

function scoreCuriosity(text) {
  const lower = text.toLowerCase();
  let score = 0;
  if (QUESTION_WORDS.some((w) => new RegExp(`\\b${w}\\b`).test(lower))) score += 8;
  if (/\d/.test(text)) score += 5;
  if (/\b(you|your)\b/.test(lower)) score += 4;
  if (CONTRAST_WORDS.some((w) => new RegExp(`\\b${w}\\b`).test(lower))) score += 3;
  return Math.min(20, score);
}

function scoreQuestion(text) {
  const trimmed = text.trim();
  if (trimmed.endsWith('?')) return 10;
  const first = trimmed.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
  if (QUESTION_WORDS.includes(first)) return 10;
  return 0;
}

function scoreClickbait(text) {
  let score = 20;
  for (const pattern of BANNED_PATTERNS) {
    if (pattern.test(text)) score -= 10;
  }
  const capsWords = (text.match(/\b[A-Z]{3,}\b/g) || []).length;
  if (capsWords >= 3 || text.includes('!!!')) score -= 5;
  return Math.max(0, score);
}

const FIXES = {
  length: 'Aim for 40-120 characters: cut filler words or add one concrete detail.',
  clarity: 'Replace vague words with a concrete number or a specific noun your reader recognises.',
  curiosity: 'Open with a question word (why / how / what) or add a surprising number.',
  question: 'End with a question your reader actually wants answered.',
  clickbait: 'Drop the clickbait phrase and say the real payoff plainly.',
};

function grade(score) {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs work';
  return 'Weak';
}

/**
 * Score a hook.
 * @param {string} hook
 * @returns {{ score: number, grade: string, breakdown: { length: number, clarity: number, curiosity: number, question: number, clickbait: number }, suggestion: string }}
 */
function scoreHook(hook) {
  if (typeof hook !== 'string') throw new TypeError('hook must be a string');
  const text = hook.trim();
  if (!text) {
    return {
      score: 0,
      grade: 'Weak',
      breakdown: { length: 0, clarity: 0, curiosity: 0, question: 0, clickbait: 0 },
      suggestion: 'Write a hook first: one sentence, 40-120 characters, naming a real problem.',
    };
  }

  const breakdown = {
    length: scoreLength(text.length),
    clarity: scoreClarity(text),
    curiosity: scoreCuriosity(text),
    question: scoreQuestion(text),
    clickbait: scoreClickbait(text),
  };
  const score = Math.max(0, Math.min(100,
    breakdown.length + breakdown.clarity + breakdown.curiosity +
    breakdown.question + breakdown.clickbait));

  // The fix targets the dimension that lost the most points. On a tie,
  // clickbait wins (it is the most damaging), then clarity, length,
  // curiosity, question.
  const maxima = { length: 25, clarity: 25, curiosity: 20, question: 10, clickbait: 20 };
  const tieOrder = ['clickbait', 'clarity', 'length', 'curiosity', 'question'];
  let weakest = tieOrder[0];
  let worstLoss = -1;
  for (const key of tieOrder) {
    const loss = maxima[key] - breakdown[key];
    if (loss > worstLoss) {
      worstLoss = loss;
      weakest = key;
    }
  }

  return { score, grade: grade(score), breakdown, suggestion: FIXES[weakest] };
}

module.exports = { scoreHook, grade };
