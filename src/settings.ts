import { readFileSync, renameSync, writeFileSync } from 'node:fs';

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Settings {
  bounds: Bounds | null;
  maximized: boolean;
  closeToTray: boolean;
  frameless: boolean;
}

const DEFAULT_SIZE = { width: 1280, height: 800 };

function parseBounds(value: unknown): Bounds | null {
  const { x, y, width, height } = (value ?? {}) as Record<string, unknown>;
  const valid = [x, y, width, height].every(Number.isInteger) && Number(width) > 0 && Number(height) > 0;
  return valid ? ({ x, y, width, height } as Bounds) : null;
}

export function parseSettings(json: string): Settings {
  let raw: Record<string, unknown> = {};
  try {
    raw = JSON.parse(json) ?? {};
  } catch {
    // A damaged file means defaults, not a failed start.
  }
  return {
    bounds: parseBounds(raw.bounds),
    maximized: raw.maximized === true,
    closeToTray: raw.closeToTray === true,
    frameless: raw.frameless === true,
  };
}

export function loadSettings(file: string): Settings {
  try {
    return parseSettings(readFileSync(file, 'utf8'));
  } catch {
    return parseSettings('{}');
  }
}

export function saveSettings(file: string, settings: Settings): void {
  const temporary = `${file}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(settings, null, 2)}\n`, { mode: 0o600 });
  renameSync(temporary, file);
}

/** Saved bounds, or the size alone when that position is no longer on any display. */
export function restoreBounds(saved: Bounds | null, displays: Bounds[]): Partial<Bounds> {
  if (!saved) return DEFAULT_SIZE;
  const { x, y, width, height } = saved;
  const visible = displays.some(
    (d) => x < d.x + d.width && x + width > d.x && y >= d.y && y < d.y + d.height,
  );
  return visible ? saved : { width, height };
}
