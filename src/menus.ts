import { Menu, shell, type MenuItemConstructorOptions } from 'electron';
import type { Settings } from './settings.ts';

const PROJECT_URL = 'https://github.com/FirstIntegral/proton-drive-desktop';

export interface Actions {
  toggleWindow(): void;
  goHome(): void;
  goBack(): void;
  goForward(): void;
  change(update: Partial<Settings>): void;
}

function settingItems(settings: Settings, actions: Actions): MenuItemConstructorOptions[] {
  return [
    {
      label: 'Close to tray',
      type: 'checkbox',
      checked: settings.closeToTray,
      click: () => actions.change({ closeToTray: !settings.closeToTray }),
    },
    {
      label: 'Hide titlebar (after restart)',
      type: 'checkbox',
      checked: settings.frameless,
      click: () => actions.change({ frameless: !settings.frameless }),
    },
  ];
}

export function trayMenu(windowVisible: boolean, settings: Settings, actions: Actions): Menu {
  return Menu.buildFromTemplate([
    { label: windowVisible ? 'Hide' : 'Show', click: actions.toggleWindow },
    { type: 'separator' },
    ...settingItems(settings, actions),
    { type: 'separator' },
    { role: 'quit', label: 'Quit' },
  ]);
}

export function appMenu(settings: Settings, actions: Actions): Menu {
  return Menu.buildFromTemplate([
    {
      label: 'File',
      submenu: [
        ...settingItems(settings, actions),
        { type: 'separator' },
        { role: 'close', accelerator: 'Ctrl+W' },
        { role: 'quit', label: 'Quit', accelerator: 'Ctrl+Q' },
      ],
    },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        // Ctrl+Plus needs Shift on most layouts. Browsers also accept the bare key.
        { role: 'zoomIn', accelerator: 'Ctrl+=', visible: false, acceleratorWorksWhenHidden: true },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Go',
      submenu: [
        { label: 'Back', accelerator: 'Alt+Left', click: actions.goBack },
        { label: 'Forward', accelerator: 'Alt+Right', click: actions.goForward },
        { label: 'Home', accelerator: 'Alt+Home', click: actions.goHome },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Project page', click: () => void shell.openExternal(PROJECT_URL) },
        { role: 'about' },
      ],
    },
  ]);
}
