#!/bin/bash
# Builds the Windows zip and setup, and latest.yml, which tells installed copies about a new version. Needs makensis.
set -e
npx electron-builder --win zip --publish never --x64
V=$(node -p "require('./package.json').version"); S=SciScene-$V-Windows-Setup.exe
(cd dist/win-unpacked; find . -type f | sed 's#^\./##;s#/#\\#g' | sed 's/.*/  Delete "$INSTDIR\\&"/'; find . -mindepth 1 -depth -type d | sed 's#^\./##;s#/#\\#g' | sed 's/.*/  RMDir "$INSTDIR\\&"/') > files.nsh
${MAKENSIS:-makensis} -V2 -DVERSION=$V -DVNUM=${V%%-*} -DSRC=dist/win-unpacked -DOUT=dist/$S installer.nsi
node -e "const c=require('crypto'),f=require('fs'),b=f.readFileSync('dist/$S'),h=c.createHash('sha512').update(b).digest('base64');f.writeFileSync('dist/latest.yml','version: $V\nfiles:\n  - url: $S\n    sha512: '+h+'\n    size: '+b.length+'\npath: $S\nsha512: '+h+'\nreleaseDate: \''+new Date().toISOString()+'\'\n')"
(cd dist; sha256sum $S *.zip > SHA256SUMS-Windows.txt)
