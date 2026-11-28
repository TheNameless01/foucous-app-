import { app, BrowserWindow, Menu, net, protocol } from 'electron';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

const APP_SCHEME = 'app';
const APP_HOST = 'focus';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;

// Must be called before app.whenReady() so Fetch API, Web Audio, and localStorage work on app://
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

let mainWindow: BrowserWindow | null = null;

function getRendererDir(): string {
  // Packaged: <app.asar>/build/renderer
  // Unpacked/local build: <projectRoot>/build/renderer
  const candidate = path.resolve(__dirname, '..', 'renderer');
  if (fs.existsSync(candidate)) {
    return candidate;
  }
  return path.resolve(app.getAppPath(), 'build', 'renderer');
}

function getAppIconPath(): string | undefined {
  const candidates = [
    path.resolve(process.resourcesPath, 'icon.ico'),
    path.resolve(app.getAppPath(), 'electron', 'icons', 'icon.ico'),
    path.resolve(__dirname, '..', '..', 'electron', 'icons', 'icon.ico'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function registerAppProtocol(): void {
  const rendererDir = getRendererDir();

  protocol.handle(APP_SCHEME, (request) => {
    try {
      const url = new URL(request.url);
      if (url.hostname !== APP_HOST) {
        return new Response('Forbidden', { status: 403 });
      }

      let pathname = decodeURIComponent(url.pathname);
      if (pathname === '/' || pathname === '') {
        pathname = '/index.html';
      }

      const relativePath = pathname.replace(/^\/+/, '');
      const resolvedPath = path.resolve(rendererDir, relativePath);

      // Guard against directory traversal outside rendererDir
      if (resolvedPath !== rendererDir && !resolvedPath.startsWith(rendererDir + path.sep)) {
        return new Response('Forbidden', { status: 403 });
      }

      if (!fs.existsSync(resolvedPath) || fs.statSync(resolvedPath).isDirectory()) {
        const fallback = path.join(rendererDir, 'index.html');
        return net.fetch(pathToFileURL(fallback).toString());
      }

      return net.fetch(pathToFileURL(resolvedPath).toString());
    } catch {
      return new Response('Not Found', { status: 404 });
    }
  });
}

function createMainWindow(): BrowserWindow {
  const iconPath = getAppIconPath();

  const win = new BrowserWindow({
    title: 'Focus',
    width: 1120,
    height: 740,
    minWidth: 420,
    minHeight: 560,
    show: false,
    backgroundColor: '#000000',
    darkTheme: true,
    autoHideMenuBar: true,
    ...(iconPath ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: !app.isPackaged,
    },
  });

  // Remove default application menu for a clean, distraction-free desktop window
  win.setMenuBarVisibility(false);

  // Clean startup: reveal window only once initial paint is ready
  win.once('ready-to-show', () => {
    win.show();
  });

  // Support desktop fullscreen shortcuts (F11 / Alt+Enter) without cluttering UI
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
      return;
    }

    if (input.key === 'Escape' && win.isFullScreen()) {
      // Allow Escape inside Settings dialog to close dialog first; only exit fullscreen if needed
      // Renderer still receives Escape unless prevented here
    }
  });

  // Restrict navigation strictly to our local app origin
  win.webContents.on('will-navigate', (event, targetUrl) => {
    const devUrl = process.env.ELECTRON_RENDERER_URL;
    if (devUrl && targetUrl.startsWith(devUrl)) {
      return;
    }
    if (!targetUrl.startsWith(APP_ORIGIN)) {
      event.preventDefault();
    }
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const devUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devUrl) {
    void win.loadURL(devUrl);
  } else {
    void win.loadURL(`${APP_ORIGIN}/index.html`);
  }

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  return win;
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.still.focus');
    Menu.setApplicationMenu(null);
    registerAppProtocol();
    mainWindow = createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
