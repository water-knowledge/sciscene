/* Turns a short description of a figure into a finished, editable page.
   spec: {title, takeaway, layout:flow|compare|hub|cycle|grid|figure|timeline|poster, authors, bg, panels:[{o,p,icon,cap,sub,text,k,dir}]} ; o = object key, icon = icon id, k = size factor */
{
const {natBox,tw,wrap,bank,palOf,HH,mix,hx}=SF;
const lum=c=>{const[r,g,b]=hx(c);return(.3*r+.59*g+.11*b)/255};
let n=0;const uid=()=>'n'+Date.now().toString(36)+(n++).toString(36);
const item=(type,x,y,p={},s=1,x2={})=>({id:uid(),type,x,y,s,r:0,o:1,p,...x2});
/* Place an item so that its natural box is centred in a cell and fits it */
const tiny=(it,L,s)=>{if(/^(text|icon|img|tex|link)$/.test(it.type))return 99;const m=[...SF.inner(it,L,'t',{}).matchAll(/font-size="([\d.]+)"/g)].map(q=>+q[1]);return m.length?Math.min(...m)*s:99};
function fitIn(it,cx,cy,w,h,L,assets,max=2.4,min=0){let b=natBox(it,L,assets),s0=()=>Math.min(w/Math.max(b.width,1),h/Math.max(b.height,1),max);
 /* labels too small to read in this cell: use the object's compact form, then switch off its plot and labels */
 if(min)for(const[k,v]of[['compact',1],['plot',0],['lab',0]]){if(tiny(it,L,s0())>=min)break;const q=SF.O[it.type]?.par.find(p=>p[0]===k&&p[2]!=='text');if(!q||it.p[k]!=null)continue;it.p[k]=v;b=natBox(it,L,assets)}
 const s=Math.min(w/Math.max(b.width,1),h/Math.max(b.height,1),max);it.s=s;it.x=cx-(b.x+b.width/2)*s;it.y=cy-(b.y+b.height/2)*s;return{w:b.width*s,h:b.height*s}}
async function build(spec,doc){
 const H=HH(doc),L=palOf(doc),assets=doc.assets,u=Math.min(1.75,Math.max(1,Math.sqrt(H/480))),items=[],N=spec.panels.length,MN=(doc.size.min||6)*.82*.3528*1200/doc.size.mm;
 const T=(t,x,y,size,{_,...o}={})=>item('text',x,y,{t,size:Math.round(size),...o},1,_?{k:_}:{});
 let top=22*u,bot=H-18*u;
 if(spec.title){let z=36*u;const fit=()=>wrap(spec.title,z,1128,1);while(z>25*u&&fit().length>(H>700?2:1))z-=1;const ls=fit().length;items.push(T(spec.title,36,18*u+z*.86,z,{_:'title',bold:1,align:'start',w:1130}));top=18*u+z*1.22*ls+12*u}
 if(spec.takeaway){const z=21*u,ls=wrap(spec.takeaway,z,1080,0).length,h=ls*z*1.22+16*u;items.push(item('slab',600,H-h/2-12*u,{w:1128,h,r:12,col:'',op:100}),T(spec.takeaway,600,H-h-12*u+z*1.05+8*u-1,z,{_:'take',w:1080}));bot=H-h-24*u}
 const nodes=[];for(const q of spec.panels){if(q.icon)q.k??=.8;let it;if(q.icon){assets[q.icon]??=await bank.get(q.icon);it=item('icon',0,0,{ic:q.icon,col:''})}else{const o=SF.O[q.o],p={...(q.p||{})};/* small charts keep their labels readable in a cell */if(o?.g==='chart'&&p.w==null&&/figure|poster/.test(spec.layout)){if(o.d.w>=300&&o.d.h){p.w=spec.panels.length===3?330:440;p.h=spec.layout==='poster'?290:spec.panels.length===3?330:235}}else if(o?.g==='chart'&&p.w==null&&o.d.w>260&&spec.panels.length>2){p.w=260;p.h??=Math.min(o.d.h,215)}it=item(o?q.o:'slab',0,0,p)};it.k='n'+nodes.length;nodes.push(it)}
 const capH=(q,w)=>{const z=22*u;return(q.cap?wrap(q.cap,z,w,1).length*z*1.2:0)+(q.sub?wrap(q.sub,19*u,w,0).length*19*u*1.2:0)+(q.cap||q.sub?14*u:0)};
 /* Cells placed in one call share a caption line, so give it a whole row at a time */
 const row=cs=>{const m=cs.map(([i,cx,cy,w,h])=>{const q=spec.panels[i],c=capH(q,w-10);return{q,cx,cy,w,h,c,i}}),c=Math.max(...m.map(z=>z.c));let base=0;for(const z of m){const r=fitIn(nodes[z.i],z.cx,z.cy-c/2,(z.w-14)*Math.min(z.q.k||1,1.12),(z.h-c-8)*Math.min(z.q.k||1,1),L,assets,2.4,MN);items.push(nodes[z.i]);base=Math.max(base,z.cy-c/2+r.h/2)}
  for(const z of m){let y=base+28*u;const{q}=z;if(q.cap){items.push(T(q.cap,z.cx,y,22*u,{_:'c'+z.i,bold:1,w:z.w-10,lh:1.2}));y+=wrap(q.cap,22*u,z.w-10,1).length*22*u*1.2}if(q.sub)items.push(T(q.sub,z.cx,y,19*u,{_:'s'+z.i,w:z.w-10,lh:1.2}))}};
 const cell=(...z)=>row([z]);
 const arrow=(x,y,r,len)=>items.push(item('arrow',x,y,{len,w:Math.round(11*u),flow:1,bend:0,col:''},1,{r}));
 const h=bot-top,lay=spec.layout==='poster'&&H<1000&&doc.size.mm<260?'figure':spec.layout||'flow';/* a poster has no room on a small page: its cards become figure panels */
 if(lay==='hub'&&N>2){const cw=400,ch=h;const rest=N-1,left=Math.ceil(rest/2),right=rest-left;cell(0,600,top+h/2,cw,Math.min(ch,520*u));const side=(from,m,x)=>{for(let j=0;j<m;j++){const hh=h/m;cell(from+j,x,top+hh*(j+.5),318,hh-8)}};side(1,left,185);side(1+left,right,1015);
  for(let i=1;i<N;i++)items.unshift(item('link',0,0,{from:nodes[i].id,to:nodes[0].id,x1:nodes[i].x,y1:nodes[i].y,x2:600,y2:top+h/2,shape:'curve',w:4*u,head:spec.panels[i].dir?(spec.panels[i].dir==='both'?'both':'end'):'none',col:L.a,...(spec.panels[i].dir==='out'?{from:nodes[0].id,to:nodes[i].id}:{})}))}
 else if(lay==='cycle'&&N>2){const w=Math.min(330,1500/N),hh=Math.min(h*.44,h/2-6),rx=600-w/2-26,ry=h/2-hh/2;const P=i=>{const a=-Math.PI/2+i/N*2*Math.PI;return[600+Math.cos(a)*rx,top+h/2+Math.sin(a)*ry]};for(let i=0;i<N;i++)cell(i,...P(i),w,hh);
  for(let i=0;i<N;i++)items.unshift(item('link',0,0,{from:nodes[i].id,to:nodes[(i+1)%N].id,x1:P(i)[0],y1:P(i)[1],x2:P((i+1)%N)[0],y2:P((i+1)%N)[1],shape:'arc',w:5*u,col:L.b}))}
 else if(lay==='figure'){const c=N<3?N:H>1000&&N<5?1+(N>3):N===4?2:3,rows=Math.ceil(N/c),g=18,w=(1128-g*(c-1))/c,hh=(h-g*(rows-1))/rows;for(let r=0;r<rows;r++){const ids=[...Array(N).keys()].slice(r*c,r*c+c),x=j=>36+w/2+j*(w+g)+(c-ids.length)*(w+g)/2,y=top+hh/2+r*(hh+g);ids.forEach((i,j)=>items.push(item('slab',x(j),y,{w,h:hh,r:12,col:'',op:70})));row(ids.map((i,j)=>[i,x(j),y+6*u,w-46*u,hh-16*u]));ids.forEach((i,j)=>items.push(T('ABCDEFGHIJKL'[i],x(j)-w/2+16*u,y-hh/2+32*u,28*u,{_:'L'+i,bold:1,align:'start'})))}}
 else if(lay==='timeline'){if(H>1150){const hh=h/N,x=600;items.push(item('slab',x,top+h/2,{w:7,h:h-hh*.6,r:3,col:L.a,op:100}));for(let i=0;i<N;i++){const y=top+hh*(i+.5),s=i%2?1:-1,q=spec.panels[i],r=fitIn(nodes[i],x-s*290,y,480,hh-22,L,assets,2.4,MN);items.push(nodes[i],item('x_badge',x,y,{t:String(i+1),r:24,col:L.b}),T(q.cap||'',x+s*60,y-4*u,25*u,{_:'c'+i,bold:1,align:s>0?'start':'end',w:460}));if(q.sub)items.push(T(q.sub,x+s*60,y+28*u,20*u,{_:'s'+i,align:s>0?'start':'end',w:460}))}}
  else{const w=1128/N,ph=h-104*u,ay=top+ph+14*u;items.push(item('slab',600,ay,{w:1128,h:7,r:3,col:L.a,op:100}));for(let i=0;i<N;i++){const q=spec.panels[i],x=36+w*(i+.5);fitIn(nodes[i],x,top+ph/2-4,w-22,ph-12,L,assets,2.4,MN);items.push(nodes[i],item('x_ellipse',x,ay,{w:24,h:24}),T(q.cap||'',x,ay+42*u,22*u,{_:'c'+i,bold:1,w:w-10}));if(q.sub)items.push(T(q.sub,x,ay+42*u+24*u*wrap(q.cap||'',22*u,w-10,1).length,18*u,{_:'s'+i,w:w-12}))}}}
 else if(lay==='poster'){/* columns of cards; text sizes come from the printed size, so an A0 poster gets 26 pt body text */
  items.length=0;const pt=1200*.3528/doc.size.mm,B=Math.max(doc.size.mm>500?(H>1200?28:36)*pt:13*pt,11),HD=B*1.5,TT=B*3.1,m=30,band=TT*1.25*wrap(spec.title||'',TT,1120,1).length+(spec.authors?B*2.6:0)+B*2.2;
  items.push(item('slab',600,band/2,{w:1200,h:band,r:0,col:L.a,op:100}));const white=lum(L.a)>.4?'#101418':'#ffffff';items.push(T(spec.title||'',m,B*1.1+TT*.86,TT,{_:'title',bold:1,align:'start',w:1130,col:white,lh:1.16}));if(spec.authors)items.push(T(spec.authors,m,band-B*1.35,B*1.15,{_:'auth',align:'start',w:1130,col:white}));
  let y0=band+20;if(spec.takeaway){const z=B*1.75,ls=wrap(spec.takeaway,z,1080,1).length,hh=ls*z*1.25+B*2.2;items.push(item('slab',600,y0+hh/2,{w:1140,h:hh,r:14,col:L.wash,op:100}),T(spec.takeaway,600,y0+B*1.1+z*.86,z,{_:'take',bold:1,w:1080,lh:1.25}));y0+=hh+16}
  const C=H>1200?2:3,g=16,cw=(1140-g*(C-1))/C,pad=B*1.2,av=H-y0-22;const need=q=>{const tx=q.text?wrap(q.text,B,cw-2*pad,0).length*B*1.36+B*.9:0;return{tx,base:HD*1.9+tx+pad*1.1}};const S=spec.panels.map((q,i)=>({q,i,...need(q)})),per=Math.ceil(N/C);let bestCol=S.map((_,i)=>Math.min(C-1,Math.floor(i/per)));
  for(let c=0;c<C;c++){const a=S.filter((_,i)=>bestCol[i]===c);if(!a.length)continue;const fixed=a.reduce((s,z)=>s+z.base,0)+g*(a.length-1),spare=Math.max(0,av-fixed),x=m+cw/2+c*(cw+g);let y=y0;for(const z of a){const pic=spare/a.length,hh=z.base+pic;items.push(item('slab',x,y+hh/2,{w:cw,h:hh,r:12,col:mix(L.paper,L.wash,.45),op:100}),T(z.q.cap||'',x-cw/2+pad,y+HD*1.25,HD,{_:'c'+z.i,bold:1,align:'start',w:cw-2*pad,col:L.a}));if(pic>50){fitIn(nodes[z.i],x,y+HD*1.7+pic/2,cw-2*pad,pic-14,L,assets,3.4,MN);items.push(nodes[z.i])}if(z.q.text)items.push(T(z.q.text,x-cw/2+pad,y+HD*1.7+pic+B*1.05,B,{_:'x'+z.i,align:'start',w:cw-2*pad,lh:1.36}));y+=hh+g}}}
 else if(lay==='compare'){const half=Math.ceil(N/2),st=h>860,W=st?1128:557,h0=h,t0=top;[0,1].forEach(s=>{const a=s?half:0,m=s?N-half:half,cx=st?600:36+W/2+s*(W+14),h=st?(h0-16)/2:h0,top=st?t0+s*(h+16):t0;items.push(item('slab',cx,top+h/2,{w:W,h,r:18,col:'',op:s?100:55}));const cols=m>1&&(st||h<560)?m:1,rows=Math.ceil(m/cols);for(let v=0;v<rows;v++)row([...Array(m).keys()].filter(j=>Math.floor(j/cols)===v).map(j=>[a+j,cx-W/2+W/cols*(j%cols+.5),top+h/rows*(v+.5),W/cols-16,h/rows-20]))})}
 else{const gap=lay==='flow'?58*Math.sqrt(u):22;let best=[0,1];for(let c=1;c<=N;c++){const r=Math.ceil(N/c),w=(1136-gap*(c-1))/c,hh=(h-(r-1)*(lay==='flow'?46*u:14))/r-60*u,v=Math.min(w,hh*1.1)*(N%c&&c<N?.86:1);if(hh>60&&v>best[0])best=[v,c]}
  const c=best[1],rows=Math.ceil(N/c),vg=lay==='flow'?46*u:14,w=(1136-gap*(c-1))/c,hh=(h-(rows-1)*vg)/rows,pos=i=>{const r=Math.floor(i/c),m=Math.min(c,N-r*c);let k=i%c;const off=lay==='flow'?0:(c-m)*(w+gap)/2;if(lay==='flow'&&r%2)k=c-1-k;return[32+off+w/2+k*(w+gap),top+hh/2+r*(hh+vg),r]};
  for(let r=0;r<rows;r++)row([...Array(N).keys()].filter(i=>pos(i)[2]===r).map(i=>[i,pos(i)[0],pos(i)[1],w,hh]))
  if(lay==='flow')for(let i=0;i<N-1;i++){const[x,y,r]=pos(i),[X,Y,R]=pos(i+1);if(r===R)arrow((x+X)/2,y-22*u,X>x?0:180,gap*.72);else arrow(x,(y+Y)/2+2,90,vg*.8)}}
 {const c={};for(const i of items)i.k??=i.type+(c[i.type]=(c[i.type]||0)+1)}
 return{bg:spec.bg||'waves',items,spec:JSON.parse(JSON.stringify(spec))}}

/* Fit a page to another canvas height. When it becomes much taller, the left half goes above the right half. */
function reflow(items,H0,H1){const k=H1/H0;if(Math.abs(k-1)<.01)return;const text=i=>i.type==='text',links=i=>i.type==='link';
 if(k>1.75){const rows=k>3.4?3:2,W=1200/rows,head=H0*.17,z=Math.min(rows*.86,k*.8),h1=head*1.5;for(const i of items){if(links(i))continue;if(text(i)&&i.y<head){i.y*=1.5;continue}const r=Math.max(0,Math.min(rows-1,Math.floor(i.x/W)));i.x=(i.x-r*W)*rows;i.y=h1+(r+(i.y-head)/(H0-head))*(H1-h1)/rows;i.s*=text(i)?Math.min(1.5,z):z}}
 else if(k<.57){const cols=Math.min(3,Math.round(1/k)),band=H0/cols;for(const i of items){if(links(i))continue;const r=Math.max(0,Math.min(cols-1,Math.floor(i.y/band)));i.x=(r+i.x/1200)*1200/cols;i.y=(i.y-r*band)/band*H1;i.s*=Math.max(1/cols,k)*1.05}}
 else for(const i of items){i.y*=k;if(!links(i)&&!text(i))i.s*=k<1?Math.max(k,.7):1+(k-1)*.24}}
/* The same page for another size, layout or palette. The words and settings go back into the description, the page is
   laid out afresh, and what the user did by hand is put on top: moved, scaled and turned objects keep their offset,
   removed ones stay away, added ones stay beside their nearest neighbour. Null when little of the original is left,
   and the caller refits what is there. finish(d) updates connectors; tweak(spec) changes the description */
async function relay(p,D0,D1,finish,tweak){if(!p.spec)return null;const old={...D0,pages:[await build(p.spec,D0)]};finish(old);
 const a=old.pages[0].items,by=new Map(p.items.filter(i=>i.k).map(i=>[i.k,i])),base=Object.fromEntries(a.map(o=>[o.k,o])),core=a.filter(o=>/^n\d+$/.test(o.k)),kept=core.filter(o=>by.has(o.k)).length;
 if(!kept||kept<core.length*.5)return null;
 const sp=JSON.parse(JSON.stringify(p.spec)),T=k=>by.get(k)?.p.t;if(T('title')!=null)sp.title=T('title');if(T('take')!=null)sp.takeaway=T('take');if(T('auth')!=null)sp.authors=T('auth');
 sp.panels.forEach((q,n)=>{if(T('c'+n)!=null)q.cap=T('c'+n);if(T('s'+n)!=null)q.sub=T('s'+n);if(T('x'+n)!=null)q.text=T('x'+n);const i=by.get('n'+n),o=base['n'+n];if(!i)return;if(i.type==='icon'){q.icon=i.p.ic;delete q.o}else if(SF.O[i.type]){const first=q.p||{};q.o=i.type;delete q.icon;q.p=i.type===o.type?{...first,...Object.fromEntries(Object.entries(i.p).filter(([k,v])=>o.p[k]!==v))}:{...i.p}}});
 const lay=sp.layout;tweak?.(sp);const nw=await build(sp,D1),same=sp.layout===lay,H0=HH(D0),H1=HH(D1),ids={},far=[];
 nw.items=nw.items.filter(o=>by.has(o.k)||!base[o.k]);
 for(const o of nw.items){const i=by.get(o.k),b=base[o.k];if(!i||!b)continue;ids[i.id]=o;for(const k of['tint','sh','an','hide','lock','name','fx','fy','grp'])if(i[k]!=null)o[k]=i[k];if(i.o!=null)o.o=i.o;
  if(i.type===o.type){for(const k in i.p)if(!['t','size','w','x1','y1','x2','y2','h1','from','to','len'].includes(k)&&i.p[k]!==b.p[k])o.p[k]=i.p[k];
   if(o.type==='text'||o.type==='arrow')for(const k of['size','w','len'])if(+i.p[k]>0&&+b.p[k]>0&&+o.p[k]>0&&i.p[k]!==b.p[k])o.p[k]=Math.round(o.p[k]*i.p[k]/b.p[k]*10)/10;
   if(same&&i.type!=='link'){const ds=i.s/b.s,dx=i.x-b.x,dy=i.y-b.y;if(Math.abs(ds-1)>.01){o.s*=ds}if(Math.abs(dx)>1.5||Math.abs(dy)>1.5||Math.abs(ds-1)>.01){o.x+=dx;o.y+=dy*H1/H0;far.push(o)}if((i.r||0)!==(b.r||0))o.r=i.r}}}
 /* things the user added */
 const dist=(q,o)=>Math.hypot(q.x-o.x,q.y-o.y);for(const i of p.items){if(i.k&&base[i.k]||i.type==='link')continue;const o=JSON.parse(JSON.stringify(i)),near=p.items.filter(q=>/^n\d+$/.test(q.k||'')&&ids[q.id]).sort((q,w)=>dist(q,i)-dist(w,i))[0];
  if(near){const t=ids[near.id],k=Math.min(2,Math.max(.5,near.type===t.type&&same?t.s/near.s:1));o.x=t.x+(i.x-near.x)*k;o.y=t.y+(i.y-near.y)*k;o.s=i.s*k}else{o.y=i.y*H1/H0}nw.items.push(o);ids[i.id]=o;far.push(o)}
 for(const i of p.items)if(i.type==='link'&&!(i.k&&base[i.k])&&ids[i.p.from]&&ids[i.p.to]){const o=JSON.parse(JSON.stringify(i));o.p.from=ids[i.p.from].id;o.p.to=ids[i.p.to].id;nw.items.push(o)}
 /* nothing the user placed may end up off the page */
 for(const o of far){const b=SF.wbox(o,D1),m=8;if(b.w>1200-2*m||b.h>H1-2*m){const k=Math.min((1200-2*m)/b.w,(H1-2*m)/b.h,1);o.s*=k}const c=SF.wbox(o,D1);o.x+=Math.max(0,m-c.x)-Math.max(0,c.x+c.w-1200+m);o.y+=Math.max(0,m-c.y)-Math.max(0,c.y+c.h-H1+m)}
 nw.bg=tweak?sp.bg||p.bg:p.bg;if(p.pal!=null)nw.pal=p.pal;return nw}
/* Colours taken from the old palette follow the new one */
function recol(items,L0,L1,spec){const m=new Map(),add=(a,b)=>{if(!m.has(a))m.set(a,b)};for(const k of['a','b','c','d','wash','ink','paper'])add(L0[k],L1[k]);add(mix(L0.paper,L0.wash,.45),mix(L1.paper,L1.wash,.45));
 for(const i of items){if(spec?.layout==='poster'&&/^(title|auth)$/.test(i.k||'')&&/^#(101418|ffffff)$/.test(i.p.col||'')){i.p.col=lum(L1.a)>.4?'#101418':'#ffffff';continue}if((i.type==='slab'||i.type==='text'||i.type==='link'||i.type==='arrow'||/^x_/.test(i.type))&&m.has(i.p.col))i.p.col=m.get(i.p.col)}}
Object.assign(SF,{uid,item,build,reflow,fitIn,relay,recol});
}
