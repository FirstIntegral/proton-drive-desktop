import {
  app,
  BrowserWindow,
  dialog,
  Menu,
  nativeTheme,
  screen,
  session,
  shell,
  Tray,
  type BrowserWindowConstructorOptions,
  type WebContents,
} from 'electron';
import { join } from 'node:path';
import { handleDownloads } from './downloads.ts';
import { appMenu, trayMenu, type Actions } from './menus.ts';
import { browserUserAgent, destinationOf, HOME, isPermitted } from './policy.ts';
import { loadSettings, restoreBounds, saveSettings, type Settings } from './settings.ts';

const STATIC = join(import.meta.dirname, '..', 'static');
const ICON = join(STATIC, 'icon.png');
const OFFLINE_PAGE = join(STATIC, 'offline.html');
const ERR_ABORTED = -3;

const settingsFile = join(app.getPath('userData'), 'settings.json');
let settings: Settings;
let mainWindow: BrowserWindow | null = null;
let tray: Tray;
let quitting = false;

function windowOptions(): BrowserWindowConstructorOptions {
  return {
    title: 'Proton Drive (Unofficial)',
    icon: ICON,
    frame: !settings.frameless,
    autoHideMenuBar: true,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#16141c' : '#ffffff',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      // Chromium fetches spellcheck dictionaries from a Google server.
      spellcheck: false,
    },
  };
}

/** True when the URL stays in the app. Anything else goes to the system browser or is dropped. */
function staysInApp(url: string): boolean {
  const destination = destinationOf(url);
  if (destination === 'browser') void shell.openExternal(url);
  return destination === 'app';
}

function guard(contents: WebContents): void {
  contents.on('will-navigate', (event) => {
    if (staysInApp(event.url)) return;
    event.preventDefault();
    // A popup that opened blank and then left the app has nothing to show.
    if (['', 'about:blank'].includes(contents.getURL())) contents.close();
  });
  contents.on('will-redirect', (event) => {
    if (event.isMainFrame && !staysInApp(event.url)) event.preventDefault();
  });
  contents.setWindowOpenHandler(({ url }) =>
    url === 'about:blank' || staysInApp(url)
      ? { action: 'allow', overrideBrowserWindowOptions: windowOptions() }
      : { action: 'deny' },
  );
  contents.on('will-attach-webview', (event) => event.preventDefault());

  contents.on('did-fail-load', (_event, code, _description, url, isMainFrame) => {
    if (isMainFrame && code !== ERR_ABORTED && !url.startsWith('file:')) void contents.loadFile(OFFLINE_PAGE);
  });
  // Proton asks for confirmation while a transfer runs. Electron shows no dialog of its own.
  contents.on('will-prevent-unload', (event) => {
    const choice = dialog.showMessageBoxSync({
      type: 'question',
      message: 'Leave Proton Drive?',
      detail: 'Transfers or changes in progress may be lost.',
      buttons: ['Stay', 'Leave'],
      defaultId: 0,
      cancelId: 0,
    });
    if (choice === 1) event.preventDefault();
    else quitting = false;
  });
}

function createWindow(): BrowserWindow {
  const displays = screen.getAllDisplays().map((display) => display.workArea);
  const window = new BrowserWindow({
    ...windowOptions(),
    ...restoreBounds(settings.bounds, displays),
    minWidth: 480,
    minHeight: 400,
  });
  if (settings.maximized) window.maximize();

  window.on('close', (event) => {
    change({ bounds: window.getNormalBounds(), maximized: window.isMaximized() });
    if (settings.closeToTray && !quitting) {
      event.preventDefault();
      window.hide();
    }
  });
  window.on('closed', () => {
    mainWindow = null;
    refreshMenus();
  });
  window.on('show', refreshMenus);
  window.on('hide', refreshMenus);

  void window.loadURL(HOME).catch(() => {
    // `did-fail-load` shows the offline page.
  });
  return window;
}

function showWindow(): void {
  mainWindow ??= createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

const actions: Actions = {
  toggleWindow: () => (mainWindow?.isVisible() ? mainWindow.hide() : showWindow()),
  goHome: () => void mainWindow?.loadURL(HOME).catch(() => {}),
  goBack: () => mainWindow?.webContents.navigationHistory.goBack(),
  goForward: () => mainWindow?.webContents.navigationHistory.goForward(),
  change,
};

function change(update: Partial<Settings>): void {
  settings = { ...settings, ...update };
  saveSettings(settingsFile, settings);
  refreshMenus();
}

function refreshMenus(): void {
  Menu.setApplicationMenu(appMenu(settings, actions));
  tray.setContextMenu(trayMenu(mainWindow?.isVisible() ?? false, settings, actions));
}

function start(): void {
  settings = loadSettings(settingsFile);
  app.setAboutPanelOptions({
    applicationName: 'Proton Drive (Unofficial)',
    applicationVersion: app.getVersion(),
    copyright: 'Unofficial community wrapper. Not affiliated with Proton AG.',
    website: 'https://github.com/FirstIntegral/proton-drive-desktop',
    iconPath: ICON,
  });

  const { defaultSession } = session;
  defaultSession.setPermissionRequestHandler((_contents, permission, respond, details) =>
    respond(isPermitted(permission, details.requestingUrl)),
  );
  defaultSession.setPermissionCheckHandler((_contents, permission, origin) => isPermitted(permission, origin));
  handleDownloads(defaultSession, ICON);

  tray = new Tray(ICON);
  tray.setToolTip('Proton Drive (Unofficial)');
  tray.on('click', actions.toggleWindow);
  showWindow();
  refreshMenus();
}

if (app.requestSingleInstanceLock()) {
  app.userAgentFallback = browserUserAgent(app.userAgentFallback, app.getName());
  app.on('second-instance', showWindow);
  app.on('before-quit', () => (quitting = true));
  app.on('web-contents-created', (_event, contents) => guard(contents));
  void app.whenReady().then(start);
} else {
  app.quit();
}
