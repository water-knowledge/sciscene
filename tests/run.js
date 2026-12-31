// npm test: opens the program in a hidden window and runs tests/checks.js inside it. Exit code 1 when something fails
const { app, BrowserWindow, protocol, net } = require('electron'), path = require('path'), fs = require('fs'), os = require('os'), { pathToFileURL } = require('url');
const root = [path.join(__dirname, '..', 'app'), path.join(__dirname, '..', '..', 'app')].find(fs.existsSync);
protocol.registerSchemesAsPrivileged([{ scheme: 'studio', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'sciscene-test-')));
app.whenReady().then(async () => {
  protocol.handle('studio', r => net.fetch(pathToFileURL(path.join(root, decodeURIComponent(new URL(r.url).pathname))).toString()));
  const win = new BrowserWindow({ show: false, width: 1400, height: 900, webPreferences: { contextIsolation: true, sandbox: true } }), bad = [];
  let now = ''; /* the first checks provoke refusals on purpose */
  win.webContents.on('console-message', e => { if (e.level === 'error') { if (!/^(markup|project|page):/.test(now) || !/Content Security Policy/.test(e.message)) bad.push(e.message); } else if (e.level === 'info') now = e.message; if (process.env.TALK) console.log('    ', e.message); });
  await win.loadURL('studio://app/index.html#novisit');
  await win.webContents.executeJavaScript('new Promise(r=>{const t=setInterval(()=>{if(window.SF?.E?.D&&SF.fontReg?.().length){clearInterval(t);setTimeout(r,500)}},50)})');
  const res = await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'checks.js'), 'utf8'));
  let n = 0; for (const [name, ok, info] of res) { if (!ok) n++; console.log(ok ? '  ok   ' : '  FAIL ', name, ok ? '' : info ?? ''); }
  for (const m of bad) { n++; console.log('  FAIL  console:', m); }
  console.log(`\n${res.length} checks, ${n} failed`); app.exit(n ? 1 : 0);
}).catch(e => { console.error(e); app.exit(1); });
