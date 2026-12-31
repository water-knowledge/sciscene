// Writes Licenses.txt: who made what is inside the program, and under which licence. Run it after changing icons, typefaces or libraries: npm run licences
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), app = [path.join(root, 'app'), path.join(root, '..', 'app')].find(fs.existsSync), read = p => fs.readFileSync(p, 'utf8').replace(/\r/g, '').trim();
const icons = JSON.parse(read(path.join(app, 'icons/index.json'))), src = JSON.parse(read(path.join(app, 'icons/sources.json')));
const line = '='.repeat(78), out = [], head = t => out.push('', line, t, line, '');
out.push('SciScene', 'Licences and credits of everything inside the program', '', 'SciScene itself: MIT licence, Copyright (c) 2026 Sorush Davar, Water Knowledge Academy.', 'Source code: https://github.com/water-knowledge/sciscene', '', 'Icons with a CC BY licence ask to be named where they are published. The program writes', 'that line for you: Check panel, Icon credits. The licence of each icon is in app/icons/index.json.');
head('1. ICONS');
src.forEach((s, i) => { const n = icons.filter(q => q[3] === i || q[3] === s.name).length, a = [...new Set(icons.filter(q => q[3] === i || q[3] === s.name).map(q => q[5]).filter(Boolean))].sort(); out.push(`${s.name}${n ? ` (${n.toLocaleString('en')} icons)` : ''}`, `  Licence: ${s.licence}`, `  Source:  ${s.url}`, ...(a.length ? [`  Authors: ${a.join(', ')}`] : []), ''); });
out.push('Many drawings were optimised, simplified or traced for this program.', '', 'CC BY 3.0:  https://creativecommons.org/licenses/by/3.0/', 'CC BY 4.0:  https://creativecommons.org/licenses/by/4.0/', 'CC0:        https://creativecommons.org/publicdomain/zero/1.0/', 'Apache 2.0: https://www.apache.org/licenses/LICENSE-2.0');
const own = read(path.join(app, 'icons/LICENCES.txt')), mit = own.indexOf('## MIT licence'); if (mit > 0) out.push('', own.slice(mit).replace(/^## /, ''));
const each = (t, files) => { head(t); for (const [n, f] of files) out.push(`--- ${n} ---`, '', read(f), ''); };
const v = path.join(app, 'js/vendor'), lic = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? lic(path.join(d, e.name)) : /licen[cs]e/i.test(e.name) ? [path.join(d, e.name)] : []);
each('2. LIBRARIES', [...lic(v).map(f => [path.relative(v, f).replace(/[-/\\]?LICEN[CS]ES?.*$/i, '').replace(/^pdf$/, 'pdf.js') || 'library', f]), ['electron-updater and the packages inside updater.js', path.join(root, 'updater-LICENSE.txt')]]);
out.push('Electron, Chromium and Node.js: see LICENSE.electron.txt and LICENSES.chromium.html beside the program.', 'Maps: Natural Earth (public domain).', 'Interface icons: Tabler Icons, MIT licence, Copyright (c) Pawel Kuna.');
const F = path.join(app, 'fonts'); each('3. TYPEFACES (SIL Open Font Licence 1.1)', [['Figtree', F + '/OFL-Figtree.txt'], ['Vazirmatn', F + '/OFL-Vazirmatn.txt'], ['Liberation Sans', F + '/pdf/LICENSE-Liberation.txt'], ['The other typefaces', F + '/web/OFL.txt']]);
out.push('The files in app/fonts/pdf hold the same typefaces in another file format, made by tools/fonts.py.');
fs.writeFileSync(path.join(root, 'Licenses.txt'), '\ufeff' + out.join('\n').replace(/\n{4,}/g, '\n\n\n').replace(/\n/g, '\r\n') + '\r\n');
fs.writeFileSync(path.join(app, 'Licenses.txt'), out.join('\n') + '\n');
// the short list beside the icons names every collection, too
fs.writeFileSync(path.join(app, 'icons/LICENCES.txt'), `# Licences of the icon bank\n\nEvery record in \`index.json\` names its licence and author. Many drawings were optimised, simplified or traced for this bank.\n\n${src.map(s => `- **${s.name}**: ${s.licence}. ${s.url}`).join('\n')}\n\nCC BY 3.0: https://creativecommons.org/licenses/by/3.0/  \nCC BY 4.0: https://creativecommons.org/licenses/by/4.0/  \nCC0: https://creativecommons.org/publicdomain/zero/1.0/  \nApache 2.0: https://www.apache.org/licenses/LICENSE-2.0\n\n${mit > 0 ? own.slice(mit) : ''}\n`);
console.log(out.length, 'lines');
