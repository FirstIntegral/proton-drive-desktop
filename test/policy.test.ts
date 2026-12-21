import assert from 'node:assert/strict';
import { test } from 'node:test';
import { browserUserAgent, destinationOf, isPermitted } from '../src/policy.ts';

const cases = {
  app: [
    'https://drive.proton.me/',
    'https://drive.proton.me/u/0/',
    'https://account.proton.me/authorize?app=proton-drive',
    'https://drive.proton.me:443/',
    'blob:https://drive.proton.me/0b9d',
  ],
  browser: [
    'https://proton.me/support',
    'https://mail.proton.me/',
    'http://drive.proton.me/',
    'https://drive.proton.me:8443/',
    'https://drive.proton.me.example.com/',
    'https://drive.proton.me@example.com/',
    'https://example.com/https://drive.proton.me/',
    'mailto:someone@example.com',
  ],
  blocked: [
    '',
    'not a url',
    'javascript:alert(1)',
    'data:text/html,hi',
    'file:///etc/passwd',
    'blob:https://example.com/0b9d',
    'smb://example.com/share',
    'vscode://file/etc/passwd',
  ],
};

for (const [destination, urls] of Object.entries(cases)) {
  for (const url of urls) {
    test(`${destination}: ${JSON.stringify(url)}`, () => assert.equal(destinationOf(url), destination));
  }
}

test('permissions need both a listed name and an app origin', () => {
  assert.equal(isPermitted('notifications', 'https://drive.proton.me/'), true);
  assert.equal(isPermitted('notifications', 'https://example.com/'), false);
  assert.equal(isPermitted('media', 'https://drive.proton.me/'), false);
  assert.equal(isPermitted('clipboard-read', 'https://drive.proton.me/'), false);
});

test('the user agent loses only the Electron and app tokens', () => {
  const chrome = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko)';
  assert.equal(
    browserUserAgent(`${chrome} proton-drive-desktop/0.1.0 Chrome/150.0.0.0 Electron/44.0.0 Safari/537.36`, 'proton-drive-desktop'),
    `${chrome} Chrome/150.0.0.0 Safari/537.36`,
  );
});
