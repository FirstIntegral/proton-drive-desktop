import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freePath } from '../src/paths.ts';

test('a taken name gets the next free number', () => {
  const taken = new Set(['/d/a.txt', '/d/a (1).txt']);
  const isTaken = (path: string) => taken.has(path);
  assert.equal(freePath('/d', 'a.txt', isTaken), '/d/a (2).txt');
  assert.equal(freePath('/d', 'b.txt', isTaken), '/d/b.txt');
});

test('a filename cannot leave the download directory', () => {
  const free = () => false;
  assert.equal(freePath('/d', '../../etc/passwd', free), '/d/passwd');
  assert.equal(freePath('/d', '..', free), '/d/download');
  assert.equal(freePath('/d', '', free), '/d/download');
});
