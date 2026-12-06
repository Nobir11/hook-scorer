#!/usr/bin/env node
'use strict';

// CLI: hook-scorer --text "..." | echo "..." | hook-scorer [--json]

const { scoreHook } = require('../src/index.js');

function usage() {
  return [
    'Usage: hook-scorer [--text "..." | stdin] [--json]',
    '',
    'Options:',
    '  --text "..."   The hook to score (otherwise reads stdin).',
    '  --json         Print the full result as JSON.',
    '  --help         Show this help.',
  ].join('\n');
}

function parseArgs(argv) {
  const opts = { text: undefined, json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--text') {
      opts.text = argv[++i];
    } else if (arg.startsWith('--text=')) {
      opts.text = arg.slice('--text='.length);
    } else if (arg.startsWith('--')) {
      console.error(`Unknown option: ${arg}\n${usage()}`);
      process.exit(2);
    } else {
      opts.text = opts.text ? opts.text + ' ' + arg : arg;
    }
  }
  return opts;
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let hook = opts.text;
  if (hook === undefined && !process.stdin.isTTY) {
    hook = await readStdin();
  }
  if (hook === undefined || hook.trim() === '') {
    console.error('No hook given. Pass --text "..." or pipe text on stdin.\n' + usage());
    process.exit(2);
  }

  const result = scoreHook(hook);
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const b = result.breakdown;
    console.log(`Score: ${result.score}/100 — ${result.grade}`);
    console.log('');
    console.log(`  Length     ${b.length}/25`);
    console.log(`  Clarity    ${b.clarity}/25`);
    console.log(`  Curiosity  ${b.curiosity}/20`);
    console.log(`  Question   ${b.question}/10`);
    console.log(`  Clickbait  ${b.clickbait}/20  (higher = cleaner)`);
    console.log('');
    console.log(`Fix: ${result.suggestion}`);
  }
}

main();
