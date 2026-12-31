/* PDF with real lines and letters. Latin letters go in as text, so that they can be selected and searched; joined scripts such as
   Persian, slanted forms without a file of their own and halos go in as outlines, shaped by HarfBuzz. Both stay sharp at any zoom.
   What the PDF writer cannot draw (filters, photos, clipped shapes) goes in as a picture. */
{
const {X,HH,palOf,wbox,esc}=SF,NS='http://www.w3.org/2000/svg';
const lib=u=>new Promise((r,x)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>x(Error('load'));document.head.append(s)});
const b64=b=>new Promise(r=>{const q=new FileReader();q.onload=()=>r(q.result.split(',')[1]);q.readAsDataURL(new Blob([b]))});
let hbp;const hb=()=>hbp??=import('./vendor/harfbuzz/index.mjs');

/* ---- Fonts: files that come with the program, the person's own, and those of the computer ---- */
const files=new Map();let sys;
const open=(id,get)=>{if(!files.has(id))files.set(id,(async()=>{try{const data=await get();if(!data)return null;const u=new DataView(data).getUint32(0);if(![0x00010000,0x4f54544f,0x74727565].includes(u))return null;const H=await hb(),face=new H.Face(new H.Blob(data),0),font=new H.Font(face);if(face.getAxisInfos&&Object.keys(face.getAxisInfos()||{}).length)return null;return{id,data,ttf:u!==0x4f54544f,face,font,upem:face.upem,has:new Set(face.collectUnicodes())}}catch(e){console.warn(id,e);return null}})());return files.get(id)};
const url=u=>async()=>(await fetch(u)).arrayBuffer();
const local=async(name,b,i)=>{if(!self.queryLocalFonts)return null;try{sys??=await queryLocalFonts()}catch{sys=[]}const L=sys.filter(f=>f.family.toLowerCase()===name.toLowerCase()),w=f=>/bold|heavy|black/i.test(f.style)&&!/semi|demi|extra/i.test(f.style),s=f=>/ital|obliq/i.test(f.style),q=L.find(f=>w(f)===!!b&&s(f)===!!i)||L.find(f=>w(f)===!!b&&!s(f))||L.find(f=>/^(regular|normal|book|roman)$/i.test(f.style))||L[0];if(!q)return null;const o=await open('sys:'+q.postscriptName,async()=>(await q.blob()).arrayBuffer());return o&&{...o,slant:i&&!s(q),fat:b&&!w(q)}};
/* fonts to try, in order, for a list of families */
const chain=async(fam,b,i)=>{const out=[],reg=[...SF.fontReg?.()||[],{n:'Figtree',id:'figtree',f:[400,700].flatMap(w=>[[w,'latin'],[w,'latin-ext']])}],own=SF.fontMine?.()||[],add=o=>o&&out.push(o);let arial=0;
 for(const n of fam.split(',').map(s=>s.replace(/['"]/g,'').trim()).filter(Boolean)){const r=reg.find(z=>z.n===n),m=own.find(z=>z.n===n);
  if(r){const w=b&&r.f.some(z=>z[0]===700)?700:400;for(const[,s]of r.f.filter(z=>z[0]===w)){const o=await open(`${r.id}-${s}-${w}`,url(`fonts/pdf/${r.id}-${s}-${w}-normal.ttf`));add(o&&{...o,slant:i,fat:b&&w!==700})}}
  else if(m){const o=await open('own:'+n,async()=>m.data.slice(0));add(o&&{...o,slant:i,fat:b})}
  else if(/^(arial|helvetica|sans-serif)$/i.test(n)){if(!arial++){add(await open('lib'+b+i,url(`fonts/pdf/LiberationSans-${b?i?'BoldItalic':'Bold':i?'Italic':'Regular'}.ttf`)));add(await local('Arial',b,i))}}
  else add(await local({serif:'Times New Roman',monospace:'Courier New',cursive:'Comic Sans MS'}[n.toLowerCase()]||n,b,i))}
 if(!arial)add(await open('lib'+b+i,url(`fonts/pdf/LiberationSans-${b?i?'BoldItalic':'Bold':i?'Italic':'Regular'}.ttf`)));
 return out};

const el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);return e},SKIP=/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00ad]/;
/* one run of letters as outlines, exactly as wide as on the canvas */
async function outline(F,str,rtl,x,y,w,size,paint){const H=await hb(),bf=new H.Buffer();bf.addText(str);bf.guessSegmentProperties();bf.setDirection(rtl?H.Direction.RTL:H.Direction.LTR);H.shape(F.font,bf);const G=bf.getGlyphInfosAndPositions();let ax=0;for(const g of G)ax+=g.xAdvance||0;const k=size/F.upem,sx=ax&&w>0?Math.max(.8,Math.min(1.25,w/(ax*k))):1,o=el('g',{transform:`matrix(${[k*sx,0,F.slant?k*.2126:0,-k,x,y].map(v=>+v.toFixed(7)).join(' ')})`,...paint(k)});let px=0;
 if(F.fat){o.setAttribute('stroke',o.getAttribute('fill'));o.setAttribute('stroke-width',(F.upem*.03).toFixed(1));o.setAttribute('stroke-linejoin','round')}
 for(const g of G){const d=F.font.glyphToPath(g.codepoint);if(d)o.append(el('path',{d,transform:`translate(${px+(g.xOffset||0)} ${g.yOffset||0})`}));px+=g.xAdvance||0}return o}

/* the letters of one <text>, replaced by what goes into the PDF; false when a letter has no font */
async function letters(tx,doc,used){const nodes=[],w=document.createTreeWalker(tx,NodeFilter.SHOW_TEXT);while(w.nextNode())nodes.push(w.currentNode);let sp=true;for(const n of nodes){let s='';for(const ch of n.data){const c=/[\s]/.test(ch)&&ch!=='\u00a0'?' ':ch;if(c===' '){if(sp)continue;sp=true}else sp=false;s+=c}n.data=s}for(let i=nodes.length-1;i>=0;i--){const s=nodes[i].data.replace(/ $/,'');const cut=s!==nodes[i].data;nodes[i].data=s;if(cut||s)break}
 const all=nodes.map(n=>n.data).join('');if(!all.trim())return el('g');if(tx.getNumberOfChars()!==all.length)return false;
 const g=el('g',{transform:tx.getAttribute('transform')}),cs0=getComputedStyle(tx);if(+cs0.opacity<1)g.setAttribute('opacity',cs0.opacity);let at=0;
 for(const n of nodes){const s=n.data,c=getComputedStyle(n.parentElement),size=parseFloat(c.fontSize),b=+c.fontWeight>=600,i=c.fontStyle!=='normal',fill=n.parentElement.getAttribute('fill')||tx.getAttribute('fill')||c.fill,fo=+c.fillOpacity<1?c.fillOpacity:null,S=await chain(c.fontFamily,b,i),runs=[];let r=null;
  for(let k=0;k<s.length;){const cp=s.codePointAt(k),l=cp>0xffff?2:1,ch=s.substr(k,l),j=at+k,p=tx.getStartPositionOfChar(j),q=tx.getEndPositionOfChar(j+l-1),rot=tx.getRotationOfChar(j);k+=l;const joiner=SKIP.test(ch)||/\p{M}/u.test(ch);let F=joiner&&r?r.F:S.find(z=>z.has.has(cp));if(ch===' '&&r)F=r.F.has.has(32)||r.rtl?r.F:F;if(!F)if(SKIP.test(ch))continue;else return false;
   const rtl=Math.abs(p.x-q.x)<.01?r?.rtl??false:p.x>q.x,x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x);
   if(r&&(r.F===F||joiner)&&r.rtl===rtl&&Math.abs(r.y-p.y)<.01&&r.rot===rot&&(rtl||!r.word)&&(rtl?Math.abs(x1-r.x0):Math.abs(x0-r.x1))<size*.3){r.s+=ch;r.x0=Math.min(r.x0,x0);r.x1=Math.max(r.x1,x1)}else runs.push(r={F,s:ch,rtl,x0,x1,y:p.y,rot});r.word=ch===' '&&!rtl}
  at+=s.length;const halo=c.stroke!=='none'&&parseFloat(c.strokeWidth)>0;
  for(const q of runs){if(!q.s.trim())continue;const F=q.F,o=[],pn=()=>({fill,'fill-opacity':fo}),wd=q.x1-q.x0;
   if(halo)o.push(await outline(F,q.s,q.rtl,q.x0,q.y,wd,size,k=>({fill:c.stroke,stroke:c.stroke,'stroke-width':(parseFloat(c.strokeWidth)/k).toFixed(2),'stroke-linejoin':'round','stroke-opacity':+c.strokeOpacity<1?c.strokeOpacity:null})));
   if(q.rtl||F.slant||F.fat||!F.ttf||q.rot||/[^\u0000-\u024f\u0370-\u03ff\u0400-\u052f\u1e00-\u1eff\u2000-\u22ff]/.test(q.s))o.push(await outline(F,q.s,q.rtl,q.x0,q.y,wd,size,pn));
   else{const name='f'+F.id.replace(/\W/g,'');if(!used.has(name)){used.add(name);doc.addFileToVFS(name+'.ttf',await b64(F.data));doc.addFont(name+'.ttf',name,'normal','normal','Identity-H')}const t=el('text',{x:q.x0,y:q.y,'font-size':size,'font-family':name,'font-weight':'normal','font-style':'normal','text-anchor':'start',...pn()});t.textContent=q.s;o.push(t)}
   if(/underline/.test(c.textDecorationLine||cs0.textDecorationLine))o.push(el('rect',{x:q.x0,y:q.y+size*.1,width:wd,height:size*.06,fill}));
   if(q.rot){const z=el('g',{transform:`rotate(${q.rot} ${q.x0} ${q.y})`});z.append(...o);g.append(z)}else g.append(...o)}}
 return g}

X.pdfv=async(d,_,{onStep}={})=>{if(!self.jspdf)await lib('js/vendor/jspdf.umd.min.js');if(!self.svg2pdf)await lib('js/vendor/svg2pdf.umd.min.js');await SF.needFonts?.(d);await document.fonts.ready;
 const W=d.size.mm/25.4*72,Hh=W*d.size.h/d.size.w,L=palOf(d),fam=d.font||SF.FONT,doc=new jspdf.jsPDF({unit:'pt',format:[W,Hh],orientation:W>Hh?'l':'p',compress:true}),used=new Set,k=W/1200,box=document.createElement('div');let pics=0;box.style.cssText='position:fixed;left:0;top:0;width:1200px;height:10px;overflow:hidden;opacity:0;pointer-events:none';document.body.append(box);
 const put=async m=>{box.innerHTML=`<svg xmlns="${NS}" width="1200" height="${HH(d)}" viewBox="0 0 1200 ${HH(d)}" font-family="${esc(fam)}">${m}</svg>`;const s=box.firstElementChild;s.pauseAnimations();s.setCurrentTime(.05);await new Promise(r=>requestAnimationFrame(r));await document.fonts.ready;
  const an=[...s.querySelectorAll('animateTransform,animateMotion,animate')],els=new Set(an.map(a=>a.parentElement)),fix=[...els].map(e=>{const p=e.parentElement.getCTM?.(),q=e.getCTM?.();return[e,p&&q?p.inverse().multiply(q):null,getComputedStyle(e).opacity]});an.forEach(a=>a.remove());fix.forEach(([e,m0,o])=>{if(m0)e.setAttribute('transform',`matrix(${[m0.a,m0.b,m0.c,m0.d,m0.e,m0.f].map(v=>v.toFixed(4)).join(' ')})`);if(+o<1)e.setAttribute('opacity',o)});
  /* measure everything first: the letters must still be on the page while they are read */
  const T=[...s.querySelectorAll('text')],R=[];for(const t of T){const g=await letters(t,doc,used);if(!g)return false;R.push(g)}T.forEach((t,i)=>t.replaceWith(R[i]));
  await doc.svg(s,{x:0,y:0,width:W,height:Hh});return true};
 try{for(let p=0;p<d.pages.length;p++){if(p)doc.addPage([W,Hh],W>Hh?'l':'p');await put(SF.back(d.pages[p].bg,L,HH(d)));const its=SF.shown(d.pages[p]);
  for(const[n,t]of its.entries()){onStep?.((p+n/its.length)/d.pages.length);const m=SF.inner(t,L,'q'+t.id,d.assets),g=`<g transform="${SF.tf(t)}" opacity="${t.o??1}">${m}</g>`;
   if(!/<filter|<image|clip-path/.test(m)){if(await put(g))continue;pics++}
   const b=wbox(t,d),z=10+(t.sh||0)*2,vb=[b.x-z,b.y-z,b.w+2*z,b.h+2*z],sc=Math.min(8,3400/Math.max(vb[2],vb[3])),w=Math.max(2,Math.round(vb[2]*sc)),h=Math.max(2,Math.round(vb[3]*sc)),im=await SF.toImg(`<svg xmlns="${NS}" viewBox="${vb.join(' ')}" width="${w}" height="${h}" font-family="${esc(fam)}">${SF.fontCss(g+`<g font-family="${esc(fam)}"/>`)}${g}</svg>`),cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0);doc.addImage(cv,'PNG',vb[0]*k,vb[1]*k,vb[2]*k,vb[3]*k,undefined,'FAST')}}}finally{box.remove()}
 const z=doc.output('blob');z.ext='pdf';z.pics=pics;return z};
}
