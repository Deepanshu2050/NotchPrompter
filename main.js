const { app, BrowserWindow, ipcMain, globalShortcut, screen } = require('electron');
const path = require('path');
const store = require('./store');

let controlWindow;
let notchWindow;

const isDev = process.env.NODE_ENV !== 'production' && !app.isPackaged;

function createWindows() {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize;

  // Retrieve settings to check mode
  const settings = store.get('settings');
  const isNotchMode = settings.notchMode;
  
  // Dimensions and Y-offset logic as specified
  const notchWidth = isNotchMode ? 420 : 400;
  const notchHeight = isNotchMode ? 38 : 80;
  const notchY = isNotchMode ? 0 : 8;

  // 1. NOTCH WINDOW
  notchWindow = new BrowserWindow({
    width: notchWidth,
    height: notchHeight,
    x: Math.floor(screenWidth / 2 - notchWidth / 2),
    y: notchY,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    type: 'panel',
    visibleOnAllWorkspaces: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  notchWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  notchWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Start ignoring mouse events for presentation mode
  notchWindow.setIgnoreMouseEvents(true, { forward: true });

  // 2. CONTROL WINDOW
  controlWindow = new BrowserWindow({
    width: 600,
    height: 700,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    titleBarStyle: 'hiddenInset',
    frame: true,
    transparent: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  // In production, load the built HTML files. 
  // In dev, load localhost paths for Vite multi-page.
  if (isDev) {
    notchWindow.loadURL('http://localhost:5173/src/notch/index.html');
    controlWindow.loadURL('http://localhost:5173/src/control/index.html');
    // Open DevTools occasionally debugging
    controlWindow.webContents.openDevTools();
  } else {
    notchWindow.loadFile(path.join(__dirname, 'dist', 'src', 'notch', 'index.html'));
    controlWindow.loadFile(path.join(__dirname, 'dist', 'src', 'control', 'index.html'));
  }

  controlWindow.webContents.on('console-message', (event, level, msg) => {
    console.log('[Control]', msg);
  });
  notchWindow.webContents.on('console-message', (event, level, msg) => {
    console.log('[Notch]', msg);
  });
  
  // Handle Control Window Closed
  controlWindow.on('closed', () => {
    app.quit();
  });
}

// Ensure single instance
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('ready', () => {
    createWindows();

    // Register Global Shortcuts
    globalShortcut.register('CommandOrControl+Shift+P', () => {
      // Toggle Play/Pause - send event to control window to let it manage state
      // For simplicity, we directly send to notch and notify control
      notchWindow.webContents.send('prompter:toggle-play');
      controlWindow.webContents.send('prompter:toggle-play');
    });
    globalShortcut.register('CommandOrControl+Shift+R', () => {
      notchWindow.webContents.send('prompter:reset');
      controlWindow.webContents.send('prompter:reset');
    });
    globalShortcut.register('CommandOrControl+Shift+H', () => {
      if (notchWindow.isVisible()) {
        notchWindow.hide();
        controlWindow.webContents.send('prompter:toggle-hide', true);
      } else {
        notchWindow.show();
        controlWindow.webContents.send('prompter:toggle-hide', false);
      }
    });

    // IPC Handlers: Store
    ipcMain.handle('store:get', (event, key) => store.get(key));
    ipcMain.handle('store:set', (event, key, value) => {
      store.set(key, value);
      
      // Update sizes dynamically based on Notch vs Pill mode toggle
      if (key === 'settings' && notchWindow) {
        const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize;
        const nWidth = value.notchMode ? 420 : 400;
        const nHeight = value.notchMode ? 38 : 80;
        const nY = value.notchMode ? 0 : 8;
        
        notchWindow.setBounds({
          width: nWidth,
          height: nHeight,
          x: Math.floor(screenWidth / 2 - nWidth / 2),
          y: nY
        });
      }
    });

    // IPC Handlers: Mouse tracking pass-through
    ipcMain.on('trackMouseEvents', (event, ignore) => {
      if (notchWindow) {
        notchWindow.setIgnoreMouseEvents(ignore, { forward: true });
      }
    });

    // IPC Bridges (Control -> Notch)
    const bridgeChannels = [
      'prompter:play',
      'prompter:pause',
      'prompter:reset',
      'prompter:update-script',
      'prompter:update-settings'
    ];

    bridgeChannels.forEach(channel => {
      ipcMain.on(channel, (event, payload) => {
        if (notchWindow) {
          notchWindow.webContents.send(channel, payload);
        }
      });
    });

    ipcMain.on('prompter:hide', () => notchWindow && notchWindow.hide());
    ipcMain.on('prompter:show', () => notchWindow && notchWindow.show());
  });
}

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
