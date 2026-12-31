// The few things the page may ask of the computer
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', {
  save: (name, data) => ipcRenderer.invoke('save', String(name), data),
  write: (p, data) => ipcRenderer.invoke('write', String(p), data),
  open: () => ipcRenderer.invoke('open'),
  pick: name => ipcRenderer.invoke('pick', String(name)),
  update: (what, on) => ipcRenderer.send('update', String(what), !!on),
  onupdate: f => { ipcRenderer.on('update', (_, x) => f(x)); },
  ai: (op, a) => ipcRenderer.invoke('ai', String(op), a),
  onai: f => { ipcRenderer.on('ai', (_, x) => f(x)); },
  onclosing: f => { ipcRenderer.on('closing', () => f()); },
  bye: x => ipcRenderer.send('bye', String(x)),
  ready: () => ipcRenderer.invoke('ready'),
  bar: (dark, dim) => ipcRenderer.send('bar', !!dark, !!dim),
  onopen: f => { ipcRenderer.on('open', (_, x) => f(x)); }
});
