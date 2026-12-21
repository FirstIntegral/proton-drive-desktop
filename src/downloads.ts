import { app, Notification, shell, type Session } from 'electron';
import { existsSync, mkdirSync } from 'node:fs';
import { freePath } from './paths.ts';

export function handleDownloads(session: Session, icon: string): void {
  const active = new Set<string>();
  const notifications = new Set<Notification>();

  const notify = (title: string, body: string, onClick?: () => void) => {
    const notification = new Notification({ title, body, icon });
    // Held until dismissed, so that garbage collection cannot drop the click handler.
    notifications.add(notification);
    notification.on('close', () => notifications.delete(notification));
    if (onClick) notification.on('click', onClick);
    notification.show();
  };

  session.on('will-download', (_event, item) => {
    const directory = app.getPath('downloads');
    mkdirSync(directory, { recursive: true });
    const path = freePath(directory, item.getFilename(), (p) => active.has(p) || existsSync(p));
    const name = path.slice(directory.length + 1);
    active.add(path);
    item.setSavePath(path);

    item.once('done', (_done, state) => {
      active.delete(path);
      if (state === 'completed') notify('Download finished', name, () => shell.showItemInFolder(path));
      else if (state === 'interrupted') notify('Download failed', name);
    });
  });
}
