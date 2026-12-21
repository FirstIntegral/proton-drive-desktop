import { basename, join, parse } from 'node:path';

/** A path in `directory` for `filename`, numbered like a browser does when the name is taken. */
export function freePath(directory: string, filename: string, isTaken: (path: string) => boolean): string {
  const safe = basename(filename);
  const { name, ext } = parse(['', '.', '..'].includes(safe) ? 'download' : safe);
  let path = join(directory, name + ext);
  for (let n = 1; isTaken(path); n++) path = join(directory, `${name} (${n})${ext}`);
  return path;
}
