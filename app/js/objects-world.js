/* World objects, part 1: shared drawing helpers (SF.W), earth and agriculture. Part 2 is objects-world2.js */
{
const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const pt=p=>p.map(q=>f(q[0])+' '+f(q[1])).join('L');
const ln=(p,c,w,x='')=>`<path d="M${pt(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const pth=(d,x)=>`<path d="${d}" ${x}/>`;
const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const el=(x,y,a,b,c,z='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${z}/>`;
const rc=(x,y,w,h,c,r=0,z='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${r?`rx="${r}"`:''} fill="${c}" ${z}/>`;
const tx=(x,y,t,c,s=18,a='middle',w=700)=>`<text x="${f(x)}" y="${f(y)}" font-size="${s}" font-weight="${w}" text-anchor="${a}" fill="${c}">${esc(t)}</text>`;
/* Smooth curve through points (Catmull-Rom) */
const sm=(p,c)=>{const n=p.length,G=i=>c?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d='M'+f(p[0][0])+' '+f(p[0][1]);for(let i=0;i<(c?n:n-1);i++){const a=G(i-1),b=G(i),e=G(i+1),h=G(i+2);d+=`C${f(b[0]+(e[0]-a[0])/6)} ${f(b[1]+(e[1]-a[1])/6)} ${f(e[0]-(h[0]-b[0])/6)} ${f(e[1]-(h[1]-b[1])/6)} ${f(e[0])} ${f(e[1])}`}return d+(c?'Z':'')};
const spin=(dur,x,y,a=0,ccw=0)=>`<animateTransform attributeName="transform" type="rotate" from="${f(a)} ${f(x)} ${f(y)}" to="${f(a+(ccw?-360:360))} ${f(x)} ${f(y)}" dur="${+dur.toFixed(2)}s" begin="-0s" repeatCount="indefinite"/>`;
const run=(d,dur,off,b)=>`<g>${b}<animateMotion path="${d}" dur="${+dur.toFixed(2)}s" begin="-${f(off)}s" repeatCount="indefinite"/></g>`;
/* Moving dashes along a path */
const flow=(d,c,w,dur=1,da='7 13',x='')=>{const L=da.split(' ').reduce((a,b)=>a+ +b,0);return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-dasharray="${da}" stroke-linecap="round" ${x}><animate attributeName="stroke-dashoffset" from="${L}" to="0" dur="${+dur.toFixed(2)}s" begin="-0s" repeatCount="indefinite"/></path>`};
/* Arrow that follows a list of points; the tail tapers in */
const arr=(p,c,w,x='')=>{const n=p.length,a=p[n-1],b=p[n-2],t=Math.atan2(a[1]-b[1],a[0]-b[0]),h=w*2,q=[a[0]-Math.cos(t)*h*.8,a[1]-Math.sin(t)*h*.8];return`<g ${x}><path d="${sm([...p.slice(0,-1),q])}" fill="none" stroke="${c}" stroke-width="${f(w)}"/><path d="M0 0L${f(-h)} ${f(-h*.72)}V${f(h*.72)}Z" fill="${c}" transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(t*57.296)})"/></g>`};
/* Soft light: stacked discs, r0 to r */
const glow=(x,y,r0,r,c,o=.1,n=6)=>{let s='';for(let i=0;i<n;i++)s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r-(r-r0)*i/n)}" fill="${c}" opacity="${o}"/>`;return s};
const iso=W=>(x,y,z=0)=>[(x-y)*W,(x+y)*W/2-z];
/* Isometric box. c = colour, or [top,left,right] */
const ibox=(I,x,y,z,w,d,h,c)=>{const[t,l,r]=Array.isArray(c)?c:[lt(c,.28),c,dk(c,.3)];return poly([I(x,y+d,z),I(x+w,y+d,z),I(x+w,y+d,z+h),I(x,y+d,z+h)],`fill="${l}"`)+poly([I(x+w,y+d,z),I(x+w,y,z),I(x+w,y,z+h),I(x+w,y+d,z+h)],`fill="${r}"`)+poly([I(x,y,z+h),I(x+w,y,z+h),I(x+w,y+d,z+h),I(x,y+d,z+h)],`fill="${t}"`)};
/* Upright cylinder, base centre (x,y). r2 = top radius */
const vcyl=(g,x,y,r,ry,h,c,top,r2=r)=>{const k=ry/r;return`<path transform="translate(${f(x)} ${f(y)}) rotate(-90)" d="M0 ${f(-r)}A${f(ry)} ${f(r)} 0 0 0 0 ${f(r)}L${f(h)} ${f(r2)}A${f(r2*k)} ${f(r2)} 0 0 0 ${f(h)} ${f(-r2)}Z" fill="${g.tube(c)}"/>`+(top===0?'':el(x,y-h,r2,r2*k,top||lt(c,.35)))};
/* Lying cylinder from x to x+l, axis at y */
const hcyl=(g,x,y,l,r,c,rx,cap)=>`<path d="M${f(x)} ${f(y-r)}H${f(x+l)}V${f(y+r)}H${f(x)}A${f(rx)} ${f(r)} 0 0 1 ${f(x)} ${f(y-r)}Z" fill="${g.tube(c)}"/>`+el(x+l,y,rx,r,cap||lt(c,.25));
/* Terrain mesh. h(u,v) height in px, col(u,v,z) colour or [colour,1] for unshaded */
const shade=(c,l)=>l>0?lt(c,Math.min(.42,l)):dk(c,Math.min(.55,-l));
const mesh=(nu,nv,P,h,col,k=.01,bt=1)=>{const H=[];let D={};/* bt = diagonals merged into one paint batch */for(let i=0;i<=nu;i++){H.push([]);for(let j=0;j<=nv;j++)H[i].push(h(i/nu,j/nv))}let s='';for(let q=0;q<nu+nv-1;q++){for(let i=Math.max(0,q-nv+1);i<=Math.min(q,nu-1);i++){const j=q-i,a=H[i][j],b=H[i+1][j],c=H[i][j+1],e=H[i+1][j+1];let l=((b-a+e-c)*nu-(c-a+e-b)*nv)/2*k;let C=col((i+.5)/nu,(j+.5)/nv,(a+b+c+e)/4);if(Array.isArray(C))C=C[0];else C=shade(C,Math.round(l*9)/9);
 const A=P(i/nu,j/nv,a),q1=[P((i+1)/nu,j/nv,b),P((i+1)/nu,(j+1)/nv,e),P(i/nu,(j+1)/nv,c)];let x=f(A[0]),y=f(A[1]),t='M'+x+' '+y+'l';q1.forEach((m,k)=>{const X=f(m[0]-x),Y=f(m[1]-y);t+=(k?' ':'')+X+(Y<0?'':' ')+Y;x+=X;y+=Y});D[C]=(D[C]||'')+t+'z'}if(q%bt===bt-1||q===nu+nv-2){for(const C in D)s+=`<path d="${D[C]}" fill="${C}" stroke="${C}" stroke-width=".7"/>`;D={}}}return s};
/* Cut faces of an isometric terrain block; bands [[colour, fraction down]] */
const skirt=(P,h,z0,B,n=30)=>{let s='';[0,1].forEach(k=>{const T=Array.from({length:n+1},(_,i)=>{const a=k?[1,i/n]:[i/n,1];return[a,h(...a)]});let p=0;B.forEach(([c,b])=>{const e=q=>T.map(([a,z])=>P(...a,z+(z0-z)*q));s+=poly([...e(p),...e(b).reverse()],`fill="${k?dk(c,.32):c}"`);p=b})});return s};
const pine=(x,y,h,c='#3f8a4c')=>`<path d="M${f(x-h*.25)} ${f(y)}L${f(x)} ${f(y-h)}V${f(y+h*.06)}Z" fill="${lt(c,.08)}"/><path d="M${f(x+h*.25)} ${f(y)}L${f(x)} ${f(y-h)}V${f(y+h*.06)}Z" fill="${dk(c,.32)}"/>`;
/* Round tree: trunk and three tones of crown */
const BL=[[0,0,1],[-.75,.3,.72],[.78,.34,.7],[-.42,-.52,.72],[.45,-.48,.72],[0,.45,.75]];
const crown=(x,y,R,c)=>{const g=(k,ox,oy,m)=>BL.map(b=>{const r=R*.62*b[2]*m,X=x+b[0]*R*.62*k+ox*R,Y=y+b[1]*R*.62*k+oy*R;return`M${f(X-r)} ${f(Y)}a${f(r)} ${f(r)} 0 1 0 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2*r)} 0`}).join('');return pth(g(1,0,0,1),`fill="${dk(c,.34)}"`)+pth(g(.92,-.07,-.08,.84),`fill="${c}"`)+pth(g(.82,-.2,-.24,.44),`fill="${lt(c,.24)}"`)};
const tree=(x,y,h,c='#5b9c47')=>pth(`M${f(x-h*.05)} ${f(y)}L${f(x-h*.03)} ${f(y-h*.5)}H${f(x+h*.03)}L${f(x+h*.05)} ${f(y)}Z`,'fill="#7a5236"')+crown(x,y-h*.64,h*.37,c);
const cloud=(g,x,y,s,a='#ffffff',b='#a9bccf')=>`<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-62 22a26 26 0 0 1 2-51a36 36 0 0 1 66-17a30 30 0 0 1 50 21a24 24 0 0 1 4 47Z" fill="${g.lin(a,b)}"/><path d="M-62 22a26 26 0 0 1-14-6q70 -2 144 -22a24 24 0 0 1-8 28Z" fill="${dk(b,.25)}" opacity=".4"/></g>`;
const LG=['none:بی‌نوشته|None','en:انگلیسی|English','fa:فارسی|Persian'];
SF.W={pt,ln,pth,st,el,rc,tx,sm,spin,run,flow,arr,glow,iso,ibox,vcyl,hcyl,shade,mesh,skirt,pine,crown,tree,cloud,LG};

/* ───────── EARTH ───────── */
def('aquifer',{n:'آبخوان و چاه',en:'Aquifer with pumping well',g:'earth',k:'آب زیرزمینی سفره چاه پمپاژ مخروط افت سطح ایستابی groundwater well water table cone of depression drawdown',
 d:{wt:52,pump:60,k:35,yard:1,flow:1},
 par:[['wt','عمق سطح ایستابی|Water table depth',25,110,1],['pump','شدت پمپاژ|Pumping rate',0,100,1],['k','نفوذپذیری لایه|Aquifer permeability',5,100,1],['yard','درخت و خانه|Trees and house',0,1,1],['flow','جریان به سوی چاه|Flow to the well',0,1,1]],
 draw(p,g){const X=160,yb=158,dx=58,dy=-42,xw=-14,rw=5,H=yb-p.wt,R=70+p.k*2.1,m=p.pump/100*.93/(1+p.k/60)*1.12;
  // Thiem / Dupuit: h² = H² − Q/(πK)·ln(R/r)
  const h=x=>{const r=Math.max(rw,Math.abs(x-xw));return r>=R?H:H*Math.sqrt(Math.max(.06,1-Math.min(.93,m)*Math.log(R/r)/Math.log(R/rw)))};
  const xs=[];for(let x=-X;x<=X;x+=4)xs.push(x);[1,2,3,5,7].forEach(q=>xs.push(xw-rw-q,xw+rw+q));xs.sort((a,b)=>a-b);const T=xs.map(x=>[x,yb-h(x)]),r=rng(5);let s='';
  const E=(y0,y1,c)=>poly([[X,y0],[X+dx,y0+dy],[X+dx,y1+dy],[X,y1]],`fill="${c}"`);
  s+=E(0,16,dk('#7a5232',.35))+E(16,yb,dk('#c9a266',.38))+E(yb-h(X),yb,dk('#4f9fd6',.35))+E(yb,yb+18,dk('#8d6f62',.38))+E(yb+18,yb+40,dk('#6d6a78',.38));
  s+=rc(-X,0,2*X,yb,g.lin('#dcb97e','#c39a5e'))+poly([...T,[X,yb],[-X,yb]],`fill="${g.lin('#7cc4ec','#2f78b4')}"`);
  const g1=['','',''];for(let i=0;i<330;i++){const x=-X+4+r()*(2*X-8),y=20+r()*(yb-26),q=1.6+r()*2.4,w=y>yb-h(x);g1[w?2:r()>.5?1:0]+=`M${f(x-q)} ${f(y)}a${f(q)} ${f(q*.75)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q*.75)} 0 1 0 ${f(-2*q)} 0`}
  s+=pth(g1[0],'fill="#b48a50"')+pth(g1[1],'fill="#efd6a4"')+pth(g1[2],'fill="#e9d3a0" opacity=".62"');
  s+=rc(-X,0,2*X,16,g.lin('#8a5f3a','#6d4627'))+rc(-X,yb,2*X,18,g.lin('#a58573','#7d6156'))+rc(-X,yb+18,2*X,22,g.lin('#83808f','#5e5b6a'));
  for(let i=0;i<9;i++)s+=st(`M${-X+10+i*36} ${yb+6+i%2*5}h22`,'#c0a08c',2);let rk='';for(let i=0;i<9;i++)rk+=`M${-X+i*36+8} ${yb+24+i%3*4}l9 ${i%2?-3:3}l5 6M${-X+i*36+22} ${yb+34-i%2*3}l8 -3`;s+=st(rk,'#4a4756',1.4);
  if(p.pump)s+=ln([[-X,yb-H],[X,yb-H]],'#ffffff',2,'stroke-dasharray="7 7" opacity=".85"');s+=ln(T,'#d8f1ff',2.6);
  // surface
  s+=poly([[-X,0],[-X+dx,dy],[X+dx,dy],[X,0]],`fill="${g.lin('#7db25a','#9cc46a')}"`);for(let i=0;i<7;i++){const t=i/7;s+=ln([[60+t*0+i*13,-5],[60+dx*.8+i*13,dy*.86]],i%2?'#d9b84c':'#c9a53f',7)}
  s+=ln([[-X,0],[X,0]],'#b9da83',2);
  if(p.yard){s+=tree(-104,-20,58)+tree(-134,-10,44,'#6daa4b')+tree(-66,-30,40,'#4f8f46');s+=poly([[20,-24],[20,-46],[48,-46],[48,-24]],'fill="#f1e3cc"')+poly([[48,-24],[48,-46],[62,-56],[62,-34]],'fill="#b99f86"')+poly([[14,-44],[28,-64],[64,-64],[50,-44]],'fill="#c8553a"')+poly([[50,-44],[64,-64],[68,-54]],'fill="#8c3527"')+rc(27,-39,8,15,'#7a4a33')}
  // well
  const hw=yb-h(xw),yt=yb-8;s+=rc(xw-8,0,16,yt,'#e9e2d2')+rc(xw-5,-16,10,yt+16,g.lin('#cfd8e2','#6f7f92',0))+rc(xw-4,hw,8,Math.max(0,yt-hw),'#3f97d6');
  let sc='';for(let y=yt-46;y<yt-2;y+=6)sc+=`M${xw-5} ${y}h10`;s+=st(sc,'#2c3d50',2)+rc(xw-3.4,yt-26,6.8,20,g.lin('#5d6b80','#28323f',0),2)+rc(xw-1.2,-14,2.4,yt-10,'#2c3d50');
  s+=rc(xw-13,-9,26,10,g.lin('#d5dbe2','#98a4b1'),2)+rc(xw-8,-34,16,26,g.lin('#5fa0d8','#24598f',0),3)+rc(xw-10,-38,20,6,'#2c6aa6',2)+`<path d="M${xw-6} -20H${xw-34}V-10" fill="none" stroke="#5b8fc0" stroke-width="7" stroke-linejoin="round"/>`;
  if(p.pump)s+=flow(`M${xw-34} -8V6`,'#5bb8f2',3+p.pump*.04,.5,'6 5')+el(xw-36,5,15,4.5,'#6cc0f0');
  if(p.flow&&p.pump)[[-1,.35],[1,.35],[-1,.68],[1,.68],[-1,.94],[1,.94]].forEach(([k,q],i)=>{const x0=xw+k*118,a=yb-h(x0)*(1-q)-4,e=yt-44+q*42,d=`M${x0} ${f(a)}Q${f(xw+k*50)} ${f(a+(e-a)*.15+ (q<.5?14:0))} ${xw+k*10} ${f(e)}`;s+=st(d,'#ffffff',1.6,'opacity=".6"')+pth(`M${xw+k*7} ${f(e)}l${k*10} -5v10z`,'fill="#ffffff"');for(let j=0;j<2;j++)s+=run(d,6-p.pump*.03,j*2.4+i*.7,'<circle r="3.2" fill="#ffffff"/>')});
  return s}});

def('rivercut',{n:'مقطع عرضی رودخانه',en:'River cross-section',g:'earth',k:'رود کانال سرعت جریان رسوب سیلاب دشت سیلابی river channel cross section velocity isovel sediment flood discharge',
 d:{level:62,width:120,sed:30,speed:50,veg:60},
 par:[['level','تراز آب|Water level',10,120,1],['width','پهنای بستر|Channel width',60,180,1],['sed','بار رسوب|Sediment load',0,100,1],['speed','سرعت جریان|Flow speed',10,100,1],['veg','پوشش کناره|Bank vegetation',0,100,1]],
 draw(p,g){const D=74,hw=p.width/2,X=165,wl=-D+p.level*.74,r=rng(12),ax=v=>(1-v)*96+Math.sin((1-v)*4.6)*24,ay=v=>-(1-v)*92;
  const G=x=>{const q=Math.abs(x)-hw*.55,w=hw*.45,t=Math.max(0,Math.min(1,q/w)),e=t*t*(3-2*t);return-D+D*e+Math.max(0,Math.min(1,(Math.abs(x)-hw-16)/16))*8-Math.max(0,Math.min(1,(Math.abs(x)-hw-34)/20))*8};
  const xs=[];for(let x=-X;x<=X;x+=5)xs.push(x);let s='';
  // receding surface, drawn slice by slice from the back
  const N=18,wat=mix('#4aa3dc','#a58457',p.sed*.0065);
  s+=poly([[X,0],[X+ax(0),ay(0)],[X+ax(0),ay(0)+110],[X,110]],'fill="#4f3524"');
  for(let j=0;j<N;j++){const a=j/N,b=(j+1)/N;const S=(x0,x1,z0,z1,c)=>poly([[x0+ax(a),ay(a)-z0],[x1+ax(a),ay(a)-z1],[x1+ax(b),ay(b)-z1],[x0+ax(b),ay(b)-z0]],`fill="${c}" stroke="${c}" stroke-width=".8"`);
   for(let i=0;i<xs.length-1;i+=1){const x0=xs[i],x1=xs[i+1],z0=Math.max(G(x0),wl),z1=Math.max(G(x1),wl),w=G(x0)<wl&&G(x1)<wl;if(w){let e=i;while(e<xs.length-2&&G(xs[e+2])<wl&&G(xs[e+1])<wl)e++;if(xs[e+1]>x1||1){S(0,0,0,0,'#ffffff');s+=S(x0,xs[e+1],wl,wl,mix(wat,'#d6efff',.12+.35*(1-b)));i=e;continue}}
    let e=i;while(e<xs.length-2&&G(xs[e+1])===z0&&G(xs[e+2])===z0&&z0>wl)e++;const sl=G(x1)-G(x0);s+=S(x0,xs[e+1],z0,Math.max(G(xs[e+1]),wl),Math.abs(sl)<.2?mix('#8fbf62','#a9cf78',(j%3)/3+.1):sl>0?'#a98a5c':'#7d6040');i=e}}
  for(let i=0;i<14;i++){const v=.04+r()*.8,x=(r()-.5)*hw*1.25;s+=`<g>${drift(f((ax(Math.min(1,v+.2))-ax(v))),f(ay(Math.min(1,v+.2))-ay(v)),4.5-p.speed*.035,r()*4)}<path d="M${f(x+ax(v))} ${f(ay(v)-wl)}l-7 7" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".75"/></g>`}
  const V=[];for(let i=0;i<p.veg*.42;i++){const k=r()>.5?1:-1,v=r()*.93,x=k*(hw+30+r()*(X-hw-34));if(Math.abs(x)<X-6&&G(x)>=wl)V.push([v,x])}V.sort((a,b)=>a[0]-b[0]).forEach(([v,x],i)=>{const q=[x+ax(v),ay(v)-G(x)];s+=i%3?tree(q[0],q[1],24+v*18,i%2?'#5b9c47':'#6fae4c'):el(q[0],q[1]-4,9,6,'#4f8f46')+el(q[0]-2,q[1]-6,6,3.6,'#7ab95a')});
  // front face
  const F=xs.map(x=>[x,-G(x)]);s+=poly([...F,[X,110],[-X,110]],`fill="${g.lin('#9a6b43','#6b4629')}"`)+poly([[-X,84],[-X/2,90],[0,86],[X/2,92],[X,85],[X,110],[-X,110]],'fill="#77747f"');
  let gr='';for(let i=0;i<120;i++){const x=(r()-.5)*2*(X-6),y=-G(x)+8+r()*(76+G(x));if(y<82)gr+=`M${f(x)} ${f(y)}h${f(2+r()*4)}`}s+=st(gr,'#c79a6b',2.4,'opacity=".6"');
  // water: nested isovels, fastest just under the surface in mid-channel
  const top=-wl;[0,.2,.4,.6].forEach((k,i)=>{const w=[];for(let x=-X;x<=X;x+=3)if(G(x)<wl)w.push(x);if(w.length<2)return;const a=w[0],b=w[w.length-1],c=1-k;const A=[];for(let x=a;x<=b+.01;x+=(b-a)/40){const d=(wl-G(x));A.push([x*c,top+(i?3+k*4:0)+Math.max(0,d)*(1-k*1.15)])}s+=poly([[a*c,top+(i?3+k*4:0)],...A,[b*c,top+(i?3+k*4:0)]],`fill="${mix(wat,i?'#e8f8ff':dk(wat,.3),i?.14+k*.5:.7)}"`)});
  s+=ln(F,'#5b3c25',2.4);const wx=[];for(let x=-X;x<=X;x+=3)if(G(x)<wl)wx.push(x);if(wx.length)s+=ln([[wx[0],top],[wx[wx.length-1],top]],'#eaf8ff',2.6);
  // sediment: denser near the bed (Rouse type profile), gravel on the bed
  const dep=wl+D;for(let i=0;i<p.sed*1.1;i++){const x=(r()-.5)*hw*1.5,d=wl-G(x),u=Math.pow(r(),2.4);if(d>6)s+=`<circle cx="${f(x)}" cy="${f(-G(x)-3-u*(d-7))}" r="${f(1.3+(1-u)*1.1)}" fill="#7a5429"/>`}
  for(let i=0;i<17;i++){const x=-hw*.62+i*hw*1.24/16;s+=el(x,-G(x)-1.5,4.2+r()*2,3.4,['#a9a39b','#8b857f','#c7bfb2'][i%3])}
  if(dep>26)[-1,0,1].forEach(k=>{const l=(k?9:15)*(.6+p.speed/100),x=k*hw*.42,y=top+Math.min(18,dep*.3);s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(l*.62)}" fill="none" stroke="#12456e" stroke-width="2.2"/><circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="#12456e"/>`});
  return s}});

def('glacier',{n:'یخچال و برف کوهستان',en:'Mountain glacier',g:'earth',k:'برف یخ خط برف کوه ذوب دریاچه یخچالی glacier snowpack snow line melt moraine cryosphere',
 d:{len:66,snow:52,thick:55,melt:45,relief:78},
 par:[['len','طول یخچال|Glacier length',5,100,1],['snow','ارتفاع خط برف|Snow line',10,100,1],['thick','ضخامت یخ|Ice thickness',0,100,1],['melt','آب ذوب|Meltwater',0,100,1],['relief','بلندی کوه|Relief',40,110,1]],
 draw(p,g){const I=iso(158),P=(u,v,z)=>{const q=I(u,v,z);return[q[0],q[1]-79]},A=p.relief*1.75,L=.12+p.len*.0068,r=rng(3);
  const tc=s=>.09*Math.sin(s*6.2+.5),wg=s=>(.115+.05*Math.sin(s*3))*Math.min(1,Math.sqrt(Math.max(0,(L-s)/.09)));
  const base=(u,v)=>{const s=(u+v)/2,t=u-v,q=Math.abs(t-tc(s)),W=1-Math.exp(-Math.pow(q/.21,2.2)),dn=Math.pow(1-s,1.15);return A*(dn*.62+W*dn*(.75+.22*Math.sin(u*13+1)*Math.cos(v*12)+.12*Math.sin(u*29+v*7))*Math.min(1,.35+s*2.2))+2.2*Math.sin(u*31)*Math.sin(v*27)*(1-s)};
  const ice=(u,v)=>{const s=(u+v)/2,q=Math.abs(u-v-tc(s)),w=wg(s);return s<L&&q<w?(1-(q/w)**2):0};
  const h=(u,v)=>base(u,v)+ice(u,v)*(4+p.thick*.24);
  const lk=.015+p.melt*.0007,ls=Math.min(.93,L+lk*.8);
  let s=skirt(P,h,-44,[['#8b8791',.4],['#6f6a78',.72],['#56515f',1]]);const zs=A*(.12+p.snow*.0095);
  s+=mesh(36,36,P,h,(u,v,z)=>{const S=(u+v)/2,q=Math.abs(u-v-tc(S)),w=wg(S);if(S<L&&q<w)return'#dcecf5';const n=Math.sin(u*37+v*9)*Math.cos(v*41)*A*.05;if(z+n>zs||S<.13||S<.24&&q<.2&&z>A*.3)return'#f6fbff';if(q<w+.045&&S<L+.03&&S>.2)return'#8f8378';if(S>=L&&q<.13&&S<.84)return'#a89a86';if(z+n>A*.42)return'#8f8a92';if(z+n>A*.24)return'#a19a7c';return S>.7?'#8dbb62':'#94ad68'},.0042,2);
  // the ice itself is drawn smooth over the mesh: body, shaded side, crevasses, medial moraine
  const X=(S,t)=>{const u=Math.max(0,Math.min(1,S+t/2)),v=Math.max(0,Math.min(1,S-t/2));return P(u,v,h(u,v))},S0=.075,nn=18,ed=k=>Array.from({length:nn+1},(_,i)=>{const S=S0+(L-.004-S0)*i/nn;return X(S,tc(S)+k*wg(S)*(.97+.55*Math.exp(-(((S-.14)/.07)**2)))*Math.min(1,.12+i/3))});
  if(L>S0+.03){const a=ed(-1),b=ed(1),m=ed(.12);s+=pth(sm([...a,...b.slice().reverse()],1),`fill="${g.lin('#ffffff','#a9d4ea')}" `)+pth(sm([...m,...b.slice().reverse()],1),'fill="#4f8fbd" opacity=".22"');
   let c1='';for(let S=S0+.12,i=0;S<L-.01;S+=.021,i++){const w=wg(S),q=[];for(let k=-3;k<=3;k++)q.push(X(S+.022*(1-(k/3)**2)-.012,tc(S)+k/3*w*(i%3?.62:.86)));c1+=sm(q)}s+=st(c1,'#5fa3cf',1.5,'opacity=".75"')+`<g transform="translate(0 1.4)">${st(c1,'#ffffff',1,'opacity=".8"')}</g>`+st(sm(ed(.02).slice(4)),'#8f9aa5',2,'opacity=".7"')}
  if(p.melt){const T=[];for(let i=0;i<=9;i++){const S=L+(1-L)*i/9;T.push(X(S,tc(S)))}s+=st(sm(T),'#4aa8dc',f(2+p.melt*.05))+st(sm(T),'#bfe8f7',f(.8+p.melt*.015));
   if(p.melt>4){const q=[];for(let i=0;i<16;i++){const a=i/16*6.2832,S=Math.min(.97,ls+Math.sin(a)*lk),z=ls+0;q.push([S,tc(ls)+Math.cos(a)*lk*1.9])}const y0=X(ls,tc(ls))[1],W0=q.map(([S,t])=>{const e=P(Math.min(1,S+t/2),Math.min(1,S-t/2),h(ls+tc(ls)/2,ls-tc(ls)/2));return e});s+=pth(sm(W0,1),`fill="${g.lin('#8fe0e6','#2a9fb8')}" stroke="#d9f6f8" stroke-width="1.6"`)}
   for(let i=0;i<4;i++)s+=run(sm(T),7-p.melt*.04,i*1.6,'<circle r="1.9" fill="#ffffff"/>')}
  for(let i=0;i<46;i++){const u=r(),v=r(),S=(u+v)/2,z=h(u,v);if(z<Math.min(A*.24,zs-6)&&Math.abs(u-v-tc(S))>.19&&S>.5&&S<.97&&Math.max(u,v)<.985){const q=P(u,v,z);s+=pine(...q,9+r()*6)}}
  return s}});

def('volcano',{n:'برش آتش‌فشان',en:'Volcano cutaway',g:'earth',k:'آتشفشان ماگما گدازه خاکستر زمین شناسی volcano magma chamber lava eruption ash geology',
 d:{steep:52,power:55,chamber:60,layers:6,vent:1},
 par:[['steep','شیب مخروط|Cone steepness',10,100,1],['power','شدت فوران|Eruption strength',0,100,1],['chamber','اتاقک ماگما|Magma chamber',20,100,1],['layers','لایه‌های فوران|Eruption layers',2,9,1],['vent','دهانه‌ی فرعی|Side vent',0,1,1]],
 draw(p,g){const B=150,H=45+p.steep*1.12,cr=15,r=rng(8),y0=40,yb=172;let s='';
  const cone=(k,sg)=>{const h=H*k,b=B*(.3+.7*k),q=[];for(let i=0;i<=14;i++){const t=i/14;q.push([sg*(cr*.55+(b-cr*.55)*Math.pow(t,1.45)),y0-h*(1-t)])}return q};
  if(p.power){const n=7+Math.round(p.power*.2);for(let i=n-1;i>=0;i--){const t=i/n,R=11+t*30*(.5+p.power/130),x=t*t*62+(r()-.5)*R*1.3,y=y0-H-10-t*(28+p.power*.95)+(r()-.5)*8,c=mix('#6b6470','#b9b3bd',t);s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x-R*.25)}" cy="${f(y-R*.28)}" r="${f(R*.66)}" fill="${lt(c,.22)}"/>`}
   s+=glow(0,y0-H-4,6,24+p.power*.12,'#ff8a2a',.14)}
  // ground block
  s+=poly([[-B-24,y0],[-B+16,y0-22],[B+48,y0-22],[B+10,y0]],`fill="${g.lin('#7fae5a','#95bf68')}"`)+poly([[B+10,y0],[B+48,y0-22],[B+48,yb-22],[B+10,yb]],'fill="#3d3038"');
  [['#8b5f46',0,.16],['#a5806a',.16,.38],['#7d6a70',.38,.68],['#5e4f5b',.68,1]].forEach(([c,a,b],i)=>{s+=poly([[-B-24,y0+a*(yb-y0)],[-60,y0+a*(yb-y0)+(i?6:0)],[60,y0+a*(yb-y0)+(i?-5:0)],[B+10,y0+a*(yb-y0)+(i?4:0)],[B+10,y0+b*(yb-y0)+(i<3?4:0)],[60,y0+b*(yb-y0)-(i<3?5:0)],[-60,y0+b*(yb-y0)+(i<3?6:0)],[-B-24,y0+b*(yb-y0)]],`fill="${c}"`)});
  // outside of the cone (left), then the cut (right)
  const LE=cone(1,-1),RI=cone(1,1),gc=['#8d7f7c','#5c4f52'];
  s+=pth(sm(LE)+`Q${f(-B*.45)} ${y0+13} 0 ${y0}V${f(y0-H)}Z`,`fill="${g.lin(gc[0],gc[1],0)}"`);
  let gu='';for(let i=1;i<8;i++){const t=i/8;gu+=sm(Array.from({length:8},(_,j)=>{const a=j/7;return[-(cr*.5+(B*.92*t)*Math.pow(a,1.3)),y0-H*(1-a)+a*(1-t*.6)*5+Math.sin(j*2+i)*1.2]}))}s+=st(gu,'#463b40',2.6,'opacity=".5"')+`<g transform="translate(-2.5 -1)">${st(gu,'#b3a5a0',1.2,'opacity=".6"')}</g>`;
  if(H>95)s+=pth(`M${-cr*.55} ${f(y0-H)}L${f(LE[5][0])} ${f(LE[5][1])}l9 -4l6 9l9 -10l6 13l8 -12l${f(-LE[5][0]-38-0)} 4V${f(y0-H)}Z`,'fill="#eef3f8"');
  for(let i=0;i<p.layers;i++){const k=1-i/p.layers*.86,c=i%2?'#b0633f':'#6d5a5c';s+=pth(sm(cone(k,1))+`H0V${f(y0-H*k)}Z`,`fill="${c}" stroke="#3c3036" stroke-width="1.2"`)}
  s+=ln([[0,y0-H],[0,y0]],'#c9b6a8',1.6);
  // chamber and conduit
  const cw=34+p.chamber*.72,ch=13+p.chamber*.2,cy=yb-ch-14;const bl=(k)=>`M${f(-cw*k)} ${f(cy)}C${f(-cw*k)} ${f(cy-ch*k*1.2)} ${f(-cw*.4*k)} ${f(cy-ch*k)} ${-7*k} ${f(cy-ch*k)}C${f(-5*k)} ${f(cy-ch-22)} ${-5*k} ${y0} ${-5*k} ${f(y0-H+6)}H${5*k}C${5*k} ${y0} ${5*k} ${f(cy-ch-22)} ${7*k} ${f(cy-ch*k)}C${f(cw*.5*k)} ${f(cy-ch*k*1.05)} ${f(cw*k)} ${f(cy-ch*k*.9)} ${f(cw*k)} ${f(cy+2)}C${f(cw*k)} ${f(cy+ch*k*1.1)} ${f(-cw*k)} ${f(cy+ch*k*1.15)} ${f(-cw*k)} ${f(cy)}Z`;
  s+=pth(bl(1.12),'fill="#5a1f1c"')+pth(bl(1),`fill="${g.lin('#ffb648','#d5341a')}"`)+pth(bl(.62),`fill="${g.lin('#ffe08a','#ff8a2e')}" opacity=".75"`);
  if(p.vent){const q=RI[9];s+=st(`M2 ${y0-8}Q${f(q[0]*.55)} ${f(y0-18)} ${f(q[0])} ${f(q[1])}`,'#f0702a',6)+st(`M2 ${y0-8}Q${f(q[0]*.55)} ${f(y0-18)} ${f(q[0])} ${f(q[1])}`,'#ffc95e',2.2)+pth(`M${f(q[0]-14)} ${f(q[1]-1)}L${f(q[0]-3)} ${f(q[1]-16)}h8L${f(q[0]+20)} ${f(q[1]+11)}Z`,'fill="#6d5a5c"')+el(q[0]+1,q[1]-16,4.5,2,'#ffb648');if(p.power>30)s+=st(`M${f(q[0]+3)} ${f(q[1]-15)}L${f(q[0]+18)} ${f(q[1]+7)}`,'#ff7a2a',4)}
  for(let i=0;i<4;i++)s+=run(`M0 ${f(cy-ch)}V${f(y0-H+8)}`,4.2-p.power*.025,i*.9,'<circle r="2.6" fill="#fff0b0"/>');
  // crater and lava
  s+=el(0,y0-H,cr,cr*.34,'#4a3d42')+el(0,y0-H+1,cr*.72,cr*.22,'#ffb648');
  if(p.power>15){const n=2+Math.round(p.power/100*11),d=LE.slice(0,n).map((q,i)=>[q[0]*.62+(i%2)*3,q[1]+i*.9]);s+=ln(d,'#c22f18',9)+ln(d,'#ff8a2e',5)+flow('M'+pt(d),'#ffe08a',2,1.6,'5 9')}
  if(p.power>5)for(let i=0;i<7+p.power*.12;i++){const vx=(r()-.45)*(20+p.power*.75),hh=14+r()*(10+p.power*.5),d=`M0 ${f(y0-H-2)}Q${f(vx*.5)} ${f(y0-H-hh*2)} ${f(vx)} ${f(y0-H+Math.abs(vx)*.35)}`;s+=run(d,1.7,r()*1.7,`<circle r="${f(1.8+r()*1.8)}" fill="${i%2?'#ffb648':'#ff6a24'}"/>`)}
  s+=ln([[-B-24,y0],[-B,y0]],'#b9da83',2);[-B-6,-B+12,B+16,B+30].forEach((x,i)=>s+=pine(x,y0-6-(i%2)*7,20));
  return s}});

/* Rough coastlines, [lon,lat] pairs coded by hand */
const Q=s=>{const n=s.split(' ').map(Number),o=[];for(let i=0;i<n.length;i+=2)o.push([n[i],n[i+1]]);return o};
const LAND=[
'-168 66 -162 70 -156 71 -141 70 -128 70 -115 68 -108 68 -96 68 -94 72 -85 69 -82 67 -87 64 -94 61 -94 58.5 -88 56.5 -82 55 -80 51.5 -79 54 -77 57 -78 62 -72 62 -69 59 -65 60 -61 56 -56 52 -60 50 -66 50 -65 47.5 -61 46 -66 44 -70 43.5 -70 41.5 -74 40.5 -76 37 -76 35 -81 31.5 -80 27 -81 25 -83 29 -85 30 -90 29.5 -94 29.5 -97 27.5 -97.5 22 -95 18.5 -91 18.5 -90 21 -87 21.5 -88 16 -83 15 -83.5 10.5 -79.5 9.5 -77.5 8 -80 7.5 -83 8.5 -86 11.5 -88 13 -94 16 -98 16 -105 20 -105.5 22.5 -109 26 -112.5 30.5 -114.7 31.5 -111 26 -110 23 -114.5 28 -117 32.5 -120.5 34.5 -124 40 -124 47 -128 51 -133 55 -137 58.5 -146 61 -152 59 -158 56 -164 54.5 -157.5 58.5 -162 59 -166 62 -161 64.5',
'-62 66.5 -68 63 -78 65 -73 68 -80 70 -89 72 -80 73.5 -72 71 -66 69','-75 78 -90 76 -92 81 -75 83 -62 82.5','-117 70 -105 69 -102 72 -112 73.5',
'-85 22 -80 23 -74 20 -78 20','-74 18.5 -72.5 20 -68.5 18.5',
'-77.5 8 -75 10.8 -71.5 12 -68 11 -62 10.5 -57 6 -51.5 4.5 -50 0 -44 -2.5 -39 -3 -35 -6 -35 -9 -39 -13 -39 -18 -41 -22 -48 -26 -49 -29 -54 -34 -57 -35 -57 -38 -62 -39 -65 -42 -65.5 -45 -67.5 -47 -66 -48.5 -69 -51 -68 -54 -71 -54 -75 -51 -75 -46 -73 -41 -73.5 -37 -71.5 -32 -70.5 -25 -70.3 -18.5 -76 -14 -79 -8 -81 -5 -80 -2.5 -80 1 -77.5 4',
'-6 35.8 0 36 10 37.3 11 34 15 32.3 20 31 22 32.8 29 31 32.5 31 34 27.5 36 23.5 37.5 18.5 39.5 15 43 11.8 51 12 48 5 42 -1.5 39 -6 40.5 -11 40 -16 35 -20 35.5 -24 32.5 -27 30 -31 26 -34 19 -34.5 17.5 -30 14.5 -23 12 -17 13.5 -11 12 -5 9 -1 9.5 4 5 5 2 6.3 -4 5.2 -8 4.4 -13 8.5 -17 13.5 -17 21 -13 27.5 -9.5 31',
'49 -12 50.5 -16 47 -25 44 -23 44.5 -16.5',
'-9 37 -9.3 43 -1.5 43.5 -1.5 46.5 -4.7 48.4 1.5 50.5 4 52 8.5 54 8 57 10.5 57.5 10.5 55 14 54 19 54.5 21 57.5 24 59.3 30 60 22 60.5 21.5 63 25.5 65.2 22 65.7 17.5 61.5 18.5 60 16.5 57 13 55.5 11 59 6 58.5 5 62 13 66.5 20 70 28 71 40 67.5 33 66.7 38 64.3 44 66.5 46 68 60 69 68 68.5 69 73 80 73.5 95 76 104 77.7 113 74 130 71.5 140 72.5 160 70 170 70 180 69 190 66.3 180 64.8 177.5 62.5 170 60 163 58.5 162 55 157 51 156 57 163 61.5 155 59.3 143 59.2 136 54.8 141 53 140 48.5 132 43.3 128 40 129.5 36.5 126.5 34.5 125 39.5 121.5 39 118 39 122 37 119.5 35 122 30.5 119 25.5 114 22.3 110 21 107 21 106 18 109 13 107 10.5 105 9 102.5 12.5 100 13.5 99.5 10 103.5 1.5 101 3 98 9 97.5 16.5 94 16.5 92 21.5 88 21.7 82 16.5 80 13 77.5 8 73.5 16 72.5 21 67.5 24 61 25.2 57 27 51.5 28 48.5 30 50 27 51.5 25 56 26 59.5 22.5 55 17.5 45 13 42.7 15 39 21 35 28 34.5 31.5 36 36 30.5 36.5 27 37 26.5 40 33 42 41.5 41.5 37.5 44.7 39 47 35 46 33 45 30.5 46.3 28 43.5 28.5 41.3 23.5 40.5 24 37.7 22 36.8 19.5 41 13.5 45.5 18.3 40 16 38 10.3 43.7 8 44 3 43 3 41.7 -0.5 38.5 -2 36.8 -5.5 36',
'-5.5 50 1 51.3 1.5 52.8 -2 56 -2 57.7 -5.5 58.5 -6 56 -3 54 -5 52','-10 52 -6.3 52.3 -6 55 -9.5 54.3','-24 65.5 -18 66.3 -14 65 -19 63.4',
'131 31.5 136 33.6 140.8 35.5 142 39.5 140 41 137 37 131 34.3','140 42 145 43.5 142 45.5','142 46 144.5 49 142.5 54',
'95.5 5.5 104 -2.5 105.5 -5.8 101 -2.5','109 1.5 117 7 118 1 115.5 -4 110 -3','105.5 -6.5 114.5 -7.8 114 -8.6 106 -7.4','119.5 -5 119.5 0 125 1.3 121 -1 123 -5','131 -.8 138 -1.7 145 -4.5 150.5 -10.5 143 -9 138 -8 133 -4','120.5 18.5 122 18.3 124 12.5 126 7 122 7.5 122.5 11 120.5 14','80 9.5 81.8 7 80.3 6',
'173 -35 178 -38 175.3 -41.5 173.8 -39.2','173 -40.6 174 -42 171 -44.5 168.5 -46.6 167 -45.5','145 -41 148 -41 147 -43.5',
'114 -22 122 -18 126 -14 130.5 -12 136.5 -12 136 -15.5 140.5 -17.5 142.3 -11 146 -19 150 -22.5 153.3 -27 151.5 -33 150 -37.5 146.5 -39 143 -38.7 138 -35.5 135.5 -34.7 131 -31.5 124 -33 118 -35 115 -34 115.5 -31'].map(Q);
const DRY=['-13 26 -5 31 10 32 25 31 33 28 36 20 25 16 5 16.5 -14 18','37 28 46 29 52 23 54 18.5 46 15 41 21','53 35 62 43 75 44 90 41 104 43 108 40 95 37 78 38 66 30 58 28','118 -21 130 -18.5 141 -22 142 -30 130 -30 121 -31','15 -19 23 -20 23 -27 17 -29','-118 38 -107 37 -103 29 -110 31','-70 -18 -68 -19 -69 -27 -71 -26','-70 -38 -66 -40 -67 -48 -71 -48'].map(Q);
const WET=['-76 2 -62 5 -51 1 -50 -7 -62 -12 -74 -10','10 3 22 4 29 1 26 -5 14 -5','109 1 116 5 117 0 114 -3','-125 50 -100 57 -80 50 -66 49 -78 46 -95 50','30 62 60 62 100 62 130 60 130 52 100 54 60 56 32 57'].map(Q);
const NICE=['-73 78 -60 82 -33 83.5 -18 80 -20 74 -25 70.5 -38 65.5 -43 60 -49 62 -53 67 -54 71 -60 76','-180 -78 -150 -77 -125 -73.5 -100 -73 -75 -72 -68 -67 -58 -63.5 -62 -70 -60 -75 -35 -78 -20 -73 0 -70 30 -69 60 -67 90 -66.5 120 -67 145 -67.5 170 -72 165 -78'].map(Q);
const SEA=['47 45 53 46.5 53 42 54 37.5 50 37.3 49.5 41','-92 47 -85 48.5 -84.5 46 -87 42 -88 46','-83 43 -79 44 -76 44 -80 42','32 0 34 0 34 -2.5 32 -2.5'].map(Q);
/* Orthographic globe. o = {rot,tilt,warm,ice,cloud,grid} */
const globe=(g,R,o)=>{const D=Math.PI/180,a0=o.tilt*D,sa=Math.sin(a0),ca=Math.cos(a0);
 const pr=(lo,la)=>{const l=(lo-o.rot)*D,b=la*D,cb=Math.cos(b),x=cb*Math.sin(l),y=ca*Math.sin(b)-sa*cb*Math.cos(l),z=sa*Math.sin(b)+ca*cb*Math.cos(l);return[x*R,-y*R,z]};
 const shp=(P,x)=>{const o2=[];let vis=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];let dl=b[0]-a[0];if(dl>180)dl-=360;if(dl<-180)dl+=360;const n=Math.max(1,Math.ceil(Math.max(Math.abs(dl),Math.abs(b[1]-a[1]))/12));for(let k=0;k<n;k++){let q=pr(a[0]+dl*k/n,a[1]+(b[1]-a[1])*k/n);if(q[2]>=0)vis=1;else{const m=Math.hypot(q[0],q[1])||1;q=[q[0]/m*R,q[1]/m*R]}o2.push(q)}}return vis?poly(o2,x):''};
 const w=o.warm/100,oc=mix('#2c7cc4','#c27a86',w*.42),L1=mix('#76ad55','#cf9a4a',w*.8),L2=mix('#e0bd77','#e08a48',w*.8),L3=mix('#3f8a48','#a58a3c',w*.7);
 let s=`<circle r="${R}" fill="${oc}"/>`;const r=rng(6),ring=(n,b,am)=>Array.from({length:40},(_,i)=>[i*9-180,n*(b+am*Math.sin(i*1.3)+am*.7*Math.cos(i*2.1))]);
 if(o.ice)s+=shp(ring(1,90-o.ice*.2,1.6),`fill="#f2f9fd"`)+shp(ring(-1,82-o.ice*.2,1.6),'fill="#dcedf7"');
 LAND.forEach(q=>s+=shp(q,`fill="${L1}" stroke="${lt(L1,.35)}" stroke-width="${f(R*.008)}" stroke-linejoin="round"`));WET.forEach(q=>s+=shp(q,`fill="${L3}" opacity=".75"`));DRY.forEach(q=>s+=shp(q,`fill="${L2}" opacity=".9"`));SEA.forEach(q=>s+=shp(q,`fill="${lt(oc,.08)}"`));NICE.forEach(q=>s+=shp(q,'fill="#f6fbff"'));
 if(o.grid){let d='';const G=(F,n)=>{let on=0;for(let i=0;i<=n;i++){const q=F(i);if(q[2]>0){d+=(on?'L':'M')+f(q[0])+' '+f(q[1]);on=1}else on=0}};for(let l=-180;l<180;l+=30)G(i=>pr(l,-90+i*6),30);for(let b=-60;b<=60;b+=30)G(i=>pr(i*8,b),45);s+=st(d,'#ffffff',.9,'opacity=".45"')}
 let c1='',c2='';for(let i=0;i<o.cloud*.36;i++){const la=[54,40,8,-6,-44,-57][i%6]+(r()-.5)*14,l0=r()*360-180,n=5+Math.floor(r()*6),dr=(la>0?1:-1)*(Math.abs(la)>20?1.5:.2);for(let k=0;k<n;k++){const t=k/(n-1),e=pr(l0+k*4.6,la+k*dr+Math.sin(k*2+i)*1.2),q=R*(.022+.05*Math.sin(Math.PI*(.12+t*.8)))*(.8+r()*.5),z=Math.max(0,e[2]);if(e[2]<.15)continue;const a=Math.atan2(e[1],e[0])*57.3,b=z*.55+.3,d=`M${f(e[0]-q*1.5)} ${f(e[1])}a${f(q*1.5)} ${f(q*b*.8)} 0 1 0 ${f(q*3)} 0a${f(q*1.5)} ${f(q*b*.8)} 0 1 0 ${f(-q*3)} 0`;c1+=d;if(k%2)c2+=`M${f(e[0]-q)} ${f(e[1]-q*.2)}a${f(q)} ${f(q*b*.5)} 0 1 0 ${f(q*2)} 0a${f(q)} ${f(q*b*.5)} 0 1 0 ${f(-q*2)} 0`}}s+=pth(c1,'fill="#ffffff" opacity=".62"')+pth(c2,'fill="#ffffff" opacity=".85"');
 // warming glow at high latitude, then limb shading and highlight
 for(let i=0;i<11;i++){const k=i/11,d=R*(.62-k*.5),q=R*(1.22-k*.1);s+=`<path d="M${-R} 0a${R} ${R} 0 1 1 ${2*R} 0a${R} ${R} 0 1 1 ${-2*R} 0ZM${f(-d-q)} ${f(-d)}a${f(q)} ${f(q)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2*q)} 0Z" fill="#0b1538" opacity=".075" clip-path="${g.clip('gl'+Math.round(R),`<circle r="${R}"/>`)}"/>`}
 return s+glow(-R*.36,-R*.42,R*.1,R*.5,'#ffffff',.035,7)};
SF.W.globe=globe;SF.W.GEO={LAND,DRY,WET,SEA,NICE};
def('globeEarth',{n:'کره‌ی زمین',en:'Earth globe',g:'earth',k:'زمین قاره اقلیم گرمایش جهانی نقشه کره globe continents climate warming world map ice',
 d:{rot:35,tilt:22,warm:0,ice:45,cloud:45,grid:0},box:()=>({x:-124,y:-124,width:248,height:248}),
 par:[['rot','طول جغرافیایی روبه‌رو|Facing longitude',-180,180,1],['tilt','عرض جغرافیایی روبه‌رو|Facing latitude',-80,80,1],['warm','گرمایش|Warming',0,100,1],['ice','یخ دریا|Sea ice',0,100,1],['cloud','ابر|Clouds',0,100,1],['grid','نصف‌النهار و مدار|Graticule',0,1,1]],
 draw(p,g){const c=mix('#7cc4f5','#ff8a5c',p.warm/100);return glow(0,0,110,123,c,.13,5)+globe(g,110,p)}});

const fish=(x,y,s,c,d=1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s*d*10)/10} ${s})"><path d="M-9 0Q0 -7 10 0Q0 7 -9 0ZM-7 0L-15 -5Q-12 0 -15 5Z" fill="${c}"/><path d="M-7 1Q0 6 9 1Q0 3 -7 1Z" fill="#ffffff" opacity=".45"/><circle cx="6" cy="-1" r="1.2" fill="#0a1a2e"/></g>`;
def('oceanlayers',{n:'لایه‌های اقیانوس',en:'Ocean layers',g:'earth',k:'دریا موج عمق نور ترموکلاین ماهی اقیانوس شناسی ocean depth zones waves thermocline deep sea marine light',
 d:{wave:45,light:55,life:60,thermo:1,mount:45,vent:1},
 par:[['wave','بلندی موج|Wave height',0,100,1],['light','نفوذ نور|Light penetration',5,100,1],['life','جانداران|Marine life',0,100,1],['thermo','نمایه‌ی دما|Temperature profile',0,1,1],['mount','کوه زیردریا|Seamount',0,100,1],['vent','دودکش گرمابی|Hydrothermal vent',0,1,1]],
 draw(p,g){const X=140,D=262,dx=56,dy=-42,A=p.wave*.11,r=rng(9),y=x=>A*(Math.sin(x*.075)+.45*Math.sin(x*.16+1)),y0=-120,Y=[0,.15,.4,.72,1].map(t=>y0+t*D),C=['#5cc7e2','#2b8fc4','#1a5e98','#113c6c','#0a2248'];let s='';
  Y.slice(0,4).forEach((a,i)=>{const b=Y[i+1];s+=poly([[X,a+(i?0:y(X))],[X+dx,a+dy+(i?0:y(X+30))],[X+dx,b+dy],[X,b]],`fill="${g.lin(dk(C[i],.24),dk(C[i+1],.3))}"`)});
  s+=poly([[X,Y[4]],[X+dx,Y[4]+dy],[X+dx,Y[4]+dy+24],[X,Y[4]+24]],'fill="#4a4038"');
  // surface, back to front
  for(let k=7;k>=0;k--){const t=k/7,q=[];for(let x=-X;x<=X;x+=8)q.push([x+dx*t,y0+dy*t+y(x+k*22)*(1-t*.25)]);const nx=(k-1)/7,q2=k?[]:null;if(k)for(let x=-X;x<=X;x+=8)q2.push([x+dx*nx,y0+dy*nx+y(x+(k-1)*22)*(1-nx*.25)]);if(k)s+=poly([...q,...q2.reverse()],`fill="${k%2?'#9be0ee':'#7fd2e8'}" stroke="#7fd2e8" stroke-width=".6"`)}
  const T=[];for(let x=-X;x<=X;x+=5)T.push([x,y0+y(x)]);
  s+=poly([...T,[X,Y[1]],[-X,Y[1]]],`fill="${g.lin(C[0],C[1])}"`);for(let i=1;i<4;i++)s+=rc(-X,Y[i],2*X,Y[i+1]-Y[i],g.lin(C[i],C[i+1]));
  const Ld=18+p.light*1.35;[-96,-34,28,88].forEach((x,i)=>{for(let k=0;k<4;k++){const l=Ld*(1-k*.2),w=9+i%2*5;s+=poly([[x,y0+y(x)+2],[x+w,y0+y(x+w)+2],[x+w-l*.12+l*.14,y0+l],[x-l*.3,y0+l]],'fill="#fffbe0" opacity=".13"')}});
  for(let i=1;i<4;i++)s+=ln([[-X,Y[i]],[X,Y[i]]],'#ffffff',1.4,'stroke-dasharray="3 7" opacity=".55"');
  // sea floor
  const mh=p.mount*1.15,fl=x=>Y[4]-9-mh*Math.exp(-Math.pow((x+62)/34,2))-5*Math.sin(x*.05+1);const F=[];for(let x=-X;x<=X;x+=5)F.push([x,fl(x)]);s+=poly([...F,[X,Y[4]+24],[-X,Y[4]+24]],`fill="${g.lin('#a08a6e','#5a4a3c')}"`)+ln(F,'#cdb694',2.4);
  if(p.mount>25)s+=poly(F.filter(q=>q[0]>=-62&&q[0]<=20).concat([[-40,Y[4]-6]]),'fill="#3f342e" opacity=".35"');
  if(p.vent){const vx=70,vy=fl(70);for(let i=0;i<7;i++)s+=`<circle cx="${f(vx+3+Math.sin(i)*4+i*2)}" cy="${f(vy-32-i*8)}" r="${f(4+i*1.7)}" fill="#8b93a5" opacity="${f(.75-i*.09)}"/>`;s+=pth(`M${vx-13} ${f(vy+3)}L${vx-5} ${f(vy-28)}h11L${vx+17} ${f(vy+3)}Z`,`fill="${g.lin('#8d7664','#3e322c',0)}"`)+el(vx+.5,vy-28,5.5,2,'#ff9a4a')+st(`M${vx+20} ${f(vy+2)}v-13M${vx+26} ${f(vy+2)}v-9M${vx-18} ${f(vy+2)}v-10`,'#f3efe6',3)+st(`M${vx+20} ${f(vy-12)}v-3M${vx+26} ${f(vy-8)}v-3M${vx-18} ${f(vy-9)}v-3`,'#e2503d',4)}
  // life by zone
  const n=p.life/100;for(let i=0;i<Math.round(n*13);i++)s+=fish(34+(i%5)*17+r()*6,Y[0]+46+Math.floor(i/5)*12+r()*5,.62,i%3?'#ffd166':'#ff9f55');
  if(n>.15)s+=`<g transform="translate(0 ${f(Y[1]+44)})"><path d="M-46 2C-30 -17 10 -19 34 -4C40 -8 46 -13 52 -13C50 -6 50 0 53 7C46 6 40 2 34 1C14 15 -30 17 -46 2Z" fill="${g.lin('#7f9cc0','#36507a')}"/><path d="M-44 4C-28 15 6 13 26 3C6 7 -26 8 -44 4Z" fill="#d6e4f2"/><path d="M-10 9l-9 14l14 -9z" fill="#36507a"/><circle cx="-33" cy="0" r="1.7" fill="#0a1a2e"/></g>`;
  if(n>.35)[[74,.36,1],[104,.46,.7]].forEach(([x,t,k])=>s+=`<g transform="translate(${x} ${f(y0+t*D)}) scale(${k})">${st('M-8 2q-3 10 1 18t-2 16M-2 3q3 10 0 20t2 14M5 2q-2 9 2 17t0 15','#f7b8dc',1.8,'opacity=".9"')}<path d="M-14 4C-14 -17 14 -17 14 4Q7 0 0 4Q-7 0 -14 4Z" fill="${g.lin('#ffd9ef','#d977b8')}" opacity=".92"/></g>`);
  if(n>.55)s+=`<g transform="translate(24 ${f(y0+.66*D)})">${glow(-24,-17,1,12,'#a8fff0',.16,5)}<path d="M-20 0C-14 -15 12 -15 20 -2L31 -10V11L20 4C10 14 -12 13 -20 3L-10 1Z" fill="${g.lin('#6d5a7c','#2b2038')}"/><path d="M-10 -10Q-16 -22 -24 -17" fill="none" stroke="#6d5a7c" stroke-width="1.8"/><circle cx="-24" cy="-17" r="2.8" fill="#d8fff8"/><circle cx="-9" cy="-4" r="2" fill="#f3efe6"/><path d="M-19 1l3 -3l2 3l3 -3l2 3" stroke="#f3efe6" stroke-width="1.2" fill="none"/></g>`;
  if(p.thermo){const q=[];for(let i=0;i<=30;i++){const t=i/30;q.push([-X+26+84/(1+Math.exp((t-.2)*17))+10*(1-t),y0+12+t*(D-34)])}s+=ln(q,'#ffffff',5.5,'opacity=".35"')+ln(q,'#ff6b4a',3.2)}
  s+=ln(T,'#ffffff',3,'opacity=".95"');
  return s}});

def('watercycle',{n:'چرخه‌ی آب',en:'Water cycle',g:'earth',k:'هیدرولوژی تبخیر بارش رواناب نفوذ آب زیرزمینی hydrologic cycle evaporation precipitation runoff infiltration groundwater',
 d:{evap:55,rain:55,runoff:50,gw:45,sun:1,lab:'none'},
 par:[['evap','تبخیر|Evaporation',0,100,1],['rain','بارش|Precipitation',0,100,1],['runoff','رواناب|Runoff',0,100,1],['gw','جریان زیرزمینی|Groundwater flow',0,100,1],['sun','خورشید|Sun',0,1,1],['lab','نوشته|Labels',LG]],
 draw(p,g,L){const I=iso(165),P=(u,v,z)=>{const q=I(u,v,z);return[q[0],q[1]-62]},r=rng(14),sh=v=>.62+.05*Math.sin(v*7),rx=v0=>v0;
  const rv=u=>.5+.1*Math.sin(u*9),rw=.008+p.runoff*.00035;
  const h=(u,v)=>{const c=sh(v);if(u>c)return 0;const t=(c-u)/c,q=Math.abs(v-rv(u)),val=1-Math.exp(-Math.pow(q/.16,2));return Math.max(1,3+t*16+Math.pow(t,1.7)*108*(.25+.75*val)*(.8+.2*Math.sin(v*14+u*9)+.08*Math.sin(v*31))-(q<rw?2:0))};
  let s='';const zb=-62;
  // cut faces: land and sea on the left face, sea on the right face
  const n=44,T=Array.from({length:n+1},(_,i)=>i/n),c1=sh(1),bed=u=>u<c1?h(u,1):-Math.min(40,(u-c1)*150);
  s+=poly([...T.map(u=>P(u,1,0)).filter((_,i)=>T[i]>=c1-.02),P(1,1,-41),...T.filter(u=>u>=c1).reverse().map(u=>P(u,1,bed(u)))],`fill="${g.lin('#4fb0e0','#1f6ca8')}"`);
  const wtb=u=>u<c1?Math.min(h(u,1)-6,-14+(1-u/c1)*22):-14;
  s+=poly([...T.map(u=>P(u,1,bed(u))),P(1,1,zb),P(0,1,zb)],'fill="#b98a55"')+poly([...T.map(u=>P(u,1,Math.min(bed(u),wtb(u)))),P(1,1,zb),P(0,1,zb)],'fill="#5ba4cf"')+poly([...T.map(u=>P(u,1,-46-4*Math.sin(u*8))),P(1,1,zb),P(0,1,zb)],'fill="#6f6b7a"');
  s+=ln(T.filter(u=>u<c1).map(u=>P(u,1,wtb(u))),'#d8f1ff',2);
  s+=poly([P(1,0,0),P(1,1,0),P(1,1,-40),P(1,0,-40)],`fill="${g.lin('#2f86bd','#154c80')}"`)+poly([P(1,0,-40),P(1,1,-40),P(1,1,zb),P(1,0,zb)],'fill="#4a4653"');
  s+=mesh(40,34,P,h,(u,v,z)=>{const c=sh(v),q=Math.abs(v-rv(u));if(u>c)return[u-c<.03?'#9adbe8':['#4aa8dc','#54b0e1','#43a0d5'][Math.floor((u*23+Math.sin(v*13)*1.2))%3],1];if(c-u<.03)return'#ecd9a4';if(z>82)return'#fafdff';if(z>58)return'#9a938c';return Math.sin(u*21)*Math.sin(v*19)>.1?'#6ea652':'#8cbc62'},.0042);
  const tr=[];for(let i=0;i<90;i++){const u=.08+r()*.5,v=.03+r()*.93,z=h(u,v);if(z>8&&z<56&&Math.abs(v-rv(u))>.05&&u<sh(v)-.05)tr.push([u,v,z])}tr.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([u,v,z],i)=>{const q=P(u,v,z);s+=pine(...q,10+(i%4)*2)});
  const R=[];for(let i=0;i<=16;i++){const u=.17+i/16*.46;R.push(P(u,rv(u),h(u,rv(u))+1))}if(p.runoff)s+=st(sm(R),'#3f97d0',f(2.5+p.runoff*.09))+st(sm(R),'#9adcf3',f(1+p.runoff*.03));if(p.runoff)for(let i=0;i<4;i++)s+=run('M'+pt(R),8-p.runoff*.05,i*1.9,'<circle r="2" fill="#ffffff"/>');
  // sun, clouds, rain
  if(p.sun){let q='';for(let i=0;i<14;i++)q+=`<path d="M-3 -29L0 -41L3 -29Z" fill="#f4a62a" transform="rotate(${f(i*25.7)})"/>`;s+=`<g transform="translate(142 -152)">${q}${ball(g,0,0,25,'#f8b93a')}</g>`}
  const cl=[-58,-150];for(let i=0;i<p.rain*.42;i++){const x=cl[0]-54+r()*104;s+=`<g>${drift(-8,58,1.5,r()*1.5)}<path d="M${f(x)} ${cl[1]+16}l-2 10" stroke="#3f97dc" stroke-width="2.6" stroke-linecap="round"/></g>`}
  s+=cloud(g,cl[0]+34,cl[1]-8,.72,'#ffffff','#b9c8d8')+cloud(g,cl[0]-8,cl[1],.92,'#f6fafd','#8fa3b8');
  // fluxes: arrow width follows the flux
  if(p.evap)[[.86,.3],[.86,.62],[.95,.45]].forEach(([u,v],i)=>{const q=P(u,v,4),w=3+p.evap*.075;s+=arr([[q[0],q[1]],[q[0]+9,q[1]-22],[q[0]-7,q[1]-44],[q[0]+2,q[1]-62-p.evap*.18]],L.b,w,'opacity=".92"')});
  if(p.evap)s+=arr([[96,-112],[72,-134],[40,-148]],mix('#8fb8d8',L.paper,.1),7);
  if(p.gw){const a=T.filter(u=>u>.1&&u<.72).filter((_,i)=>i%5===0).map(u=>P(u,1,-30-u*6));s+=arr(a,'#0f4f86',3+p.gw*.07)}
  if(p.lab!=='none'){const t=p.lab==='fa'?['تبخیر','بارش','رواناب','آب زیرزمینی']:['Evaporation','Precipitation','Runoff','Groundwater'];const B=(x,y,k)=>{const w=t[k].length*10.4+18;return rc(x-w/2,y-19,w,27,L.paper,13,'opacity=".88"')+tx(x,y,t[k],L.ink,18)};s+=B(128,-92,0)+B(-128,-112,1)+B(20,-14,2)+B(-98,98,3)}
  return s}});

def('cityblock',{n:'بافت شهری',en:'City block',g:'earth',k:'شهر ساختمان جزیره گرمایی فضای سبز شهرسازی urban heat island building green city density',
 d:{dens:70,high:55,green:35,roof:0,lit:20},
 par:[['dens','تراکم ساختمان|Building density',10,100,1],['high','بلندی ساختمان|Building height',5,100,1],['green','فضای سبز|Green cover',0,100,1],['roof','بام سبز|Green roofs',0,100,1],['lit','پنجره‌ی روشن|Lit windows',0,100,1]],
 draw(p,g){const I=iso(150),N=4,c=1/N,rd=.05,r=rng(23);let s=ibox(I,0,0,-20,1,1,14,['#6d6a74','#7a5a42','#573e30'])+ibox(I,0,0,-6,1,1,6,['#8c8f99','#5a5c66','#44454f']);
  for(let k=1;k<N;k++){s+=ln([I(k*c,.01),I(k*c,.99)],'#f3efe6',1.6,'stroke-dasharray="7 7"')+ln([I(.01,k*c),I(.99,k*c)],'#f3efe6',1.6,'stroke-dasharray="7 7"')}
  const L0=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)L0.push([i,j,r(),r(),r(),r()]);const rank=[...L0].sort((a,b)=>a[2]-b[2]),nb=Math.round(p.dens/100*(N*N-(p.green>70?3:1)));const isB=new Set(rank.slice(0,nb));
  const col=['#e8d8c2','#c9d6e4','#d98f6c','#b7c3cf','#f0e6d2','#9fb3c8'];
  L0.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(q=>{const[i,j,a,b,e,z]=q,x=i*c+rd*.6,y=j*c+rd*.6,w=c-rd*1.2,B=isB.has(q);
   s+=ibox(I,x,y,0,w,w,2.5,B?['#cfc9bf','#a39d94','#857f78']:p.green>10+a*30?['#8cc063','#6b9a49','#4c7436']:['#d9cbb2','#a39d94','#857f78']);
   const tr=(X,Y,h)=>{const t=I(X,Y,2.5);s+=el(t[0]+3,t[1]+1,h*.3,h*.13,'#3f5a34','opacity=".45"')+tree(t[0],t[1],h,z>.5?'#5b9c47':'#6dac4c')};
   if(!B){const n=Math.round(p.green*.07);const A=[];for(let k=0;k<n;k++)A.push([x+.03+r()*(w-.06),y+.03+r()*(w-.06)]);A.sort((m,o)=>m[0]+m[1]-o[0]-o[1]).forEach(m=>tr(m[0],m[1],22+r()*9));if(p.green>45&&a>.5){const t=I(x+w/2,y+w/2,2.5);s+=el(t[0],t[1],17,8.5,'#4fa9dc')+el(t[0]-2,t[1]-1,11,5,'#8fd3f2')}return}
   const cen=1.15-Math.hypot(i-1.2,j-1.2)*.22,H=Math.max(10,(14+p.high*1.35*(.35+b*.85))*Math.max(.45,cen)),m=.022,C=col[Math.floor(e*6)],bw=w-2*m,bd=w-2*m;
   const blk=(X,Y,Z,W,D,h)=>{let o=ibox(I,X,Y,Z,W,D,h,[lt(C,.3),C,dk(C,.3)]);const fl=Math.floor((h-4)/9),nw=Math.max(2,Math.round(W*36));let d1='',d2='',l1='',l2='',m1='',m2='';const Lf=(u,v)=>I(X+W*u,Y+D,v),Rf=(u,v)=>I(X+W,Y+D-D*u,v);
    // window bands per floor, lit runs over them, wall-coloured mullions on top
    const A=(F,a,b,zz)=>{const p0=F((a+.2)/nw,zz),p1=F((b+.8)/nw,zz),x=f(p1[0]-p0[0]),y=f(p1[1]-p0[1]);return`M${f(p0[0])} ${f(p0[1])}l${x} ${y}v-4.8l${-x} ${f(-y)}z`},lit=(F,zz)=>{let q='',a=-1;for(let t=0;t<=nw;t++){const on=t<nw&&r()*100<p.lit;if(on&&a<0)a=t;if(!on&&a>=0){q+=A(F,a,t-1,zz);a=-1}}return q};
    for(let k=0;k<fl;k++){const zz=Z+4+k*9;d1+=A(Lf,0,nw-1,zz);d2+=A(Rf,0,nw-1,zz);l1+=lit(Lf,zz);l2+=lit(Rf,zz)}
    if(fl>0)for(let t=1;t<nw;t++)[Lf,Rf].forEach((F,i)=>{const q=F(t/nw,Z+3),e=`M${f(q[0])} ${f(q[1])}v${f(-fl*9)}`;i?m2+=e:m1+=e});
    return o+(d1?pth(d1,'fill="#5f86a8"'):'')+(d2?pth(d2,'fill="#34506c"'):'')+(l1?pth(l1,'fill="#ffe28a"'):'')+(l2?pth(l2,'fill="#f3b94e"'):'')+(m1?`<path d="${m1}" stroke="${C}" stroke-width="2"/><path d="${m2}" stroke="${dk(C,.3)}" stroke-width="2"/>`:'')};
   s+=blk(x+m,y+m,2.5,bw,bd,H);let tz=2.5+H,ix=x+m,iy=y+m,iw=bw;if(H>62){s+=blk(x+m+.025,y+m+.025,tz,bw-.05,bd-.05,H*.28);ix+=.025;iy+=.025;iw-=.05;tz+=H*.28}
   if(a*100<p.roof||b*100<p.roof*.8)s+=ibox(I,ix+.008,iy+.008,tz,iw-.016,iw-.016,2.5,['#7fbd5a','#5c9445','#446f35'])+(()=>{const t=I(ix+iw/2,iy+iw/2,tz+3);return crown(t[0]-6,t[1]-3,5,'#4f8f46')+crown(t[0]+7,t[1]-3,4.5,'#5b9c47')})();
   else s+=ibox(I,ix+iw*.2,iy+iw*.25,tz,iw*.32,iw*.32,5,['#dfe5ea','#a9b3bd','#7c8791']);
   if(p.green>40)tr(x+w-.012,y+w-.012,17)});
  const car=(x,y,cc,a)=>s+=(a?ibox(I,x,y,0,.035,.018,4,cc)+ibox(I,x+.008,y,4,.018,.018,3,'#cfe3f1'):ibox(I,x,y,0,.018,.035,4,cc)+ibox(I,x,y+.008,4,.018,.018,3,'#cfe3f1'));
  car(.505,.86,'#d9472f',0);car(.77,.505,'#f0b63a',1);car(.255,.93,'#3a78c2',0);car(.9,.755,'#f4f4f4',1);
  return s}});

def('forest',{n:'قطعه‌ی جنگل',en:'Forest patch',g:'earth',k:'درخت جنگل زدایی بوم زیست تنوع زیستی کربن پاییز forest trees deforestation ecosystem carbon season woodland',
 d:{dens:65,con:35,age:60,cut:0,season:'summer'},
 par:[['dens','انبوهی|Density',5,100,1],['con','سهم سوزنی‌برگ|Conifer share',0,100,1],['age','سن درختان|Stand age',10,100,1],['cut','جنگل‌زدایی|Deforestation',0,100,1],['season','فصل|Season',['summer:تابستان|Summer','autumn:پاییز|Autumn','winter:زمستان|Winter']]],
 draw(p,g){const I=iso(145),r=rng(31),W=p.season==='winter',A=p.season==='autumn',top=W?'#eef4f8':A?'#b9ae62':'#86b75a';
  let s=ibox(I,0,0,-34,1,1,14,['#6d5a4a','#7c6f73','#5b5058'])+ibox(I,0,0,-22,1,1,18,['#6d5a4a','#9b6e45','#6b482d'])+ibox(I,0,0,-6,1,1,6,[top,W?'#cfdce6':'#5f8a3f',W?'#a9bccb':'#42652c']);
  let gt='';for(let i=0;i<150;i++){const q=I(.03+r()*.94,.03+r()*.94);gt+=`M${f(q[0])} ${f(q[1])}l-1.5 -4M${f(q[0])} ${f(q[1])}l1.8 -4.4`}s+=st(gt,W?'#cdd9e2':A?'#d8b04e':'#6a9c45',1.4);
  let d='';for(let i=0;i<22;i++){const x=.05+i/21*.9;d+=`M${f(I(x,1)[0])} ${f(I(x,1)[1]+7)}q${f((r()-.5)*8)} 7 ${f((r()-.5)*12)} ${f(8+r()*8)}`}s+=st(d,'#c99f72',1.5,'opacity=".7"');
  const T=[],n=Math.round(6+p.dens*.62);for(let i=0;i<n*4&&T.length<n;i++){const x=.05+r()*.9,y=.05+r()*.9;if(T.every(q=>Math.hypot(q[0]-x,q[1]-y)>.075-p.dens*.0002))T.push([x,y,r(),r(),r()])}
  T.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,a,b,c])=>{const q=I(x,y);if(x*.8+b*.35>1.12-p.cut*.0115){const w=3+p.age*.04;s+=vcyl(g,q[0],q[1],w,w*.5,6,'#8f6340','#e2bd8a')+el(q[0],q[1]-6,w*.5,w*.25,'#c49559');if(b>.7)s+=`<g transform="rotate(-24 ${f(q[0])} ${f(q[1])})">${hcyl(g,q[0]+5,q[1]-2,24,4,'#8f6340',2,'#e2bd8a')}</g>`;return}
   const h=(16+p.age*.62)*(.72+b*.5);s+=el(q[0]+h*.16,q[1]+1,h*.32,h*.12,'#22331f',`opacity="${W?.18:.32}"`);
   if(a*100<p.con){const C=W?'#4f7d6c':'#3f8550',H=h*1.25;s+=rc(q[0]-1.6,q[1]-H*.14,3.2,H*.14,'#6b472e');for(let k=0;k<4;k++){const yy=q[1]-H*(.08+k*.2),w=H*(.25-k*.05),hh=H*(.36-k*.015);s+=`<path d="M${f(q[0]-w)} ${f(yy)}Q${f(q[0]-w*.3)} ${f(yy-hh*.35)} ${f(q[0])} ${f(yy-hh)}V${f(yy+w*.18)}Z" fill="${lt(C,.06+k*.05)}"/><path d="M${f(q[0]+w)} ${f(yy)}Q${f(q[0]+w*.3)} ${f(yy-hh*.35)} ${f(q[0])} ${f(yy-hh)}V${f(yy+w*.18)}Z" fill="${dk(C,.28)}"/>`;if(W)s+=`<path d="M${f(q[0]-w*.75)} ${f(yy-hh*.12)}Q${f(q[0]-w*.25)} ${f(yy-hh*.4)} ${f(q[0])} ${f(yy-hh)}Q${f(q[0]+w*.05)} ${f(yy-hh*.45)} ${f(q[0]-w*.2)} ${f(yy-hh*.2)}Z" fill="#ffffff" opacity=".9"/>`}}
   else if(W){let b2='';[-1,1].forEach(k=>[.45,.62,.78].forEach((t,i)=>b2+=`M${f(q[0])} ${f(q[1]-h*t)}l${f(k*h*(.24-i*.04))} ${f(-h*.2)}m${f(-k*h*.1)} ${f(h*.09)}l${f(k*h*.02)} ${f(-h*.14)}`));s+=st(`M${f(q[0])} ${f(q[1])}V${f(q[1]-h)}`,'#7a5a47',2.8)+st(b2,'#7a5a47',1.6)}
   else s+=tree(q[0],q[1],h,A?['#d9812e','#c9512c','#e0b03a','#a9a03f'][Math.floor(c*4)]:['#5b9c47','#6dab4a','#4f8f4a'][Math.floor(c*3)])});
  return s}});

def('atmosphere',{n:'ستون جو و گازهای گلخانه‌ای',en:'Greenhouse gas column',g:'earth',k:'اثر گلخانه ای جو تابش کربن دی اکسید متان گرمایش greenhouse effect atmosphere CO2 methane radiation infrared',
 d:{co2:10,ch4:4,h2o:6,solar:60,cloud:1},
 par:[['co2','مولکول CO₂|CO₂ molecules',0,24,1],['ch4','مولکول CH₄|CH₄ molecules',0,12,1],['h2o','بخار آب|Water vapour',0,16,1],['solar','تابش خورشید|Sunlight',20,100,1],['cloud','ابر|Cloud',0,1,1]],
 draw(p,g){const X=108,T=-168,B=118,dx=46,dy=-34,r=rng(27);
  // share of infrared kept: saturating, so doubling adds less each time
  const od=.25+.34*Math.log(1+p.co2*.6)+.16*Math.log(1+p.ch4)+.28*Math.log(1+p.h2o*.7),k=1-Math.exp(-od),q=p.solar/100;let s='';
  s+=poly([[X,T],[X+dx,T+dy],[X+dx,B+dy],[X,B]],`fill="${g.lin('#1b2c66','#4b8fc6')}"`)+poly([[-X,T],[-X+dx,T+dy],[X+dx,T+dy],[X,T]],'fill="#2b3f86"')+rc(-X,T,2*X,B-T,g.lin('#27408f','#a8dcf4'));
  s+=rc(-X,T,2*X,52,g.lin('#1c2a63','#2c549f'));for(let i=0;i<12;i++)s+=`<circle cx="${f(-X+8+r()*(2*X-16))}" cy="${f(T+6+r()*34)}" r="${f(.7+r()*.8)}" fill="#ffffff"/>`;
  [T+52,T+104].forEach(y=>s+=ln([[-X,y],[X,y],[X+dx,y+dy]],'#ffffff',1.4,'stroke-dasharray="4 6" opacity=".7"'));
  // ground
  s+=poly([[X,B],[X+dx,B+dy],[X+dx,B+dy+34],[X,B+34]],'fill="#4f3625"')+rc(-X,B,2*X,34,g.lin('#8f6440','#6b4629'));
  s+=pth(`M${-X} ${B}V${B-12}Q-40 ${B-30} 10 ${B-14}T${X} ${B-16}V${B}Z`,`fill="${g.lin('#8cc063','#5f9a48')}"`)+poly([[X,B-16],[X+dx,B+dy-16],[X+dx,B+dy],[X,B]],'fill="#467838"');
  [[-92,22],[-76,28],[-60,20],[78,24],[94,19]].forEach(([x,h])=>s+=pine(x,B-10,h));
  s+=rc(28,B-32,20,20,'#e9dcc8')+rc(48,B-30,14,18,'#bfae99')+rc(53,B-52,6,24,g.lin('#d97b5c','#9c4934',0));for(let i=0;i<4;i++)s+=`<circle cx="${f(57+i*5)}" cy="${f(B-58-i*8)}" r="${4+i*1.6}" fill="#e6e9ee" opacity="${f(.8-i*.15)}"/>`;
  // short wave in
  const w1=6+q*16;s+=arr([[-X-34,T-30],[-X+12,T+66],[-X+58,B-34]],'#ffd24a',w1)+arr([[-X-34,T-30],[-X+12,T+66],[-X+58,B-34]],'#fff1b0',w1*.35);
  // infrared up, escaping and returned: widths follow the energy budget
  const wv=(x,y0,y1,w,c)=>{const n=Math.max(2,Math.round(Math.abs(y1-y0)/11)),d=Math.sign(y1-y0),m=[];for(let i=0;i<=n;i++)m.push([x+(i>n-2||!i?0:Math.sin(i*1.57)*7),y0+(y1-y0)*i/n]);return arr(m,c,w)};
  const E=5+q*13;s+=wv(0,B-26,T+116,E,'#ff7a4a')+wv(0,T+98,T-26,Math.max(2,E*(1-k)),'#ffab80')+wv(72,T+116,B-(p.cloud?62:58),Math.max(2,E*k),'#e2402c');
  if(p.cloud)s+=cloud(g,70,T+126,.5);
  // molecules sit in the lower, denser air
  const M=[];const add=(n,t)=>{for(let i=0;i<n;i++)M.push(t)};add(p.co2,'CO₂');add(p.ch4,'CH₄');add(p.h2o,'H₂O');M.map((t,i)=>[t,r(),i]).sort((a,b)=>a[1]-b[1]).forEach(([t],i)=>{const n=M.length,c=6,row=Math.floor(i/c),x=-X+[22,58,86,126,166,196][i%c]+(row%2?7:-5)+(r()-.5)*8,y=B-48-row*Math.min(27,150/Math.ceil(n/c))-r()*7;s+=`<g transform="translate(${f(x)} ${f(Math.max(T+118,y))}) rotate(${f(r()*70-35)})">${mol(g,t,0,0,.52)}</g>`});
  return s+ln([[-X,T],[X,T],[X,B]],'#ffffff',1.5,'opacity=".6"')}});

/* ───────── AGRICULTURE ───────── */
/* one crop plant at (x,y): t = growth stage 0..1 */
const crop=(x,y,t,c1,c2,H=1)=>{const h=(5+t*23)*H,X=f(x),Y=f(y),lf=(b,d,l,k)=>`M${X} ${f(y-b)}q${f(d*l*.3)} ${f(-k*1.15)} ${f(d*l)} ${f(-k*.35)}q${f(-d*l*.5)} ${f(-k*.32)} ${f(-d*l)} ${f(k*.35+2.2)}z`,w=4+t*8;
 if(t<.22)return pth(lf(0,-1,w+2,h*.9),`fill="${lt(c1,.2)}"`)+pth(lf(0,1,w+2,h*.9),`fill="${c2}"`);
 let s=pth(lf(h*.1,1,w*1.15,h*.55)+lf(h*.42,1,w,h*.5),`fill="${dk(c2,.2)}"`)+pth(lf(h*.1,-1,w*1.15,h*.55)+lf(h*.42,-1,w,h*.5),`fill="${lt(c1,.1)}"`)+pth(`M${f(x-1.6)} ${Y}Q${f(x-3)} ${f(y-h*.7)} ${f(x-.6)} ${f(y-h*1.05)}Q${f(x+2.6)} ${f(y-h*.6)} ${f(x+1.6)} ${Y}z`,`fill="${lt(c1,.3)}"`);
 if(t>.66)s+=pth(`M${f(x-2.6)} ${f(y-h*.92)}q-1.4 -9 2.4 -14q4.4 5 2.6 14q-2.4 2.4 -5 0z`,'fill="#e9bd4c"')+pth(`M${f(x-1.8)} ${f(y-h*.96)}q-.6 -7 1.6 -11`,'fill="none" stroke="#fbe7a6" stroke-width="1.3"');return s};
SF.W.crop=crop;
def('irrigfield',{n:'مزرعه‌ی آبیاری‌شده',en:'Irrigated field',g:'agri',k:'آبیاری قطره ای بارانی کرتی رطوبت خاک کشاورزی drip sprinkler furrow irrigation field crop stage soil moisture',
 d:{sys:'drip',stage:58,water:60,rows:7,stress:0},
 par:[['sys','روش آبیاری|Irrigation method',['drip:قطره‌ای|Drip','sprinkler:بارانی|Sprinkler','furrow:جویچه‌ای|Furrow','rain:دیم|Rainfed']],['stage','مرحله‌ی رشد|Growth stage',0,100,1],['water','آب آبیاری|Water applied',0,100,1],['rows','ردیف کشت|Crop rows',4,9,1],['stress','تنش خشکی|Drought stress',0,100,1]],
 draw(p,g){const I=iso(158),n=p.rows,r=rng(19),t=p.stage/100,w=p.sys==='rain'?.12:p.water/100,ripe=Math.max(0,(t-.7)/.3),c1=mix(mix('#5fae48','#d9b44a',ripe),'#c2a155',p.stress*.0085),c2=mix(mix('#3f8a3f','#b98f34',ripe),'#94733a',p.stress*.0085),dry='#b98a5a',wet='#6b4a35';
  const sl=p.sys==='sprinkler'?w*.8:w*.25,top=mix(dry,wet,sl);let s=ibox(I,0,0,-62,1,1,18,['#77747f','#837f8b','#5b5764'])+ibox(I,0,0,-44,1,1,30,['#a87a48','#b38655','#83603c'])+ibox(I,0,0,-14,1,1,14,[top,mix('#8a5f3a',wet,sl),dk(mix('#8a5f3a',wet,sl),.3)]);
  // wetted soil on the left cut face: bulbs under drip lines, a front under the others
  const cy=j=>(j+.5)/n,F=(x,z)=>I(x,1,z);
  if(p.sys==='drip'||p.sys==='furrow'){}else{const dz=8+w*34,q=[];for(let i=0;i<=24;i++)q.push(F(i/24,-dz-2.5*Math.sin(i*1.3)));s+=poly([F(0,0),F(1,0),...q.reverse()],'fill="#4a5f78" opacity=".55"')}
  // right cut face shows rows end-on
  if(p.sys==='drip'||p.sys==='furrow')for(let j=0;j<n;j++){const R=(.02+w*.035)*(7/n+.3),y=cy(j)-(p.sys==='furrow'?.5/n:0);if(y<.02)continue;const q=[];for(let a=0;a<=14;a++){const b=a/14*Math.PI;q.push(I(1,y+Math.cos(b)*R*(p.sys==='furrow'?1.15:.95),-Math.sin(b)*R*158*(p.sys==='furrow'?.9:1.15)))}s+=poly(q,'fill="#33475f" opacity=".6"');s+=poly(q.map((m,i)=>{const o=I(1,y,0);return[o[0]+(m[0]-o[0])*.6,o[1]+(m[1]-o[1])*.6]}),'fill="#3f7fb4" opacity=".7"')}
  for(let j=0;j<n;j++){const y=cy(j),d=.5/n;s+=poly([I(0,y-d*.62),I(1,y-d*.62),I(1,y-d*.05),I(0,y-d*.05)],`fill="${lt(top,.17)}"`)+poly([I(0,y-d*.05),I(1,y-d*.05),I(1,y+d*.5),I(0,y+d*.5)],`fill="${lt(top,.05)}"`)+poly([I(0,y+d*.5),I(1,y+d*.5),I(1,y+d),I(0,y+d)],`fill="${dk(top,.2)}"`);
   if(p.sys==='drip')s+=poly([I(0,y-d*(.1+w*.5)),I(1,y-d*(.1+w*.5)),I(1,y+d*(.1+w*.5)),I(0,y+d*(.1+w*.5))],`fill="${wet}" opacity=".6"`)}
  if(p.sys==='furrow'&&w>0)for(let j=1;j<n;j++){const y=j/n,d=.05/n+w*.2/n,a=I(0,y),b=I(1,y);s+=poly([I(0,y-d),I(1,y-d),I(1,y+d),I(0,y+d)],'fill="#4fa9dc"')+flow(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`,'#c9ecfb',1.5,1.4,'6 14')}
  const m=13,spr=[];
  for(let j=0;j<n;j++){const y=cy(j);if(p.sys==='drip'){const a=I(0,y+.012),b=I(1,y+.012);s+=ln([a,b],'#23262e',2.6);let dr='';for(let i=0;i<m;i++){const q=I((i+.5)/m,y+.012);dr+=`M${f(q[0])} ${f(q[1]-1)}q3 4 0 5.5q-3 -1.5 0 -5.5`}if(w)s+=pth(dr,'fill="#6cc3f5"')}
   for(let i=0;i<m;i++){const q=I((i+.5)/m+(r()-.5)*.01,y);s+=crop(q[0],q[1]+(p.stress>60?1:0),t*(.88+r()*.18),c1,c2,1-p.stress*.004)}
   if(p.sys==='sprinkler'&&j%3===1)[.2,.5,.8].forEach(x=>spr.push(I(x,y+.5/n)))}
  if(p.sys==='drip')s+=ln([I(0,-.02,2),I(0,1.0,2)],'#3d4654',5)+ln([I(0,-.02,3),I(0,1.0,3)],'#8b97a8',1.6);
  spr.forEach(q=>{const x=q[0],y=q[1],H=44;s+=ln([[x,y],[x,y-H]],'#7d8794',3)+ln([[x-.6,y],[x-.6,y-H]],'#d8dee5',1)+rc(x-4,y-H-4,8,5,'#d9472f',2);if(w)[-1,1].forEach(k=>[.5,.8,1.1].forEach((z,i)=>{const R=(16+w*20)*z;s+=flow(`M${f(x)} ${f(y-H-3)}Q${f(x+k*R*.6)} ${f(y-H-18+i*4)} ${f(x+k*R)} ${f(y-14)}`,'#58b4ec',2,.7,'3 6')}))});
  return s}});

def('greenhouse',{n:'گلخانه',en:'Greenhouse',g:'agri',k:'کشت گلخانه ای هیدروپونیک کنترل اقلیم سبزی greenhouse horticulture hydroponic controlled environment glass',
 d:{bays:5,crop:60,vent:40,led:0,kind:'tomato'},
 par:[['bays','دهانه‌ها|Bays',3,7,1],['crop','رشد گیاه|Crop growth',5,100,1],['vent','باز بودن دریچه|Vent opening',0,100,1],['led','نور مصنوعی|Grow lights',0,100,1],['kind','محصول|Crop',['tomato:گوجه|Tomato','lettuce:کاهو|Lettuce']]],
 draw(p,g){const W=300/(p.bays*.19+.62),I0=iso(W),lx=p.bays*.19,ly=.62,ox=-(lx-ly)*W/2,oy=-(lx+ly)*W/4+34,I=(x,y,z)=>{const q=I0(x,y,z);return[q[0]+ox,q[1]+oy]},H=62,R=100,r=rng(7),t=p.crop/100;let s='';
  s+=poly([I(-.05,-.05),I(lx+.05,-.05),I(lx+.05,ly+.05),I(-.05,ly+.05)],'fill="#8dbd66"')+ibox((x,y,z)=>I(x,y,z),-.05,-.05,-12,lx+.1,ly+.1,12,['#8dbd66','#8a5f3a','#603f28'])+poly([I(0,0),I(lx,0),I(lx,ly),I(0,ly)],'fill="#d8cdb9"');
  // back walls
  const fr=(a,b,w=2.4,c='#f4f8fa')=>ln([a,b],c,w);s+=poly([I(0,0),I(lx,0),I(lx,0,H),I(0,0,H)],'fill="#bfe3ea" opacity=".55"')+poly([I(0,0),I(0,ly),I(0,ly,H),I(0,ly/2,R),I(0,0,H)],'fill="#a9d6e0" opacity=".55"');
  for(let i=0;i<=p.bays;i++)s+=fr(I(i*.19,0),I(i*.19,0,H),2,'#d7e6ea');
  // crop benches along the length
  [.12,.31,.5].forEach((y,j)=>{const wd=.085;s+=ibox(I,.03,y-wd/2,0,lx-.06,wd,9,['#6b4a35','#e8e4dc','#b9b3a9']);const n=p.bays*(p.kind==='lettuce'?4:3);for(let i=0;i<n;i++){const q=I(.05+(i+.4)/n*(lx-.09),y,9);
    if(p.kind==='lettuce'){const R0=3+t*7;s+=el(q[0],q[1]-R0*.5,R0*1.25,R0*.8,'#4d8f3f')+el(q[0]-R0*.4,q[1]-R0*.7,R0*.75,R0*.6,'#83c457')+el(q[0]+R0*.4,q[1]-R0*.75,R0*.65,R0*.5,'#a6d973')}
    else{const h=8+t*48;s+=ln([q,[q[0],q[1]-h]],'#5f8f3f',1.8);for(let k=0;k<Math.ceil(h/8);k++){const yy=q[1]-3-k*8,d=k%2?1:-1,l=6+t*4;s+=`<path d="M${f(q[0])} ${f(yy)}q${f(d*l*.4)} -7 ${f(d*l)} -1q${f(-d*l*.4)} 5 ${f(-d*l)} 1Z" fill="${k%2?'#3f8a3f':'#63ad4b'}"/><path d="M${f(q[0])} ${f(yy-2)}q${f(-d*l*.4)} -6 ${f(-d*l*.8)} 0q${f(d*l*.4)} 4 ${f(d*l*.8)} 0Z" fill="${k%2?'#76bd56':'#4b9444'}"/>`;if(t>.5&&k%2&&k<Math.ceil(h/8)-1)s+=ball(g,q[0]+d*2,yy+4,2.9,r()<(t-.4)*1.8?'#e2412c':'#9cc04a')}}}});
  if(p.led)[.12,.31,.5].forEach(y=>{const a=I(.06,y,H-6),b=I(lx-.06,y,H-6);s+=poly([a,b,I(lx-.02,y+.05,12),I(.02,y+.05,12)],`fill="#e06bd8" opacity="${f(p.led*.0028)/1}"`.replace('opacity="0"','opacity=".1"'))+ln([a,b],'#5c4a78',4)+ln([[a[0],a[1]+2],[b[0],b[1]+2]],'#ffb3f4',2)});
  // glass skin
  const gl='opacity=".32"';s+=poly([I(0,ly),I(lx,ly),I(lx,ly,H),I(0,ly,H)],`fill="${g.lin('#d8f4fa','#9fd4e4')}" ${gl}`)+poly([I(lx,0),I(lx,ly),I(lx,ly,H),I(lx,ly/2,R),I(lx,0,H)],`fill="${g.lin('#b9e2ec','#7fbccf')}" opacity=".38"`)+poly([I(0,ly,H),I(lx,ly,H),I(lx,ly/2,R),I(0,ly/2,R)],`fill="${g.lin('#ffffff','#bfe6f0')}" opacity=".42"`);
  for(let i=0;i<=p.bays;i++){const x=i*.19;s+=fr(I(x,ly),I(x,ly,H))+fr(I(x,ly,H),I(x,ly/2,R))}for(let i=0;i<p.bays;i+=2){const x=i*.19;s+=poly([I(x+.03,ly,H*.15),I(x+.075,ly,H*.15),I(x+.13,ly,H*.92),I(x+.085,ly,H*.92)],'fill="#ffffff" opacity=".28"')}
  s+=fr(I(0,ly,H),I(lx,ly,H),3.2)+fr(I(0,ly/2,R),I(lx,ly/2,R),3.6)+fr(I(0,ly),I(lx,ly),3.2,'#cfdbe0')+fr(I(lx,0),I(lx,ly),3.2,'#b9c8cf')+fr(I(0,ly,H*.5),I(lx,ly,H*.5),1.6);
  s+=ln([I(lx,0),I(lx,0,H),I(lx,ly/2,R),I(lx,ly,H),I(lx,ly)],'#e3ecf0',3.2)+fr(I(lx,0,H),I(lx,ly,H),2,'#cfdbe0');s+=poly([I(lx,ly*.36),I(lx,ly*.64),I(lx,ly*.64,46),I(lx,ly*.36,46)],'fill="#e9f6f9" opacity=".6" stroke="#e3ecf0" stroke-width="2.6"');
  // roof vents hinge at the ridge
  for(let i=0;i<p.bays;i++)if(i%2===0||p.bays<4){const x0=i*.19+.02,x1=x0+.15,a=p.vent*.0055,yl=.13,z0=R-1,dz=(R-H)/(ly/2)*yl,z1=z0-dz+a*78,y1=ly/2+yl;s+=(p.vent>4?poly([I(x0,ly/2,z0),I(x1,ly/2,z0),I(x1,y1,z0-dz),I(x0,y1,z0-dz)],'fill="#3f6f80" opacity=".5"'):'')+poly([I(x0,ly/2,z0),I(x1,ly/2,z0),I(x1,y1,z1),I(x0,y1,z1)],'fill="#eefafd" opacity=".8" stroke="#ffffff" stroke-width="2.2"');if(p.vent>35)s+=arr([I(x0+.07,y1-.02,z0+2),[I(x0+.07,y1,z0)[0]+4,I(x0+.07,y1,z0)[1]-26-p.vent*.12]],'#f08a4b',4,'opacity=".85"')}
  return s}});

def('fruittree',{n:'درخت میوه با ریشه',en:'Fruit tree with roots',g:'agri',k:'باغ سیب ریشه شکوفه باغبانی درخت orchard apple orange cherry root blossom season',
 d:{size:62,fruit:16,root:60,kind:'apple',season:'summer'},
 par:[['size','بزرگی تاج|Canopy size',25,100,1],['fruit','شمار میوه|Fruit count',0,40,1],['root','عمق ریشه|Root depth',10,100,1],['kind','میوه|Fruit',['apple:سیب|Apple','orange:پرتقال|Orange','cherry:گیلاس|Cherry','olive:زیتون|Olive']],['season','فصل|Season',['spring:بهار، شکوفه|Spring blossom','summer:تابستان|Summer','autumn:پاییز|Autumn','winter:زمستان|Winter']]],
 draw(p,g){const S=.6+p.size*.0075,R=74*S,cy=-62*S-R*.98,r=rng(41),D=24+p.root*1.05,X=118;let s='';
  // soil slab
  s+=poly([[X,0],[X+30,-22],[X+30,D+4],[X,D+26]],'fill="#4b3223"')+rc(-X,0,2*X,D+26,g.lin('#8f6440','#c09a6c'))+poly([[-X,0],[-X+30,-22],[X+30,-22],[X,0]],`fill="${g.lin('#7fb257','#98c56a')}"`);
  let q='';for(let i=0;i<90;i++)q+=`M${f(-X+6+r()*(2*X-14))} ${f(8+r()*(D+12))}h${f(1+r()*3)}`;s+=st(q,'#6b4529',3,'opacity=".45"');
  // roots
  const root=(x,y,a,l,w)=>{const P=[[x,y]];let A=a;for(let i=0;i<5;i++){A+=(r()-.5)*.5;x+=Math.cos(A)*l/5;y+=Math.sin(A)*l/5;x=Math.max(-X+6,Math.min(X-6,x));y=Math.max(5,Math.min(D+18,y));P.push([x,y]);if(w>2.2&&i>0)root(x,y,A+(i%2?.75:-.75),l*.45,w*.45)}s+=st(sm(P),'#7a4f30',f(w))+st(sm(P),'#e0b98a',f(w*.5))};
  const nr=7;for(let i=0;i<nr;i++){const t=i/(nr-1),a=.25+t*(Math.PI-.5),l=Math.min(108,(D+4)/Math.max(.55,Math.sin(a)))*(.85+r()*.2);root((.5-t)*14,2,a,l,5)}
  const soft=['#5b9c47','#6dab4a'],K={spring:'#8fc26a',summer:'#559a45',autumn:'#d58a34',winter:null}[p.season],ev=p.kind==='olive'||p.kind==='orange',C=ev?(p.kind==='olive'?'#7f9a66':'#4a9444'):K;
  s+=el(8,-7,R*.8,9,'#2b3f22','opacity=".28"');
  // trunk and limbs
  const tw=9*S+2,yt=-58*S;s+=pth(`M${f(-tw*1.7)} 3Q${f(-tw*.8)} -8 ${f(-tw*.75)} ${f(yt)}L${f(-R*.45)} ${f(cy+R*.1)}L${f(-R*.36)} ${f(cy+R*.06)}L0 ${f(yt-14*S)}L${f(R*.36)} ${f(cy)}L${f(R*.46)} ${f(cy+R*.05)}L${f(tw*.75)} ${f(yt)}Q${f(tw*.8)} -8 ${f(tw*1.8)} 3Z`,`fill="${g.lin('#a87a52','#5d3d29',0)}"`)+st(`M${f(-tw*.3)} -6Q${f(-tw*.1)} ${f(yt*.5)} ${f(-tw*.3)} ${f(yt)}M${f(tw*.3)} -4Q${f(tw*.1)} ${f(yt*.5)} ${f(tw*.25)} ${f(yt*.9)}`,'#4a2f20',1.4,'opacity=".6"');
  if(!C){let b='';const br=(x,y,a,l,n)=>{const X2=x+Math.cos(a)*l,Y2=y+Math.sin(a)*l;b+=st(`M${f(x)} ${f(y)}L${f(X2)} ${f(Y2)}`,n%2?'#7a563d':'#6b4834',f(1.3+n*1.35));if(n){br(X2,Y2,a-.42-r()*.15,l*.74,n-1);br(X2,Y2,a+.4+r()*.15,l*.72,n-1)}};br(-R*.4,cy+R*.08,-2.2,R*.42,3);br(R*.4,cy+R*.05,-.95,R*.42,3);br(0,yt-12*S,-1.6,R*.72,3);return s+b}
  // leafy crown: many small clumps in three tones, light from the top left
  const N=60,cl=[];for(let i=0;i<N;i++){const a=i*2.39996,d=Math.sqrt((i+.5)/N);cl.push([Math.cos(a)*d*R*1.02,cy+Math.sin(a)*d*R*.86,R*(.2+r()*.09)])}
  const cs=(o,m)=>cl.map(([x,y,q])=>{q*=m;x+=o[0]*R;y+=o[1]*R;return`M${f(x-q)} ${f(y)}a${f(q)} ${f(q)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2*q)} 0`}).join('');
  s+=pth(cs([.03,.05],1.12),`fill="${dk(C,.42)}"`)+pth(cs([0,0],.86),`fill="${dk(C,.16)}"`);
  cl.forEach(([x,y,q],i)=>{const l=-(x/R)*.5-((y-cy)/R)*.75;s+=`<circle cx="${f(x-q*.16)}" cy="${f(y-q*.2)}" r="${f(q*.62)}" fill="${l>0?lt(C,Math.min(.34,l*.42)):dk(C,Math.min(.24,-l*.22))}"/>`});
  let lf='';for(let i=0;i<110;i++){const a=r()*6.28,d=Math.sqrt(r())*R*.98,x=Math.cos(a)*d,y=cy+Math.sin(a)*d*.86;lf+=`M${f(x)} ${f(y)}q3 -5 8 -4q-2 5 -8 4`}s+=pth(lf,`fill="${lt(C,.36)}" opacity=".7"`);
  if(p.season==='spring'){for(let i=0;i<p.fruit*2.2+14;i++){const a=i*2.4,d=Math.sqrt((i+.5)/(p.fruit*2.2+14))*R*.98,x=Math.cos(a)*d,y=cy+Math.sin(a)*d*.84;let o='';for(let k=0;k<5;k++)o+=`<circle cx="${f(x+Math.cos(k*1.257)*3)}" cy="${f(y+Math.sin(k*1.257)*3)}" r="2.7" fill="${k%2?'#ffffff':'#fbd9e6'}"/>`;s+=o+`<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="#f0b63a"/>`}}
  else{const F={apple:['#d9342b',7],orange:['#f28a1e',7],cherry:['#c01f3a',4.4],olive:['#5b6b3a',4.2]}[p.kind];for(let i=0;i<p.fruit;i++){const a=i*2.4+.6,d=Math.sqrt((i+.7)/(p.fruit+.5))*R*.9,x=Math.cos(a)*d,y=cy+Math.sin(a)*d*.82+4;const q=F[1]*(.75+S*.25);
    if(p.kind==='cherry')s+=st(`M${f(x-3)} ${f(y)}Q${f(x-1)} ${f(y-8)} ${f(x+2)} ${f(y-11)}Q${f(x+3)} ${f(y-7)} ${f(x+6)} ${f(y+1)}`,'#4d6b2c',1.2)+ball(g,x+6,y+2,q,F[0])+ball(g,x-4,y+1,q,F[0]);
    else if(p.kind==='olive')s+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(q*.75)}" ry="${f(q*1.1)}" fill="${g.sph(i%3?F[0]:'#4a2f4f')}"/>`;
    else s+=`<circle cx="${f(x+1)}" cy="${f(y+1.6)}" r="${f(q)}" fill="${dk(C,.5)}" opacity=".5"/>`+ball(g,x,y,q,F[0])+st(`M${f(x)} ${f(y-q*.8)}l1.6 -4`,'#5d3d29',1.5)}}
  if(p.season==='autumn')for(let i=0;i<16;i++)s+=`<path d="M${f(-90+r()*190)} ${f(-3-r()*14)}q4 -4 8 0q-4 3 -8 0" fill="${['#d9812e','#c9512c','#e0b03a'][i%3]}"/>`;
  return s}});

def('tractor',{n:'تراکتور و ادوات',en:'Tractor at work',g:'agri',k:'ماشین آلات کشاورزی شخم بذرپاش سم پاش خاک ورزی tractor plough seeder sprayer tillage machinery',
 d:{tool:'plough',depth:50,speed:45,col:'',soil:1},box:p=>({x:p.tool==='sprayer'?-190:-188,y:-112,width:366,height:p.soil?192:150}),
 par:[['tool','ادوات|Implement',['plough:گاوآهن|Plough','seeder:بذرکار|Seeder','sprayer:سم‌پاش|Sprayer','none:بدون ادوات|None']],['depth','عمق کار|Working depth',10,100,1],['speed','سرعت|Speed',0,100,1],['col','رنگ|Colour','color'],['soil','برش خاک|Soil section',0,1,1]],
 draw(p,g,L){const C=p.col||'#d8432f',y0=36,dp=6+p.depth*.2,r=rng(15),T=p.speed?6-p.speed*.045:0;let s='';
  if(p.soil){s+=rc(-186,y0,362,42,g.lin('#8f6440','#6b4629'));if(p.tool==='plough')s+=poly([[-186,y0-7],[-104,y0-7],[-92,y0+dp],[-186,y0+dp]],'fill="#6f4a2f"');let q='';for(let i=0;i<70;i++)q+=`M${f(-182+r()*352)} ${f(y0+6+r()*32)}h${f(1+r()*4)}`;s+=st(q,'#b98a5a',2.6,'opacity=".5"');
   if(p.tool==='plough')for(let i=0;i<9;i++)s+=`<path d="M${-186+i*10} ${y0-5}q4 -9 10 -2q3 6 -2 9h-7z" fill="${i%2?'#8a5f3c':'#a3744a'}"/>`;
   if(p.tool==='seeder')for(let i=0;i<8;i++)s+=el(-182+i*12,y0+dp,2.6,1.9,'#f0cf7a');
   s+=rc(p.tool==='plough'?-96:-186,y0-3,p.tool==='plough'?272:362,5,p.tool==='plough'?'#c9ae62':'#a7794b')}
  const wheel=(x,R,lug)=>{const y=y0-R;let q='';const n=lug?18:14;for(let i=0;i<n;i++){const a=i/n*6.2832,b=a+.16;q+=`M${f(Math.cos(a)*R*.86)} ${f(Math.sin(a)*R*.86)}L${f(Math.cos(a+.03)*R*1.03)} ${f(Math.sin(a+.03)*R*1.03)}L${f(Math.cos(b)*R*1.03)} ${f(Math.sin(b)*R*1.03)}L${f(Math.cos(b)*R*.86)} ${f(Math.sin(b)*R*.86)}Z`}
   let h='';for(let i=0;i<6;i++){const a=i*1.0472;h+=`<circle cx="${f(Math.cos(a)*R*.3)}" cy="${f(Math.sin(a)*R*.3)}" r="${f(R*.055)}" fill="#7c5a1c"/>`}
   return`<g transform="translate(${x} ${f(y)})"><g>${pth(q,'fill="#23242b"')}<circle r="${f(R*.94)}" fill="${g.sph('#3d3f49')}"/><circle r="${f(R*.66)}" fill="#17181d"/><circle r="${f(R*.6)}" fill="${g.sph('#efc14a')}"/><circle r="${f(R*.46)}" fill="#c9962c"/><path d="M0 ${f(-R*.44)}L${f(R*.1)} 0L0 ${f(R*.44)}L${f(-R*.1)} 0ZM${f(-R*.44)} 0L0 ${f(-R*.1)}L${f(R*.44)} 0L0 ${f(R*.1)}Z" fill="#f4d27a"/><circle r="${f(R*.17)}" fill="${g.sph('#d9dde3')}"/>${h}${T?spin(T*R/46,0,0):''}</g></g>`};
  // implement
  const F=dk(L.d==='#d58cff'?'#4f6fa8':'#3f6f9f',.05);
  if(p.tool!=='none')s+=ln([[-48,2],[-84,6]],'#5a606c',6)+ln([[-46,-16],[-86,-14]],'#8a919d',4);
  if(p.tool==='plough'){s+=ln([[-84,-16],[-84,10]],F,8)+ln([[-84,-8],[-178,-20]],dk(F,.2),11)+ln([[-84,-10],[-178,-22]],lt(F,.3),3);[-104,-134,-164].forEach((x,i)=>{const yy=-12-i*3.6;s+=ln([[x,yy],[x+3,y0-6]],'#4d5563',6)+pth(`M${x-14} ${y0-15}Q${x+4} ${y0-16} ${x+17} ${f(y0+dp)}L${x+3} ${f(y0+dp)}Q${x-3} ${y0-2} ${x-14} ${y0-15}Z`,`fill="${g.lin('#f2f5f8','#8693a3',0)}"`)})}
  if(p.tool==='seeder'){s+=pth('M-176 -58H-92L-102 -22H-166Z',`fill="${g.lin(lt(F,.25),dk(F,.25))}"`)+rc(-180,-64,92,8,lt(F,.4),2)+rc(-172,-20,76,7,'#4d5563',2);[-162,-144,-126,-108].forEach((x,i)=>{s+=st(`M${x} -20Q${x-5} 0 ${x-6} ${y0-8}`,'#8a919d',4)+`<circle cx="${x+2}" cy="${y0-9+dp*.4}" r="12" fill="${g.lin('#dfe5ea','#8693a3')}"/><circle cx="${x+2}" cy="${f(y0-9+dp*.4)}" r="3" fill="#4d5563"/>`;s+=run(`M${x-5} -14L${x-7} ${f(y0+dp)}`,1,i*.27,'<circle r="1.9" fill="#f0cf7a"/>')})}
  if(p.tool==='sprayer'){s+=hcyl(g,-158,-32,62,22,'#e8edf2',7)+rc(-160,-10,70,6,'#4d5563')+rc(-132,-62,16,9,'#4d5563',2)+ln([[-166,-6],[-166,-26]],F,6)+ln([[-186,-4],[-90,-4]],F,5);for(let i=0;i<8;i++){const x=-184+i*13;s+=rc(x-2,-3,4,6,'#23262e')+pth(`M${x} 3L${x-9} ${y0-4}H${x+9}Z`,'fill="#8fd3f2" opacity=".4"')+flow(`M${x} 4V${y0-5}`,'#4fa9dc',1.6,.5,'2 5')}}
  // body
  const Cd=dk(C,.3);s+=rc(-30,-18,150,16,'#3a3d47',4)+pth('M40 -62H118Q131 -61 133 -48L135 -16H36Z',`fill="${g.lin(lt(C,.25),dk(C,.15))}"`)+pth('M40 -62H118Q131 -61 133 -51H40Z',`fill="${lt(C,.42)}" opacity=".7"`)+rc(66,-44,56,20,'#2c2f38',4);for(let i=0;i<6;i++)s+=rc(70+i*9,-41,4,14,'#5a606c');
  s+=rc(130,-44,6,20,'#d9dde3',2)+el(134,-50,3.4,4.4,'#fff1b0')+rc(84,-96,6,36,g.lin('#aab2bd','#4d5563',0),1)+pth('M83 -96q-1 -5 5 -6h6v5h-4v1z','fill="#4d5563"');if(p.speed)for(let i=0;i<4;i++)s+=`<g>${drift(-26,-16,2.4,i*.6+.2)}<g>${fade(2.4,i*.6+.2)}<circle cx="90" cy="-102" r="${3+i%2*1.5}" fill="#a9aeb8"/></g></g>`;
  // cab
  s+=pth('M-34 -20L-28 -92H28L40 -56V-20Z',`fill="${g.lin('#d9f0f8','#8cbdd2')}" opacity=".92"`)+pth('M-22 -84L-26 -40L4 -84Z','fill="#ffffff" opacity=".45"');
  s+=`<path d="M-2 -64a8 8 0 1 0 .1 0M-14 -26Q-14 -48 -1 -48Q9 -48 12 -34L22 -36" fill="#3f5f86" stroke="#3f5f86" stroke-width="3" stroke-linejoin="round"/><circle cx="-2" cy="-57" r="7.4" fill="#e3b48c"/><path d="M-11 -59q9 -13 19 -1z" fill="${C}"/>`+ln([[24,-28],[20,-42]],'#2c2f38',3)+ln([[13,-44],[27,-40]],'#2c2f38',3);
  s+=ln([[-34,-20],[-28,-92]],C,6)+ln([[28,-92],[40,-56],[40,-20]],C,5)+ln([[6,-92],[8,-20]],Cd,3.5)+rc(-38,-100,74,10,g.lin(lt(C,.3),Cd),4)+pth('M-36 -20H40V0H-10Z',`fill="${Cd}"`);
  s+=wheel(104,28,0)+pth(`M-86 -10A52 52 0 0 1 14 -14L4 -10A42 42 0 0 0 -76 -8Z`,`fill="${g.lin(lt(C,.3),dk(C,.2))}"`)+wheel(-36,46,1);
  return s}});

def('agridrone',{n:'پهپاد پایش مزرعه',en:'Crop monitoring drone',g:'agri',k:'پهپاد سنجش از دور کشاورزی دقیق سم پاشی drone UAV precision farming NDVI multispectral remote sensing',
 d:{alt:60,fov:46,mode:'scan',health:65,cells:8},
 par:[['alt','ارتفاع پرواز|Flight altitude',25,100,1],['fov','میدان دید|Field of view',15,80,1],['mode','کار|Payload',['scan:پایش طیفی|Multispectral scan','spray:سم‌پاشی|Spraying']],['health','سلامت محصول|Crop health',0,100,1],['cells','ریزی نقشه|Map resolution',4,12,1]],
 draw(p,g,L){const I0=iso(150),I=(x,y,z)=>{const q=I0(x,y,z);return[q[0],q[1]-10]},n=p.cells,r=rng(17),z=46+p.alt*1.25;let s=ibox(I,0,0,-22,1,1,20,['#8a5f3a','#94683f','#65442b'])+ibox(I,0,0,-2,1,1,2,['#7fae57','#6b9a49','#4c7436']);
  // footprint width on the ground = 2 h tan(fov/2)
  const hw=Math.min(.48,z*Math.tan(p.fov*Math.PI/360)/150*.92),x0=.5-hw,x1=.5+hw,H=(x,y)=>{const v=.5+.5*Math.sin(x*7.3+1)*Math.cos(y*6.1+x*3);return Math.max(0,Math.min(1,v*.6+p.health/100*.95-.3))},nd=v=>v<.5?mix('#d7422f','#f2cf4c',v*2):mix('#f2cf4c','#2f9a4a',(v-.5)*2);
  for(let j=0;j<11;j++){let a='',b='';for(let i=0;i<22;i++){const x=(i+.5)/22,y=(j+.5)/11,q=I(x,y),h=H(x,y),c=6+h*4;a+=`M${f(q[0]-3.4)} ${f(q[1]+1)}Q${f(q[0]-3)} ${f(q[1]-c)} ${f(q[0])} ${f(q[1]-c-1)}V${f(q[1]+2)}Z`;b+=`M${f(q[0]+3.4)} ${f(q[1]+1)}Q${f(q[0]+3)} ${f(q[1]-c)} ${f(q[0])} ${f(q[1]-c-1)}V${f(q[1]+2)}Z`}const cc=mix('#b9a04c','#5fa648',Math.min(1,p.health/80));s+=pth(a,`fill="${lt(cc,.12)}"`)+pth(b,`fill="${dk(cc,.22)}"`)}
  const D=[0,-z-4];
  if(p.mode==='scan'){for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=x0+i/n*2*hw,b=x0+j/n*2*hw,d=2*hw/n;s+=poly([I(a,b,11),I(a+d,b,11),I(a+d,b+d,11),I(a,b+d,11)],`fill="${nd(H(a+d/2,b+d/2))}" stroke="#ffffff" stroke-width=".8" opacity=".9"`)}
   const G=[I(x0,x0,11),I(x1,x0,11),I(x1,x1,11),I(x0,x1,11)];s+=poly([D,G[3],G[2]],`fill="${L.d}" opacity=".24"`)+poly([D,G[2],G[1]],`fill="${L.d}" opacity=".38"`)+G.map(q=>ln([D,q],lt(L.d,.3),1.5,'opacity=".9"')).join('')+poly(G,`fill="none" stroke="${lt(L.d,.4)}" stroke-width="2.6"`);
   s+=`<g>${ln([I(x0,x0,12),I(x1,x0,12)],'#ffffff',3,'opacity=".9"')}<animateTransform attributeName="transform" type="translate" values="0 0;${f(-2*hw*150)} ${f(hw*150)};0 0" dur="5s" begin="-1.2s" repeatCount="indefinite"/></g>`}
  else{const G=[I(x0,.5,8),I(.5,x1,8),I(x1,.5,8),I(.5,x0,8)];const a=I(x0,x1,8),b=I(x1,x0,8);s+=pth(`M-40 ${f(D[1]+12)}H40L${f(b[0])} ${f(b[1])}Q0 ${f(b[1]+hw*70)} ${f(a[0])} ${f(a[1])}Z`,'fill="#a9defa" opacity=".38"');for(let i=0;i<11;i++){const t=i/10-.5;s+=flow(`M${f(t*76)} ${f(D[1]+14)}L${f(t*2*b[0])} ${f(b[1]+(1-4*t*t)*hw*32)}`,'#4fa9dc',2,.8,'3 7')}}
  // drone
  const y=-z-14;let d='';const arm=(x,yy,b)=>{d+=ln([[0,y],[x,yy]],'#3a3f4c',6)+ln([[0,y-1.5],[x,yy-1.5]],'#8a93a5',1.8)+vcyl(g,x,yy+3,5,2.2,9,'#59606f')+el(x,yy-8,27,7,'#aebccd','opacity=".42"')+`<g transform="translate(${x} ${f(yy-8)}) scale(1 .26)"><g><path d="M-26 -3Q-12 -6 0 -2Q12 2 26 -1L26 3Q12 6 0 2Q-12 -2 -26 1Z" fill="#2b2f3a"/>${spin(.9,0,0,b*70)}</g></g>`};
  arm(-46,y-15,1);arm(46,y-15,2);d+=ln([[-14,y+8],[-22,y+24]],'#59606f',3)+ln([[14,y+8],[22,y+24]],'#59606f',3)+ln([[-30,y+25],[-12,y+25]],'#3a3f4c',3.5)+ln([[12,y+25],[30,y+25]],'#3a3f4c',3.5);
  d+=pth(`M-24 ${f(y)}Q-22 ${f(y-14)} 0 ${f(y-15)}Q22 ${f(y-14)} 24 ${f(y)}Q20 ${f(y+10)} 0 ${f(y+11)}Q-20 ${f(y+10)} -24 ${f(y)}Z`,`fill="${g.lin('#fbfcfe','#9aa7b8')}"`)+pth(`M-14 ${f(y-8)}Q0 ${f(y-14)} 14 ${f(y-8)}Q0 ${f(y-5)} -14 ${f(y-8)}Z`,`fill="${L.b}"`);
  arm(-54,y+11,3);arm(54,y+11,4);d+=p.mode==='scan'?rc(-8,y+9,16,10,'#2b2f3a',3)+ball(g,0,y+17,5.5,'#3f6fb0'):rc(-15,y+8,30,14,g.lin('#dff3fb','#6fbbe0'),4)+rc(-42,y+22,84,3,'#3a3f4c');
  return s+`<g>${d}<animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3s" begin="-0s" repeatCount="indefinite"/></g>`}});
}
