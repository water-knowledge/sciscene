/* Life-science objects: biology and medicine. Shared drawing helpers go to SF.H and are reused by objects-life2.js */
{
const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
/* ---------- helpers ---------- */
const P=(d,c,a='')=>`<path d="${d}" fill="${c}" ${a}/>`;
const S=(d,c,w,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
const E=(x,y,rx,ry,c,a='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(Math.max(0,rx))}" ry="${f(Math.max(0,ry))}" fill="${c}" ${a}/>`;
const C=(x,y,r,c,a='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0,r))}" fill="${c}" ${a}/>`;
const R=(x,y,w,h,r,c,a='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0,w))}" height="${f(Math.max(0,h))}" rx="${f(r)}" fill="${c}" ${a}/>`;
const G=(x,y,rot,b,s=1)=>`<g transform="translate(${f(x)} ${f(y)})${rot?` rotate(${f(rot)})`:''}${s!==1?` scale(${typeof s==='number'?+s.toFixed(3):s})`:''}">${b}</g>`;
const T=(x,y,t,z,c,a='middle',w=700)=>`<text x="${f(x)}" y="${f(y)}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${esc(t)}</text>`;
/* rounded tube: dark rim, body colour, highlight on the upper left */
const tube=(d,w,c,a='')=>S(d,dk(c,.42),w,a)+`<g transform="translate(${f(-w*.05)} ${f(-w*.06)})">${S(d,c,w*.76,a)}</g><g transform="translate(${f(-w*.14)} ${f(-w*.17)})">${S(d,lt(c,.5),w*.24,a)}</g>`;
const L2=q=>'M'+q.map(a=>f(a[0])+' '+f(a[1])).join('L');
/* smooth curve through points (Catmull-Rom) */
const sm=(q,close,k=6)=>{const n=q.length,at=i=>close?q[(i+n)%n]:q[Math.max(0,Math.min(n-1,i))];let d='M'+f(q[0][0])+' '+f(q[0][1]);for(let i=0;i<(close?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);d+=`C${f(b[0]+(c[0]-a[0])/k)} ${f(b[1]+(c[1]-a[1])/k)} ${f(c[0]-(e[0]-b[0])/k)} ${f(c[1]-(e[1]-b[1])/k)} ${f(c[0])} ${f(c[1])}`}return d+(close?'Z':'')};
const blob=(r,x,y,rx,ry,n=10,j=.12,ph=0)=>sm(Array.from({length:n},(_,i)=>{const a=i/n*TAU+ph,k=1+(r()-.5)*2*j;return[x+cos(a)*rx*k,y+sin(a)*ry*k]}),1);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
/* Voronoi cells by half-plane clipping */
const vor=(q,box)=>q.map((a,i)=>{let c=box;const o=q.map((b,j)=>[j,(b[0]-a[0])**2+(b[1]-a[1])**2]).sort((x,y)=>x[1]-y[1]);let far=1e9;for(const[j,dd]of o){if(j===i)continue;if(dd>far*4)break;const b=q[j],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,nx=b[0]-a[0],ny=b[1]-a[1],s=v=>(v[0]-mx)*nx+(v[1]-my)*ny,o2=[];for(let k=0;k<c.length;k++){const u=c[k],v=c[(k+1)%c.length],su=s(u),sv=s(v);if(su<=0)o2.push(u);if(su<0&&sv>0||su>0&&sv<0){const t=su/(su-sv);o2.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t])}}c=o2;far=Math.max(0,...c.map(v=>(v[0]-a[0])**2+(v[1]-a[1])**2))}return c});
/* rounded polygon: corners replaced by quadratic curves */
const rp=(q,k=1)=>{let d='';const n=q.length;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n],e=q[(i+n-1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=[(a[0]+e[0])/2,(a[1]+e[1])/2],p0=[lerp(l[0],a[0],1-k),lerp(l[1],a[1],1-k)],p1=[lerp(m[0],a[0],1-k),lerp(m[1],a[1],1-k)];d+=`${i?'L':'M'}${f(p0[0])} ${f(p0[1])}Q${f(a[0])} ${f(a[1])} ${f(p1[0])} ${f(p1[1])}`}return d+'Z'};
const shrink=(q,k)=>{const x=q.reduce((s,a)=>s+a[0],0)/q.length,y=q.reduce((s,a)=>s+a[1],0)/q.length;return q.map(a=>[x+(a[0]-x)*k,y+(a[1]-y)*k])};
const orb=(path,dur,off,b)=>`<g>${`<animateMotion path="${path}" dur="${dur}s" begin="-${f(off)}s" repeatCount="indefinite"/>`}${b}</g>`;
const spin=(dur,a=0,b=360)=>`<animateTransform attributeName="transform" type="rotate" from="${a}" to="${b}" dur="${dur}s" begin="-.1s" repeatCount="indefinite"/>`;
/* 3-D ball-and-stick scene. A: {x,y,z,r,c}; B: [i,j,order]. Depth-sorted, with a slight haze for far atoms */
const rot=(v,ax,ay)=>{const[a,b,c]=v,x=a*cos(ay)+c*sin(ay),z=c*cos(ay)-a*sin(ay);return[x,b*cos(ax)-z*sin(ax),b*sin(ax)+z*cos(ax)]};
const scene=(g,L,A,B,o)=>{const s=o.s||30,bw=o.bw||6,hz=o.haze??.4,Q=A.map(a=>{const v=rot([a.x,a.y,a.z],o.ax||0,o.ay||0);return{...a,X:v[0]*s,Y:v[1]*s,Z:v[2]*s}}),zs=[...Q.map(q=>q.Z),...(o.extra||[]).map(e=>rot(e[0],o.ax||0,o.ay||0)[2]*s)],lo=Math.min(...zs),hi=Math.max(...zs,lo+1);
 const tone=(c,z)=>{const q=Math.round((1-(z-lo)/(hi-lo))*4)/4;return mix(c,L.wash,q*hz)};const D=[];
 Q.forEach(q=>D.push([q.Z+.01,()=>q.sq?q.sq(q,tone):ball(g,q.X,q.Y,q.r,tone(q.c,q.Z))]));
 (B||[]).forEach(([i,j,n=1])=>{const a=Q[i],b=Q[j],dx=b.X-a.X,dy=b.Y-a.Y,dz=b.Z-a.Z,l=Math.hypot(dx,dy,dz)||1,ta=a.r*.7/l,tb=b.r*.7/l,p=[a.X+dx*ta,a.Y+dy*ta],q=[b.X-dx*tb,b.Y-dy*tb],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],h=Math.hypot(dx,dy)||1,nx=-dy/h,ny=dx/h,k=ny>0?-1:1;
  D.push([(a.Z+b.Z)/2,()=>{let t='';if(B.length>150){const c=tone(a.bc||a.c,Math.min(a.Z,b.Z)),d=L2([p,q]);return S(d,dk(c,.35),bw)+S(d,lt(c,.4),bw*.4)}const w=n>1?bw*.6:bw;for(let u=0;u<n;u++){const e=(u-(n-1)/2)*bw*1.15,v=z=>[z[0]+nx*e,z[1]+ny*e];[[p,m,a],[m,q,b]].forEach(([y,z,at])=>{const c=tone(at.bc||at.c,at.Z),d=L2([v(y),v(z)]);t+=`<path d="${d}" stroke="${dk(c,.4)}" stroke-width="${f(w)}"/><path d="${d}" stroke="${lt(c,.35)}" stroke-width="${f(w*.42)}" transform="translate(${f(nx*k*w*.16)} ${f(ny*k*w*.16)})"/>`})}return t}])});
 (o.extra||[]).forEach(([v,fn])=>{const q=rot(v,o.ax||0,o.ay||0);D.push([q[2]*s,()=>fn(q[0]*s,q[1]*s,q[2]*s,tone)])});
 return D.sort((a,b)=>a[0]-b[0]).map(d=>d[1]()).join('')};
/* right-handed double helix along x, split into runs behind and in front of the base pairs */
const BASE={A:'#3fae5a',T:'#e2503d',U:'#e07fb0',G:'#f2b632',C:'#3f8fe0'},PAIR={A:'T',T:'A',G:'C',C:'G',U:'A'};
const helix=(g,o)=>{const{x0,x1,R:Rd,K,th=0,c1,c2,seq='ATGC',w=9,step=10}=o,ph=2.42,y=(x,s)=>-Rd*cos(th+(x-x0)*K+(s?ph:0)),z=(x,s)=>sin(th+(x-x0)*K+(s?ph:0));let bk='',md='',fr='';
 [c1,c2].forEach((c,s)=>{let run=[],sg=null;const out=()=>{if(run.length>1){const d=L2(run),yy=run.map(v=>v[1]);if(sg)fr+=S(d,Math.max(...yy)-Math.min(...yy)>8?g.tube(c):c,w)+S(d,lt(c,.7),w*.16,`transform="translate(${f(-w*.2)} ${f(-w*.1)})" opacity=".7"`);else bk+=S(d,dk(c,.46),w)+S(d,dk(c,.25),w*.35)}};
  for(let x=x0;x<=x1+.01;x+=2){const q=z(x,s)>0;if(sg!==null&&q!==sg){out();run=[run[run.length-1]]}sg=q;run.push([x,y(x,s)])}out()});
 const n=Math.floor((x1-x0)/step);for(let i=0;i<=n;i++){const x=x0+step*(i+.5);if(x>x1-2)break;const a=y(x,0),b=y(x,1),t=seq[i%seq.length],u=PAIR[t],k='AG'.includes(t)?.56:.44,m=lerp(a,b,k),W=step*.56;
  [[a,m,t],[m,b,u]].forEach(([p,q,e])=>{if(Math.abs(q-p)>1)md+=R(x-W/2,Math.min(p,q),W,Math.abs(q-p),1,g.lin(lt(BASE[e],.3),dk(BASE[e],.22),0))})}
 return bk+md+fr};
/* ribbon alpha helix, axis up from (0,0) */
const aHelix=(g,n,w,pt,c)=>{let bk='',fr='';const h=pt*.62;for(let i=0;i<n*2;i++){const u=[],v=[];for(let k=0;k<=8;k++){const t=(i+k/8)*Math.PI,x=-w*cos(t),y=-t/TAU*pt;u.push([x,y-h/2]);v.push([x,y+h/2])}const d=sm(u)+'L'+sm(v.reverse()).slice(1)+'Z';if(i%2)bk+=P(d,g.lin(dk(c,.5),dk(c,.32),0));else fr+=P(d,g.lin(lt(c,.42),dk(c,.18),0))+S(sm(u),lt(c,.7),1.2)}return bk+fr};
const cleanSeq=s=>String(s).toUpperCase().replace(/U/g,'T').replace(/[^ATGC]/g,'')||'ATGC';
/* Label switch: lg() marks marks that only serve a text (leader lines, legend dots); labs() gives an object the 'lab' parameter, and at 0 drops every text and every lg() group */
const lg=s=>`<g data-l="">${s}</g>`,strip=m=>m.replace(/<text[\s\S]*?<\/text>/g,'').replace(/<g data-l="">[\s\S]*?<\/g>/g,'');
const labs=(...ks)=>ks.forEach(k=>{const o=SF.O[k],dr=o.draw;if(!('lab' in o.d)){o.d.lab=1;o.par.push(['lab','نوشته‌ها|Labels',0,1,1])}o.draw=(p,g,L)=>{const m=dr(p,g,L);return +p.lab===0?strip(m):m}});
SF.H={lg,labs,P,S,E,C,R,G,T,tube,L2,sm,blob,clamp,lerp,vor,rp,shrink,orb,spin,rot,scene,helix,aHelix,TAU};

/* ---------- biology ---------- */
def('dna',{en:'DNA double helix',g:'bio',n:'مارپیچ DNA',k:'ژن وراثت ژنتیک باز همانندسازی gene genome nucleic genetics replication base pair',
 d:{len:300,turns:3,unwind:0,enz:1,seq:'ATGCGTACCGAT',cut:0},par:[['len','طول|Length',120,520,1],['turns','تعداد پیچ|Turns',1,7,.5],['unwind','باز شدن رشته‌ها|Unwinding',0,100,1],['enz','هلیکاز|Helicase',0,1,1],['seq','توالی|Sequence','text'],['cut','شکست دورشته‌ای|Double-strand break',0,1,1]],
 draw(p,g,L){const Rd=36,l=p.len/2,ph=2.42,K=p.turns*TAU/p.len,xf=l-p.len*p.unwind/100*.8,seq=cleanSeq(p.seq),step=TAU/K/10.5,sp=Math.max(6.5,step);let s='';
  const th=(Math.PI-ph)/2-(xf+l)*K;let tail='';
  if(p.unwind>2){const W=Math.min(1,p.unwind/40),yy=x=>Rd*.93+(1-Math.exp(-(x-xf)/38))*44*W;[[-1,L.a,0],[1,L.d,1]].forEach(([d,c,k])=>{const q=[];for(let x=xf;x<=l+.1;x+=6)q.push([x,d*yy(x)]);if(q.length>1){let n=0;for(let x=xf+sp*1.6;x<l-2;x+=sp){const e=seq[(Math.floor((xf+l)/sp)+n++)%seq.length],b=k?PAIR[e]:e,y=d*yy(x),h='AG'.includes(b)?20:15;tail+=R(x-sp*.28,d<0?y:y-h,sp*.56,h,1.5,g.lin(lt(BASE[b],.3),dk(BASE[b],.22),0))}tail+=tube(sm(q),9,c)}})}
  /* blunt double-strand break: both strands end at the same base-pair boundary, the two halves move apart */
  if(+p.cut&&xf>-l+8){const nb=Math.max(1,Math.round((xf+l)/sp/2)),xm=-l+nb*sp,q=nb%seq.length,gp=15,o={R:Rd,K,c1:L.a,c2:L.d,step:sp};
   s+=`<g transform="translate(${-gp} 0)">${helix(g,{...o,x0:-l,x1:xm,th,seq})}</g><g transform="translate(${gp} 0)">${helix(g,{...o,x0:xm,x1:xf,th:th+(xm+l)*K,seq:seq.slice(q)+seq.slice(0,q)})}`;tail+='</g>'}
  else if(xf>-l+8)s+=helix(g,{x0:-l,x1:xf,R:Rd,K,th,c1:L.a,c2:L.d,seq,step:sp});s+=+p.cut?'':tail;
  if(p.enz&&p.unwind>2)s+=E(xf+3,0,21,25,g.sph(L.b))+E(xf+3,0,6,8,dk(L.b,.5),'opacity=".55"')+[-1,1].map(k=>E(xf+4,k*24,15,12,g.sph(lt(L.b,.15)))).join('');
  return s+(+p.cut?tail:'')}});

def('ribosome',{en:'mRNA and ribosome',g:'bio',n:'ریبوزوم و mRNA',k:'ترجمه پروتئین RNA آران‌ای پلی‌زوم translation protein synthesis tRNA codon polysome',
 d:{len:340,ribo:1,aa:14,trna:1,seq:'AUGGCUUACGAA'},par:[['len','طول mRNA|mRNA length',220,560,1],['ribo','تعداد ریبوزوم|Ribosomes',0,3,1],['aa','آمینواسید ساخته‌شده|Amino acids made',0,34,1],['trna','نمایش tRNA|Show tRNA',0,1,1],['seq','توالی|Sequence','text']],
 draw(p,g,L){p={...p,len:Math.max(p.len,p.ribo*158+36)};const l=p.len/2,seq=cleanSeq(p.seq),AA=['#e2503d','#f2b632','#3f8fe0','#3fae5a','#9a62c9','#ef8a3c','#38b0a8'];let s='',top='';const n=p.ribo,yy=x=>8*sin(x/38)*clamp(n?Math.min(...Array.from({length:n},(_,i)=>Math.abs(x-cx(i))/70))-.75:1);
  function cx(i){return n===1?0:(i/(n-1)-.5)*(p.len-186)}
  const line=[];for(let x=-l;x<=l;x+=8)line.push([x,yy(x)]);
  for(let i=0;i<n;i++){const x=cx(i);s+=G(x,0,0,P('M-58 6C-64 34 -40 46 -6 42C26 50 62 38 58 6C40 0 -40 0 -58 6Z',g.sph('#c99bd6'))+E(-24,24,13,8,'#ffffff','opacity=".16"')+E(18,28,16,8,dk('#c99bd6',.4),'opacity=".22"'))}
  let nt='';let k=0;for(let x=-l+6;x<l-4;x+=7.4){const b=seq[k++%seq.length],c=BASE[b==='T'?'U':b];nt+=R(x-2.4,yy(x)-14,4.8,14,1.2,g.lin(lt(c,.3),dk(c,.2),0))}
  for(let i=0;i<n;i++){const x=cx(i),m=Math.round(p.aa*(i+1)/n);
   let b=P('M-70 -8C-84 -46 -70 -92 -36 -98C-22 -112 22 -114 34 -98C70 -94 86 -46 70 -8C40 -2 -40 -2 -70 -8Z',g.sph('#8a6fc4'))+E(-44,-66,17,12,'#fff','opacity=".14"')+E(46,-58,15,20,dk('#8a6fc4',.5),'opacity=".2"')+P('M-42 -8C-46 -44 -34 -58 -8 -60C22 -60 46 -46 42 -8Z',dk('#8a6fc4',.45),'opacity=".75"')+S('M0 -58C-6 -76 6 -88 0 -106',dk('#8a6fc4',.5),12,'opacity=".6"');
   if(p.trna)[[-13,L.c],[15,L.b]].forEach(([tx,c],q)=>b+=tube(`M${tx} -15V-34C${tx} -46 ${tx+(q?1:3)} -46 ${tx+(q?-6:7)} -52`,8,c)+S(`M${tx-5} -14H${tx+5}`,dk(c,.3),4));
   const Q=[];let a=-Math.PI/2,px=0,py=-52;for(let j=0;j<m;j++){Q.push([px,py]);if(j>5)a+=.62*sin(j*.55)+(j>14?.35:0);px+=cos(a)*10.5;py+=sin(a)*10.5}
   let pep=Q.length>1?S(sm(Q),L.ink,2,'opacity=".5"'):'';Q.reverse().forEach((v,j)=>pep+=ball(g,v[0],v[1],6.4,AA[(m-1-j)*5%7]));
   if(p.trna&&m<34)pep+=ball(g,9,-52,6.4,AA[m*5%7]);top+=G(x,0,0,b+pep)}
  s=s+top.replace(/^/,'')+nt+tube(sm(line),7,'#e8833a');
  return s+T(-l-14,7,'5′',21,L.ink)+T(l+15,7,'3′',21,L.ink)}});

def('protein',{en:'Protein fold',g:'bio',n:'ساختار پروتئین',k:'آنزیم تاخوردگی صفحه بتا آلفا folding enzyme ribbon alpha helix beta sheet structure denature',
 d:{hel:4,str:4,unfold:0,lig:1,seed:3},par:[['hel','مارپیچ آلفا|Alpha helices',0,6,1],['str','رشته‌ی بتا|Beta strands',0,7,1],['unfold','واسرشت|Unfolding',0,100,1],['lig','لیگاند|Ligand',0,1,1],['seed','چینش حلقه‌ها|Loop pattern',1,20,1]],
 draw(p,g,L){const r=rng(p.seed*7+1),ns=p.str,nh=p.hel,sw=ns*29,H=112,EL=[];
  const hp=[[-sw/2-34,50,0,4],[sw/2+34,50,0,4],[-52,-78,78,3.4],[58,92,-82,3.4],[-sw/2-76,40,-8,3],[sw/2+76,40,8,3]];
  const ord=[];let a=0,b=0;while(a<ns||b<nh){if(a<ns)ord.push(['s',a++]);if(b<nh)ord.push(['h',b++])}
  const N=ord.length;if(!N)return S(sm(Array.from({length:14},(_,i)=>[(i-6.5)*18,(r()-.5)*70])),L.a,7);
  const col=i=>{const t=N>1?i/(N-1):0;const q=[L.d,L.a,L.c,L.b],u=Math.min(2.999,t*3),j=Math.floor(u);return mix(q[j],q[j+1],Math.round((u-j)*2)/2)};const keep=Math.round(N*(1-p.unfold/100));
  let sh='',he='',lp='';const io=[];
  ord.forEach(([t,i],k)=>{if(k>=keep)return;const c=col(k);if(t==='s'){const j=((i%2?-1:1)*Math.ceil(i/2)),x=(j+(ns%2?0:.5*(ns>1?-1:0)))*29,tl=j*7,up=i%2?-1:1,rr=tl*Math.PI/180;
    const X=(dx,dy)=>[x+dx*cos(rr)-dy*sin(rr),dx*sin(rr)+dy*cos(rr)-j*3];const h=H/2,q=[[-8,h],[-9,h*.3],[-8,-h*.3],[-8,-h+26]],w=[[8,-h+26],[8,-h*.3],[9,h*.3],[8,h]],Y=v=>X(v[0]+5*sin(v[1]/26),v[1]*up);
    const body=sm(q.map(Y))+'L'+L2([[-15,-h+27],[0,-h-4],[15,-h+27]].map(Y)).slice(1)+'L'+sm(w.map(Y)).slice(1)+'Z';
    sh+=P(body,dk(c,.5),'transform="translate(4 3)"')+P(body,g.lin(lt(c,.45),dk(c,.12),0))+S(sm([[0,h-4],[1,0],[0,-h+22]].map(Y)),lt(c,.7),1.5,'opacity=".6"');io[k]=[Y([0,h]),Y([0,-h-4]),up]}
   else{const[x,y,ro,n]=hp[i],rr=ro*Math.PI/180,ln=n*19;he+=G(x,y,ro,aHelix(g,n,15,19,c));io[k]=[[x,y],[x+ln*sin(rr),y-ln*cos(rr)],cos(rr)>.5?1:0]}});
  for(let k=0;k<keep-1;k++){const u=io[k][1],v=io[k+1][0],du=ord[k][0]==='s'?-io[k][2]:-1,dv=ord[k+1][0]==='s'?io[k+1][2]:1,q=24+r()*26,m=(r()-.5)*24;lp+=tube(`M${f(u[0])} ${f(u[1])}C${f(u[0]+m)} ${f(u[1]+du*q)} ${f(v[0]-m)} ${f(v[1]+dv*q)} ${f(v[0])} ${f(v[1])}`,5,mix(col(k),col(k+1),.5))}
  let un='';if(keep<N){const m=(N-keep)*4,pt=[],nc=keep?4:Math.max(5,Math.round(Math.sqrt(m*1.7))),x0=keep?sw/2+62:-(nc-1)*19,rw=Math.ceil(m/nc),y0=keep?90:-(rw-1)*21;if(keep)pt.push(io[keep-1][1]);for(let i=0;i<m;i++){const a=Math.floor(i/nc),b=i%nc,u=a%2?nc-1-b:b;pt.push([x0+u*38+(r()-.5)*20,y0+(keep?-1:1)*a*42+(b%2?15:-15)+(r()-.5)*24])}const sg=sm(pt).slice(1).split('C');for(let i=0;i<pt.length-1;i+=4)un+=tube('M'+sg[i].split(' ').slice(-2).join(' ')+sg.slice(i+1,i+5).map(v=>'C'+v).join(''),6,col(Math.min(N-1,keep+Math.floor(i/4))))}
  return lp+(keep<N&&keep?'':'')+un+sh+(p.lig&&p.unfold<50?G(sw/2+4,-6,0,ball(g,0,0,11,L.c)+ball(g,14,8,8,'#d8402f')+ball(g,-11,11,8,'#4767d8')):'')+he}});

def('antibody',{en:'Antibody (IgG)',g:'bio',n:'پادتن (IgG)',k:'آنتی بادی ایمنی پادگن واکسن immune antigen immunoglobulin vaccine ADC monoclonal',
 d:{angle:48,ag:1,drug:0,cdr:1,sugar:1},par:[['angle','بازشدگی بازوها|Arm angle',20,85,1],['ag','پادگن متصل|Bound antigens',0,2,1],['drug','داروی متصل|Attached drugs',0,8,1],['cdr','ناحیه‌ی اتصال|Binding loops',0,1,1],['sugar','قند|Glycan',0,1,1]],
 draw(p,g,L){const dom=(x,y,c,ro=0,rx=16,ry=24)=>G(x,y,ro,E(0,0,rx,ry,g.sph(c))+S(`M${-rx*.45} ${-ry*.55}q${rx*.35} ${ry*.3} 0 ${ry*.6}t0 ${ry*.55}M${rx*.1} ${-ry*.65}q${rx*.35} ${ry*.3} 0 ${ry*.6}t0 ${ry*.6}`,lt(c,.65),2,'opacity=".5"'));
  const H=L.a,Li=L.b;let s='';
  const arm=k=>{let b='';const at=(d,e)=>[e,-d];b+=S('M0 0C2 -14 10 -20 15 -30',dk(H,.2),6);
   if(p.ag>(k>0?0:1))b+=G(0,-152,0,P('M-36 -8C-36 -34 34 -40 38 -10C44 14 20 22 14 14C10 8 -8 8 -12 15C-20 24 -36 12 -36 -8Z',g.sph(L.c))+C(-12,-12,5,lt(L.c,.5),'opacity=".5"')+C(16,-16,6,dk(L.c,.3),'opacity=".3"'));
   b+=dom(...at(46,15.5),H)+dom(...at(46,-15.5),Li)+dom(...at(96,15.5),lt(H,.22))+dom(...at(96,-15.5),lt(Li,.25));b+=S('M-6 -34H6',"#f4d35e",3.4);
   if(p.cdr)b+=[-22,-15,-8,8,15,22].map((x,i)=>S(`M${x-2.5} -118q2.5 -${11-Math.abs(i-2.5)} 5 0`,'#ffd84f',3)).join('');
   for(let i=0;i<p.drug/2;i++){const o=i%2?-1:1,y=-34-i*17;b+=S(`M${o*28} ${y}h${o*13}`,L.ink,2,'opacity=".6"')+G(o*47,y,0,P('M0 -8L7 -4V4L0 8L-7 4V-4Z',g.sph(L.d)))}
   return`<g transform="translate(${k*7} -6) rotate(${f(k*p.angle)})${k<0?' scale(-1 1)':''}">${b}</g>`};
  s+=S('M-7 -8C-6 6 -10 10 -14 26M7 -8C6 6 10 10 14 26',dk(H,.25),6)+S('M-6 2H6M-6 11H6','#f4d35e',3.4);
  if(p.sugar)s+=[-1,1].map(k=>[0,1,2].map(i=>G(k*(5+i%2*3),36+i*11,0,P('M0 -5L4.5 -2.5V2.5L0 5L-4.5 2.5V-2.5Z',i%2?'#f2b632':'#3fae5a'))).join('')).join('');
  s+=dom(-19,46,dk(H,.06),6)+dom(19,46,H,-6)+dom(-16,94,dk(H,.12))+dom(16,94,dk(H,.06));return s+arm(-1)+arm(1)}});

def('membrane',{en:'Lipid bilayer and channel',g:'bio',n:'غشای لیپیدی و کانال',k:'فسفولیپید سلول یون پروتئین انتقال phospholipid cell ion channel transport pore',
 d:{w:300,ch:1,open:70,ions:10,chol:4},par:[['w','پهنا|Width',140,520,1],['ch','پروتئین کانالی|Channel proteins',0,3,1],['open','باز بودن کانال|Channel opening',0,100,1],['ions','یون|Ions',0,24,1],['chol','کلسترول|Cholesterol',0,10,1]],
 box:p=>({x:-p.w/2-8,y:-105,width:p.w+44,height:190}),
 draw(p,g,L){const r=rng(5),w=p.w/2,st=13.4,n=Math.floor(p.w/st),x0=-(n-1)*st/2,hc='#e58a6b',cx=Array.from({length:Math.round(p.ch)},(_,i)=>((i+.5)/p.ch-.5)*p.w),near=(x,q)=>cx.some(c=>Math.abs(x-c)<q);let s='';
  s+=R(-w,-30,p.w,64,4,g.lin('#f5dca0','#e6b968'));
  for(let j=4;j>0;j--)for(let i=0;i<n;i++)s+=ball(g,x0+i*st+j*7.5,-34-j*7,6.6,mix(hc,'#ffffff',.3-j*.05));
  cx.forEach(c=>s+=E(c+16,-49,36,15,dk('#5a7fc0',.35))+E(c+15,-53,36,15,g.sph('#7fa3dc')));
  s+=poly([[w,-30],[w+30,-58],[w+30,6],[w,34]],`fill="${g.lin('#d9ae62','#b98a42')}"`);for(let j=4;j>0;j--)s+=ball(g,x0+(n-1)*st+j*7.5,36-j*7,6.6,dk(hc,.25));let tails='',hi='';for(let i=0;i<n;i++){const x=x0+i*st;if(near(x,31))continue;[-1,1].forEach(k=>{const y=k*32,j=(r()-.5)*2;tails+=`M${f(x-2.6)} ${y}q${f(-2+j)} ${-k*8} 0 ${-k*15}t0 ${-k*13}M${f(x+2.6)} ${y}q${f(2+j)} ${-k*8} 0 ${-k*15}t0 ${-k*13}`;hi+=ball(g,x,k*36,7.1,k<0?hc:dk(hc,.16))})}
  s+=S(tails,'#b97d2c',2.2);for(let i=0;i<p.chol;i++){const x=x0+(Math.floor((i+.5)/p.chol*n)+.5)*st;if(!near(x,36))s+=G(x,i%2?-14:16,i%2?0:180,P('M-4 -9L0 -12L4 -9V-3L4 3L0 6L-4 3Z','#7a9a3a')+S('M0 6q3 5 0 9','#7a9a3a',2.4)+C(0,-14,2.6,'#d8402f'))}
  s+=hi;const o=p.open/100*10+1.2;
  cx.forEach((c,q)=>{const pr='#6f97d6';s+=G(c,0,0,P(`M-14 -52H14V52H-14Z`,g.lin('#17335f','#3a62a0'))+P(`M-36 -52C-38 -20 -31 20 -36 52C-26 60 -16 58 ${-o-4} 52C${-o-2} 34 ${-o} 16 ${-o} 2C${-o} -14 -13 -28 -15 -50C-22 -57 -32 -57 -36 -52Z`,g.lin(lt(pr,.5),dk(pr,.18),0))+P(`M36 -52C38 -20 31 20 36 52C26 60 16 58 ${o+4} 52C${o+2} 34 ${o} 16 ${o} 2C${o} -14 13 -28 15 -50C22 -57 32 -57 36 -52Z`,g.lin(lt(pr,.25),dk(pr,.45),0))+S('M-29 -42C-31 -14 -25 14 -29 42',lt(pr,.75),2.6,'opacity=".7"')+S('M24 -40C27 -14 21 14 25 42',lt(pr,.6),2,'opacity=".4"')+S(`M${-o-3} -4H${-o-9}M${-o-3} 4H${-o-10}M${o+3} -4H${o+9}M${o+3} 4H${o+10}`,'#f4d35e',2.6))});
  for(let i=0;i<p.ions;i++){const thr=p.ch&&p.open>18&&i%2;if(thr){const c=cx[(i>>1)%cx.length],k=(r()-.5)*70;s+=`<g>${`<animateMotion path="M${f(c+k)} -92Q${f(c+k*.2)} -74 ${f(c)} -48V48Q${f(c-k*.3)} 66 ${f(c-k)} 78" dur="5s" begin="-${f(i/p.ions*5+.3)}s" repeatCount="indefinite"/>`}${ball(g,0,0,5.6,L.b)}</g>`}else s+=ball(g,-w+14+(i+.5)/p.ions*(p.w-16)+r()*10,-78-r()*20,5.6,L.b)}
  return s}});

/* icosahedron vertices and faces */
const PH=(1+Math.sqrt(5))/2,IV=[[-1,PH,0],[1,PH,0],[-1,-PH,0],[1,-PH,0],[0,-1,PH],[0,1,PH],[0,-1,-PH],[0,1,-PH],[PH,0,-1],[PH,0,1],[-PH,0,-1],[-PH,0,1]].map(v=>v.map(a=>a/Math.hypot(1,PH))),IF=[];for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)for(let c=b+1;c<12;c++){const d=(i,j)=>Math.hypot(...IV[i].map((v,k)=>v-IV[j][k]));if(d(a,b)<1.1&&d(b,c)<1.1&&d(a,c)<1.1)IF.push([a,b,c])}
def('virus',{en:'Virus particle',g:'bio',n:'ویروس',k:'ویروس کرونا آنفلوآنزا بیماری کپسید virion corona influenza capsid spike genome infection',
 d:{kind:'env',r:78,spikes:46,cut:120,genome:60},par:[['kind','نوع|Kind',['env:پوشش‌دار|Enveloped','ico:بیست‌وجهی|Icosahedral']],['r','شعاع|Radius',45,110,1],['spikes','خار سطحی|Surface spikes',0,90,1],['cut','زاویه‌ی برش|Cut-away angle',0,240,1],['genome','ژنوم|Genome',0,100,1]],
 draw(p,g,L){const Rv=p.r,c=L.a,half=p.cut/2,mid=-28,inCut=(x,y)=>{let a=Math.atan2(y,x)*57.296-mid;a=((a+540)%360)-180;return Math.abs(a)<half};let s='';
  const coil=q=>{let t='';const Q=[],m=Math.round(p.genome*.95),b=Rv*.075;let a=.9,rr=q*.2;for(let i=0;i<m;i++){Q.push([cos(a)*(rr+sin(i*1.05)*b*.75),sin(a)*(rr+sin(i*1.05)*b*.75)]);const da=b*1.35/rr;a+=da;rr+=da*b*3.1/TAU;if(rr>q*1.06)break}if(Q.length>1)t+=S(sm(Q),dk(L.b,.45),b*.9);Q.forEach((v,i)=>t+=ball(g,v[0],v[1],b,i%2?L.b:lt(L.b,.28)));return t};
  if(p.kind==='ico'){const V=IV.map(v=>rot(v,.42,.3)),F=IF.map(t=>{const q=t.map(i=>V[i]),m=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k])/3);return{q,m}}).sort((a,b)=>a.m[2]-b.m[2]),X=Rv*1.12;
   const sp=V.map((v,i)=>[v,i]).filter(([v],i)=>i<Math.ceil(p.spikes/7.5)),fib=([v])=>{const a=[v[0]*X,v[1]*X],b=[v[0]*X*1.36,v[1]*X*1.36];return S(L2([a,b]),dk(L.b,.2),3.6)+S(L2([a,b]),lt(L.b,.4),1.2)+ball(g,b[0],b[1],6.5,L.b)};
   s+=sp.filter(([v])=>v[2]<0).map(fib).join('');const face=(t,inn)=>{const sh=clamp(.5+(-t.m[0]*.5-t.m[1]*.6+t.m[2]*.3)*.75),k=inn?dk(c,.62-sh*.2):sh>.5?lt(c,(sh-.5)*.8):dk(c,(.5-sh)*.8),q=t.q.map(v=>[v[0]*X,v[1]*X]);let b=poly(q,`fill="${k}" stroke="${inn?dk(c,.4):lt(c,.35)}" stroke-width="1.6" stroke-linejoin="round"`);if(!inn){const n=5;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;b+=ball(g,q[0][0]*u+q[1][0]*v+q[2][0]*w,q[0][1]*u+q[1][1]*v+q[2][1]*w,X*.106,k)}}return b};
   const fr=F.filter(t=>t.m[2]>0),open=t=>p.cut>4&&inCut(t.m[0],t.m[1])&&Math.hypot(t.m[0],t.m[1])>.12;s+=F.filter(t=>t.m[2]<=0).map(t=>face(t,1)).join('');if(p.cut>4)s+=coil(Rv*.72);s+=fr.filter(t=>!open(t)).map(t=>face(t,0)).join('');return s+sp.filter(([v])=>v[2]>=0&&!(p.cut>4&&inCut(v[0],v[1])&&Math.hypot(v[0],v[1])>.3)).map(fib).join('')}
  const D=[];for(let i=0;i<p.spikes;i++){const z=1-(i+.5)/p.spikes*1.45,q=Math.sqrt(Math.max(0,1-z*z)),a=i*2.39996;D.push([cos(a)*q,sin(a)*q,z])}
  const spk=v=>{const a=[v[0]*Rv*.97,v[1]*Rv*.97],b=[v[0]*Rv*1.2,v[1]*Rv*1.2],k=v[2]<.05?dk(L.b,.22):L.b,h=Math.atan2(v[1],v[0]);return S(L2([a,b]),dk(k,.3),4)+[-1,1,0].map(e=>ball(g,b[0]-sin(h)*e*5+cos(h)*(e?0:3),b[1]+cos(h)*e*5+sin(h)*(e?0:3),5.2,k)).join('')};
  s+=D.filter(v=>v[2]<.2).map(spk).join('');s+=C(0,0,Rv,g.sph(c));const tex=[];for(let i=0;i<150;i++){const z=1-(i+.5)/150,q=Math.sqrt(1-z*z),a=i*2.39996+1;tex.push([cos(a)*q*Rv*.96,sin(a)*q*Rv*.96,z])}
  s+=tex.map(v=>C(v[0],v[1],1.6+2.2*v[2],v[0]+v[1]<0?lt(c,.4):dk(c,.25),'opacity=".5"')).join('');
  if(p.cut>4){const a0=(mid-half)/57.296,a1=(mid+half)/57.296,W=q=>`M0 0L${f(cos(a0)*q)} ${f(sin(a0)*q)}A${f(q)} ${f(q)} 0 ${p.cut>180?1:0} 1 ${f(cos(a1)*q)} ${f(sin(a1)*q)}Z`;
   s+=P(W(Rv),dk(c,.45))+P(W(Rv*.965),'#f3d9a2')+P(W(Rv*.875),dk(c,.3))+P(W(Rv*.84),g.sph('#f4e6ee'));const n=Math.round(p.cut/360*Rv*.75);for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);s+=ball(g,cos(a)*Rv*.975,sin(a)*Rv*.975,3.4,c)+ball(g,cos(a)*Rv*.86,sin(a)*Rv*.86,3,c)}
   s+=`<g clip-path="${g.clip('v',`<path d="${W(Rv*.83)}"/>`)}">${coil(Rv*.72)}</g>`}
  return s+D.filter(v=>v[2]>=.2&&!(p.cut>4&&inCut(v[0],v[1]))).sort((a,b)=>a[2]-b[2]).map(spk).join('')}});

const wave=(x,y,n,l,a,ph,k=1)=>{const q=[];for(let i=0;i<=n*4;i++){const t=i/(n*4);q.push([x-k*t*l,y+sin(t*n*TAU+ph)*a*Math.min(1,t*4)])}return sm(q)};
def('bacterium',{en:'Bacterium',g:'bio',n:'باکتری',k:'میکروب باکتری تاژک پیلی پلاسمید microbe prokaryote flagella pili plasmid nucleoid E. coli',
 d:{len:190,flag:3,pili:22,cut:60,plas:2,gram:'neg'},par:[['len','طول|Length',110,300,1],['flag','تاژک|Flagella',0,7,1],['pili','پیلی|Pili',0,50,1],['cut','برش|Cut-away',0,100,1],['plas','پلاسمید|Plasmids',0,5,1],['gram','دیواره|Wall type',['neg:گرم منفی|Gram-negative','pos:گرم مثبت|Gram-positive']]],
 draw(p,g,L){const r=rng(8),h=44,l=p.len/2,c=p.gram==='neg'?'#4fa58c':'#8a63c0',cap=(e)=>`M${-l+h} ${-h+e}H${l-h}A${h-e} ${h-e} 0 0 1 ${l-h} ${h-e}H${-l+h}A${h-e} ${h-e} 0 0 1 ${-l+h} ${-h+e}Z`;let s='';
  for(let i=0;i<p.flag;i++){const y=(i-(p.flag-1)/2)*11,ln=130+r()*30,a=8+r()*4,ph=r()*6,q=[0,1.57,3.14,4.71,6.283].map(t=>wave(-l+7,y,3,ln,a,ph+t)).join(';'),d=wave(-l+7,y,3,ln,a,ph);const an=`<animate attributeName="d" values="${q}" dur="1.6s" begin="-.1s" repeatCount="indefinite"/>`,w=(cc,b)=>`<path d="${d}" fill="none" stroke="${cc}" stroke-width="${b}" stroke-linecap="round">${an}</path>`;s+=w(dk(c,.3),4.6)+w(lt(c,.35),1.8)}
  let pi='';for(let i=0;i<p.pili;i++){const t=(i+.5)/p.pili,k=i%2?1:-1,x=-l+20+t*(p.len-40),dx=Math.max(0,Math.abs(x)-(l-h)),y=Math.sqrt(Math.max(0,h*h-dx*dx)),a=dx?Math.atan2(y,dx*Math.sign(x)):Math.PI/2,q=11+r()*9;pi+=`M${f(x)} ${f(k*y*.97)}q${f(cos(a)*q*.5+(r()-.5)*6)} ${f(k*sin(a)*q*.5)} ${f(cos(a)*q)} ${f(k*sin(a)*q)}`}s+=S(pi,dk(c,.12),2);
  s+=P(cap(0),g.tube(c));for(let i=0;i<p.len*.55;i++){const x=(r()-.5)*(p.len-24),y=(r()*2-1)*(h-7);if(Math.abs(x)>l-h&&Math.hypot(Math.abs(x)-l+h,y)>h-6)continue;s+=C(x,y,1.6+r()*1.8,y<-6?lt(c,.5):dk(c,.3),'opacity=".45"')}
  if(p.cut>3){const xc=l-8-(p.len-30)*p.cut/100,K=(e)=>`M${f(xc+e*.5)} ${-h+5+e}Q${f(xc-16+e*.6)} -20 ${f(xc+7+e)} 0T${f(xc+e*.5)} ${h-5-e}H${l-h}A${h-5-e} ${h-5-e} 0 0 0 ${l-h} ${-h+5+e}Z`,neg=p.gram==='neg';
   s+=P(K(0),dk(c,.45))+(neg?P(K(1.5),'#f0d28f')+P(K(5),dk(c,.35))+P(K(7),'#cdb6e8')+P(K(9),dk(c,.4))+P(K(10.5),'#f0d28f'):P(K(1.5),'#b89be0')+P(K(9.5),dk(c,.4))+P(K(11),'#f0d28f'))+P(K(14),g.lin('#fdf3d8','#e8cf9a'));
   s+=`<g clip-path="${g.clip('i',`<path d="${K(14)}"/>`)}">`;for(let i=0;i<p.len*.5;i++)s+=C((r()-.5)*p.len,(r()-.5)*(h*1.7),2.3,i%3?'#b4703a':'#8a4f28','opacity=".75"');
   const nx=Math.min(l-60,Math.max(xc+50,l*.18)),nr=rng(3),nq=[];for(let i=0;i<30;i++){const a=i*2.02,e=i%2?.45+nr()*.55:.12+nr()*.4;nq.push([nx+cos(a)*Math.min(60,l*.5)*e,sin(a)*20*e])}s+=S(sm(nq,1),dk(L.d,.35),4.2)+S(sm(nq,1),lt(L.d,.25),1.8);
   for(let i=0;i<p.plas;i++){const x=l-24-i*30-(i%2)*8,y=i%2?18:-19;s+=E(x,y,8.5,6.5,'none',`stroke="${dk(L.b,.3)}" stroke-width="4"`)+E(x,y,8.5,6.5,'none',`stroke="${lt(L.b,.3)}" stroke-width="1.6"`)}s+='</g>'}
  return G(0,0,-10,s+S(`M${-l+30} ${-h+11}H${f(Math.max(-l+34,p.cut>3?l-34-(p.len-30)*p.cut/100:l-34))}`,'#fff',5,'opacity=".38"'))}});

def('phage',{en:'Bacteriophage',g:'bio',n:'باکتریوفاژ',k:'فاژ ویروس باکتری phage virus T4 injection bacteria',
 d:{contract:0,dna:85,fib:6,host:1,h:58},par:[['contract','انقباض دم|Tail contraction',0,100,1],['dna','DNA درون سر|DNA in head',0,100,1],['fib','رشته‌ی دم|Tail fibres',0,6,1],['host','غشای باکتری|Host membrane',0,1,1],['h','بلندی سر|Head height',44,80,1]],
 draw(p,g,L){const c=L.a,t=p.contract/100,H=p.h,w=46,B=78,sl=lerp(104,52,t),top=B-10-sl-10,hy=top-H*.92;let s='';
  if(p.host){const m=11;s+=P(`M-130 98Q0 88 130 98V132Q0 122 -130 132Z`,g.lin('#f3d597','#dcae5c'));for(let k=0;k<2;k++)for(let i=0;i<=24;i++){const x=-130+i*260/24,y=(k?132:98)-(1-(x/130)**2)*5;s+=ball(g,x,y,6.4,k?'#3f8f78':'#4fa58c')}
   if(t>.3)s+=P(`M-6 90H6V${f(90+t*52)}H-6Z`,g.lin(lt(L.d,.4),dk(L.d,.3),0))+S(`M0 ${f(92+t*50)}q14 14 -4 26t10 26`,dk(L.b,.2),5)+S(`M0 ${f(92+t*50)}q14 14 -4 26t10 26`,lt(L.b,.4),1.8)}
  const F=i=>{const k=i%2?1:-1,j=Math.floor(i/2),X=[92,66,38][j],kn=[-8,-22,-34][j]+t*16,ft=[90,86,82][j]+(j?2:0);const d=`M${k*13} ${B-4}L${k*X*.62} ${B+kn-26}`,e=`M${k*X*.62} ${B+kn-26}L${k*X*1.12} ${ft}`,cc=j===2?dk(L.b,.3):L.b;return tube(d,6,cc)+tube(e,4.6,cc)+ball(g,k*X*.62,B+kn-26,4.8,cc)+ball(g,k*X*1.12,ft,4,dk(cc,.15))};
  for(let i=p.fib-1;i>=0;i--)if(i>=4)s+=F(i);
  s+=R(-5,top,10,B-top,2,g.lin(lt(L.d,.5),dk(L.d,.35),0));const n=Math.round(lerp(13,8,t)),rh=sl/n,rw=lerp(14,19,t);for(let i=0;i<n;i++){const y=top+10+i*rh;s+=R(-rw,y,rw*2,rh*.92,rh*.4,g.lin(lt(c,.5),dk(c,.4),0))}
  s+=P(`M-24 ${B-9}H24L18 ${B+3}H-18Z`,g.lin(lt(L.d,.4),dk(L.d,.4),0))+S(`M-16 ${B+4}l-3 9M0 ${B+4}v9M16 ${B+4}l3 9`,dk(L.d,.3),3.4);for(let i=0;i<Math.min(4,p.fib);i++)s+=F(i);
  s+=E(0,top+6,17,5,dk(L.d,.2))+E(0,top+3,17,5,g.sph(L.d));
  const V={T:[0,-H],l1:[-w,-H*.5],r1:[w,-H*.5],l2:[-w,H*.5],r2:[w,H*.5],B:[0,H],m:[0,-H*.2]},fc=[['T','l1','m',.42],['T','m','r1',.12],['l1','l2','m',.22],['m','l2','r2',0],['m','r2','r1',-.28],['l2','B','r2',-.4]];
  let hd='';fc.forEach(([a,b,d,k])=>hd+=poly([V[a],V[b],V[d]],`fill="${k>=0?lt(c,k):dk(c,-k)}" stroke="${lt(c,.45)}" stroke-width="1.5" stroke-linejoin="round"`));
  const ol=poly([V.T,V.r1,V.r2,V.B,V.l2,V.l1],'');if(p.dna){const q=[],m=Math.round(3+p.dna/12),hh=H*1.25*p.dna/100;for(let i=0;i<=m*8;i++){const u=i/(m*8),a=u*m*TAU,y=H*.62-u*hh;q.push([cos(a)*Math.min(w*.72,(H-Math.abs(y))*.78),y+sin(a)*4])}hd+=`<g opacity=".92">${S(sm(q),dk(L.b,.35),4)}${S(sm(q),lt(L.b,.35),1.6)}</g>`}
  hd+=poly([V.T,V.l1,V.m],'fill="#fff" opacity=".22"');return s+G(0,hy,0,hd)}});

def('neuron',{en:'Neuron',g:'bio',n:'نورون',k:'عصب مغز آکسون دندریت میلین nerve brain axon dendrite myelin action potential',
 d:{seed:4,dend:7,myelin:5,dem:0,pulse:1,len:250},par:[['seed','الگوی شاخه‌ها|Branch pattern',1,40,1],['dend','تعداد دندریت|Dendrites',3,10,1],['myelin','قطعه‌ی میلین|Myelin segments',0,8,1],['dem','از دست رفتن میلین|Demyelination',0,100,1],['pulse','پیام عصبی|Travelling impulse',0,1,1],['len','طول آکسون|Axon length',150,420,1]],
 draw(p,g,L){const r=rng(p.seed*13+5),c=L.a,X0=-p.len/2+10,B={};const put=(w,d)=>{(B[w]=B[w]||[]).push(d)};
  const br=(x,y,a,l,k)=>{const b=a+(r()-.5)*.5,m=[x+cos(b)*l*.5,y+sin(b)*l*.5],e=[x+cos(a+(r()-.5)*.35)*l,y+sin(a+(r()-.5)*.35)*l];put(k,`M${f(x)} ${f(y)}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`);if(k<3){const n=k===2&&r()<.4?1:2;for(let i=0;i<n;i++)br(e[0],e[1],a+(n>1?(i?1:-1)*(.32+r()*.35):(r()-.5)*.5),l*(.62+r()*.18),k+1)}};
  for(let i=0;i<p.dend;i++){const a=Math.PI*.36+(i+.5)/p.dend*Math.PI*1.3+(r()-.5)*.15;br(X0+cos(a)*20,sin(a)*20,a,42+r()*12,0)}
  let s='';const W=[9,5.6,3.6,2.2];[3,2,1,0].forEach(k=>{if(B[k])s+=S(B[k].join(''),dk(c,.36),W[k]+1.6)});[3,2,1,0].forEach(k=>{if(B[k])s+=S(B[k].join(''),c,W[k])+(k<3?S(B[k].join(''),lt(c,.45),W[k]*.28,`transform="translate(${-W[k]*.16} ${-W[k]*.18})"`):'')});
  const ax=t=>[X0+20+t*p.len,sin(t*TAU*.9)*16+t*8],path=(a,b)=>{const q=[];for(let i=0;i<=16;i++)q.push(ax(lerp(a,b,i/16)));return sm(q)};
  const e=ax(1);let te='';for(let i=0;i<5;i++){const a=(i-2)*.42,q=34+r()*14,x=e[0]+cos(a)*q,y=e[1]+sin(a)*q*1.3;te+=tube(`M${f(e[0])} ${f(e[1])}Q${f(e[0]+18)} ${f(e[1]+sin(a)*4)} ${f(x)} ${f(y)}`,4,c)+ball(g,x+2,y,6.5,L.b)}
  s+=te+P(`M${f(X0+8)} -17Q${f(X0+30)} -5 ${f(X0+44)} ${f(ax(.1)[1]-3)}V${f(ax(.1)[1]+4)}Q${f(X0+28)} 10 ${f(X0+8)} 17Z`,c)+tube(path(0,1),7,c);
  const n=p.myelin,st=[];for(let i=0;i<n;i++)st.push(r()*100<p.dem);for(let i=0;i<n;i++){const a=.14+i/n*.82,b=a+.82/n-.022,q=ax((a+b)/2);if(st[i]){for(let k=0;k<4;k++){const v=ax(lerp(a,b,(k+.5)/4));s+=C(v[0]+(r()-.5)*8,v[1]+(r()<.5?-1:1)*(8+r()*7),2.5+r()*3,'#e9cf9a','opacity=".8"')}continue}s+=tube(path(a+.012,b-.012),21,'#ecca82')+E(q[0],q[1]-7,8,3.8,'#a9743a')}
  const sq=[];for(let i=0;i<p.dend*2+4;i++){const m=p.dend*2+4,a=i/m*TAU,k=i%2?1.12:.92;sq.push([X0+cos(a)*27*k,sin(a)*26*k])}s+=P(sm(sq,1),g.sph(c))+ball(g,X0-2,-1,11.5,mix(L.d,'#5a3fa0',.35))+C(X0+1,2,4,dk(L.d,.55));
  if(p.pulse){const d=path(.03,1);for(let i=0;i<2;i++)s+=orb(d,2.6,.5+i*1.3,C(0,0,15,'#ffe066','opacity=".28"')+C(0,0,9,'#ffd23c','opacity=".55"')+C(0,0,4.5,'#fffbe0'))}
  return s}});

def('synapse',{en:'Synapse',g:'bio',n:'سیناپس',k:'عصب پیام‌رسان گیرنده دارو nerve neurotransmitter vesicle receptor dopamine drug cleft',
 d:{ves:16,rel:60,rec:7,block:0,gap:36},par:[['ves','وزیکول|Vesicles',0,20,1],['rel','آزادسازی|Release',0,100,1],['rec','گیرنده|Receptors',1,11,1],['block','مهارکننده|Blocked receptors',0,100,1],['gap','شکاف سیناپسی|Cleft width',24,70,1]],
 draw(p,g,L){const r=rng(12),c=L.a,q=p.gap/2,Y=-q,tc=L.b;let s='';
  const pre=`M-24 -168C-22 -128 -30 -116 -62 -104C-110 -86 -122 -34 -98 ${Y-6}C-88 ${Y+2} 88 ${Y+2} 98 ${Y-6}C122 -34 110 -86 62 -104C30 -116 22 -128 24 -168Z`;
  const post=`M-104 ${q+4}C-92 ${q-3} 92 ${q-3} 104 ${q+4}C124 ${q+40} 84 ${q+74} 44 ${q+84}C28 ${q+90} 26 ${q+100} 26 ${q+112}H-26C-26 ${q+100} -28 ${q+90} -44 ${q+84}C-84 ${q+74} -124 ${q+40} -104 ${q+4}Z`;
  s+=P(post,g.sph(mix(L.d,'#e9a06a',.3)),`stroke="${dk(L.d,.3)}" stroke-width="5"`)+P(`M-84 ${q+8}Q0 ${q+4} 84 ${q+8}Q76 ${q+22} 0 ${q+22}T-84 ${q+8}Z`,dk(L.d,.45),'opacity=".45"');
  s+=P(pre,g.sph(lt(c,.18)),`stroke="${dk(c,.3)}" stroke-width="5"`)+S(`M-12 -160V-118M0 -160V-112M12 -160V-118`,dk(c,.3),2.4,'opacity=".5"');
  s+=G(58,-78,24,R(-24,-12,48,24,12,g.sph('#ef8a3c'),'stroke="#a8501c" stroke-width="1.6"')+S('M-16 1q3 -11 6.5 0t6.5 0t6.5 0t6.5 0t6 0','#fff0dc',2.2));
  const ve=(x,y)=>C(x,y,11.5,lt(tc,.72),`stroke="${dk(tc,.15)}" stroke-width="2.4"`)+[0,1,2,3,4].map(i=>C(x+cos(i*1.26+x)*5.2,y+sin(i*1.26+x)*5.2,2.5,tc)).join('')+C(x,y,2.5,tc)+C(x-4,y-5,2.6,'#fff','opacity=".7"');
  const nf=Math.round(p.rel/100*4),spots=[-66,-22,22,66];let pts=[];for(let j=0;j<4;j++)for(let i=0;i<7;i++){const y=Y-24-j*25,x=-81+i*27+(j%2?13:0),lim=j<2?84:j<3?70:36;if(Math.abs(x)<lim&&!(j<1&&spots.some((v,z)=>[1,2,0,3].indexOf(z)<nf&&Math.abs(v-x)<25))&&!(x>26&&y<-54&&y>-110))pts.push([x+(r()-.5)*5,y+(r()-.5)*5])}pts.slice(0,p.ves).forEach(v=>s+=ve(...v));
  spots.forEach((x,i)=>{if([1,2,0,3].indexOf(i)<nf)s+=P(`M${x-11} ${Y+3}C${x-3} ${Y-4} ${x-15} ${Y-9} ${x-11} ${Y-17}A12 12 0 0 1 ${x+11} ${Y-17}C${x+15} ${Y-9} ${x+3} ${Y-4} ${x+11} ${Y+3}Z`,lt(tc,.72),`stroke="${dk(tc,.15)}" stroke-width="2.4"`)+[[-4,-17],[4,-13],[0,-8],[-2,-1]].map(v=>C(x+v[0],Y+v[1],2.7,tc)).join('');else s+=S(`M${x-7} ${Y-5}V${Y+2}M${x+7} ${Y-5}V${Y+2}`,L.c,5)});
  let nb=0;for(let i=0;i<p.rec;i++){const x=p.rec>1?-84+i*168/(p.rec-1):0,b=(i*7919%100+50/p.rec)%100<p.block,cc=L.c;s+=G(x,q+5,0,P('M-7.5 -9C-9 -2 -6 6 -7 16H-2.4V-3C-2.4 -7 -4 -9 -7.5 -9Z',g.lin(lt(cc,.4),dk(cc,.15),0))+P('M7.5 -9C9 -2 6 6 7 16H2.4V-3C2.4 -7 4 -9 7.5 -9Z',g.lin(cc,dk(cc,.4),0))+(b?P('M-6 -16H6L3 -6H-3Z',g.sph('#5a5f70')):p.rel>10&&i%2===0?C(0,-10,3.2,tc):''))}
  const nt=Math.round(p.rel*.5);for(let i=0;i<nt;i++){const x=spots[[1,2,0,3][i%Math.max(1,nf)]]+(r()-.5)*60;const y=Y+5+r()*(p.gap-19),o=r()*3;s+=`<g>${drift(f((r()-.5)*16),6,3,o)}<g>${fade(3,o)}${C(clamp(x,-92,92),y,2.8,tc)}</g></g>`+(i%3?'':C(clamp(x+9,-92,92),y,2.8,tc))}
  return s}});
}

/* ---------- organelles, tissues, ecology ---------- */
{
const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const {P,S,E,C,R,G,T,tube,L2,sm,blob,clamp,lerp,vor,rp,shrink,orb,spin,rot,scene,helix,TAU}=SF.H,cos=Math.cos,sin=Math.sin;

def('mito',{en:'Mitochondrion',g:'bio',n:'میتوکندری',k:'انرژی تنفس سلولی اندامک cristae ATP organelle respiration energy matrix',
 d:{len:220,cris:7,atp:1,dna:1,swell:0},par:[['len','طول|Length',150,320,1],['cris','تعداد کریستا|Cristae',2,14,1],['atp','آنزیم ATP ساز|ATP synthase',0,1,1],['dna','DNA حلقوی|mtDNA',0,1,1],['swell','تورم و آسیب|Swelling damage',0,100,1]],
 draw(p,g,L){const l=p.len/2,q=p.swell/100,h=60+q*12,c='#e07b3a',r=rng(6);let s='';const cap=(e,x=0)=>`M${f(-l+h)} ${f(-h+e)}H${f(l-h)}A${f(h-e)} ${f(h-e)} 0 0 1 ${f(l-h)} ${f(h-e)}H${f(-l+h)}A${f(h-e)} ${f(h-e)} 0 0 1 ${f(-l+h)} ${f(-h+e)}Z`;
  s+=G(8,13,0,P(cap(0),dk(c,.5)))+P(cap(0),g.tube(c))+G(0,-1,0,P(cap(8),'#8a3b17'))+G(0,1.5,0,P(cap(10),g.lin('#ffe2b8','#f3bd80')));
  const b=16,n=p.cris,X=l-h*.55,sp=2*X/n,w=Math.min(6.5,sp*.24),dp=(1-q*.55),yT=x=>{const d=Math.max(0,Math.abs(x)-(l-h));return Math.sqrt(Math.max(0,(h-b)**2-d*d))};
  const top=[],bot=[];for(let i=0;i<n;i++){const x=-X+sp*(i+.5);(i%2?bot:top).push([x,r()])}
  const fold=(A,k)=>A.map(([x,z])=>{const y=yT(x),d=y+(h-b)*(.62+z*.12)*dp-(h-b)*.12*0,t=k*(-y+Math.min(d,y*1.72)),o=k*w,ya=yT(x-o)*-k,yb=yT(x+o)*-k,j=(z-.5)*7;return`L${f(x-o-k*3)} ${f(ya)}Q${f(x-o)} ${f(ya)} ${f(x-o)} ${f(ya+k*5)}C${f(x-o+j)} ${f(t*.3+ya*.7)} ${f(x-o-j)} ${f(t*.7+ya*.3)} ${f(x-o)} ${f(t)}A${f(w)} ${f(w)} 0 0 ${k>0?0:0} ${f(x+o)} ${f(t)}C${f(x+o-j)} ${f(t*.7+yb*.3)} ${f(x+o+j)} ${f(t*.3+yb*.7)} ${f(x+o)} ${f(yb+k*5)}Q${f(x+o)} ${f(yb)} ${f(x+o+k*3)} ${f(yb)}`}).join('');
  const e=h-b,d=`M${f(-l+h)} ${f(-e)}${fold(top,1)}L${f(l-h)} ${f(-e)}A${f(e)} ${f(e)} 0 0 1 ${f(l-h)} ${f(e)}${fold(bot.reverse(),-1)}L${f(-l+h)} ${f(e)}A${f(e)} ${f(e)} 0 0 1 ${f(-l+h)} ${f(-e)}Z`;
  s+=P(d,g.lin('#c0471c','#e8813c'))+`<g clip-path="${g.clip('m',`<path d="${d}"/>`)}">${S(d,'#7d2a0d',15,'opacity=".5" transform="translate(3 5)"')}`;
  for(let i=0;i<p.len*.35;i++)s+=C((r()-.5)*p.len*.9,(r()-.5)*h*1.5,1.7,'#ffd9a0','opacity=".65"');
  s+='</g>'+S(d,'#7d2a0d',7)+S(d,'#ffc98a',4)+S(d,'#fff0da',1.3,'transform="translate(-.6 -.8)"');
  if(p.atp)[[top,1],[bot,-1]].forEach(([A,k])=>A.forEach(([x,z])=>{const y=yT(x),t=k*(-y+Math.min(y+(h-b)*(.62+z*.12)*dp,y*1.72));for(let j=0;j<3;j++){const yy=lerp(-k*y+k*18,t-k*4,j/2);const o=j%2?-1:1;s+=S(`M${f(x+o*(w+1))} ${f(yy)}h${o*4}`,L.d,2)+ball(g,x+o*(w+6),yy,3,L.d)}}));
  if(p.dna)s+=E(-l+h*.5,-2,7,11,'none',`stroke="${dk(L.a,.2)}" stroke-width="4.5"`)+E(-l+h*.5,-2,7,11,'none',`stroke="${lt(L.a,.45)}" stroke-width="1.8" stroke-dasharray="3 2"`);
  return G(0,0,-9,s+S(cap(3.4),'#ffd9b0',2.4,'opacity=".7"'))}});

def('chloroplast',{en:'Chloroplast',g:'bio',n:'کلروپلاست',k:'فتوسنتز گیاه تیلاکوئید گرانوم photosynthesis thylakoid granum stroma plant organelle',
 d:{len:250,grana:8,thy:6,starch:2,chl:80},par:[['len','طول|Length',180,340,1],['grana','تعداد گرانوم|Grana',2,14,1],['thy','تیلاکوئید هر گرانوم|Thylakoids per granum',2,10,1],['starch','دانه‌ی نشاسته|Starch grains',0,5,1],['chl','سبزینه|Chlorophyll',0,100,1]],
 draw(p,g,L){const l=p.len/2,h=72,cc=mix('#cdb94a','#3f9d45',p.chl/100),cd=mix('#a8842c','#1f7a3a',p.chl/100),lens=e=>`M${-l+e} 4C${-l+e} ${-h*.75+e*.8} ${-l*.5} ${-h+e} 0 ${-h+e}S${l-e} ${-h*.7+e*.8} ${l-e} 0S${l*.5} ${h-e} 0 ${h-e}S${-l+e} ${h*.75-e*.8} ${-l+e} 4Z`;let s=G(7,12,0,P(lens(0),dk(cc,.55)))+P(lens(0),g.sph(cc))+S(lens(3),lt(cc,.55),2.6)+P(lens(9),dk(cc,.42))+P(lens(12),lt(cc,.45))+P(lens(16),g.lin(mix(cc,'#d9efae',.62),mix(cc,'#bfe08a',.45)));
  const r=rng(14);let inn='';for(let i=0;i<40;i++)inn+=C((r()-.5)*p.len*.86,(r()-.5)*h*1.6,1.6,dk(cc,.2),'opacity=".5"');
  const n=p.grana,rows=n<4?1:n<9?2:3,A=[];let k=0;for(let j=0;j<rows;j++){const m=Math.floor(n/rows)+(rows===3?(j===1?n%3:0):(j<n%rows?1:0)),y=(j-(rows-1)/2)*(rows===3?43:58),w=Math.sqrt(Math.max(.1,1-(y/h)**2))*(p.len-74);for(let i=0;i<m;i++)A.push([(m>1?(i+.5)/m-.5:0)*w+(j%2?7:-5),y+(i%2?5:-5),j,i,m])}
  const mx=rows===1?92:rows===2?52:39,th=Math.min(8.5,mx/p.thy),rx=Math.min(24,(p.len-74)/Math.ceil(n/rows)*.44);
  A.forEach((a,i)=>{const b=A[i+1];if(b&&b[2]===a[2])[-.3,.05,.38].forEach((q,z)=>{const o=q*p.thy*th;inn+=S(`M${f(a[0])} ${f(a[1]+o)}C${f(lerp(a[0],b[0],.5))} ${f(a[1]+o-5+z*4)} ${f(lerp(a[0],b[0],.5))} ${f(b[1]+o+5)} ${f(b[0])} ${f(b[1]+o)}`,dk(cd,.3),4.6)+S(`M${f(a[0])} ${f(a[1]+o)}C${f(lerp(a[0],b[0],.5))} ${f(a[1]+o-5+z*4)} ${f(lerp(a[0],b[0],.5))} ${f(b[1]+o+5)} ${f(b[0])} ${f(b[1]+o)}`,lt(cd,.3),2)})});
  A.forEach(([x,y])=>{for(let t=p.thy-1;t>=0;t--){const Y=y+(t-(p.thy-1)/2)*th;inn+=P(`M${f(x-rx)} ${f(Y)}v${f(th*.62)}a${f(rx)} ${f(rx*.3)} 0 0 0 ${f(rx*2)} 0v${f(-th*.62)}Z`,g.lin(lt(cd,.12),dk(cd,.5),0))+E(x,Y,rx,rx*.3,t?lt(cd,.2):g.lin(lt(cd,.55),lt(cd,.12),0))}});
  for(let i=0;i<p.starch;i++){const x=(i-(p.starch-1)/2)*58+12,y=rows===2?0:rows===1?(i%2?46:-46):(i%2?21:-21);inn+=E(x+1.5,y+2,17,8,dk(cc,.45),'opacity=".5"')+E(x,y,16,7.5,g.sph('#f6f1e2'))+S(`M${x-8} ${y+1}q8 -4 16 0`,'#d8cdb0',1.4)}
  return G(0,0,-8,s+`<g clip-path="${g.clip('c',`<path d="${lens(16)}"/>`)}">${inn}</g>`+S(`M${-l+22} -22C${-l*.7} -48 ${-l*.35} -64 -6 -66`,'#fff',4,'opacity=".5"'))}});

const miniChl=(g,x,y,a,c='#4aa04a')=>G(x,y,a,E(1,1.6,11,6.4,dk(c,.5))+E(0,0,11,6.4,g.sph(c))+S('M-5 -2v4M-1 -3v6M3 -3v6',dk(c,.45),2));
def('plantcell',{en:'Plant cell',g:'bio',n:'سلول گیاهی',k:'واکوئل دیواره کلروپلاست پلاسمولیز تورگر vacuole cell wall turgor plasmolysis',
 d:{turgor:100,vac:60,chl:13,wall:10,starch:1},par:[['turgor','فشار تورگر|Turgor',0,100,1],['vac','اندازه‌ی واکوئل|Vacuole size',15,90,1],['chl','کلروپلاست|Chloroplasts',0,16,1],['wall','ضخامت دیواره|Wall thickness',5,18,1],['starch','گلژی و میتوکندری|Golgi and mitochondria',0,1,1]],
 draw(p,g,L){const W=118,H=92,t=p.wall,wc='#8fbf5a',D=26,r=rng(2),ch=(e)=>[[-W+20+e*.5,-H+e],[W-20-e*.5,-H+e],[W-e,-H+22+e*.4],[W-e,H-22-e*.4],[W-20-e*.5,H-e],[-W+20+e*.5,H-e],[-W+e,H-22-e*.4],[-W+e,-H+22+e*.4]];const sh=v=>[v[0]+D,v[1]-D*.7];const o=ch(0);let s='';
  s+=poly([o[0],o[1],sh(o[1]),sh(o[0])],`fill="${lt(wc,.4)}"`)+poly([o[7],o[0],sh(o[0]),sh(o[7])],`fill="${lt(wc,.25)}"`)+poly([o[1],o[2],sh(o[2]),sh(o[1])],`fill="${wc}"`)+poly([o[2],o[3],sh(o[3]),sh(o[2])],`fill="${g.lin(dk(wc,.25),dk(wc,.42))}"`)+poly([o[3],o[4],sh(o[4]),sh(o[3])],`fill="${dk(wc,.55)}"`);
  s+=P(rp(o,.35),g.lin(lt(wc,.35),dk(wc,.12)))+P(rp(ch(t*.45),.4),dk(wc,.3))+P(rp(ch(t*.6),.4),lt(wc,.2))+P(rp(ch(t),.45),dk(wc,.45))+P(rp(ch(t+1.5),.45),'#e6f1c8');
  [[-W,0],[W,8],[-20,-H],[34,H]].forEach(([x,y],i)=>s+=i<2?R(x-(i?t+1:0)-1,y-4,t+2,8,2,'#cfe6a0'):R(x-4,y-(i===3?t+1:0)-1,8,t+2,2,'#cfe6a0'));
  const k=1-(1-p.turgor/100)*.36,q=[];const iw=(W-t-3)*k,ih=(H-t-3)*k,N=28;for(let i=0;i<N;i++){const a=i/N*TAU,e=lerp(.6,.36,p.turgor/100),X=Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),e),Y=Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),e),j=1-(1-p.turgor/100)*.13*(1+sin(a*5+1));q.push([X*iw*j,Y*ih*j])}
  if(p.turgor<92)for(let i=0;i<N;i+=4){const v=q[i],a=i/N*TAU;s+=S(`M${f(v[0])} ${f(v[1])}L${f(clamp(v[0]*1.6,-W+t+2,W-t-2))} ${f(clamp(v[1]*1.6,-H+t+2,H-t-2))}`,'#c8a24a',1.4)}
  const m=sm(q,1);s+=P(m,g.sph('#b9dc86'),'stroke="#4e8a3a" stroke-width="4"')+S(m,'#e8f6c9',1.4);
  const v=Math.sqrt(p.vac/100)*k,vx=iw*.1,vy=ih*.05,vr=rng(9),vd=blob(vr,vx,vy,iw*.86*v,ih*.84*v,12,.05);
  s+=G(2,3,0,P(vd,dk('#6fb3d8',.35),'opacity=".45"'))+P(vd,g.sph('#8ecbec'),'stroke="#e9f7ff" stroke-width="2.5"')+E(vx-iw*.4*v,vy-ih*.42*v,iw*.22*v,ih*.12*v,'#fff','opacity=".5" transform="rotate(-14)"');
  const nx=-iw*.6,ny=ih*.42,nr=22*Math.sqrt(k)+3;s+=[0,1,2].map(i=>S(`M${f(nx+nr*.8+i*6)} ${f(ny-nr*.75-i*3)}q${9+i*2} ${f(nr*.4)} 1 ${f(nr*.8)}t0 ${f(nr*.7)}`,'#d9a24e',3.6)).join('')+ball(g,nx,ny,nr,'#8a63c0')+C(nx,ny,nr-3,'none','stroke="#e3d3f7" stroke-width="1.6" stroke-dasharray="6 3.5"')+ball(g,nx+4,ny+4,nr*.34,'#4b2b86');
  for(let i=0;i<p.chl;i++){const a=-2.5+i/p.chl*TAU*.98,e=.62,X=Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),e)*iw*(.72+p.turgor*.0014),Y=Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),e)*ih*(.70+p.turgor*.0014);if(Math.hypot(X-nx,Y-ny)<nr+9||p.starch&&[[.72,.62,24],[-.2,.88,17],[.45,-.9,17]].some(q=>Math.hypot(X-iw*q[0],Y-ih*q[1])<q[2]))continue;s+=miniChl(g,X,Y,Math.abs(Y)>ih*.7?r()*20-10:80+r()*20)}
  if(p.starch)s+=G(iw*.72,ih*.62,-20,[0,1,2,3].map(i=>S(`M${-13+i} ${i*5-8}q13 ${7} 26 0`,i%2?'#e9a44a':'#d4812c',3.6)).join(''))+[[-.2,.88,8],[.45,-.9,-6]].map(([x,y,a])=>G(iw*x,ih*y,a,R(-12,-6,24,12,6,g.sph('#ef8a3c'))+S('M-8 0q2 -6 4 0t4 0t4 0t4 0','#fff0dc',1.5))).join('');
  return s}});

def('leafcut',{en:'Leaf cross-section',g:'bio',n:'برش عرضی برگ',k:'روزنه مزوفیل نردبانی اسفنجی آوند mesophyll palisade spongy epidermis stomata vein gas exchange',
 d:{w:270,pal:1,air:45,stom:2,gas:5,vein:1},par:[['w','پهنا|Width',160,420,1],['pal','لایه‌ی نردبانی|Palisade layers',1,3,1],['air','فضای هوایی|Air space',10,80,1],['stom','روزنه|Stomata',0,4,1],['gas','تبادل گاز|Gas exchange',0,10,1],['vein','رگبرگ|Vein',0,1,1]],
 box:p=>({x:-p.w/2-4,y:-120,width:p.w+54,height:260}),
 draw(p,g,L){const r=rng(23),w=p.w/2,D=44,dy=-22,ph=46,yE=-92,yP=-72,yS=yP+p.pal*ph+2-(p.pal-1)*8,H=yS+74,yB=H+20;const pH=(yS-yP)/p.pal;let s='',up='#cfe8a4';
  s+=poly([[-w,yE],[-w+D,yE+dy],[w+D,yE+dy],[w,yE]],`fill="${g.lin('#4f9d45','#7cc05e')}"`)+poly([[-w+D*.5,yE+dy*.5],[-w+D*.8,yE+dy*.8],[w*.4+D*.8,yE+dy*.8],[w*.4+D*.5,yE+dy*.5]],'fill="#fff" opacity=".22"');
  s+=poly([[w,yE],[w+D,yE+dy],[w+D,yB+dy],[w,yB]],`fill="${g.lin('#3f7a3a','#2b5a30')}"`);for(let i=1;i<4;i++)s+=S(`M${w+i*D/4} ${yP+dy*i/4}V${yS-3+dy*i/4}`,'#234c2a',2,'opacity=".6"');s+=S(`M${w} ${yP}l${D} ${dy}M${w} ${yS}l${D} ${dy}M${w} ${H}l${D} ${dy}`,'#1f4527',2,'opacity=".7"');
  s+=R(-w,yE,p.w,yB-yE,0,g.lin('#a9cf7c','#dbeebc'));
  const ep=(y,h,low)=>{const n=Math.round(p.w/30),cw=p.w/n;let t='';const sx=low?Array.from({length:p.stom},(_,i)=>((i+.5)/p.stom-.5)*p.w):[];for(let i=0;i<n;i++){let a=-w+i*cw,b=a+cw;let skip=false;sx.forEach(x=>{if(a>=x-15&&b<=x+15)skip=true;else if(a<x-15&&b>x-15&&b<=x+15)b=x-15;else if(b>x+15&&a<x+15&&a>=x-15)a=x+15;else if(a<x-15&&b>x+15){t+=R(x+15.7,y,b-x-16.4,h,5,g.lin('#f1f7d8','#c3dc98'),'stroke="#7da457" stroke-width="1.4"');b=x-15}});if(!skip&&b-a>4)t+=R(a+.7,y,b-a-1.4,h,5,g.lin('#f1f7d8','#c3dc98'),'stroke="#7da457" stroke-width="1.4"')}
   sx.forEach(x=>{t+=R(x-15,y-2,30,h+4,0,'#eef7dc')+[-1,1].map(k=>G(x+k*8.4,y+h/2,k*14,E(0,0,6,11,g.sph('#5fae4c'),'stroke="#2f7a3c" stroke-width="1.4"')+C(0,-3,1.8,'#1f6a32')+C(0,3,1.8,'#1f6a32'))).join('')});return t};
  s+=R(-w,yE-3,p.w,5,2,'#f7f3c4')+ep(yE+2,yP-yE-2);
  const n=Math.round(p.w/19),cw=p.w/n;for(let j=0;j<p.pal;j++)for(let i=0;i<n;i++){const x=-w+(i+.5)*cw,y=yP+j*pH,h=pH-3,g1=['#8cc760','#7dbb55','#9ad06b'][Math.floor(r()*3)];s+=R(x-cw/2+1,y+1,cw-2,h,7,g.lin(lt(g1,.35),dk(g1,.1),0),'stroke="#4e8a3a" stroke-width="1.3"');const m=Math.floor(h/10);for(let k=0;k<m;k++)s+=E(x+(k%2?1:-1)*(cw*.24),y+7+k*(h-12)/Math.max(1,m-1),3.3,4.4,k%2?'#1f7a3a':'#2f8f45')}
  const vx=p.vein?w*.02:1e4,vy=yS+30,sx=Array.from({length:p.stom},(_,i)=>((i+.5)/p.stom-.5)*p.w),pt=[];const nx=Math.round(p.w/30);for(let j=0;j<3;j++)for(let i=0;i<nx;i++)pt.push([-w+(i+.5+(j%2?.25:-.2))*p.w/nx+(r()-.5)*7,yS+13+j*24+(r()-.5)*6]);
  const k=1.02-p.air*.0052;vor(pt,[[-w,yS],[w,yS],[w,H],[-w,H]]).forEach((q,i)=>{const[a,b]=pt[i];if(Math.hypot(a-vx,b-vy)<40||sx.some(x=>Math.hypot(a-x,(b-H)*.8)<20)||q.length<3)return;const c=['#94cb68','#84bf5c','#a3d378'][i%3];s+=P(rp(shrink(q,k),.8),g.sph(c),'stroke="#4e8a3a" stroke-width="1.3"');for(let z=0;z<4;z++){const an=z*1.57+i;s+=E(a+cos(an)*8*k,b+sin(an)*6.5*k,3,2.4,'#2a8642')}});
  if(p.vein){let v='';for(let i=0;i<14;i++){const a=i/14*TAU;v+=C(vx+cos(a)*29,vy+sin(a)*29,6.6,'#b9dc86','stroke="#5f8f45" stroke-width="1.3"')}v+=C(vx,vy,24,'#f0e3bd');for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++)v+=C(vx+(i-1.5+(j%2)*.5)*10.5,vy-15+j*8.6,4.7-j*.5,'#7a2f3a',`stroke="${'#d0584f'}" stroke-width="2"`);for(let i=0;i<11;i++)v+=C(vx+((i%4)-1.5)*9+(i>3?4:0)-(i>7?3:0),vy+10+Math.floor(i/4)*5.4,2.8,'#4f8fd0','stroke="#dcecff" stroke-width=".8"');s+=v}
  s+=ep(H+1,yB-H-3,1)+R(-w,yB-3,p.w,3,1,'#f7f3c4');if(p.stom)s+=sx.map(x=>R(x-4,yB-3.5,8,4,0,L.paper)).join('');
  if(p.stom)for(let i=0;i<p.gas;i++){const x=sx[i%p.stom],o=r()*4,z=(r()-.5)*44;s+=i%2?`<g>${`<animateMotion path="M${f(x)} ${H-18}V${yB+4}Q${f(x)} ${yB+16} ${f(x+z)} ${yB+30}" dur="4s" begin="-${f(o)}s" repeatCount="indefinite"/>`}${mol(g,'H₂O',0,0,.55)}</g>`:`<g>${`<animateMotion path="M${f(x-z)} ${yB+32}Q${f(x)} ${yB+16} ${f(x)} ${yB}V${H-14}" dur="4s" begin="-${f(o)}s" repeatCount="indefinite"/>`}${mol(g,'CO₂',0,0,.5)}</g>`}
  return s}});

def('rootzone',{en:'Root tip and microbes',g:'bio',n:'نوک ریشه و میکروب‌ها',k:'ریزوسفر ریشه خاک باکتری قارچ میکوریزا rhizosphere mycorrhiza soil microbiome root hair exudate',
 d:{hairs:16,bac:38,hyph:4,exu:14,cut:1},par:[['hairs','تار کشنده|Root hairs',0,30,1],['bac','باکتری|Bacteria',0,80,1],['hyph','ریسه‌ی قارچ|Fungal hyphae',0,8,1],['exu','ترشحات ریشه|Root exudates',0,40,1],['cut','نمای برش|Section view',0,1,1]],
 draw(p,g,L){const r=rng(19),hw=y=>y<40?36:36*Math.sqrt(Math.max(0,1-((y-40)/62)**2)),out=e=>{const q=[];for(let y=-140;y<=100;y+=10)q.push([hw(y)-e,y]);const z=q.filter(v=>v[0]>0);return'M'+f(-z[0][0])+' -140L'+L2(z).slice(1)+`L0 ${102-e}L`+L2(z.map(v=>[-v[0],v[1]]).reverse()).slice(1)+'Z'},c='#e6cf9c';let s='';
  for(let i=0;i<p.hyph;i++){const k=i%2?1:-1,y=-110+i*24+r()*10,q=[[k*24,y]];let x=k*38,yy=y;for(let j=0;j<7;j++){q.push([x,yy]);x+=k*(13+r()*8);yy+=(r()-.45)*26}const d=sm(q);s+=tube(d,4,L.d);const m=q[4];s+=tube(sm([m,[m[0]+k*16,m[1]-18],[m[0]+k*32,m[1]-22]]),3,L.d)+[q[q.length-1],q[6]].map(v=>ball(g,v[0],v[1],4.6,L.d)).join('')}
  let h='',hl='';for(let i=0;i<p.hairs;i++){const k=i%2?1:-1,y=-134+(i+.5)/p.hairs*130+r()*6,l=lerp(46,14,clamp((y+134)/140))+r()*12,d=`M${k*30} ${f(y)}C${f(k*(36+l*.4))} ${f(y-4)} ${f(k*(36+l*.6))} ${f(y+8*(r()-.3))} ${f(k*(36+l))} ${f(y+10*(r()-.2))}`;h+=d}s+=S(h,dk(c,.35),6)+S(h,c,4.2)+S(h,lt(c,.6),1.4,'transform="translate(-.4 -1)"');
  s+=P(`M-37 48C-46 92 -20 124 0 124S46 92 37 48C30 70 -30 70 -37 48Z`,g.sph('#d9b26a'))+[[-22,86],[-6,108],[14,102],[26,80],[-30,68],[4,92]].map(([x,y])=>E(x,y,7,5,lt('#d9b26a',.3),'opacity=".6"')).join('')+P(out(0),g.lin(lt(c,.5),dk(c,.28),0));
  if(p.cut){let t='';const cols=9;for(let i=0;i<cols;i++)for(let j=0;j<26;j++){const u=(i-(cols-1)/2)/((cols-1)/2),y0=j<11?-140+j*15:25+(j-11)*5.6,hh=j<11?15:5.6;if(y0>96)break;const W=hw(y0+hh/2)*2/cols,x=u*(cols-1)/2*W;if(W<1.4)continue;const st=Math.abs(i-4)<=1,mer=y0>24,cc=mer?'#b67fd0':st?'#e39a5a':i===0||i===8?'#c9dd9a':'#f3e4bb';t+=R(x-W/2+.5,y0+.4,W-1,hh-.9,Math.min(2.5,hh*.3),cc,`stroke="${dk(cc,.28)}" stroke-width=".7"`);if(mer||j%2===i%2)t+=C(x,y0+hh/2,mer?1.4:2,dk(cc,.45),'opacity=".7"')}
   t+=S('M-6 -140V18M0 -140V24M6 -140V18','#b03a3a',2.6)+S('M-6 -140V18M0 -140V24M6 -140V18','#f2b0a0',1,'stroke-dasharray="3 3"');s+=`<g clip-path="${g.clip('r',`<path d="${out(5)}"/>`)}">${t}<path d="${out(0)}" fill="${g.lin('#ffffff','#5a3a1a',0)}" opacity=".16"/></g>`+S(out(3),lt(c,.4),2,'opacity=".8"')}
  else s+=S('M-22 -138V30','#fff',6,'opacity=".45"')+Array.from({length:22},(_,i)=>E((r()-.5)*56,-130+i*8.5,5,1.6,dk(c,.25),'opacity=".3"')).join('');
  for(let i=0;i<p.exu;i++){const k=i%2?1:-1,y=-60+r()*150,o=r()*4,x=k*(hw(y)+3);s+=`<g>${drift(f(k*(24+r()*22)),f(r()*14),4,o)}<g>${fade(4,o)}${C(x,y,3.2,L.c)}</g></g>`}
  const cc=[L.a,L.b,'#5aa845','#c85a9a'];for(let i=0;i<p.bac;i++){const k=r()<.5?1:-1,y=-128+r()*238,x=k*(hw(Math.min(y,86))+9+r()*r()*58),t=Math.floor(r()*4);s+=G(x,y,r()*180,t===1?ball(g,0,0,4.6,cc[1])+ball(g,8,1,4.6,cc[1])+ball(g,15,4,4.6,cc[1]):t===2?S('M-8 0q4 -5 8 0t8 0',dk(cc[2],.3),5)+S('M-8 0q4 -5 8 0t8 0',lt(cc[2],.2),2.6):R(-8,-4,16,8,4,g.sph(cc[t])))}
  return s}});

def('biofilm',{en:'Biofilm',g:'bio',n:'بیوفیلم',k:'میکروبیوم باکتری کلنی سطح مقاومت microbiome colony EPS surface antibiotic resistance quorum',
 d:{grow:75,sp:3,cells:110,kill:0,shed:5,seed:2},par:[['grow','بلوغ|Maturity',0,100,1],['sp','تعداد گونه|Species',1,4,1],['cells','تعداد باکتری|Cells',10,190,1],['kill','اثر ضدمیکروب|Antimicrobial kill',0,100,1],['shed','باکتری جداشده|Dispersing cells',0,14,1],['seed','الگو|Pattern',1,20,1]],
 draw(p,g,L){const r=rng(p.seed*31),w=150,m=p.grow/100,D=40;let s=poly([[-w,0],[-w+D,-20],[w+D,-20],[w,0]],`fill="${g.lin('#dfe6ec','#b3c0cc')}"`)+poly([[-w,0],[w,0],[w,22],[-w,22]],`fill="${g.lin('#9fb0be','#74879a')}"`)+poly([[w,0],[w+D,-20],[w+D,2],[w,22]],'fill="#5a6b7d"');
  const mush=[[-78,.62,44],[4,1,58],[92,.72,46]],shape=([x,h,b],e=0)=>{const H=14+m*118*h,W=lerp(26,b,m)-e,n=W*lerp(.95,.55,m),y=-6;return`M${f(x-n-8*m+e)} ${y}C${f(x-n+4)} ${f(y-H*.25)} ${f(x-W*1.05)} ${f(y-H*.38)} ${f(x-W)} ${f(y-H*.66+e*.3)}C${f(x-W*.96)} ${f(y-H*1.02+e)} ${f(x-W*.42)} ${f(y-H*1.06+e)} ${f(x-4)} ${f(y-H+e)}C${f(x+W*.5)} ${f(y-H*1.08+e)} ${f(x+W*1.02)} ${f(y-H*.96+e)} ${f(x+W)} ${f(y-H*.6)}C${f(x+W)} ${f(y-H*.36)} ${f(x+n-3)} ${f(y-H*.25)} ${f(x+n+8*m-e)} ${y}Z`};
  const ep=mix(L.a,'#bfe0d0',.55),cc=[L.a,L.b,L.d,L.c].slice(0,p.sp);if(m>.12)s+=P(`M${-w+14} -5Q${-w+30} -22 -60 -16T60 -15T${w+10} -7Q60 3 -40 1Z`,ep,'opacity=".75"')+mush.map(q=>P(shape(q),g.sph(ep),'opacity=".5"')).join('');
  const cell=(x,y,a,t,dead,k=1)=>{const c=dead?'#a9a3ad':cc[t%cc.length];return G(x,y,a,t%3===1?ball(g,0,0,5.4*k,c):R(-8.5*k,-4.4*k,17*k,8.8*k,4.4*k,g.sph(c))+(dead?S('M-3 -2l6 4M3 -2l-6 4','#5a5566',1.4):S(`M${-5*k} ${-1.8*k}h${7*k}`,'#fff',1.3,'opacity=".6"')))};
  const A=[];for(let i=0;i<p.cells;i++){const q=mush[i%5<1?0:i%5<3.5?1:2],H=14+m*118*q[1],W=lerp(30,q[2],m),u=Math.sqrt(r()),v=(i*.618)%1;if(m<.12||i%7===0)A.push([-w+20+r()*(2*w-24),-3-r()*12,r()*30-15]);else{const h=.05+v*.88,ww=h<.3?W*.5:h<.45?W*.66:W*.86*Math.sqrt(Math.max(.05,1-((h-.62)/.42)**2));A.push([q[0]+(r()*2-1)*ww,-6-h*H,r()*180])}}
  A.sort((a,b)=>b[1]*0-a[1]*0+(a[1]-b[1])).forEach(([x,y,a],i)=>{const t=Math.floor((Math.abs(x*.021+y*.013+r()*.9))*3)%4;s+=cell(x,y,a,t,r()*100<p.kill)});
  if(m>.12)s+=mush.map(q=>P(shape(q),lt(ep,.4),'opacity=".16"')+S(shape(q),dk(ep,.12),2.2,'opacity=".75"')+E(q[0]-q[2]*m*.45,-6-(14+m*118*q[1])*.82,q[2]*.28*m,7*m,'#fff','opacity=".42"')).join('');
  for(let i=0;i<p.shed;i++){const a=r()*3,x=-110+i*250/Math.max(1,p.shed)+r()*20,y=-26-m*118-r()*26-(Math.abs(x)>60?-24*m:0);s+=cell(x,y,r()*180,i,0)}return s}});

def('chromosome',{en:'Chromosome',g:'bio',n:'کروموزوم',k:'کروماتین ژن سانترومر تلومر نوکلئوزوم chromatin nucleosome centromere telomere karyotype gene locus',
 d:{len:210,cen:40,bands:8,locus:1,unravel:80,seed:3},par:[['len','طول|Length',120,290,1],['cen','جای سانترومر|Centromere position',12,50,1],['bands','نوارها|Bands',0,16,1],['locus','جایگاه ژن|Gene locus',0,1,1],['unravel','باز شدن تا DNA|Unravel to DNA',0,100,1],['seed','الگوی نوار|Band pattern',1,20,1]],
 draw(p,g,L){const r=rng(p.seed*17),y0=-p.len*p.cen/100,y1=y0+p.len,c=mix(L.d,'#6f62c8',.45),hw=17;const cx=(y,k)=>k*(9.5+27*(1-Math.exp(-((Math.abs(y)/95)**1.35)))),W=y=>{const e=Math.min(y-y0,y1-y),z=e<hw?Math.sqrt(Math.max(0,1-(1-e/hw)**2)):1;return hw*z*(1-.42*Math.exp(-((y/9)**2)))};
  const bnd=[];for(let i=0;i<p.bands;i++){const a=r(),h=(4+r()*9);bnd.push([y0+hw*.7+a*(p.len-hw*1.4),h])}const loc=y0+p.len*.8;let s='';
  const slice=(k,a,b,cc)=>{const T=[],B=[];for(let i=0;i<=6;i++){const u=i/3-1;const e=q=>[cx(q,k)+u*W(q),q+(1-u*u)*3.4*Math.min(1,W(q)/hw)];T.push(e(a));B.push(e(b))}const Lf=[],Rt=[];for(let y=a+2;y<b;y+=2.5){Rt.push([cx(y,k)+W(y),y]);Lf.push([cx(y,k)-W(y),y])}return P(L2([...T,...Rt,...B.reverse(),...Lf.reverse()])+'Z',g.lin(lt(cc,.45),dk(cc,.42),0))};
  [-1,1].forEach(k=>{s+=G(5,6,0,slice(k,y0,y1,dk(c,.5)),1).replace('<g','<g opacity=".25"')+slice(k,y0,y1,c);bnd.forEach(([y,h])=>{if(Math.abs(y)<14||Math.abs(y+h)<14||y+h>y1-6)return;s+=slice(k,y,y+h,dk(c,.42))});s+=slice(k,y0,y0+9,L.c)+slice(k,y1-9,y1,L.c);if(p.locus)s+=slice(k,loc,loc+9,L.b)});
  s+=E(0,0,17,7.5,g.sph(mix(c,'#ffffff',.25)))+[-1,1].map(k=>C(k*15,0,4.4,dk(c,.3))).join('');
  if(p.unravel>4){const u=p.unravel/100,x0=cx(y1,1)+4,q=[[x0,y1-12]];const pts=[[x0+26,y1+6],[x0+58,y1-22],[x0+50,y1-62],[x0+82,y1-92],[x0+122,y1-74]];const n=Math.max(2,Math.round(u*5)),qq=[...q,...pts.slice(0,n)];
   const F=[],m=n*12;const at=t=>{const a=t*(qq.length-1),i=Math.min(qq.length-2,Math.floor(a)),z=a-i,A=qq[Math.max(0,i-1)],B=qq[i],Cc=qq[i+1],D=qq[Math.min(qq.length-1,i+2)];return[0,1].map(j=>.5*(2*B[j]+(Cc[j]-A[j])*z+(2*A[j]-5*B[j]+4*Cc[j]-D[j])*z*z+(3*B[j]-A[j]-3*Cc[j]+D[j])*z*z*z))};
   for(let i=0;i<=m;i++){const t=i/m,v=at(t),e=at(Math.min(1,t+.02)),h=Math.hypot(e[0]-v[0],e[1]-v[1])||1,amp=lerp(9,3,t)*(i%2?1:-1);F.push([v[0]-(e[1]-v[1])/h*amp,v[1]+(e[0]-v[0])/h*amp])}F[m]=at(1);
   s+=S(sm(F),dk(L.a,.3),3.6)+S(sm(F),lt(L.a,.35),1.4);F.forEach((v,i)=>{if(i<m-1)s+=ball(g,v[0],v[1],lerp(6,8,i/m),mix(c,L.b,.35))+S(`M${f(v[0]-6)} ${f(v[1]+1.5)}q6 4.5 12 0`,lt(L.a,.3),1.8)});
   if(u>.9){const v=F[m];s+=G(v[0],v[1],28,helix(g,{x0:0,x1:96,R:13,K:TAU/42,th:Math.PI/2,c1:L.a,c2:L.d,seq:'ATGCCGTA',w:4.6,step:6}))}}
  return s}});

def('crispr',{en:'CRISPR-Cas9 complex',g:'bio',n:'کمپلکس CRISPR',k:'کریسپر ویرایش ژن کس۹ gene editing Cas9 guide RNA PAM genome knock-out',
 d:{cut:60,guide:1,pam:1,donor:0,body:70,seq:'GATTACAGCT'},par:[['cut','بریدگی دورشته‌ای DNA (٪ جدایی)|Double-strand cut (gap %)',0,100,1],['guide','RNA راهنما|Guide RNA',0,1,1],['pam','نشانگر PAM|PAM marker',0,1,1],['donor','DNA الگو|Donor DNA',0,1,1],['body','ماتی پروتئین|Protein opacity',25,100,1],['seq','توالی هدف|Target sequence','text']],
 draw(p,g,L){const c=L.d,Rd=17,seq=cleanSeq(p.seq),a=-76,b=62,gp=p.cut>6?p.cut/100*30:0,cx=43.7/* blunt cut 3 bp from the PAM */,K=TAU/62;let s='';
  s+=`<g opacity="${f(Math.min(1,p.body/100+.15))}">${P('M-92 -30C-112 -78 -66 -118 -16 -108C30 -124 88 -98 90 -52C108 -30 100 26 82 48C62 88 14 84 -12 72C-54 92 -104 62 -96 22C-108 6 -104 -16 -92 -30Z',g.sph(c))}${E(-48,-68,30,20,'#fff','opacity=".18"')}${E(50,34,28,22,dk(c,.5),'opacity=".2"')}${S('M-88 10C-60 26 -40 60 -14 70M88 -40C60 -46 36 -70 -12 -106',dk(c,.4),3,'opacity=".35"')}${P('M-80 -34C-60 -58 60 -56 76 -30C84 0 66 34 44 36C0 42 -60 40 -78 24C-88 8 -88 -16 -80 -34Z',dk(c,.45),'opacity=".62"')}</g>`;
  s+=helix(g,{x0:-206,x1:a,R:Rd,K,th:(Math.PI-2.42)/2-(a+206)*K,c1:L.a,c2:dk(L.a,.12),seq,w:6,step:5.9})+helix(g,{x0:b+gp,x1:206+gp,R:Rd,K,th:(Math.PI-2.42)/2,c1:L.a,c2:dk(L.a,.12),seq,w:6,step:5.9});
  const bar=(x,y,h,q)=>R(x-1.9,Math.min(y,y+h),3.8,Math.abs(h),1,g.lin(lt(q,.35),dk(q,.15),0)),BC={A:'#3fae5a',T:'#e2503d',G:'#f2b632',C:'#3f8fe0'},CP={A:'T',T:'A',G:'C',C:'G'};
  const top=x=>-16-22*Math.sin(clamp((x-a)/(b-a))*Math.PI)**.8,bot=x=>16+4*Math.sin(clamp((x-a)/(b-a))*Math.PI);const ln=(fn,u,v)=>{const q=[];for(let x=u;x<=v+.1;x+=(v-u)/14)q.push([x+(x>cx?gp:0),fn(x)]);return sm(q)};let i=0;
  for(let x=a+5;x<b;x+=6.2){const o=x>cx?gp:0,e=seq[i++%seq.length];s+=bar(x+o,top(x)+2,9,BC[e]);if(p.guide){s+=bar(x+o,bot(x)-2,-9,BC[CP[e]])+bar(x+o,bot(x)-11,-9,e==='T'?'#e07fb0':BC[e])}else s+=bar(x+o,bot(x)-2,-10,BC[CP[e]])}
  if(!gp)s+=tube(ln(top,a,b),6.4,L.a)+tube(ln(bot,a,b),6.4,dk(L.a,.1));else s+=tube(ln(top,a,cx-3),6.4,L.a)+tube(ln(top,cx+3,b),6.4,L.a)+tube(ln(bot,a,cx-3),6.4,dk(L.a,.1))+tube(ln(bot,cx+3,b),6.4,dk(L.a,.1));
  if(p.guide){const q=[];for(let x=a+2;x<=b-6;x+=8)q.push([x+(x>cx?gp:0),bot(x)-22]);const e=q[0];s+=tube(sm(q),6,L.b)+tube(`M${f(e[0])} ${f(e[1])}C${a-26} ${f(e[1]+4)} ${a-22} 30 ${a-6} 46C${a+4} 58 ${a+24} 50 ${a+22} 66V96A9 9 0 0 0 ${a+40} 96V68C${a+40} 54 ${a+58} 52 ${a+62} 64V104A9 9 0 0 0 ${a+80} 104V74`,6,L.b)+[72,80,88].map(y=>S(`M${a+25} ${y}H${a+37}`,lt(L.b,.5),2.2)).join('')+[74,82,90,98].map(y=>S(`M${a+65} ${y}H${a+77}`,lt(L.b,.5),2.2)).join('')}
  if(p.pam)s+=R(b+gp+2,-27,20,54,7,L.c,'opacity=".42"')+R(b+gp+2,-27,20,54,7,'none',`stroke="${L.c}" stroke-width="2.6"`);
  if(p.cut>6)s+=[-1,1].map(k=>G(cx+gp/2,k<0?-66:44,0,P(k<0?'M-7 -10H7L0 8Z':'M-7 10H7L0 -8Z',g.sph('#e2503d')))).join('');
  if(p.donor)s+=helix(g,{x0:-60,x1:80,R:12,K:TAU/46,c1:L.c,c2:dk(L.c,.2),seq,w:5,step:5.4}).replace(/^/,'<g transform="translate(6 -146)">')+'</g>';return s}});

def('phylo',{en:'Phylogenetic tree',g:'bio',n:'درخت تبارزایی',k:'تکامل گونه فیلوژنی خویشاوندی evolution cladogram clade species taxonomy',
 d:{tips:10,shape:'rect',seed:5,clades:3,names:'A, B, C, D, E, F, G, H, I, J',w:210},par:[['tips','تعداد گونه|Taxa',4,24,1],['shape','شکل|Layout',['rect:راست‌گوشه|Rectangular','slant:مورب|Slanted','circ:دایره‌ای|Circular']],['seed','الگوی تکامل|Topology',1,60,1],['clades','تبار رنگی|Coloured clades',1,4,1],['names','نام‌ها|Names','text'],['w','پهنا|Width',120,340,1]],
 draw(p,g,L){const r=rng(p.seed*41+3),n=p.tips,cl=[L.a,L.b,L.d,L.c];let nodes=Array.from({length:n},(_,i)=>({i,h:0,a:i,b:i})),t=0;while(nodes.length>1){t+=.25+r()*.9/Math.sqrt(nodes.length)*2;const k=Math.floor(r()*(nodes.length-1)),u=nodes[k],v=nodes[k+1];nodes.splice(k,2,{h:t,c:[u,v],a:u.a,b:v.b})}const root=nodes[0];
  let G1=[root];while(G1.length<Math.min(p.clades,n)){G1.sort((a,b)=>b.h-a.h);if(!G1[0].c)break;const z=G1.shift();G1.push(...z.c)}G1.sort((a,b)=>a.a-b.a);const tone=z=>{const k=G1.findIndex(q=>z.a>=q.a&&z.b<=q.b);return k<0?null:cl[k]};
  const nm=String(p.names).split(/[,،]/).map(q=>q.trim()),W=p.w,dy=Math.max(25,250/n),circ=p.shape==='circ';let s='',top='';
  const pos=z=>{if(z.y===undefined)z.y=z.c?(pos(z.c[0])+pos(z.c[1]))/2:z.i;return z.y};pos(root);const rad=Math.max(92,n*7.6);
  const XY=(h,y)=>{if(!circ)return[-W/2+W*(1-h/root.h),(y-(n-1)/2)*dy];const q=16+(rad-16)*(1-h/root.h),a=(y+.5)/n*TAU*.94-Math.PI/2+.19;return[cos(a)*q,sin(a)*q,q,a]};
  const walk=(z,ph)=>{const c=tone(z)||L.ink,v=XY(z.h,z.y),u=XY(ph,z.y),w=clamp(5.4-Math.log2(n)*.45,3,5);if(p.shape!=='slant'||z===root)s+=S(L2([u,v]),c,w);if(z.c){const[a,b]=z.c;if(p.shape==='slant')z.c.forEach(k=>s+=S(L2([v,XY(k.h,k.y)]),tone(k)||L.ink,w));else if(circ){const A=XY(z.h,a.y),B=XY(z.h,b.y);[[A,v,a],[v,B,b]].forEach(([m,k,q])=>s+=S(`M${f(m[0])} ${f(m[1])}A${f(v[2])} ${f(v[2])} 0 0 1 ${f(k[0])} ${f(k[1])}`,tone(q)||L.ink,w))}else z.c.forEach(k=>s+=S(L2([v,XY(z.h,k.y)]),tone(k)||L.ink,w));top+=C(v[0],v[1],w*.95,L.paper,`stroke="${c}" stroke-width="2.4"`);z.c.forEach(k=>walk(k,z.h))}
   else{top+=ball(g,v[0],v[1],circ?6.5:8,tone(z)||L.a);const q=nm[z.i];if(q){if(circ)top+=T(cos(v[3])*(rad+20),sin(v[3])*(rad+20)+6.5,q,18,L.ink,cos(v[3])>.35?'start':cos(v[3])<-.35?'end':'middle',400);else top+=T(v[0]+15,v[1]+6.5,q,19,L.ink,'start',400)}}};
  let bg='';if(p.clades>1)G1.forEach((z,k)=>{if(!z.c)return;if(circ){const A=XY(0,z.a-.4),B=XY(0,z.b+.4),q=rad+11,big=(z.b-z.a+.8)/n*TAU*.94>Math.PI?1:0;bg+=P(`M0 0L${f(cos(A[3])*q)} ${f(sin(A[3])*q)}A${f(q)} ${f(q)} 0 ${big} 1 ${f(cos(B[3])*q)} ${f(sin(B[3])*q)}Z`,cl[k],'opacity=".14"')}else{const y=XY(0,z.a-.42)[1],x=XY(z.h,0)[0]-9;bg+=R(x,y,W/2+12-x,(z.b-z.a+.84)*dy,9,cl[k],'opacity=".14"')}});
  walk(root,root.h*1.07);return bg+s+top}});

const fish=(g,c,k,sh)=>G(0,0,0,(sh?P('M-46 0L-70 -20Q-62 0 -68 16Z',dk(c,.15))+P('M-8 -13L8 -34Q12 -16 18 -10Z',dk(c,.25))+P('M2 12L-8 30Q14 22 20 10Z',dk(c,.35))+P('M-50 0C-30 -18 10 -22 52 -4Q56 0 50 5C20 20 -26 14 -50 0Z',g.lin(lt(c,.12),dk(c,.12)))+P('M-46 2C-20 10 20 12 51 3C24 20 -26 15 -46 2Z','#f3f6f8','opacity=".9"')+S('M24 -6q-4 7 0 13M29 -6q-4 6 0 11M34 -5q-3 5 0 10',dk(c,.45),1.6)+C(42,-4,2.4,'#14202c')+S('M41 6q5 1 8 -2',dk(c,.5),1.5)
  :P('M-26 0L-44 -13Q-37 0 -44 13Z',dk(c,.2))+P('M-10 -10Q4 -26 16 -9Z',dk(c,.3))+P('M-28 0C-14 -17 20 -18 34 0C20 17 -14 15 -28 0Z',g.sph(c))+S('M18 -9q-6 9 0 17',dk(c,.4),1.8)+C(25,-3,3.4,'#fff')+C(25.6,-3,1.9,'#14202c')+S('M-8 -4h14M-12 2h16',lt(c,.5),1.8,'opacity=".7"')),k);
def('trophic',{en:'Trophic pyramid',g:'bio',n:'هرم غذایی',k:'زنجیره غذایی اکوسیستم انرژی تولیدکننده مصرف‌کننده food chain web ecosystem energy ecology ocean plankton',
 d:{lev:4,eff:10,base:1000,heat:1,w:300},par:[['lev','تعداد سطح|Levels',2,4,1],['eff','انتقال انرژی ٪|Energy transfer %',2,40,1],['base','انرژی پایه|Energy at base',100,20000,100],['heat','اتلاف گرما|Heat loss',0,1,1],['w','پهنا|Width',220,380,1]],
 draw(p,g,L){const n=p.lev,H=62,gp=7,tot=n*(H+gp),w=p.w/2,k=w/(tot+10),cc=['#3f9d5a','#e0a92e','#e57f3c','#c8434a'],r=rng(4);let s='',tx='';
  for(let i=0;i<n;i++){const y1=tot/2-i*(H+gp),y0=y1-H,a=(tot/2+10-(tot/2-y1)-0)*0,W=y=>(y+tot/2+10)*k,b=W(y1),t=i===n-1?W(y0)*1:W(y0),sx=.72,dp=.34,c=cc[i+(4-n>1&&i?0:0)],A=[-b,y1],B=[b*(2*sx-1),y1+b*dp*.5],D=[b,y1-b*dp*.35],a0=[-t,y0],b0=[t*(2*sx-1),y0+t*dp*.5],d0=[t,y0-t*dp*.35],e0=[-t*(2*sx-1)*.6,y0-t*dp*.8];
   s+=poly([a0,b0,d0,e0],`fill="${lt(c,.45)}"`)+poly([A,B,b0,a0],`fill="${g.lin(lt(c,.32),dk(c,.05))}"`)+poly([B,D,d0,b0],`fill="${g.lin(dk(c,.22),dk(c,.45))}"`)+S(L2([a0,b0,d0]),lt(c,.7),1.4,'opacity=".7"');
   const mx=(A[0]+B[0]+a0[0]+b0[0])/4,my=(A[1]+B[1]+a0[1]+b0[1])/4,ww=(b+t)*.72,sk=Math.atan2(B[1]-A[1],B[0]-A[0])*57.3;let q='';
   if(i===0)for(let j=0;j<22;j++){const x=(j/21-.5)*ww*.86,y=(j%3-1)*14+(r()-.5)*5;q+=j%3===0?G(x,y,r()*180,E(0,0,7.5,3.6,'#d9f5b8')+S('M-5 0H5','#2f7a3c',1.4)):j%3===1?C(x,y,4.2,'#eafbd0','stroke="#2f7a3c" stroke-width="1.6"'):G(x,y,r()*90,P('M0 -6L5.2 3H-5.2Z','#bfeaa0'))}
   if(i===1)for(let j=0;j<6;j++){const x=(j-2.5)*ww*.155,y=(j%2?9:-8);q+=G(x,y,-12+j*5,E(0,0,9.5,5,'#fff3cf')+S('M7 -3Q14 -12 4 -15M7 3Q14 12 4 14M-9 0L-17 -4M-9 0L-17 4M-2 5l-2 6M2 5l1 6','#fff3cf',1.8)+C(6,-1,1.8,'#c8434a'))}
   if(i===2)q=G(-ww*.2,-7,0,fish(g,'#4f9fd8',.6))+G(ww*.2,8,0,fish(g,'#4f9fd8',.6));if(i===3)q=G(4,9,0,fish(g,'#5d7790',.38,1));
   s+=G(mx,my,sk,q);const v=p.base*Math.pow(p.eff/100,i),z=v>=100?Math.round(v):+v.toPrecision(2);const xr=w+30;tx+=SF.H.lg(S(`M${f((D[0]+d0[0])/2+7)} ${f((D[1]+d0[1])/2)}H${f(xr-8)}`,L.ink,1.6,'opacity=".45" stroke-dasharray="2 5"'))+T(xr,(D[1]+d0[1])/2+7,String(z),21,L.ink,'start');
   if(p.heat&&i){const x=(A[0]+a0[0])/2-12,y=(y0+y1)/2+4;tx+=S(`M${f(x)} ${f(y)}q-6 -7 -12 0t-12 0t-12 0`,'#e8663a',3.4)+P(`M${f(x-34)} ${f(y-7)}L${f(x-47)} ${f(y)}L${f(x-34)} ${f(y+7)}Z`,'#e8663a')}}
  return s+tx}});
const cleanSeq=s=>String(s).toUpperCase().replace(/U/g,'T').replace(/[^ATGC]/g,'')||'ATGC';
}

/* ---------- medicine ---------- */
{
const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const {P,S,E,C,R,G,T,tube,L2,sm,blob,clamp,lerp,vor,rp,shrink,orb,spin,rot,scene,helix,aHelix,TAU}=SF.H,cos=Math.cos,sin=Math.sin;
const RED='#cf3f42',BLU='#4a6fc4';

def('heart',{en:'Heart',g:'med',n:'قلب',k:'قلب بطن دهلیز آئورت سکته کرونر cardiac ventricle atrium aorta coronary infarct cardiology',
 d:{view:'out',rate:70,inf:0,wall:35,cor:1},par:[['view','نما|View',['out:بیرونی|Exterior','cut:برش چهارحفره|Four chambers']],['rate','ضربان در دقیقه|Beats per minute',0,180,1],['inf','ناحیه‌ی آسیب‌دیده|Infarcted area',0,100,1],['wall','ضخامت بطن چپ|Left ventricle wall',10,90,1],['cor','رگ‌های کرونر|Coronary vessels',0,1,1]],
 draw(p,g,L){const c='#d0494c',V='M-64 -26C-84 16 -66 62 -18 92C10 110 44 128 62 120C86 104 98 48 90 4C84 -34 56 -54 14 -54C-26 -54 -56 -46 -64 -26Z';
  const an=p.rate?`<animateTransform attributeName="transform" type="scale" values="1;.955 .965;1.012;1;1" keyTimes="0;.16;.36;.5;1" dur="${(60/p.rate).toFixed(2)}s" begin="-${(60/p.rate*.7).toFixed(2)}s" repeatCount="indefinite"/>`:'';
  const cap=(x,y,rx,ry,c,a=0)=>G(x,y,a,E(0,0,rx,ry,lt(c,.35))+E(0,.6,rx*.72,ry*.66,dk(c,.5)));
  let s='';
  /* vessels behind */
  s+=tube('M-52 34V96',25,BLU)+cap(-52,97,12.4,4.5,BLU);
  s+=tube('M54 -78C84 -60 78 -10 74 30',30,dk(RED,.1));
  s+=tube('M66 -44C84 -46 96 -50 112 -54M66 -30C84 -28 98 -26 112 -24',13,RED)+cap(113,-54,3,6.4,RED,-10)+cap(113,-24,3,6.4,RED,8);
  s+=tube('M-60 -52C-80 -56 -92 -58 -108 -62M-60 -40C-82 -40 -94 -40 -108 -38',13,RED)+cap(-109,-62,3,6.4,RED,10)+cap(-109,-38,3,6.4,RED,0);
  s+=tube('M34 -88C4 -92 -50 -92 -104 -86',22,BLU)+cap(-105,-86,4.5,11,BLU,-4);
  s+=tube('M-60 -34V-146',27,BLU)+cap(-60,-147,13.4,4.6,BLU);
  /* aorta with its three branches */
  s+=tube('M-12 -112C-14 -134 -18 -144 -22 -158M10 -122C10 -140 10 -150 8 -164M30 -118C32 -136 36 -146 40 -158',12,RED)+cap(-22,-159,6,2.6,RED,-12)+cap(8,-165,6,2.6,RED,-4)+cap(40.5,-159,6,2.6,RED,14);
  s+=tube('M-4 -40C-20 -70 -28 -104 6 -110C36 -114 54 -100 56 -74',35,RED);
  /* right atrium */
  const ra='M-42 -66C-70 -78 -96 -54 -96 -18C-96 16 -82 40 -62 40C-44 38 -40 6 -34 -16C-28 -38 -28 -58 -42 -66Z';
  if(p.view==='out'){
   s+=P(ra,g.sph('#c2545a'))+S('M-80 -36C-88 -18 -86 6 -76 22','#fff',5,'opacity=".25"');
   let h=P(V,g.sph(c));const cl=g.clip('h',`<path d="${V}"/>`);
   h+=`<g clip-path="${cl}">${P('M24 -60C48 -10 60 60 58 130L120 130L120 -60Z',dk(c,.3),'opacity=".3"')}${P('M-64 -30C-20 -8 20 60 40 120L-80 110Z',lt(c,.3),'opacity=".16"')}${S('M-56 8C-30 36 0 64 26 92M-60 -12C-26 20 6 56 36 100M-40 -30C-4 6 24 50 42 92M70 -30C78 10 78 60 66 100M52 -40C66 0 68 50 58 96',lt(c,.45),2.4,'opacity=".22"')}${S('M20 -52C36 -20 52 40 60 118',dk(c,.4),12,'opacity=".35"')}${S('M-62 -28C-52 6 -44 36 -20 90',dk(c,.45),9,'opacity=".3"')}`;
   if(p.inf){const k=p.inf/100,d=blob(rng(7),58,96,16+k*44,18+k*72,12,.12);h+=P(d,'#5d3a55','opacity=".35"')+G(58,96,0,G(-58,-96,0,P(d,'#4a2a48','opacity=".62"')),.8)+S(d,'#e6b8c0',1.6,'opacity=".5" stroke-dasharray="4 4"')}
   h+='</g>';
   if(p.cor){const fat='#f2cf7a';h+=S('M20 -50C36 -18 50 34 60 108',fat,10,'opacity=".55"')+S('M-40 -52C-58 -36 -62 0 -52 46',fat,11,'opacity=".6"');
    h+=S('M20 -50C34 -20 50 34 61 110M30 -28C48 -20 66 0 76 32M41 6C56 16 70 38 74 62M47 32C34 42 26 48 20 62M38 -4C24 6 14 12 6 26','#9c1f2c',4.6)+S('M20 -50C34 -20 50 34 61 110M30 -28C48 -20 66 0 76 32M41 6C56 16 70 38 74 62M47 32C34 42 26 48 20 62M38 -4C24 6 14 12 6 26','#f0635c',2.4)+S('M-40 -52C-56 -36 -60 0 -50 48C-40 66 -26 76 -10 86M-57 0C-40 12 -26 22 -16 40','#9c1f2c',4.8)+S('M-40 -52C-56 -36 -60 0 -50 48C-40 66 -26 76 -10 86M-57 0C-40 12 -26 22 -16 40','#f0635c',2.5)+S('M27 -46C42 -14 57 38 66 100M-50 46C-36 60 -18 66 0 74','#3d5cae',2.8)}
   h+=E(-28,-26,20,11,'#fff','opacity=".2" transform="rotate(-28 -28 -26)"')+S('M-52 -20C-50 -34 -34 -44 -16 -46','#fff',4,'opacity=".4"');
   s+=tube('M4 -44C12 -62 22 -76 40 -86C56 -94 80 -94 104 -90',33,BLU)+cap(105,-90,6,15.5,BLU,4);
   s+=P('M66 -40C74 -56 92 -52 94 -36C98 -22 88 -10 76 -14C64 -16 58 -30 66 -40Z',g.sph('#c2545a'))+P('M-34 -42C-28 -62 -8 -70 2 -58C10 -46 -2 -34 -16 -30C-28 -26 -38 -30 -34 -42Z',g.sph('#c2545a'));
   return s+`<g>${an}${h}</g>`}
  /* four-chamber section */
  s+=tube('M4 -44C12 -62 22 -76 40 -86C56 -94 80 -94 104 -90',33,BLU)+cap(105,-90,6,15.5,BLU,4);
  const mus='#cf5a5a',cav=(d,a,b)=>P(d,g.lin(a,b))+S(d,'#f3c1b4',3);const w=p.wall/100;
  const body='M-42 -66C-70 -78 -98 -54 -98 -16C-98 6 -90 24 -82 36C-72 62 -48 78 -18 94C10 110 44 128 62 120C88 104 102 48 98 4C102 -22 100 -50 78 -58C58 -66 34 -58 14 -58C-8 -58 -26 -58 -42 -66Z';
  let h=P(body,g.sph(mus))+S(body,dk(mus,.35),2.4,'opacity=".6"');
  h+=cav('M-46 -58C-68 -66 -89 -46 -89 -16C-89 4 -80 10 -68 10C-52 10 -34 2 -28 -10C-22 -28 -28 -50 -46 -58Z','#5f82d2','#3a55a6');
  h+=cav('M30 -50C54 -58 82 -56 88 -34C92 -14 84 -4 66 -4C46 -4 24 -8 20 -22C18 -36 20 -46 30 -50Z','#f0716a','#b93238');
  h+=cav('M-77 20C-60 16 -38 12 -25 3C-22 32 -4 62 24 93C-16 92 -82 72 -77 20Z','#5f82d2','#2f4a99');
  const k=1.18-w*.62;h+=G(56,48,-8,cav('M-27 -39C-8 -45 14 -45 25 -37C40 -2 32 44 8 62C-18 50 -40 4 -27 -39Z','#f0716a','#a92831')+S('M-14 24C-8 10 -6 0 -8 -14M10 34C14 18 14 6 12 -12','#f3c1b4',1.8,'opacity=".8"'),`${f(k)} ${f(1.08-w*.2)}`);
  if(p.inf){const q=p.inf/100;h+=`<g clip-path="${g.clip('b',`<path d="${body}"/>`)}">${P(blob(rng(7),84,96,12+q*34,16+q*66,12,.12),'#4a2a48','opacity=".6"')}</g>`}
  h+=[['M-74 14C-62 22 -58 28 -56 36M-32 2C-40 14 -44 20 -50 30'],['M30 -6C36 4 40 10 48 18M80 -6C74 4 68 10 60 18']].map(([d])=>S(d,'#9d7a5a',5.6)+S(d,'#fff3dc',3.6)).join('')+S('M-56 36C-56 50 -50 58 -48 64M-50 30C-42 46 -34 56 -26 66M48 18C46 30 48 40 50 48M60 18C62 30 64 40 62 48','#fff3dc',1.3,'opacity=".8"');
  const fl=(d,c,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="7 9" stroke-linecap="round" opacity=".9">${p.rate?`<animate attributeName="stroke-dashoffset" from="32" to="0" dur="${(60/p.rate).toFixed(2)}s" begin="-.2s" repeatCount="indefinite"/>`:''}</path>`;
  h+=fl('M-62 -44C-64 -10 -56 30 -26 56','#c9dcff')+fl('M70 -34C60 -14 54 10 56 54','#ffd9d2');
  return s+`<g>${an}${h}</g>`}});

def('lungs',{en:'Lungs',g:'med',n:'ریه‌ها',k:'شش تنفس نایژه نای آسم سرطان respiratory bronchi trachea airway asthma alveoli breathing',
 d:{health:100,depth:5,breath:1,les:0,seed:3,open:55},par:[['health','سلامت بافت|Tissue health',0,100,1],['depth','انشعاب نایژه|Airway generations',2,7,1],['open','نمای درون|See-through',0,100,1],['les','ضایعه|Lesions',0,10,1],['breath','تنفس|Breathing',0,1,1],['seed','الگو|Pattern',1,20,1]],
 draw(p,g,L){const h=p.health/100,c=mix('#77696a','#e88c8c',h),r=rng(p.seed*7+2),RL='M-22 -92C-40 -100 -62 -78 -76 -46C-94 -4 -104 46 -100 82C-98 98 -84 98 -70 88C-52 76 -34 78 -22 86C-14 90 -12 80 -13 66C-16 36 -8 8 -10 -22C-11 -50 -8 -84 -22 -92Z',LL='M22 -92C40 -100 62 -78 76 -46C94 -4 106 46 102 82C100 100 86 98 72 90C60 82 50 82 42 84C32 86 32 74 40 62C48 46 40 30 26 22C16 16 14 0 12 -22C10 -50 8 -84 22 -92Z';
  const air='#f1d9c0',ad='#b98d6c';let tree=['','','','','','','',''];const br=(x,y,a,l,k,sd)=>{const e=[x+cos(a)*l,y+sin(a)*l],m=[x+cos(a+(r()-.5)*.4)*l*.5,y+sin(a+(r()-.5)*.4)*l*.5];tree[k]+=`M${f(x)} ${f(y)}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`;if(k<p.depth){const q=.36+r()*.2;br(e[0],e[1],a-q,l*(.72+r()*.1),k+1,sd);br(e[0],e[1],a+q*1.05,l*(.72+r()*.1),k+1,sd)}};
  [[-1,Math.PI*.60],[1,Math.PI*.40]].forEach(([k,a])=>{br(k*30,-20,a,30,1,k);br(k*28,-24,k<0?-Math.PI*.74:-Math.PI*.26,26,2,k)});
  let t='';for(let k=7;k>0;k--)if(tree[k])t+=S(tree[k],dk(ad,.25),9.6*Math.pow(.72,k-1)+1.2);for(let k=7;k>0;k--)if(tree[k])t+=S(tree[k],air,9.6*Math.pow(.72,k-1)-.4);
  const lobe=(d,id,k)=>{let q=P(d,g.sph(c));let i='';for(let j=0;j<26;j++){const x=k*(18+r()*78),y=-80+r()*168;i+=E(x,y,7+r()*9,5+r()*7,j%2?lt(c,.4):dk(c,.35),'opacity=".16"')}for(let j=0;j<(1-h)*42;j++)i+=C(k*(16+r()*80),-76+r()*160,1.5+r()*5*(1.2-h),'#2c2428','opacity=".55"');
   i+=k<0?S('M-10 -26C-40 -16 -70 -6 -98 -2',dk(c,.4),3,'opacity=".6"')+S('M-8 6C-30 22 -64 56 -98 88M-40 -16',dk(c,.4),3,'opacity=".6"'):S('M10 -30C40 -20 74 20 104 74',dk(c,.4),3,'opacity=".6"');
   if(p.open)i+=`<g opacity="${f(p.open/100)}">${P(d,lt(c,.35),'opacity=".55"')}</g>`+`<g opacity="${f(Math.min(1,.25+p.open/80))}">${t}</g>`;
   for(let j=0;j<p.les;j++)if((j%2?1:-1)===k){const x=k*(38+r()*40),y=-40+r()*100,z=6+r()*6;i+=C(x,y,z*1.9,L.b,'opacity=".22"')+[0,1,2,3].map(u=>ball(g,x+cos(u*1.7)*z*.45,y+sin(u*1.7)*z*.45,z*.62,dk(L.b,.12))).join('')}
   return q+`<g clip-path="${g.clip(id,`<path d="${d}"/>`)}">${i}</g>`+S(d,dk(c,.35),2,'opacity=".55"')};
  const an=p.breath?`<animateTransform attributeName="transform" type="scale" values="1;1.045;1" keyTimes="0;.45;1" dur="4s" begin="-.2s" repeatCount="indefinite"/>`:'';
  let s=`<g>${an}${lobe(RL,'r',-1)}${lobe(LL,'l',1)}${S('M-62 -62C-78 -34 -88 0 -92 34','#fff',5,'opacity=".28"')}${S('M42 -76C50 -72 58 -62 62 -52','#fff',5,'opacity=".28"')}</g>`;
  s+=tube('M0 -58C-4 -40 -18 -32 -32 -18M0 -58C4 -40 18 -34 32 -18',13,'#e2b48e');s+=R(-10.5,-158,21,104,8,g.lin(lt('#e2b48e',.4),dk('#e2b48e',.35),0));for(let i=0;i<9;i++)s+=S(`M-9.5 ${-150+i*10.4}q9.5 5 19 0`,'#fff1df',4.4)+S(`M-9.5 ${-147+i*10.4}q9.5 5 19 0`,'#a9744e',1.3,'opacity=".6"');
  return s}});

def('kidney',{en:'Kidney section',g:'med',n:'برش کلیه',k:'کلیه هرم مدولا قشر حالب سنگ دیالیز renal cortex medulla pelvis ureter stone nephrology',
 d:{pyr:8,cort:50,stone:0,ckd:0,ves:1},par:[['pyr','هرم‌های کلیوی|Renal pyramids',5,12,1],['cort','ضخامت قشر|Cortex thickness',20,90,1],['stone','سنگ کلیه|Kidney stones',0,7,1],['ckd','بیماری مزمن|Chronic damage',0,100,1],['ves','سرخرگ و سیاهرگ|Artery and vein',0,1,1]],
 draw(p,g,L){const q=p.ckd/100,cc=mix('#cf7a5e','#a08a80',q*.75),k=1-q*.14,co=.10+p.cort/100*.16;const out=(e,wob=0)=>{const N=48,A=[];for(let i=0;i<N;i++){const a=i/N*TAU,b=1-e;const hil=Math.exp(-(((a+Math.PI)%TAU-Math.PI)**2)/.16);const rr=(1-hil*(.52-e*.35))*(1+(wob?sin(a*17)*.013*q*3:0));A.push([(cos(a)*78*rr-8)*k*(1-e*.96)+(-8*e),sin(a)*112*rr*k*(1-e*.9)])}return sm(A,1)};
  let s=G(6,9,0,P(out(0,1),dk(cc,.55)));s+=P(out(0,1),g.sph(cc))+S(out(.015,1),lt(cc,.5),2.6,'opacity=".7"')+P(out(.055),g.sph(lt(cc,.24)));
  const r=rng(5);let gr='';for(let i=0;i<70;i++){const a=.35+r()*(TAU-.7),z=lerp(.9,.9-co*.8,r());gr+=C((cos(a)*78*z-8)*k,sin(a)*112*z*k,1.5,r()<q?'#6b5a55':'#8e2f33','opacity=".7"')}s+=`<g clip-path="${g.clip('k',`<path d="${out(.055)}"/>`)}">${gr}</g>`;
  s+=P('M-6 -58C-30 -46 -36 -20 -34 0C-36 20 -30 46 -6 58C8 50 14 30 26 18C40 12 50 12 56 8V-8C48 -14 40 -12 26 -18C14 -30 8 -50 -6 -58Z','#fdeec6');
  const n=p.pyr,rO=.945-co,A=[];for(let i=0;i<n;i++){const a=.62+(i+.5)/n*(TAU-1.24);A.push(a)}
  A.forEach((a,i)=>{const w=(TAU-1.24)/n*.40,pt=(z,b)=>[(cos(b)*78*z-8)*k,sin(b)*112*z*k],t=pt(.40,a),b0=pt(rO,a-w),b1=pt(rO,a+w),bm=pt(rO+.07,a),c='#a53a3e';const pc=mix(c,'#8c7a74',q*.6);
   const d=`M${f(t[0])} ${f(t[1])}L${f(b0[0])} ${f(b0[1])}Q${f(bm[0])} ${f(bm[1])} ${f(b1[0])} ${f(b1[1])}Z`;s+=P(d,g.sph(pc),`stroke="${pc}" stroke-width="5" stroke-linejoin="round"`);let l='';for(let j=-2;j<=2;j++){const e=pt(rO+.02,a+w*j*.4);l+=`M${f(lerp(t[0],e[0],.16))} ${f(lerp(t[1],e[1],.16))}L${f(e[0])} ${f(e[1])}`}s+=S(l,lt(pc,.45),1.4,'opacity=".6"')});
  const pel='#f0c65a';let cal='';A.forEach(a=>{const x=(cos(a)*78*.36-8)*k,y=sin(a)*112*.36*k;cal+=`M${f(x)} ${f(y)}Q${f(x*.5+2)} ${f(y*.5)} 14 ${f(y*.16)}`});
  if(p.ves)s+=tube('M108 -26C70 -26 44 -22 22 -22M38 -22C18 -26 8 -42 2 -52M34 -22C14 -16 6 30 -2 50',11,'#d3423f')+tube('M108 -6C74 -8 50 -8 26 -8M40 -8C20 -6 12 -30 4 -40M38 -8C22 0 14 30 4 42',13,BLU);
  s+=S(cal,dk(pel,.38),10)+S(cal,pel,7);A.forEach(a=>{const x=(cos(a)*78*.38-8)*k,y=sin(a)*112*.38*k;s+=G(x,y,a*57.3,P('M7 -8Q-3 -6 -7 0Q-3 6 7 8Q3 0 7 -8Z',lt(pel,.25),`stroke="${dk(pel,.38)}" stroke-width="1.2"`))});
  s+=P('M4 -26C22 -20 40 0 54 8C66 18 62 60 60 128H48C50 80 52 50 40 34C26 34 14 32 4 28C-4 12 -4 -12 4 -26Z',g.lin(lt(pel,.35),dk(pel,.25),0))+S('M10 -14C24 -8 38 8 50 20C56 34 54 70 53 118','#fff',3.4,'opacity=".5"')+E(54,128,6,2.4,dk(pel,.45));
  const st=[[22,12],[34,24],[-18,-30],[55,66],[-22,26],[14,2],[54,98]];for(let i=0;i<p.stone;i++){const[x,y]=st[i];s+=P(blob(r,x,y,6.5,5.5,7,.28),g.sph('#8b7a58'),`stroke="${dk('#8b7a58',.4)}" stroke-width="1"`)}
  return s}});

def('nephron',{en:'Nephron',g:'med',n:'نفرون',k:'گلومرول هنله لوله جمع‌کننده فیلتراسیون کلیه kidney glomerulus loop of Henle filtration tubule urine',
 d:{loop:130,flow:1,leak:0,tuft:9,zone:1},par:[['loop','طول قوس هنله|Loop of Henle length',70,210,1],['tuft','مویرگ گلومرول|Glomerular capillaries',4,14,1],['leak','نشت پروتئین|Protein leak',0,100,1],['flow','جریان|Flow',0,1,1],['zone','قشر و مدولا|Cortex and medulla',0,1,1]],
 draw(p,g,L){const b=p.loop,c='#e8b04a',t1=`M-66 -62C-34 -70 -46 -100 -26 -100C-8 -100 -20 -58 -2 -58C18 -58 -4 -104 18 -102C36 -98 14 -52 6 -36C2 -28 2 -20 2 -10`,desc=`M2 -10V${b-14}A15 15 0 0 0 32 ${b-14}V10`,asc=`M32 10V-26`,dct=`M32 -26C32 -46 46 -44 50 -60C54 -80 34 -84 44 -98C56 -108 70 -90 62 -74C56 -58 78 -56 92 -58`,cd=`M96 -96V${b+34}`;let s='';
  if(p.zone)s+=R(-140,-140,276,130,12,'#e9a596','opacity=".28"')+R(-140,-10,276,b+44,12,'#b3474c','opacity=".26"');
  s+=tube('M-138 -96C-122 -96 -118 -84 -108 -78',13,RED)+tube('M-138 -40C-124 -40 -116 -50 -108 -58',9.5,RED);
  const cap=`M${-84} -36C-84 0 -30 20 -14 10M22 12`;
  s+=tube(`M-138 -40C-150 0 -40 6 -16 20C-10 60 -14 ${f(b*.6)} -14 ${b-10}C-12 ${b+16} 46 ${b+16} 48 ${b-10}C50 ${f(b*.5)} 46 30 62 0C70 -16 60 -30 66 -44`,5,'#b1506f','opacity=".85"');
  s+=C(-90,-66,35,g.sph('#f3d08a'))+C(-90,-66,35,'none',`stroke="${dk(c,.2)}" stroke-width="3.4"`)+C(-90,-66,28,'#fff4d6');
  const r=rng(8);let tf='';for(let i=0;i<p.tuft;i++){const a=i/p.tuft*TAU,q=20+r()*4;tf+=`M-108 -68C${f(-90+cos(a-.4)*q)} ${f(-66+sin(a-.4)*q)} ${f(-90+cos(a+.5)*q*1.15)} ${f(-66+sin(a+.5)*q*1.15)} -106 -64`}s+=S(tf,dk(RED,.4),7.6)+S(tf,RED,5.4)+S(tf,lt(RED,.5),1.6,'transform="translate(-.8 -1)"');
  s+=tube(cd,19,lt(c,.12))+tube(t1,15,c)+tube(dct,13,mix(c,L.a,.35))+tube(asc,12,mix(c,L.a,.3))+tube(desc,8.5,mix(c,'#ffffff',.25))+tube('M32 60V-26',12,mix(c,L.a,.3));
  s+=E(96,b+34,9,3.4,dk(c,.45));
  if(p.flow){const all=`M-66 -62C-34 -70 -46 -100 -26 -100C-8 -100 -20 -58 -2 -58C18 -58 -4 -104 18 -102C36 -98 14 -52 6 -36C2 -28 2 -20 2 -10V${b-14}A15 15 0 0 0 32 ${b-14}V-26C32 -46 46 -44 50 -60C54 -80 34 -84 44 -98C56 -108 70 -90 62 -74C56 -58 78 -56 96 -56V${b+32}`;for(let i=0;i<13;i++)s+=orb(all,16,i*16/13+.2,C(0,0,2.8,'#ffffff','opacity=".95"'));const m=Math.round(p.leak/10);for(let i=0;i<m;i++)s+=orb(all,16,i*16/m+.9,ball(g,0,0,4.6,L.b))}
  return s}});

/* brain, left side view */
const BO='M-126 20C-138 4 -140 -26 -126 -50C-110 -80 -76 -98 -34 -103C10 -108 58 -102 90 -82C122 -62 142 -28 138 6C136 24 124 38 104 42C92 46 80 44 70 42C54 48 34 54 14 60C-10 68 -46 72 -66 64C-80 58 -86 48 -84 38C-100 40 -118 34 -126 20Z';
def('brain',{en:'Brain, side view',g:'med',n:'مغز از پهلو',k:'مغز قشر لوب پیشانی گیجگاهی مخچه اعصاب neuroscience cortex lobe frontal parietal temporal occipital cerebellum fMRI cognition',
 d:{reg:'frontal',act:90,sulc:55,pulse:1,col:''},par:[['reg','ناحیه|Region',['none:هیچ|None','all:همه رنگی|All coloured','frontal:پیشانی|Frontal','parietal:آهیانه|Parietal','temporal:گیجگاهی|Temporal','occipital:پس‌سری|Occipital','cerebellum:مخچه|Cerebellum','stem:ساقه‌ی مغز|Brain stem']],['act','شدت رنگ|Highlight strength',10,100,1],['sulc','عمق شیارها (تحلیل)|Sulcus width (atrophy)',20,100,1],['pulse','نقطه‌ی فعال|Activity pulse',0,1,1],['col','رنگ|Colour','color']],
 draw(p,g,L){const base='#eaa9a4',hl=p.col||L.b,cl={frontal:L.b,parietal:L.a,temporal:L.c,occipital:L.d,cerebellum:mix(L.a,L.d,.5),stem:mix(L.b,L.c,.5)},cc=k=>p.reg==='all'?mix(base,lt(cl[k],.22),p.act/100):p.reg===k?mix(base,lt(hl,.1),p.act/100):base,w=2+p.sulc*.045;
  let s=P('M34 44C38 66 44 84 50 122C58 128 72 128 78 120C72 92 74 70 80 50Z',g.sph(cc('stem')))+S('M46 66C56 70 66 70 74 66M50 84C58 88 66 87 73 84',dk(cc('stem'),.35),2.2,'opacity=".5"');
  const cb='M48 62C46 46 70 36 96 38C124 38 138 50 132 66C126 86 96 96 74 90C58 86 48 76 48 62Z',cbc=cc('cerebellum');let fo='';for(let i=0;i<8;i++)fo+=`M${46+i*2} ${48+i*6}C${72} ${58+i*7-i*i*.6} ${104} ${54+i*7-i*i*.6} ${138-i*2} ${44+i*6}`;s+=P(cb,g.sph(cbc))+`<g clip-path="${g.clip('cb',`<path d="${cb}"/>`)}">${S(fo,dk(cbc,.42),w*.7)}${S(fo,lt(cbc,.45),1.3,'transform="translate(0 2.6)"')}</g>`+S(cb,dk(cbc,.4),2,'opacity=".6"');
  const CS='M10 -110C2 -88 14 -72 2 -54C-6 -38 4 -24 -8 -4',SY='M-92 34C-70 22 -46 8 -14 0C14 -8 40 -14 60 -24',Z={frontal:'M-150 -120L12 -120C2 -88 14 -72 2 -54C-6 -38 4 -24 -8 -4C-46 8 -70 22 -92 34L-150 60Z',parietal:'M10 -120C2 -88 14 -72 2 -54C-6 -38 4 -24 -8 -4C14 -8 40 -14 60 -24C70 -10 76 -4 84 4C88 -20 92 -50 104 -80L110 -120Z',occipital:'M112 -120L104 -80C92 -50 88 -20 84 4L70 60H160V-120Z',temporal:'M-92 34C-46 8 -8 -2 -8 -4C14 -8 40 -14 60 -24C70 -10 76 -4 84 4L74 80H-100Z'};
  const cb2=g.clip('bo',`<path d="${BO}"/>`);s+=P(BO,dk(base,.45),'transform="translate(2 4)" opacity=".5"');let m='';Object.keys(Z).forEach(k=>{m+=`<g clip-path="${g.clip('z'+k[0],`<path d="${Z[k]}"/>`)}">${P(BO,g.sph(cc(k)))}</g>`});
  /* gyri: sulci as dark meanders with a lit lower lip */
  const SU=['M-118 -44C-104 -54 -96 -44 -86 -54C-74 -66 -64 -54 -50 -64C-38 -72 -26 -64 -16 -70','M-132 -14C-118 -24 -110 -12 -98 -20C-86 -30 -76 -18 -64 -26C-52 -34 -42 -26 -30 -34','M-16 -100C-22 -84 -10 -74 -18 -58C-26 -44 -14 -34 -24 -16','M-88 -88C-84 -78 -92 -72 -86 -62M-56 -98C-50 -86 -60 -80 -52 -72M-38 -48C-42 -42 -36 -36 -42 -30M-72 -44C-76 -38 -70 -34 -74 -26M-100 -36C-104 -30 -98 -28 -102 -22','M-116 8C-104 0 -94 10 -82 2C-70 -6 -62 2 -50 -4M-108 22C-100 16 -92 20 -84 14M-126 -2C-122 4 -124 8 -120 14','M32 -108C26 -92 38 -80 28 -64C20 -50 30 -40 22 -26','M30 -62C44 -70 54 -60 66 -66C78 -72 84 -62 98 -66','M52 -104C48 -94 58 -88 52 -78M76 -92C70 -84 80 -80 74 -72M44 -46C54 -52 60 -42 70 -48C78 -52 82 -44 88 -46M40 -30C46 -36 52 -30 58 -36','M-82 48C-62 34 -44 34 -26 24C-8 16 8 20 26 10C42 2 54 6 70 0','M-68 58C-50 52 -36 56 -18 46C0 38 14 42 32 34C46 28 56 32 72 26','M-52 18C-48 24 -54 28 -50 34M-4 6C0 12 -4 16 0 20M34 -8C36 -2 32 2 36 8M-20 48C-16 54 -20 58 -16 64M20 40C24 46 20 50 26 54M50 14C52 20 48 24 52 30','M-122 -30C-112 -36 -106 -28 -98 -32M-106 -62C-100 -72 -92 -68 -84 -76M-62 -80C-52 -84 -44 -76 -36 -82M-70 -8C-62 -14 -56 -6 -48 -12M-40 -14C-34 -20 -28 -14 -22 -22M14 -98C10 -84 20 -74 14 -62M16 -44C22 -36 14 -28 20 -20M62 -78C68 -82 74 -78 80 -84M66 -34C74 -36 78 -28 84 -30M-62 48C-54 44 -46 48 -38 42M0 28C8 26 14 30 22 24M42 18C48 14 56 18 64 12M-34 60C-26 56 -18 60 -8 54','M108 -66C102 -54 116 -48 108 -36C102 -26 114 -18 106 -6M124 -44C118 -34 128 -28 122 -18C116 -8 130 -2 122 10M88 16C100 8 108 18 120 12M92 32C102 26 112 32 122 26M94 -30C98 -24 92 -18 96 -12'];
  const all=SU.join('');m+=S(all,'#7d2f45',w,'opacity=".62"')+S(all,'#fff',1.7,`transform="translate(.6 ${f(w*.5+.9)})" opacity=".42"`)+S(CS,'#6a2238',w*1.35,'opacity=".78"')+S(CS,'#fff',1.8,`transform="translate(${f(w*.7)} 1)" opacity=".4"`)+S(SY,'#5a1a30',w*1.8,'opacity=".8"')+S(SY,'#fff',2,`transform="translate(0 ${f(w)})" opacity=".45"`)+S('M104 -80C94 -54 90 -30 88 -8','#6a2238',w*1.05,'opacity=".6"');
  m+=E(-50,-78,58,17,'#fff','opacity=".2" transform="rotate(-16 -50 -78)"')+P('M-90 60C-20 84 60 50 74 40C110 46 140 30 140 0C146 40 120 60 80 56C40 74 -60 92 -90 60Z','#4a1a40','opacity=".22"');s+=`<g clip-path="${cb2}">${m}</g>`+S(BO,'#8a3a4c',2.4,'opacity=".55"');
  const at={frontal:[-74,-36],parietal:[56,-56],temporal:[-6,34],occipital:[112,-20],cerebellum:[92,66],stem:[62,96]}[p.reg];if(p.pulse&&at)s+=G(at[0],at[1],0,C(0,0,8,'none',`stroke="#fff" stroke-width="3"><animate attributeName="r" values="6;26" dur="1.8s" begin="-.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.8s" begin="-.8s" repeatCount="indefinite"/></circle`).replace('</circle/>','</circle>')+C(0,0,5.5,'#fff'));
  return s}});
def('pill',{en:'Capsule or tablet',g:'med',n:'کپسول و قرص',k:'دارو رهایش داروسازی کپسول قرص drug release pharmaceutics dose tablet capsule delivery',
 d:{kind:'cap',rel:45,load:46,layers:1,col:''},par:[['kind','نوع|Kind',['cap:کپسول|Capsule','tab:قرص|Tablet']],['rel','رهایش دارو|Drug released',0,100,1],['load','ذره‌ی دارو|Drug particles',6,90,1],['layers','روکش|Coating layers',0,3,1],['col','رنگ|Colour','color']],
 draw(p,g,L){const c=p.col||L.b,r=rng(16),q=p.rel/100,cc=[lt(c,.1),L.c,lt(L.a,.15)];let s='';const bead=(x,y,i,k=1)=>ball(g,x,y,(5.2+(i%3)*.8)*k,cc[i%3]);
  if(p.kind==='cap'){const op=q*46,h=40,n=Math.round(p.load*(1-q)),m=p.load-n;const wall=(c,k)=>`M${k*8} ${-h}H${k*62}A${h} ${h} 0 0 ${k>0?1:0} ${k*62} ${h}H${k*8}Z`;
   const half=(k,cx,al)=>P(wall(cx,k),g.tube(cx),`opacity="${al}"`)+S(`M${k*14} ${-h*.62}H${k*66}`,'#fff',6,'opacity=".5"');
   let fr='';s+=`<g transform="rotate(-24)">`;s+=G(-op*.5,0,0,half(-1,'#dfe7ee',1)+E(-9,0,7.5,h,'#aab8c6')+E(-8,0,6,h-4,'#74879a'));
   let inn='';for(let i=0;i<n;i++){const u=r(),v=(r()*2-1);const x=-14-Math.sqrt(u)*76,e=Math.abs(x)>62?Math.sqrt(Math.max(.02,1-((Math.abs(x)-62)/36)**2)):1;inn+=bead(x,v*(h-10)*e,i)}s+=G(-op*.5,0,0,inn+P(wall(0,-1),'#dfe7ee','opacity=".28"')+S(`M-14 ${-h*.62}H-66`,'#fff',5,'opacity=".55"'));
   for(let i=0;i<m;i++){const a=r()*TAU,z=Math.sqrt(r());fr+=q>.02?`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;${f((r()-.5)*14)} ${f(9+r()*8)};0 0" dur="${f(3+r()*2)}s" begin="-${f(r()*3)}s" repeatCount="indefinite"/>`}${bead(cos(a)*z*(26+q*34),sin(a)*z*(24+q*34)+q*10,i)}</g>`:''}
   s+=fr+G(op*.5,0,0,half(1,c,1)+(q>.02?E(9,0,7.5,h,lt(c,.25))+E(10,0,5.8,h-4,dk(c,.5)):S('M0 -38V38',dk(c,.3),1.4,'opacity=".0"')));return s+'</g>'}
  const Rx=92,k=.5,H=34,sc=1-q*.38,lay=p.layers;s+='';
  const rr=Rx*sc,hh=H*sc,co=lay?lt(c,.18):'#f1f3f6';s+=P(`M${f(-rr)} ${f(-hh/2)}V${f(hh/2)}A${f(rr)} ${f(rr*k)} 0 0 0 ${f(rr)} ${f(hh/2)}V${f(-hh/2)}Z`,g.lin(lt(co,.3),dk(co,.42),0))+E(0,-hh/2,rr,rr*k,g.sph(co))+E(0,-hh/2,rr*.86,rr*k*.84,lt(co,.2),'opacity=".55"');
  const W=`M0 ${f(-hh/2)}L${f(rr)} ${f(-hh/2)}A${f(rr)} ${f(rr*k)} 0 0 1 0 ${f(-hh/2+rr*k)}Z`;
  const F=(z,cl)=>poly([[0,-hh/2],[z,-hh/2],[z,hh/2],[0,hh/2]],`fill="${dk(cl,.2)}"`)+poly([[0,-hh/2],[0,-hh/2+z*k],[0,hh/2+z*k],[0,hh/2]],`fill="${lt(cl,.15)}"`);
  s+=P(`M0 ${f(-hh/2)}L${f(rr+2)} ${f(-hh/2)}V${f(hh/2)}A${f(rr)} ${f(rr*k)} 0 0 1 0 ${f(hh/2+rr*k+1)}Z`,g.lin('#e8ecf1','#c6cfd9'),'opacity="0"')+P(`M0 ${f(-hh/2)}L${f(rr*.97)} ${f(-hh/2)}A${f(rr*.97)} ${f(rr*k*.97)} 0 0 1 0 ${f(-hh/2+rr*k*.97)}Z`,dk(co,.5));
  const bt=hh*.36;for(let i=0;i<=lay;i++){const z=rr*(.97-i*.075),cl=lay?[c,L.c,L.a,'#f4f1e8'][i===lay?3:i]:'#f4f1e8';s+=P(`M0 ${f(bt)}L${f(z)} ${f(bt)}A${f(z)} ${f(z*k)} 0 0 1 0 ${f(bt+z*k)}Z`,i===lay?g.lin('#fffdf6','#ddd6c4'):lt(cl,.1))}
  s+=S(`M0 ${f(-hh/2)}V${f(bt)}`,dk(co,.35),1.6);const zr=rr*(.9-lay*.075),nn=Math.round(p.load*(1-q)*.5);for(let i=0;i<nn;i++){const a=r()*1.35+.1,z=Math.sqrt(r())*zr*.94;s+=bead(cos(a)*z,bt+sin(a)*z*k,i,.8)}
  s+=S(`M${f(-rr*.8)} ${f(-hh/2-rr*k*.36)}A${f(rr*.94)} ${f(rr*k*.94)} 0 0 1 ${f(rr*.1)} ${f(-hh/2-rr*k*.92)}`,'#fff',4,'opacity=".7"')+S(`M${f(-rr*.72)} ${f(-hh/2+rr*k*.18)}L${f(-rr*.06)} ${f(-hh/2-rr*k*.0)}`,dk(co,.3),4,'opacity=".45"');
  const m=Math.round(p.load*q);for(let i=0;i<m;i++){const a=r()*TAU,z=rr+10+r()*34;s+=`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;${f(cos(a)*10)} ${f(sin(a)*6)};0 0" dur="${f(3+r()*2)}s" begin="-${f(r()*3)}s" repeatCount="indefinite"/>`}${bead(cos(a)*z,sin(a)*z*.62+4,i,.9)}</g>`}
  return s}});

def('syringe',{en:'Syringe',g:'med',n:'سرنگ',k:'واکسن تزریق دارو سوزن vaccine injection needle dose drug',
 d:{fill:65,ang:-35,drop:1,needle:78,col:''},par:[['fill','پرشدگی|Fill',0,100,1],['needle','طول سوزن|Needle length',30,120,1],['ang','زاویه|Angle',-90,90,1],['drop','قطره|Droplet',0,1,1],['col','رنگ مایع|Liquid colour','color']],
 draw(p,g,L){const c=p.col||L.b,x1=62,x0=-88,w=24,px=x1-4-(x1-x0-18)*p.fill/100;let s='';
  s+=R(px-128,-4.5,124,9,3,g.lin('#f4f7fa','#9fb0c0'))+R(px-136,-22,11,44,5,g.lin('#dbe4ec','#8598a9',0))+R(x0-9,-37,10,74,5,g.lin('#e7eef4','#93a5b6',0));
  s+=R(x0,-w,x1-x0,w*2,6,g.lin('#e6f3fb','#b4cfe0'),'opacity=".62"');
  if(p.fill>1)s+=R(px,-w+3,x1-px-1,w*2-6,3,g.tube(c),'opacity=".93"');
  s+=R(px-15,-w+2,16,w*2-4,4,g.lin('#5b6675','#1f2732'))+R(px-11,-w+2,2.6,w*2-4,1,'#7f8b9b')+R(px-5,-w+2,2.6,w*2-4,1,'#7f8b9b');
  let t='';for(let i=0;i<=10;i++){const x=x1-4-(x1-x0-18)*i/10;t+=`M${f(x)} ${w-1}v${i%5?-9:-16}`}s+=S(t,'#243447',1.8,'opacity=".8"')+R(x0,-w,x1-x0,w*2,6,'none','stroke="#86a9bf" stroke-width="2.4"')+S(`M${x0+8} ${-w+8}H${x1-9}`,'#fff',5,'opacity=".75"');
  s+=P(`M${x1} -15L${x1+13} -7H${x1+22}V7H${x1+13}L${x1} 15Z`,g.lin('#dff0fa','#8fb0c4'))+P(`M${x1+20} -8.5H${x1+40}L${x1+46} -4V4L${x1+40} 8.5H${x1+20}Z`,g.lin(lt(c,.35),dk(c,.35)))+S(`M${x1+24} -3.5H${x1+38}`,'#fff',2,'opacity=".6"');
  const e=x1+46+p.needle;s+=P(`M${x1+45} -2.6H${e-9}L${e} 2.6H${x1+45}Z`,g.lin('#f7fafc','#73859a'));
  let d='';if(p.drop)d=P('M0 -11C4 -4 8 0 8 5A8 8 0 0 1 -8 5C-8 0 -4 -4 0 -11Z',g.sph(c))+C(-2.6,3,1.9,'#fff','opacity=".8"');const a=p.ang*Math.PI/180;return G(0,0,p.ang,s)+(d?G(cos(a)*(e+3)+(p.ang>60?0:3),sin(a)*(e+3)+13,0,d,.9):'')}});

def('artery',{en:'Artery, plaque and stent',g:'med',n:'رگ با پلاک و استنت',k:'تصلب شریان کلسترول قلب استنت گرفتگی atherosclerosis plaque stenosis stent stroke cholesterol blood',
 d:{nar:62,stent:0,len:320,cells:9,clot:0},par:[['nar','تنگی رگ ٪|Narrowing %',0,95,1],['stent','بازشدن استنت|Stent expansion',0,100,1],['len','طول|Length',220,480,1],['cells','گلبول قرمز|Red blood cells',0,18,1],['clot','لخته|Clot',0,1,1]],
 box:p=>({x:-p.len/2-24,y:-76,width:p.len+48,height:152}),
 draw(p,g,L){const l=p.len/2,Rw=74,Ri=52,r=rng(9),n=p.nar/100*(1-p.stent/100*.88),sg=l*.42,hp=x=>Ri*(1-n*Math.exp(-((x/sg)**4)));let s='';
  s+=P(`M${-l} ${-Rw}H${l}A22 ${Rw} 0 0 1 ${l} ${Rw}H${-l}A22 ${Rw} 0 0 1 ${-l} ${-Rw}Z`,g.tube('#d8635c'))+E(-l,0,22,Rw,'#c24d4a')+E(-l,0,18.5,Rw-8,'#f0a596')+E(-l,0,16,Rw-15,'#e88172')+E(-l,0,13,Ri,'#8f1f2b');
  const X0=-l+20,X1=l-14,top=[],bot=[];for(let i=0;i<=40;i++){const x=lerp(X0,X1,i/40);top.push([x,-hp(x)]);bot.push([x,hp(x)])}
  const ed=k=>`${f(X1)} ${k*(Rw-13)}`;s+=P(`M${X0} ${-Rw+9}Q0 ${-Rw+4} ${X1} ${-Rw+9}Q${X1+12} 0 ${X1} ${Rw-9}Q0 ${Rw-4} ${X0} ${Rw-9}Q${X0+12} 0 ${X0} ${-Rw+9}Z`,'#f3b0a0')+P(`M${X0} ${-Rw+15}Q0 ${-Rw+10} ${X1} ${-Rw+15}Q${X1+12} 0 ${X1} ${Rw-15}Q0 ${Rw-10} ${X0} ${Rw-15}Q${X0+12} 0 ${X0} ${-Rw+15}Z`,'#d65f57');
  const lum=L2(top)+`Q${X1+13} 0 ${f(X1)} ${f(hp(X1))}`+L2(bot.slice().reverse()).replace('M','L')+`Q${X0+13} 0 ${f(X0)} ${f(-hp(X0))}Z`;
  if(n>.02)[-1,1].forEach(k=>{const q=k<0?top:bot,z=q.filter(v=>Math.abs(v[0])<sg*1.5),a=z[0],b=z[z.length-1],y=k*(Ri+1);s+=P(L2(z)+`L${f(b[0])} ${y}L${f(a[0])} ${y}Z`,g.lin(k<0?'#e9b84e':'#fbe39a',k<0?'#fbe39a':'#d99f38'));const h=Ri*n;for(let i=0;i<34;i++){const x=(r()*2-1)*sg*1.05,m=Ri-hp(x);if(m<9)continue;s+=C(x,k*(Ri-3-r()*(m-8)),1.8+r()*Math.min(4.5,h*.12),i%3?'#fff3c4':'#c98a2a','opacity=".85"')}s+=S(L2(z),'#b5563f',4)});
  s+=P(lum,g.lin('#7a1626','#c5404a'));
  const cl=g.clip('a',`<path d="${lum}"/>`);let bl='';for(let i=0;i<p.cells;i++){const o=(i+.5)/p.cells*8,v=(r()-.5)*1.3,q=[];for(let j=0;j<=10;j++){const x=lerp(-l-10,l+10,j/10);q.push([x,hp(clamp(x,X0,X1))*v*.82])}const block=p.clot&&n>.3;const a=r()*50-25,k=1-n*.28;bl+=`<g>${block?`<animateMotion path="M${f(-l-10)} ${f(v*30)}L${f(-sg*.9)} ${f(v*20)}" dur="8s" begin="-${f(o)}s" repeatCount="indefinite"/>`:`<animateMotion path="${sm(q)}" dur="8s" begin="-${f(o)}s" repeatCount="indefinite"/>`}<g transform="rotate(${f(a)}) scale(${f(k)})"><ellipse rx="16" ry="10.5" fill="${g.sph('#e4544a')}"/><ellipse rx="7.5" ry="4" fill="#9c1f28" opacity=".55"/></g></g>`}
  if(p.clot&&n>.3){let c='';for(let i=0;i<60;i++){const x=(r()*2-1)*sg*.62,h=hp(x);c+=ball(g,x,(r()*2-1)*h,4+r()*4,i%4?'#8c1d2c':'#e8c7b0')}bl+=c}s+=`<g clip-path="${cl}">${bl}</g>`;
  if(p.stent){const m=9,z=sg*1.28;let a='';const rows=4;for(let j=0;j<rows;j++)for(let i=0;i<m;i++){const x=lerp(-z,z,(i+.5)/m),w=z/m,h=hp(x)*.97,y=u=>-h*cos(u/rows*Math.PI),y0=y(j),y1=y(j+1),ym=(y0+y1)/2;a+=`M${f(x-w)} ${f(ym)}L${f(x)} ${f(y0)}L${f(x+w)} ${f(ym)}L${f(x)} ${f(y1)}Z`}s+=S(a,'#4a5564',4.4)+S(a,'#e3ebf2',2.2)}
  return s+S(`M${-l+8} ${-Rw+5}H${l-4}`,'#fff',3.4,'opacity=".5"')}});

def('ecg',{en:'ECG trace',g:'med',n:'نوار قلب',k:'الکتروکاردیوگرام آریتمی ضربان قلب electrocardiogram arrhythmia fibrillation tachycardia heartbeat monitor signal',
 d:{kind:'sinus',rate:75,sec:4,amp:100,look:'monitor',w:320},par:[['kind','ریتم|Rhythm',['sinus:طبیعی|Normal sinus','af:فیبریلاسیون دهلیزی|Atrial fibrillation','vt:تاکی‌کاردی بطنی|Ventricular tachycardia','vf:فیبریلاسیون بطنی|Ventricular fibrillation','st:بالارفتن ST|ST elevation','avb:بلوک کامل|Complete heart block']],['rate','ضربان در دقیقه|Beats per minute',35,190,1],['sec','بازه‌ی زمانی (ثانیه)|Time window (s)',2,8,1],['amp','دامنه|Amplitude',40,130,1],['look','ظاهر|Look',['monitor:مانیتور|Monitor','paper:کاغذ شطرنجی|Grid paper','line:فقط خط|Line only']],['w','پهنا|Width',200,560,1]],
 draw(p,g,L){const w=p.w,h=150,r=rng(27),X0=-w/2,ps=w/p.sec,gs=(t,m,s,a)=>a*Math.exp(-((t-m)**2)/(2*s*s)),A=p.amp/100*46;const rate=p.kind==='vt'?Math.max(130,p.rate):p.kind==='avb'?Math.min(45,p.rate):p.rate,RR=60/rate,B=[];let t=-RR*.6;while(t<p.sec+RR){B.push(t);t+=p.kind==='af'?RR*(.62+r()*.8):RR}
  const k=Math.min(1,Math.sqrt(RR/.8)),ph=Array.from({length:6},()=>r()*6.3);const v=x=>{let y=0;if(p.kind==='vf')return .34*sin(x*27+ph[0]+1.5*sin(x*3.1))+.26*sin(x*37+ph[1])+.2*sin(x*19+ph[2]+sin(x*5))*1.2;if(p.kind==='vt')return .72*sin(x*TAU/RR)+.2*sin(x*TAU*2/RR+.7)+.05*sin(x*TAU*3/RR);
    B.forEach(b=>{const d=x-b;if(Math.abs(d)>1.2)return;const wd=p.kind==='avb'?2.4:1;if(p.kind!=='af'&&p.kind!=='avb')y+=gs(d,-.17*k,.023*k,.15);y+=gs(d,-.032*wd,.009*wd,-.14)+gs(d,0,.0115*wd,1.12)+gs(d,.034*wd,.0105*wd,-.27)+gs(d,.27*k*(wd>1?1.3:1),.045*k*(wd>1?1.3:1),wd>1?-.32:.3);if(p.kind==='st')y+=d>.03&&d<.4?.34*Math.exp(-(((d-.15)/.13)**4)):0});
    if(p.kind==='af')y+=.045*sin(x*41+ph[0])+.04*sin(x*53+ph[1]+sin(x*7));if(p.kind==='avb')for(let q=-1;q<p.sec*1.5+1;q++)y+=gs(x,q*.72+.2,.025,.16);return y};
  let s='';const pad=16;if(p.look==='monitor')s+=R(X0-pad-9,-h/2-pad-9,w+2*pad+18,h+2*pad+18,16,g.lin('#5a6675','#262e3a'))+R(X0-pad,-h/2-pad,w+2*pad,h+2*pad,8,g.lin('#0d2229','#07151a'));else if(p.look==='paper')s+=R(X0-pad,-h/2-pad,w+2*pad,h+2*pad,4,'#fff5f2');
  if(p.look!=='line'){const dkm=p.look==='monitor',st=ps*.2/1,x0=X0-pad,x1=-X0+pad,y0=-h/2-pad,y1=h/2+pad;let a='',b='';const sm1=st/5;for(let x=X0,i=0;x<x1;x+=sm1,i++)if(i%5)a+=`M${f(x)} ${y0}V${y1}`;else b+=`M${f(x)} ${y0}V${y1}`;for(let y=0,i=0;y<y1;y+=sm1,i++){const q=[y,-y];q.forEach(e=>{if(i%5)a+=`M${x0} ${f(e)}H${x1}`;else b+=`M${x0} ${f(e)}H${x1}`})}if(sm1>3.4&&!dkm)s+=`<path d="${a}" stroke="#f3b9b0" stroke-width=".6"/>`;s+=`<path d="${b}" stroke="${dkm?'#1f4a50':'#e88f86'}" stroke-width="1"/>`}
  const q=[],N=Math.round(w*1.25);for(let i=0;i<=N;i++){const x=i/N*p.sec;q.push([X0+x*ps,20-v(x)*A*1.55])}const c=p.look==='monitor'?'#58f0a0':p.look==='paper'?'#26222e':L.b,d=L2(q);
  if(p.look==='monitor')s+=S(d,c,8,'opacity=".18"');s+=S(d,c,2.8);const xt=q.filter((_,i)=>i%8===0);return s+`<g><animateMotion path="${L2(xt)}" dur="${p.sec}s" begin="-${f(p.sec*.7)}s" repeatCount="indefinite"/>${C(0,0,8,c,'opacity=".3"')}${C(0,0,4,p.look==='monitor'?'#eafff2':c)}</g>`}});

def('chip',{en:'Organ-on-a-chip',g:'med',n:'اندام روی تراشه',k:'میکروفلوئیدیک ریزسیال تراشه کشت سلول microfluidic channel lab on a chip PDMS cell culture perfusion',
 d:{ch:2,cells:60,flow:1,tube:1,treat:0},par:[['ch','تعداد کانال|Channels',1,3,1],['cells','پوشش سلولی|Cell coverage',0,100,1],['treat','سلول آسیب‌دیده|Damaged cells',0,100,1],['flow','جریان|Flow',0,1,1],['tube','لوله‌های ورودی و خروجی|Tubing',0,1,1]],
 draw(p,g,L){const X=(x,y,z=0)=>[(x-y)*1,(x+y)*.5-z],pt=(...a)=>X(...a).map(f).join(' '),A=112,B=66,r=rng(33);let s='';const box=(a,b,z0,z1,top,l,rr,o='')=>poly([X(-a,b,z1),X(a,b,z1),X(a,b,z0),X(-a,b,z0)],`fill="${l}" ${o}`)+poly([X(a,-b,z1),X(a,b,z1),X(a,b,z0),X(a,-b,z0)],`fill="${rr}" ${o}`)+poly([X(-a,-b,z1),X(a,-b,z1),X(a,b,z1),X(-a,b,z1)],`fill="${top}" ${o}`);
  s+=poly([X(-A-8,-B-8,-30),X(A+18,-B-8,-30),X(A+18,B+18,-30),X(-A-8,B+18,-30)],`fill="${L.ink}" opacity=".09"`)+box(A+12,B+12,-22,-12,g.lin('#eaf4fa','#bcd4e2'),'#9dbccd','#7fa2b6')+box(A,B,-12,18,g.lin('#e6f4fb','#a9cfe3'),g.lin('#bfe0ef','#8fbdd4'),g.lin('#9ccbe0','#6fa3bd'),'opacity=".88"');
  const cc=[L.b,L.d,L.a],n=p.ch,ys=n===1?[0]:n===2?[-11,11]:[-20,0,20],pthW=n===3?14:17;let ch='',dots='',fl='',pl='',tb='';
  ys.forEach((y,i)=>{const o=(i-(n-1)/2)*(n===3?40:52),q=[[-A+18,o],[-A+44,o],[-A*.42,y],[A*.42,y],[A-44,o],[A-18,o]];const d=`M${pt(...q[0],18)}L${pt(...q[1],18)}L${pt(...q[2],18)}L${pt(...q[3],18)}L${pt(...q[4],18)}L${pt(...q[5],18)}`;
   ch+=S(d,'#4d7c95',pthW+4)+S(d,dk(cc[i],.12),pthW)+G(0,1.5,0,S(d,lt(cc[i],.3),pthW-4.5));if(p.flow)fl+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="3 15" stroke-linecap="round" opacity=".9"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.6s" begin="-.2s" repeatCount="indefinite"/></path>`;
   const m=Math.round(p.cells*.3);for(let j=0;j<m;j++){const u=(j+.5)/m*1.0-.5,x=u*A*1.0,yy=y+(j%2?1:-1)*(3.4),v=X(x,yy,18),dead=r()*100<p.treat,c=dead?'#8d8794':lt(cc[i],.62);dots+=G(v[0],v[1],0,E(0,0,5.4,3.8,g.sph(c),`stroke="${dk(dead?c:cc[i],.35)}" stroke-width=".8"`)+E(.4,.3,1.8,1.3,dk(dead?c:cc[i],.45)))}
   [[q[0],-1],[q[5],1]].forEach(([e,k])=>{const v=X(e[0],e[1],18);pl+=E(v[0],v[1],10.5,5.6,'#3f6b84')+E(v[0],v[1]+.8,8.4,4.3,dk(cc[i],.2));if(p.tube)tb+=[v[1],G(v[0],v[1],0,E(0,-13,8.5,4.2,'#f3f7fa')+R(-8.5,-13,17,13,0,g.lin('#f3f7fa','#90a5b5',0))+E(0,0,8.5,4.2,g.lin('#d5e0e8','#90a5b5',0))+tube(`M0 -15C0 -46 ${k*14} -${62+i*8} ${k*(44+i*4)} -${66+i*9}`,8,lt(cc[i],.2)))].slice(1)})});
  if(n>1){const a=X(-A*.42,ys[0]+11,18),b=X(A*.42,ys[0]+11,18);for(let i=0;i<n-1;i++){const y=(ys[i]+ys[i+1])/2,u=X(-A*.42,y,18),v=X(A*.42,y,18);dots+=S(L2([u,v]),'#fff',3)+S(L2([u,v]),'#46505f',2,'stroke-dasharray="1 5"')}}
  return s+ch+S(L2([X(-A,B,18),X(-A,-B,18),X(A,-B,18)]),'#fff',2,'opacity=".9"')+S(L2([X(-A,B,18),X(A,B,18),X(A,-B,18)]),'#fff',1.4,'opacity=".6"')+dots+fl+pl+tb}});

def('human',{en:'Human figure',g:'med',n:'پیکره‌ی انسان',k:'بدن انسان اندام مغز کبد معده بیمار body patient organ silhouette anatomy person health',
 d:{organ:'lungs',all:1,pulse:1,h:320,col:''},par:[['organ','اندام برجسته|Highlighted organ',['none:هیچ|None','brain:مغز|Brain','lungs:ریه|Lungs','heart:قلب|Heart','liver:کبد|Liver','stomach:معده|Stomach','gut:روده|Intestines','kidneys:کلیه|Kidneys','bladder:مثانه|Bladder','vessels:رگ‌ها|Vessels','joints:مفاصل|Joints']],['all','اندام‌های دیگر|Show other organs',0,1,1],['h','بلندی|Height',200,460,1],['pulse','تپش نشانگر|Marker pulse',0,1,1],['col','رنگ|Colour','color']],
 draw(p,g,L){const c=p.col||L.a,k=p.h/320;const H=[[0,-160],[9,-158.5],[15.5,-150],[17,-138],[14.5,-125],[9.5,-116.5],[8.6,-109],[13,-104],[27,-99.5],[39,-94],[45,-82],[48,-62],[51,-42],[56,-18],[59.5,4],[62,15],[61,27],[56,31],[53,24],[51.5,12],[47,-6],[41,-30],[36.5,-52],[34,-66],[32.4,-50],[30,-28],[30.5,-10],[33.5,8],[34.5,28],[32,54],[28,78],[27.5,92],[26,116],[21.5,138],[21,148],[27,156],[24,160],[11,160],[9.6,150],[9,136],[7.5,112],[7.5,88],[5,60],[2.4,32],[0,26]];
  const bd=sm([...H,...H.slice(1,-1).reverse().map(v=>[-v[0],v[1]])],1,7);const sk=mix(c,'#dfe9f2',.45),hl=L.b;
  let s=P(bd,g.lin(lt(sk,.38),dk(sk,.1)))+`<g clip-path="${g.clip('b',`<path d="${bd}"/>`)}">${G(-7,-3,0,P(bd,dk(sk,.0),'opacity="0"'))}<g transform="translate(5 4)">${S(bd,dk(sk,.32),9,'opacity=".28"')}</g><g transform="translate(-3 -2)">${S(bd,'#ffffff',6,'opacity=".45"')}</g></g>`+S(bd,dk(sk,.35),1.8,'opacity=".7"');
  const O={vessels:q=>S('M0 -70V8M0 8C6 20 14 34 17 60C20 90 18 120 16 150M0 8C-6 20 -14 34 -17 60C-20 90 -18 120 -16 150M0 -80C14 -90 34 -92 40 -76C46 -50 50 -20 57 12M0 -80C-14 -90 -34 -92 -40 -76C-46 -50 -50 -20 -57 12M0 -80C3 -96 4 -110 5 -128M0 -80C-3 -96 -4 -110 -5 -128',q,2.8),
   brain:q=>P('M-12 -140C-13 -153 -4 -157 0 -154C4 -157 13 -153 12 -140C11 -132 4 -131 0 -133C-4 -131 -11 -132 -12 -140Z',g.sph(q))+S('M0 -154V-133M-9 -146q4 -3 6 1M9 -146q-4 -3 -6 1M-9 -139q4 2 6 -1M9 -139q-4 2 -6 -1',dk(q,.4),1.1),
   lungs:q=>P('M-4 -86C-12 -92 -21 -78 -23 -58C-24 -48 -20 -46 -14 -48C-6 -50 -4 -56 -4 -66Z',g.sph(q))+P('M4 -86C12 -92 21 -78 23 -58C24 -48 20 -46 15 -48C8 -50 9 -58 5 -64Z',g.sph(q))+S('M0 -106V-80L-9 -71M0 -80L9 -71',dk(q,.3),2.6),
   heart:q=>P('M-3 -74C2 -80 7 -76 8 -73C14 -76 17 -70 15 -63C13 -56 9 -52 7 -50C2 -53 -4 -58 -5 -64C-6 -69 -5 -72 -3 -74Z',g.sph(q))+S('M2 -76V-82M7 -75V-81',q,3),
   liver:q=>P('M-25 -41C-18 -47 2 -45 14 -41C12 -35 2 -32 -4 -28C-12 -21 -20 -20 -25 -24C-28 -30 -28 -36 -25 -41Z',g.sph(q))+S('M-3 -44C-2 -38 -4 -34 -5 -28',dk(q,.35),1.2),
   stomach:q=>P('M5 -44C6 -38 4 -34 -1 -27C-3 -22 2 -19 8 -20C18 -22 25 -32 22 -40C19 -47 11 -46 5 -44Z',g.sph(q)),
   kidneys:q=>[-1,1].map(e=>G(e*15,-13,e*-10,P(e<0?'M2 -8C-6 -10 -8 -3 -8 1C-8 7 -4 10 1 8C3 5 -1 2 0 0C2 -2 4 -5 2 -8Z':'M-2 -8C6 -10 8 -3 8 1C8 7 4 10 -1 8C-3 5 1 2 0 0C-2 -2 -4 -5 -2 -8Z',g.sph(q)))).join(''),
   gut:q=>S('M-19 14V-7H19V13C16 18 8 16 3 20',dk(q,.25),8)+S('M-19 14V-7H19V13C16 18 8 16 3 20',lt(q,.12),5,'stroke-dasharray="4 1.5"')+S('M-10 1H9A3.5 3.5 0 0 1 9 7H-9A3.5 3.5 0 0 0 -9 13H7',dk(q,.35),6)+S('M-10 1H9A3.5 3.5 0 0 1 9 7H-9A3.5 3.5 0 0 0 -9 13H7',lt(q,.3),3.4),
   bladder:q=>P('M-7 20C-4 16 4 16 7 20C10 26 5 30 0 30C-5 30 -10 26 -7 20Z',g.sph(q)),
   joints:q=>[[36,-84],[48,-32],[56,6],[20,24],[18,92],[17,143]].map(([x,y])=>C(x,y,5.6,g.sph(q))+C(-x,y,5.6,g.sph(q))).join('')};
  const na={vessels:'#c66',brain:'#e3a6b0',lungs:'#e8a3a0',heart:'#cf5a5a',liver:'#a8604e',stomach:'#dca070',kidneys:'#a8544e',gut:'#dba890',bladder:'#e0c070'};const ord=['kidneys','gut','bladder','stomach','liver','lungs','heart','brain'];
  if(p.organ==='vessels')s+=O.vessels(hl);if(p.all)s+=`<g opacity="${p.organ==='none'?1:.62}">${ord.filter(o=>o!==p.organ).map(o=>O[o](na[o])).join('')}</g>`;
  const at={brain:[0,-144],lungs:[0,-68],heart:[6,-64],liver:[-8,-34],stomach:[11,-32],kidneys:[0,-13],gut:[0,4],bladder:[0,24]}[p.organ];if(O[p.organ]&&p.organ!=='vessels'){if(at)s+=C(at[0],at[1],34,hl,'opacity=".13"')+C(at[0],at[1],25,hl,'opacity=".14"');s+=O[p.organ](hl)}
  if(at&&p.pulse)s+=`<circle cx="${at[0]}" cy="${at[1]}" r="30" fill="none" stroke="${hl}" stroke-width="2.6"><animate attributeName="r" values="22;44" dur="2s" begin="-.9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;0" dur="2s" begin="-.9s" repeatCount="indefinite"/></circle>`;
  return`<g transform="scale(${+k.toFixed(3)})">${s}</g>`}});

def('bone',{en:'Bone section',g:'med',n:'برش استخوان',k:'پوکی استخوان ران اسفنجی متراکم مغز استخوان osteoporosis femur trabecular cortical marrow orthopaedics implant density',
 d:{dens:75,cort:60,marrow:1,frac:0,nail:0},par:[['dens','تراکم استخوان|Bone density',5,100,1],['cort','ضخامت قشری|Cortical thickness',20,100,1],['marrow','مغز استخوان|Marrow',0,1,1],['frac','شکستگی|Fracture',0,100,1],['nail','میله‌ی ایمپلنت|Implant nail',0,1,1]],
 draw(p,g,L){const c='#ecdcb6',r=rng(41),out='M-34 150C-32 90 -30 40 -34 6C-38 -14 -58 -28 -62 -50C-64 -72 -48 -88 -32 -80C-22 -74 -14 -66 0 -72C8 -76 12 -84 14 -92C6 -122 26 -148 56 -146C88 -142 102 -112 90 -86C80 -64 58 -58 44 -56C30 -44 28 -26 27 -4C26 40 30 90 34 150Z';
  const t=4+p.cort*.09;const inn='M-22 146C-21 90 -20 44 -24 8C-28 -12 -48 -30 -52 -50C-54 -66 -44 -78 -34 -71C-22 -62 -12 -56 2 -62C14 -68 22 -78 23 -92C18 -116 34 -138 56 -136C80 -132 92 -110 81 -90C72 -74 56 -68 40 -66C24 -54 18 -30 16 -4C16 40 18 90 21 146Z';
  let s=G(5,0,0,P(out,dk(c,.5)))+P(out,g.lin(lt(c,.5),dk(c,.28),0))+S(out,dk(c,.35),1.8);
  const B=[[-70,-152],[104,-152],[104,150],[-70,150]],pt=[];for(let y=-146;y<40;y+=12.5)for(let x=-66;x<100;x+=12.5){if(y<-62?!(x>-64&&(x>8||y>-90)):Math.abs(x+2)>66)continue;const v=[x+(r()-.5)*9+(Math.round(y/12.5)%2?6:0),y+(r()-.5)*9];if(y>4&&Math.abs(v[0]+2)>30)continue;pt.push(v)}
  const k=clamp(.98-p.dens*.0040,.5,.98),mc='#a83a3a';let h=P(inn,g.lin(lt(c,.35),dk(c,.08)));const V=vor(pt,B);V.forEach((q,i)=>{const y=pt[i][1],z=clamp((y+10)/50);if(q.length<3||r()<z*.6)return;h+=P(rp(shrink(q,Math.min(.97,k+z*.25)),.8),p.marrow?mix(mc,'#7e2430',r()*.6):dk(c,.55))});
  h+=P('M-26 158C-24 100 -20 60 -14 26C-6 12 6 14 10 28C14 60 20 100 26 158Z',p.marrow?g.lin('#f2cd7c','#e3a94e'):dk(c,.55),`stroke="${lt(c,.2)}" stroke-width="2.5"`);if(p.marrow)for(let i=0;i<16;i++)h+=C(-10+r()*20,44+r()*98,2.5+r()*3.5,i%2?'#fbe3a4':'#d9963c','opacity=".6"');
  s+=`<g clip-path="${g.clip('b',`<path d="${inn}"/>`)}">${h}${S(inn,'#5a2a1c',5,'opacity=".28" transform="translate(2 3)"')}</g>`+S(inn,g.lin(lt(c,.6),lt(c,.1)),t);
  s+=S('M20 -108C16 -130 36 -146 58 -143C80 -140 95 -118 88 -94','#bfe0ea',6.5)+S('M22 -110C20 -128 38 -143 58 -140','#fff',2,'opacity=".8"');
  if(p.nail)s+=tube('M-4 -44V138',12,'#9fb0c0')+tube('M-36 -20L68 -104',9,'#9fb0c0')+tube('M-30 116H28',7,'#9fb0c0');
  if(p.frac>2){const q=p.frac/100,j='M-44 62L-22 54L-10 66L4 52L16 62L40 50';s+=`<g clip-path="${g.clip('o',`<path d="${out}"/>`)}">${S(j,'#7c2a22',4+q*10)}${S(j,L.paper,1+q*8)}${S('M-10 66L-14 84M4 52L10 34','#7c2a22',1.8+q)}</g>`}
  return s}});
SF.H.labs('ribosome','phylo','trophic');
}
