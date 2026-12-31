// Desktop shell: serves the app folder through a private scheme, so nothing needs the internet
const { app, BrowserWindow, protocol, net, shell, session, dialog, ipcMain, Menu, safeStorage } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
protocol.registerSchemesAsPrivileged([{ scheme: 'studio', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const root = path.join(__dirname, 'app'), MAX = 200e6;
let win = null, pending = null;
// Files the person chose in a dialog or opened with the program; only these may be written without asking again
const allowed = new Set();
const isProject = p => /\.(sciscene|simplifig|scifig|json)$/i.test(p);
const OPEN = ['sciscene', 'simplifig', 'scifig', 'json', 'svg', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'geojson', 'kml', 'kmz', 'gpx', 'csv', 'zip', 'tif', 'tiff', 'tsv', 'drawio', 'dio', 'xml', 'vsdx', 'pptx', 'pdf', 'ai', 'xlsx', 'mmd', 'mol', 'sdf', 'smi', 'bmp', 'avif'];
// Projects made under the program's earlier names move along, once. The old copies stay where they are
try {
  const now = app.getPath('userData'), has = d => fs.existsSync(path.join(d, 'IndexedDB'));
  if (app.getName() === 'SciScene' && !has(now) && !fs.existsSync(path.join(now, 'moved'))) {
    const was = ['Simplifig', 'Scientific Illustration Studio'].map(n => path.join(app.getPath('appData'), n)).find(has);
    if (was) {
      // keys.json can only be read with the secret in Local State, so the two go together
      for (const d of ['IndexedDB', 'Local Storage', 'Local State', 'keys.json']) if (fs.existsSync(path.join(was, d))) fs.cpSync(path.join(was, d), path.join(now, d), { recursive: true, filter: f => path.basename(f) !== 'LOCK' });
      fs.writeFileSync(path.join(now, 'moved'), path.basename(was));
    }
  }
} catch (e) { console.error(e.message); }
const openable = p => { try { if (isProject(p)) return read(p); if (!OPEN.includes(path.extname(p).slice(1).toLowerCase()) || fs.statSync(p).size > MAX) return null; return { name: path.basename(p), data: fs.readFileSync(p) }; } catch { return null; } };
const read = p => { try { if (!isProject(p) || fs.statSync(p).size > MAX) return null; allowed.add(path.resolve(p)); app.addRecentDocument(p); return { path: path.resolve(p), name: path.basename(p), text: fs.readFileSync(p, 'utf8') }; } catch { return null; } };
const fromArgs = a => a.slice(1).find(x => !x.startsWith('-') && isProject(x) && fs.existsSync(x));
const ours = e => win && e.sender === win.webContents && e.senderFrame === win.webContents.mainFrame && e.senderFrame.url.startsWith('studio://app/');
// Written beside the file first, so that a failure cannot spoil the old one
const write = (p, b) => { const t = p + '.part'; try { fs.writeFileSync(t, Buffer.from(b)); fs.renameSync(t, p); } catch (e) { fs.rmSync(t, { force: true }); throw e; } };
const KIND = { png: 'PNG', tif: 'TIFF', jpg: 'JPEG', svg: 'SVG', pdf: 'PDF', pptx: 'PowerPoint', gif: 'GIF', webm: 'Video', mp4: 'Video', zip: 'ZIP', sciscene: 'SciScene project' };

// New versions come from the Releases page of the project. The installed Windows program and the AppImage renew themselves;
// the other packages only say that there is one
function updates() {
  const page = 'https://github.com/water-knowledge/sciscene/releases/latest', tell = u => win?.webContents.send('update', u);
  const own = process.platform === 'win32' ? fs.existsSync(path.join(path.dirname(process.execPath), 'Uninstall.exe')) : process.platform === 'linux' && !!process.env.APPIMAGE;
  let up = null, timer = null, v = '', busy = false, ready = false;
  const get = () => {
    if (up || !app.isPackaged) return up;
    up = require('./updater.js').autoUpdater; up.logger = null; up.autoDownload = own; up.autoInstallOnAppQuit = own;
    up.on('update-available', i => { v = i.version; tell({ s: own ? 'load' : 'found', v }); });
    up.on('update-not-available', () => tell({ s: 'none' }));
    up.on('download-progress', p => tell({ s: 'load', v, p: Math.round(p.percent) }));
    up.on('update-downloaded', () => { ready = true; tell({ s: 'ready', v }); });
    // no release yet, or a release without files for this system, is not a fault of the connection
    up.on('error', e => tell({ s: /\b(404|406)\b|No published versions|Cannot find latest|ERR_UPDATER/i.test(String(e?.message) + e?.code) ? 'empty' : 'error' }));
    return up;
  };
  const check = async () => { if (busy) return; if (ready) return tell({ s: 'ready', v }); busy = true; try { if (get()) await get().checkForUpdates(); else tell({ s: 'none' }); } catch { /* told by the error event */ } busy = false; };
  ipcMain.on('update', (e, what, on) => {
    if (!ours(e)) return;
    if (what === 'check') check();
    else if (what === 'page') shell.openExternal(page);
    else if (what === 'install' && ready) leave(() => { bye = true; up.quitAndInstall(true, true); });
    else if (what === 'auto') { clearInterval(timer); timer = null; if (on) { setTimeout(check, 6000); timer = setInterval(check, 6 * 3600e3); } }
  });
}

// Language models: requests go from here, so that keys stay out of the page. A key is stored encrypted and is sent only to its own service
const HOST = { gemini: 'generativelanguage.googleapis.com', groq: 'api.groq.com', openrouter: 'openrouter.ai', openai: 'api.openai.com', claude: 'api.anthropic.com', deepseek: 'api.deepseek.com', mistral: 'api.mistral.ai', xai: 'api.x.ai' };
const SITES = ['t.me', 'www.instagram.com', 'github.com', 'ollama.com', 'lmstudio.ai', 'aistudio.google.com', 'console.groq.com', 'openrouter.ai', 'platform.openai.com', 'console.anthropic.com', 'platform.deepseek.com', 'console.mistral.ai', 'console.x.ai'];
const visit = x => { try { const u = new URL(String(x)); if (u.protocol === 'https:' && SITES.includes(u.hostname)) shell.openExternal(u.href); } catch { /* not an address */ } };
function models() {
  const file = path.join(app.getPath('userData'), 'keys.json'), load = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; } }, open = new Map();
  const home = h => ['localhost', '127.0.0.1', '[::1]'].includes(h), near = h => home(h) || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)[\d.]+$/.test(h);
  ipcMain.handle('ai', async (e, op, a = {}) => {
    if (!ours(e)) return { err: 'no' };
    const who = String(a.who || '').replace(/[^a-z]/g, ''), keep = k => fs.writeFileSync(file, JSON.stringify(k), { mode: 0o600 });
    if (who && !HOST[who] && !['ollama', 'lmstudio', 'local', 'custom'].includes(who)) return { err: 'no' };
    if (op === 'has') return { has: !!load()[who] };
    if (op === 'forget') { const k = load(); delete k[who]; keep(k); return {}; }
    if (op === 'site') { visit(a.url); return {}; }
    if (op === 'stop') { open.get(a.id)?.abort('stop'); return {}; }
    if (op === 'key') {
      if (!who || !safeStorage.isEncryptionAvailable()) return { err: 'safe' };
      const k = load(); k[who] = { k: safeStorage.encryptString(String(a.key).trim()).toString('base64'), h: HOST[who] || null }; keep(k); return {};
    }
    if (op !== 'call') return { err: 'no' };
    let u; try { u = new URL(String(a.url)); } catch { return { err: 'net' }; }
    const local = near(u.hostname);
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return { err: 'net' };
    if (!who || HOST[who] && u.hostname !== HOST[who]) return { err: 'no' };
    // a key never leaves this computer over a connection that is not encrypted
    if (load()[who] && u.protocol !== 'https:' && !home(u.hostname) && !['ollama', 'lmstudio', 'local'].includes(who)) return { err: 'net' };
    const headers = { 'Content-Type': 'application/json' }, all = load(), rec = all[who];
    if (rec && !['ollama', 'lmstudio', 'local'].includes(who)) {
      // an own service: the key belongs to the first address it was used with
      if (!rec.h) { rec.h = u.hostname; keep(all); }
      if (rec.h !== u.hostname) return { err: 'key' };
      let k; try { k = safeStorage.decryptString(Buffer.from(rec.k, 'base64')); } catch { return { err: 'key' }; }
      if (who === 'claude') { headers['x-api-key'] = k; headers['anthropic-version'] = '2023-06-01'; } else headers.Authorization = 'Bearer ' + k;
    } else if (HOST[who]) return { err: 'key' };
    const ac = new AbortController(), t = a.ms ? setTimeout(() => ac.abort('time'), Math.min(a.ms, 9e5)) : null; open.set(a.id, ac);
    try {
      const r = await net.fetch(u.href, { method: a.body ? 'POST' : 'GET', headers, body: a.body || undefined, signal: ac.signal, redirect: 'error' });
      if (!a.flow || !r.ok) return { status: r.status, text: (await r.text()).slice(0, 4e6) };
      const td = new TextDecoder(); let b = '';
      for await (const c of r.body) { b += td.decode(c, { stream: true }); const l = b.split('\n'); b = l.pop(); for (const line of l) if (line.trim()) e.sender.send('ai', { id: a.id, line }); }
      if (b.trim()) e.sender.send('ai', { id: a.id, line: b });
      return { status: r.status };
    } catch { return { err: ac.signal.aborted ? String(ac.signal.reason) : 'net' }; } finally { clearTimeout(t); open.delete(a.id); }
  });
}

// The page is asked before the window closes; a page that does not answer cannot keep it open
let bye = false, then = null, slow;
function leave(f) { then = f; clearTimeout(slow); slow = setTimeout(() => { const g = then; then = null; g?.(); }, 4000); win.webContents.send('closing'); }
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_, argv) => { if (!win) return; if (win.isMinimized()) win.restore(); win.focus(); const p = fromArgs(argv), f = p && read(p); if (f) win.webContents.send('open', f); });
  app.on('open-file', (e, p) => { e.preventDefault(); if (win) { const f = read(p); if (f) win.webContents.send('open', f); } else pending = p; });
  app.whenReady().then(() => {
    protocol.handle('studio', r => {
      let p; try { p = path.normalize(path.join(root, decodeURIComponent(new URL(r.url).pathname))); } catch { return new Response('', { status: 400 }); }
      if (!p.startsWith(root + path.sep)) return new Response('', { status: 403 });
      return net.fetch(pathToFileURL(p).toString());
    });
    const may = ['fullscreen', 'clipboard-sanitized-write', 'local-fonts'];
    session.defaultSession.setPermissionRequestHandler((_, perm, ok) => ok(may.includes(perm)));
    session.defaultSession.setPermissionCheckHandler((_, perm, from) => may.includes(perm) && String(from).startsWith('studio://app'));
    ipcMain.handle('save', async (e, name, data) => {
      if (!ours(e)) return null;
      const ext = path.extname(name).slice(1).toLowerCase(), r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), path.basename(name)), filters: ext ? [{ name: KIND[ext] || ext.toUpperCase(), extensions: [ext] }] : [] });
      if (r.canceled || !r.filePath) return null;
      try { write(r.filePath, data); } catch { return { err: 'write' }; }
      if (isProject(r.filePath)) { allowed.add(path.resolve(r.filePath)); app.addRecentDocument(r.filePath); }
      return r.filePath;
    });
    ipcMain.handle('write', (e, p, data) => { if (!ours(e) || !allowed.has(path.resolve(String(p)))) return false; const q = path.resolve(p); try { write(q, data); return true; } catch { return false; } finally { if (!isProject(q)) allowed.delete(q); } });
    ipcMain.handle('open', async e => { if (!ours(e)) return null; const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'All files that can be opened', extensions: OPEN }, { name: 'SciScene project', extensions: ['sciscene', 'simplifig', 'scifig', 'json'] }] }); return r.canceled ? null : openable(r.filePaths[0]); });
    // Save as: one dialog for every format; the page writes what the ending asks for
    ipcMain.handle('pick', async (e, name) => { if (!ours(e)) return null; const L = [['sciscene', 'SciScene project'], ['png', 'PNG picture'], ['svg', 'SVG'], ['pdf', 'PDF'], ['pptx', 'PowerPoint'], ['tif', 'TIFF'], ['jpg', 'JPG picture'], ['gif', 'Animated GIF'], ['drawio', 'draw.io diagram'], ['webp', 'WebP picture'], ['eps', 'EPS']], r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), path.basename(name) + '.sciscene'), filters: L.map(([x, n]) => ({ name: n, extensions: [x] })) }); if (r.canceled || !r.filePath) return null; allowed.add(path.resolve(r.filePath)); return r.filePath; });
    ipcMain.on('bye', (e, x) => { if (!ours(e)) return; clearTimeout(slow); if (x === 'wait') return; const f = then; then = null; if (x === 'yes') f?.(); });
    ipcMain.handle('ready', e => { if (!ours(e)) return null; const p = pending || fromArgs(process.argv); pending = null; return p ? read(p) : null; });
    // dim: a dialog is open, and the buttons get the colour that lies under its shade
    ipcMain.on('bar', (e, dark, dim) => { if (!ours(e)) return; win.setBackgroundColor(dark ? '#22252a' : '#f5f6f8'); if (process.platform !== 'darwin') try { win.setTitleBarOverlay({ color: dim ? (dark ? '#14181d' : '#696b6f') : dark ? '#22252a' : '#f5f6f8', symbolColor: dim ? (dark ? '#65686c' : '#111519') : dark ? '#eceef1' : '#1b1f25', height: 39 }); } catch {} });
    updates();
    models();
    if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { label: 'Edit', submenu: [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] }, { role: 'windowMenu' }])); else Menu.setApplicationMenu(null);
    win = new BrowserWindow({ width: 1440, height: 900, minWidth: 940, minHeight: 620, show: false, backgroundColor: '#f5f6f8', title: 'SciScene', icon: path.join(__dirname, 'icon.png'), titleBarStyle: 'hidden', ...(process.platform === 'darwin' ? { trafficLightPosition: { x: 12, y: 12 } } : { titleBarOverlay: { color: '#f5f6f8', symbolColor: '#1b1f25', height: 39 } }), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true } });
    win.once('ready-to-show', () => { win.maximize(); win.show(); });
    win.webContents.setWindowOpenHandler(({ url }) => { visit(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('studio://app/')) e.preventDefault(); });
    win.on('close', e => { if (bye || !win || win.webContents.isCrashed()) return; e.preventDefault(); leave(() => { bye = true; win?.close(); }); });
    win.on('query-session-end', () => { bye = true; });
    win.on('closed', () => { win = null; });
    win.loadURL('studio://app/index.html');
  });
  app.on('window-all-closed', () => app.quit());
}
