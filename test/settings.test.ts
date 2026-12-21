import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadSettings, parseSettings, restoreBounds, saveSettings } from '../src/settings.ts';

const defaults = { bounds: null, maximized: false, closeToTray: false, frameless: false };
const screen = { x: 0, y: 0, width: 1920, height: 1080 };

test('settings survive a save and a load, and a damaged or missing file gives defaults', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'pdd-'));
  t.after(() => rmSync(directory, { recursive: true }));
  const file = join(directory, 'settings.json');
  assert.deepEqual(loadSettings(file), defaults);

  const saved = { bounds: { x: 10, y: 20, width: 900, height: 700 }, maximized: true, closeToTray: true, frameless: true };
  saveSettings(file, saved);
  assert.deepEqual(loadSettings(file), saved);

  writeFileSync(file, '{"bounds":');
  assert.deepEqual(loadSettings(file), defaults);
});

test('fields with the wrong type fall back to defaults', () => {
  assert.deepEqual(parseSettings('null'), defaults);
  assert.deepEqual(parseSettings('{"bounds":{"x":1,"y":1,"width":"wide","height":5},"closeToTray":"yes"}'), defaults);
  assert.equal(parseSettings('{"bounds":{"x":0,"y":0,"width":0,"height":5}}').bounds, null);
});

test('a position off every display is dropped and the size kept', () => {
  const onScreen = { x: 100, y: 100, width: 800, height: 600 };
  assert.deepEqual(restoreBounds(onScreen, [screen]), onScreen);
  assert.deepEqual(restoreBounds({ ...onScreen, x: 2500 }, [screen]), { width: 800, height: 600 });
  assert.deepEqual(restoreBounds({ ...onScreen, x: 2500 }, [screen, { ...screen, x: 1920 }]), { ...onScreen, x: 2500 });
  assert.deepEqual(restoreBounds(null, [screen]), { width: 1280, height: 800 });
});
