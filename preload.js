const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Playback & window controls
  play: () => ipcRenderer.send('prompter:play'),
  pause: () => ipcRenderer.send('prompter:pause'),
  reset: () => ipcRenderer.send('prompter:reset'),
  hide: () => ipcRenderer.send('prompter:hide'),
  show: () => ipcRenderer.send('prompter:show'),

  // Script & Settings updates
  updateScript: (content) => ipcRenderer.send('prompter:update-script', content),
  updateSettings: (settings) => ipcRenderer.send('prompter:update-settings', settings),

  // Mouse event tracking to pass-through clicks in Notch mode
  trackMouseEvents: (ignore) => ipcRenderer.send('trackMouseEvents', ignore),

  // Subscription methods to receive updates in renderer
  onPlay: (callback) => ipcRenderer.on('prompter:play', callback),
  onPause: (callback) => ipcRenderer.on('prompter:pause', callback),
  onReset: (callback) => ipcRenderer.on('prompter:reset', callback),
  onUpdateScript: (callback) => ipcRenderer.on('prompter:update-script', (event, value) => callback(value)),
  onUpdateSettings: (callback) => ipcRenderer.on('prompter:update-settings', (event, value) => callback(value)),
  onToggleHide: (callback) => ipcRenderer.on('prompter:toggle-hide', callback),

  // Initialize store fetching
  getStoreValue: (key) => ipcRenderer.invoke('store:get', key),
  setStoreValue: (key, value) => ipcRenderer.invoke('store:set', key, value),
});
