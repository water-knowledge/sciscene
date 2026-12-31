/* Core: colour helpers, the per-item drawing context and the object registry. Loaded first. */
window.SF={O:{}};
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(q[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
const lt=(c,t)=>mix(c,'#ffffff',t),dk=(c,t)=>mix(c,'#1a1230',t);
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0),((s^s>>>13)>>>0)/4294967296);
const f=n=>+n.toFixed(1),poly=(p,a)=>`<polygon points="${p.map(q=>f(q[0])+','+f(q[1])).join(' ')}" ${a}/>`;
const FONT='Arial, Helvetica, sans-serif';
/* Drawing context: collects gradients with ids unique to each item */
function Ctx(u){const d={};return{
 sph(c){const k=u+'s'+c.slice(1);d[k]=`<radialGradient id="${k}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${lt(c,.72)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.5)}"/></radialGradient>`;return`url(#${k})`},
 lin(a,b,v=1){const k=u+'l'+a.slice(1)+b.slice(1)+v;d[k]=`<linearGradient id="${k}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;return`url(#${k})`},
 tube(c){const k=u+'t'+c.slice(1);d[k]=`<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk(c,.2)}"/><stop offset=".25" stop-color="${lt(c,.55)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.5)}"/></linearGradient>`;return`url(#${k})`},
 clip(n,s){const k=u+n;d[k]=`<clipPath id="${k}">${s}</clipPath>`;return`url(#${k})`},
 defs:()=>`<defs>${Object.values(d).join('')}</defs>`}}
const ball=(g,x,y,r,c)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${g.sph(c)}"/>`;
const drift=(dx,dy,dur,off)=>`<animateTransform attributeName="transform" type="translate" from="0 0" to="${dx} ${dy}" dur="${dur}s" begin="-${f(off)}s" repeatCount="indefinite"/>`;
const fade=(dur,off)=>`<animate attributeName="opacity" values="0;1;1;0" dur="${dur}s" begin="-${f(off)}s" repeatCount="indefinite"/>`;
function mol(g,k,x,y,s){const M={'CO₂':[[-15,0,10,'#d8402f'],[15,0,10,'#d8402f'],[0,0,11,'#4a5260']],'H₂O':[[-10,8,6.5,'#eef4fa'],[10,8,6.5,'#eef4fa'],[0,0,11,'#d8402f']],'O₂':[[-7,0,10,'#d8402f'],[7,0,10,'#d8402f']],'CH₄':[[0,-13,6,'#eef4fa'],[-12,5,6,'#eef4fa'],[12,5,6,'#eef4fa'],[0,0,11,'#4a5260'],[1,8,6.5,'#eef4fa']],'NH₃':[[-11,6,6,'#eef4fa'],[11,6,6,'#eef4fa'],[0,0,11,'#4767d8'],[0,11,6.5,'#eef4fa']]}[k];return`<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${M.map(m=>ball(g,...m)).join('')}</g>`}


/* Register an object type. See CONTRACT.md */
const def=(key,o)=>{SF.O[key]=o};
/* Palettes: paper, wash, ink; a = main, b = accent, c and d = extra series colours */
const PALS=[
 {n:'مزرعه|Field',paper:'#fbf6e6',wash:'#e6ecc9',ink:'#22331f',a:'#2f7d5b',b:'#d9562b',c:'#e0a92e',d:'#3f8fc4'},
 {n:'کلینیک|Clinic',paper:'#fdf1ef',wash:'#f6d5d3',ink:'#3a1730',a:'#7a3fa0',b:'#0e8f96',c:'#e0637f',d:'#e59a3c'},
 {n:'شب|Night',paper:'#1d1b3a',wash:'#2d2a5c',ink:'#f3f0ff',a:'#6fa8ff',b:'#ff9d5c',c:'#7fe0c0',d:'#d58cff'},
 {n:'مناسب کوررنگی|Colour-blind safe',paper:'#ffffff',wash:'#e4eef6',ink:'#16202b',a:'#0072b2',b:'#d55e00',c:'#009e73',d:'#cc79a7'},
 {n:'دریا|Ocean',paper:'#eef9fb',wash:'#c9e9f0',ink:'#0c3346',a:'#0e7fa3',b:'#f2664a',c:'#f3b63f',d:'#4a5fc1'},
 {n:'کویر|Desert',paper:'#fff5e8',wash:'#f6d9b4',ink:'#43210f',a:'#b4532a',b:'#1f7a8c',c:'#e3a02f',d:'#7a4b8f'},
 {n:'سفید ساده|Plain white',paper:'#ffffff',wash:'#ffffff',ink:'#1c1c22',a:'#3257c8',b:'#e0482f',c:'#2a9d78',d:'#f0a020'},
 {n:'خاکستری چاپ|Greyscale print',paper:'#ffffff',wash:'#ececec',ink:'#111111',a:'#4a4a4a',b:'#111111',c:'#8c8c8c',d:'#bdbdbd'}];
Object.assign(SF,{esc,hx,mix,lt,dk,rng,f,poly,FONT,Ctx,ball,drift,fade,mol,def,PALS});
}
