import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

test('offline HTML contains every script and style without external references', () => {
  execFileSync('python3', ['scripts/build-offline.py']);
  const html = readFileSync('dist/Futbol-Real.html', 'utf8');
  assert.match(html, /function startMatch\(/);
  assert.match(html, /function createSeason\(/);
  assert.match(html, /function advanceMatch\(/);
  assert.doesNotMatch(html, /<script[^>]*src=|<link[^>]*href=|^import |^export /m);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  execFileSync('node', ['--check', '-'], { input: script });
});
