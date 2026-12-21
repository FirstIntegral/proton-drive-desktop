export const HOME = 'https://drive.proton.me/';

const APP_ORIGINS = new Set(['https://drive.proton.me', 'https://account.proton.me']);
const BROWSER_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/** Where a URL may open: in this app, in the system browser, or nowhere. */
export type Destination = 'app' | 'browser' | 'blocked';

export function destinationOf(rawUrl: string): Destination {
  if (!URL.canParse(rawUrl)) return 'blocked';
  // For blob: URLs, `origin` is the origin of the page that made the blob.
  const { origin, protocol } = new URL(rawUrl);
  if (APP_ORIGINS.has(origin)) return 'app';
  return BROWSER_PROTOCOLS.has(protocol) ? 'browser' : 'blocked';
}

const PERMISSIONS = new Set(['clipboard-sanitized-write', 'fileSystem', 'fullscreen', 'notifications']);

export function isPermitted(permission: string, requestingUrl: string): boolean {
  return PERMISSIONS.has(permission) && destinationOf(requestingUrl) === 'app';
}

/**
 * Drops the Electron and app tokens. Proton's web client tests the user agent for "electron" and, on a match,
 * behaves as if it runs inside Proton's own desktop app.
 */
export function browserUserAgent(userAgent: string, appName: string): string {
  return userAgent
    .split(' ')
    .filter((token) => !token.startsWith('Electron/') && !token.startsWith(`${appName}/`))
    .join(' ');
}
