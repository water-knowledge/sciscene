/* Life-science objects, part 3: laboratory equipment, organisms and ecology. Needs SF.H from objects-life.js */
{
const {esc,mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const {lg,P,S,E,C,R,G,T,tube,L2,sm,blob,clamp,lerp,vor,rp,shrink,orb,spin,rot,helix,TAU}=SF.H,{cos,sin,PI,exp,log10,sqrt,round,floor,ceil,max,min,abs,hypot}=Math;
const GL='#8ab2c8',MET='#b4c0cc',BODY='#d3dce6',DARK='#3b4757';
const arr=(x1,y1,x2,y2,c,w=4,h=9)=>{const l=hypot(x2-x1,y2-y1)||1,u=(x2-x1)/l,v=(y2-y1)/l,bx=x2-u*h,by=y2-v*h;return S(`M${f(x1)} ${f(y1)}L${f(bx)} ${f(by)}`,c,w)+poly([[x2,y2],[bx-v*h*.62-u*2,by+u*h*.62-v*2],[bx+v*h*.62-u*2,by-u*h*.62-v*2]],`fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`)};
/* curved arrow: quadratic path with a head along its end tangent */
const qarr=(x1,y1,cx,cy,x2,y2,c,w=4,h=9,a='')=>{const l=hypot(x2-cx,y2-cy)||1,u=(x2-cx)/l,v=(y2-cy)/l,bx=x2-u*h,by=y2-v*h;return S(`M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(bx)} ${f(by)}`,c,w,a)+poly([[x2,y2],[bx-v*h*.62-u*2,by+u*h*.62-v*2],[bx+v*h*.62-u*2,by-u*h*.62-v*2]],`fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`)};
const axes=(L,x,y,w,h,xl,yl)=>S(`M${f(x)} ${f(y-h)}V${f(y)}H${f(x+w)}`,L.ink,2.6)+poly([[x,y-h-9],[x-5,y-h+1],[x+5,y-h+1]],`fill="${L.ink}"`)+poly([[x+w+9,y],[x+w-1,y-5],[x+w-1,y+5]],`fill="${L.ink}"`)+(xl?T(x+w+4,y+24,xl,18,L.ink,'end'):'')+(yl?T(x+10,y-h+2,yl,18,L.ink,'start'):'');
const bx=(g,x,y,w,h,d,c)=>poly([[x,y],[x+d,y-d*.5],[x+w+d,y-d*.5],[x+w,y]],`fill="${g.lin(lt(c,.6),lt(c,.32))}"`)+poly([[x+w,y],[x+w+d,y-d*.5],[x+w+d,y+h-d*.5],[x+w,y+h]],`fill="${g.lin(dk(c,.2),dk(c,.42))}"`)+R(x,y,w,h,2,g.lin(lt(c,.25),dk(c,.1)));
const lcd=(x,y,w,h,t,c='#6ff0b0',z=18)=>R(x,y,w,h,5,'#13252e')+R(x+1.5,y+1.5,w-3,h*.42,4,'#ffffff','opacity=".07"')+T(x+w/2,y+h/2+z*.36,t,z,c);
const shad=(x,y,rx,ry)=>E(x,y,rx,ry,'#10182a','opacity=".15"');
const fnp=(fn,a,b,n)=>{const q=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;q.push(fn(t))}return q};
const big=n=>{n=round(n);return String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f')};
const sig=(v,n=2)=>v===0?'0':+v.toPrecision(n)>=1000?big(+v.toPrecision(n)):String(+v.toPrecision(n));
const sup=n=>String(n).replace(/[-\d]/g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const lead=(L,x1,y1,x2,y2,t,a)=>lg(S(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`,L.ink,1.6,'opacity=".6"')+C(x1,y1,2.8,L.ink))+T(x2+(a==='end'?-6:a==='middle'?0:6),y2+(a==='middle'?(y2>y1?19:-6):6),t,18,L.ink,a||'start');
const flaskP=(x,y,s)=>`M${f(x-6*s)} ${f(y-34*s)}V${f(y-18*s)}L${f(x-22*s)} ${f(y+10*s)}Q${f(x-26*s)} ${f(y+18*s)} ${f(x-17*s)} ${f(y+18*s)}H${f(x+17*s)}Q${f(x+26*s)} ${f(y+18*s)} ${f(x+22*s)} ${f(y+10*s)}L${f(x+6*s)} ${f(y-18*s)}V${f(y-34*s)}`;
const erl=(g,x,y,s,c,id)=>P(flaskP(x,y,s)+'Z','#dff1fa','opacity=".5"')+`<g clip-path="${g.clip(id,`<path d="${flaskP(x,y,s)}Z"/>`)}">${R(x-30*s,y,60*s,20*s,0,g.lin(lt(c,.3),dk(c,.15)))}${E(x,y,17*s,3*s,lt(c,.45))}</g>`+S(flaskP(x,y,s),GL,2.6)+S(`M${f(x-9*s)} ${f(y-34*s)}H${f(x+9*s)}`,GL,4)+S(`M${f(x-15*s)} ${f(y+8*s)}L${f(x-6*s)} ${f(y-8*s)}`,'#fff',3,'opacity=".7"');
const sgn=v=>v<0?-1:1;
const rod=(g,x,y,l,w,ro,c)=>G(x,y,ro,R(-l/2,-w/2,l,w,w/2,g.tube(c))+C(-l*.2,-w*.05,w*.13,dk(c,.35),'opacity=".6"')+C(l*.12,w*.12,w*.11,dk(c,.35),'opacity=".6"'));
const vir=(g,x,y,r,c,c2,n=10)=>{let s='';for(let i=0;i<n;i++){const a=i/n*TAU;s+=`M${f(x+cos(a)*r)} ${f(y+sin(a)*r)}L${f(x+cos(a)*r*1.32)} ${f(y+sin(a)*r*1.32)}`}return S(s,c2,r*.16)+Array.from({length:n},(_,i)=>C(x+cos(i/n*TAU)*r*1.36,y+sin(i/n*TAU)*r*1.36,r*.15,g.sph(c2))).join('')+C(x,y,r,g.sph(c))};
const bil=(g,x0,x1,yf,c,c2)=>{let s='',t='';const n=round((x1-x0)/11);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),y=yf(x);t+=`M${f(x)} ${f(y)}v24`}s+=S(t,'#e2b65e',5.5,'opacity=".95"');for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),y=yf(x);s+=C(x,y,5.8,g.sph(c))+C(x,y+25,5.8,g.sph(c2||dk(c,.12)))}return s};
SF.H3={arr,qarr,axes,bx,lcd,shad,fnp,big,sig,sup,lead,erl,rod,vir,bil,sgn,GL,MET,BODY,DARK,wl:0};
/* ---------- laboratory equipment ---------- */
def('microscope',{en:'Light microscope',g:'bio',n:'میکروسکوپ نوری',k:'ذره‌بین عدسی شیئی چشمی نمونه لام آزمایشگاه microscope objective eyepiece magnification field of view specimen slide histology',
 d:{obj:'10',spec:'onion',focus:100,light:70,view:1},par:[['obj','عدسی شیئی|Objective',['4:×4','10:×10','40:×40','100:×100']],['spec','نمونه|Specimen',['onion:یاخته‌ی پیاز|Onion cells','cil:پارامسی|Paramecium','pollen:دانه‌ی گرده|Pollen']],['focus','وضوح|Focus',0,100,1],['light','روشنایی|Lamp',0,100,1],['view','میدان دید|Field of view',0,1,1]],
 draw(p,g,L){const r=rng(4),o=+p.obj,rc={4:'#e2503d',10:'#f2c433',40:'#5bb4ea',100:'#ffffff'};let s=shad(6,146,112,10);
  /* arm */
  s+=P('M10 122C54 112 66 74 60 26C58 4 48 -18 30 -34L62 -62C92 -34 100 6 98 46C96 92 86 116 78 124Z',g.lin(lt(BODY,.35),dk(BODY,.3),0))+S('M34 -34C54 -14 62 6 64 30C67 70 56 104 30 118','#ffffff',4,'opacity=".6"');
  s+=P('M-84 126C-84 116 -78 112 -66 112H84C98 112 102 120 102 130V138Q102 144 96 144H-78Q-84 144 -84 138Z',g.lin(lt(BODY,.4),dk(BODY,.28)))+R(-84,137,186,8,3,DARK);
  /* lamp and light cone */
  s+=P('M-30 112L-24 100H12L18 112Z',g.lin('#66778a',DARK,0))+E(-6,100,17,4.5,mix('#8593a3','#fff3b8',p.light/100));
  if(p.light>3)s+=P('M-18 99L-10 72H-2L6 99Z','#ffe58a',`opacity="${f(p.light/160)}"`);
  s+=P('M-24 62H12L6 78H-18Z',g.lin('#7b8a9a',DARK,0))+R(-26,55,40,9,3,g.lin('#a9b6c4','#5c6a7b',0));
  s+=R(30,38,44,22,5,g.lin('#8d9bab',DARK))+R(-74,42,124,12,3,g.lin('#66768a','#2c3644'))+R(-74,42,124,3.4,1.5,'#93a3b5');
  s+=R(-44,37,76,5.4,1.5,'#d8effa',`stroke="${GL}" stroke-width="1"`)+E(-6,39.5,11,2.6,{onion:'#d58fc0',cil:'#8fc27a',pollen:'#e8b740'}[p.spec])+S('M-56 41C-56 32 -46 32 -40 36M44 41C44 32 34 32 28 36','#c3ced9',3);
  if(p.light>3)s+=P(`M-10 36L-7 22H-5L-2 36Z`,'#fff0a8',`opacity="${f(p.light/130)}"`);
  s+=C(76,92,17,g.sph('#5a6879'))+C(74,90,9,g.sph('#a7b4c2'))+C(75,91,3,DARK);
  /* turret with objectives */
  const ob=(m,an,len)=>G(-6,-22,an,R(-9,4,18,len*.55,2,g.lin('#f4f7fa','#8796a6',0))+R(-9,4+len*.4,18,5,0,rc[m],m===100?'stroke="#8796a6" stroke-width="1"':'')+P(`M-8 ${4+len*.55}H8L4 ${4+len}H-4Z`,g.lin('#dfe6ed','#6f7f90',0)));
  const all=[4,10,40,100],ln={4:26,10:32,40:38,100:40};all.filter(m=>m!==o).slice(0,2).forEach((m,i)=>s+=ob(m,i?-52:52,ln[m]*.8));
  s+=ob(o,0,ln[o])+P('M-34 -28C-32 -16 20 -16 22 -28Z',g.lin('#7b8a9a',DARK));
  s+=P('M-42 -62Q-42 -70 -34 -70H56Q72 -68 74 -52L64 -28H-32Q-42 -28 -42 -38Z',g.lin(lt(BODY,.5),dk(BODY,.22)))+S('M-34 -64H54','#fff',3,'opacity=".8"')+R(-20,-52,54,11,5,L.a,'opacity=".85"');
  s+=G(-22,-62,-44,R(-13,-54,26,58,3,g.lin(lt(BODY,.5),dk(BODY,.34),0))+R(-10.5,-88,21,36,2,g.lin('#6a7a8c','#232c38',0))+R(-15,-100,30,16,4,g.lin('#5b6a7b','#1c2430',0))+E(0,-100,13,3.6,'#9fd4ee'));
  if(!p.view)return s;
  /* field of view: field number 20 mm, so diameter = 20/objective mm */
  const Rv=84,cx=-196,cy=-26,fov=20000/o,k=2*Rv/fov,bg=mix('#5d5a50','#fffdf2',.25+.75*p.light/100);let v=C(cx,cy,Rv,bg);const bl=(100-p.focus)/100;let q='';
  if(p.spec==='onion'){const w=320*k,h=110*k,n=ceil(Rv*2/h)+1,m=ceil(Rv*2/w)+2;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const x=cx-Rv+(i-.5*(j%2)-.3)*w,y=cy-Rv+(j-.4)*h;if(hypot(max(0,abs(x+w/2-cx)-w/2),max(0,abs(y+h/2-cy)-h/2))>Rv)continue;q+=P(`M${f(x+h*.25)} ${f(y+h*.02)}H${f(x+w-h*.25)}L${f(x+w)} ${f(y+h*.5)}L${f(x+w-h*.25)} ${f(y+h*.98)}H${f(x+h*.25)}L${f(x)} ${f(y+h*.5)}Z`,mix('#f0c9e0','#e6a9cf',r()),`stroke="#a0568c" stroke-width="${f(clamp(h*.05,.5,4))}"`);const nx=x+w*(.3+r()*.4),ny=y+h*(.3+r()*.4);q+=E(nx,ny,11*k*1.3,11*k,'#7d2f78');if(o>=40)q+=C(nx-3*k,ny-2*k,3*k,'#4a1450')}}
  else{const D=p.spec==='cil'?200:42,N=p.spec==='cil'?clamp(round(26/(o/4)**1.1),2,26):clamp(round(70/(o/4)**.75),4,70);for(let i=0;i<N;i++){const a=i*2.4,rr=sqrt((i+.35)/N)*Rv*.86,x=cx+cos(a)*rr*(N<4?.45:1),y=cy+sin(a)*rr*(N<4?.45:1),z=D*k/2,an=r()*360;
    if(p.spec==='pollen'){let sp='';if(z>5)for(let j=0;j<14;j++){const b=j/14*TAU;sp+=P(`M${f(cos(b-.12)*z)} ${f(sin(b-.12)*z)}L${f(cos(b)*z*1.22)} ${f(sin(b)*z*1.22)}L${f(cos(b+.12)*z)} ${f(sin(b+.12)*z)}Z`,'#c4851f')}q+=G(x,y,an,sp+C(0,0,z,z>3?g.sph('#eeb436'):'#d99a26')+(z>5?[[-.3,-.2],[.35,.1],[-.1,.4],[.1,-.5]].map(e=>C(e[0]*z,e[1]*z,z*.13,'#b87518')).join(''):''))}
    else{let ci='';if(z>9)for(let j=0;j<44;j++){const b=j/44*TAU;ci+=`M${f(cos(b)*z)} ${f(sin(b)*z*.36)}l${f(cos(b)*z*.1)} ${f(sin(b)*z*.1)}`}q+=G(x,y,an,(ci?S(ci,'#5c8a4d',max(.6,z*.02)):'')+P(`M${f(-z)} 0C${f(-z*.9)} ${f(-z*.5)} ${f(z*.5)} ${f(-z*.5)} ${f(z)} ${f(-z*.05)}C${f(z*.8)} ${f(z*.4)} ${f(-z*.8)} ${f(z*.42)} ${f(-z)} 0Z`,g.lin('#cfe6b4','#86b46c'),`stroke="#5c8a4d" stroke-width="${f(clamp(z*.04,.5,3))}"`)+E(z*.05,-z*.04,z*.2,z*.13,'#4f7d9a','opacity=".85"')+(z>9?C(-z*.62,0,z*.1,'#eaf6fb')+C(z*.62,0,z*.1,'#eaf6fb')+E(-z*.2,z*.14,z*.09,z*.06,'#b5873f')+E(z*.36,z*.1,z*.08,z*.06,'#b5873f'):''))}}}
  const op=bl>.02?`<g opacity="${f(1-bl*.75)}">${q}</g><g opacity="${f(bl*.5)}" transform="translate(${f(bl*7)} ${f(bl*3)})">${q}</g><g opacity="${f(bl*.5)}" transform="translate(${f(-bl*7)} ${f(-bl*4)})">${q}</g>`:q;
  if(op.length>62000)return s;
  s=S(`M-94 -140Q-150 -150 ${cx+46} ${cy-Rv+12}`,L.ink,2,'stroke-dasharray="3 7" opacity=".6"')+s;
  return s+v+`<g clip-path="${g.clip('fv',`<circle cx="${cx}" cy="${cy}" r="${Rv}"/>`)}">${op}${C(cx,cy,Rv+10,'none','stroke="#1b2230" stroke-width="34" opacity=".18"')}</g>`+C(cx,cy,Rv+2,'none',`stroke="${DARK}" stroke-width="7"`)+T(cx,cy+Rv+30,`×${big(o*10)}`,22,L.ink)+T(cx,cy+Rv+52,`Ø ${sig(fov/1000,2)} mm`,18,L.ink,'middle',400)}});

def('centrifuge',{en:'Centrifuge',g:'bio',n:'سانتریفیوژ',k:'گریزانه رسوب پلت جداسازی دور در دقیقه centrifuge rotor rcf rpm pellet supernatant sedimentation cell fraction',
 d:{rpm:12000,rad:8,min:10,part:'mito',n:8},par:[['rpm','سرعت (rpm)|Speed (rpm)',500,60000,500],['rad','شعاع روتور (cm)|Rotor radius (cm)',4,18,.5],['min','زمان (دقیقه)|Time (min)',1,120,1],['part','ذره|Particles',['cells:یاخته‌ها|Cells','mito:میتوکندری|Mitochondria','ribo:ریبوزوم|Ribosomes']],['n','لوله|Tubes',2,12,2]],
 draw(p,g,L){const rcf=1.118e-5*p.rad*p.rpm*p.rpm,K={cells:300*5,mito:10000*10,ribo:100000*60}[p.part],pel=1-exp(-2.3*rcf*p.min/K),r=rng(9);let s=shad(-20,104,136,12);
  /* lid */
  s+=P('M-112 -34C-116 -128 76 -128 72 -34Z',g.lin(lt(BODY,.4),dk(BODY,.25)))+P('M-98 -36C-100 -112 60 -112 58 -36Z',g.lin('#4b586a','#8492a3'))+E(-20,-66,26,17,'#cfe9f5','opacity=".85"')+S('M-38 -70Q-24 -82 -8 -78','#fff',3,'opacity=".8"');
  s+=P('M-132 0C-130 -30 -118 -40 -96 -42H56C78 -40 90 -30 92 0V80Q92 96 76 96H-116Q-132 96 -132 80Z',g.lin(lt(BODY,.45),dk(BODY,.2)))+P('M-130 4C-128 -28 -118 -38 -96 -40H56C78 -38 88 -28 90 4Q-20 26 -130 4Z',lt(BODY,.6));
  s+=E(-20,-13,88,25,'#2a3442')+E(-20,-9,84,22,'#141b25')+E(-20,-13,88,25,'none',`stroke="${dk(BODY,.25)}" stroke-width="3"`);
  const Rr=40+p.rad*1.9,sq=.28;let t=C(0,0,Rr,g.lin('#e6ecf2','#8292a3'));for(let i=0;i<p.n;i++){const a=i/p.n*TAU+.2,x=cos(a)*Rr*.72,y=sin(a)*Rr*.72;t+=C(x,y,10.5,'#4a5767')+C(x,y,8.6,i%2?L.c:L.b)+C(x-2,y-3,3.4,'#fff','opacity=".5"')}t+=C(0,0,Rr*.36,'#6b7a8b')+C(0,0,Rr*.24,'#dfe6ed')+R(-3,-Rr*.24,6,Rr*.48,2,'#4a5767');
  s+=`<g transform="translate(-20 -13) scale(1 ${sq})"><g>${spin(1.1,0,360)}${t}</g></g>`;
  s+=P('M-122 26Q-20 44 82 26V72Q82 84 70 84H-110Q-122 84 -122 72Z',dk(BODY,.42))+lcd(-110,40,122,34,`${big(p.rpm)} rpm`,'#6ff0b0',18)+C(34,57,11,g.sph(L.a))+C(62,57,11,g.sph(L.b))+S('M31 57h6M62 53v8','#fff',2.6);
  /* tube after the spin */
  const x=150,top=-70,bot=74,w=21,d=`M${x-w} ${top}V${bot-44}L${x-5} ${bot-3}Q${x} ${bot+3} ${x+5} ${bot-3}L${x+w} ${bot-44}V${top}Z`,c={cells:'#cf5a4a',mito:'#c98546',ribo:'#8a6fc4'}[p.part],sc=mix('#eaf4fa',c,(1-pel)*.75);
  let q=R(x-w,top+22,w*2,150,0,g.lin(lt(sc,.25),sc,0));const h=4+pel*30;for(let i=0;i<round((1-pel)*70);i++)q+=C(x+(r()*2-1)*w,lerp(top+28,bot-6,r()),p.part==='cells'?2.4:p.part==='mito'?1.7:1.1,dk(c,.15));
  if(pel>.02)q+=P(`M${x-w} ${f(bot-h*.7)}Q${x} ${f(bot-h-5)} ${x+w} ${f(bot-h*1.15)}V${bot+8}H${x-w}Z`,g.lin(lt(c,.2),dk(c,.35)));
  s+=P(d,'#e2f2fa','opacity=".5"')+`<g clip-path="${g.clip('tb',`<path d="${d}"/>`)}">${q}</g>`+E(x,top+22,w-1,4,lt(sc,.5))+S(d,GL,2.8)+S(`M${x-w+6} ${top+10}V${bot-50}`,'#fff',4,'opacity=".75"')+R(x-w-4,top-16,w*2+8,18,4,g.lin(lt(L.a,.35),dk(L.a,.25),0))+[0,1,2].map(i=>S(`M${x+w-3} ${top+46+i*20}h-9`,'#7f9db0',2)).join('');
  return s+T(-20,-128,`${big(+rcf.toPrecision(3))} × g`,22,L.ink)+T(x,bot+28,`${round(pel*100)}%`,20,L.ink)+T(x,-100,`${p.min} min`,18,L.ink,'middle',400)}});

def('pcr',{en:'PCR thermocycler and amplification curve',g:'bio',n:'ترموسایکلر و منحنی PCR',k:'پی‌سی‌آر تکثیر DNA چرخه کمی qPCR thermocycler amplification cycle threshold Ct doubling efficiency real-time',
 d:{log:5,eff:95,cyc:40,dil:3,plot:1},par:[['log','نسخه‌ی اولیه (لگاریتم ۱۰)|Starting copies (log10)',0,9,.5],['eff','بازده (%)|Efficiency (%)',50,100,1],['cyc','تعداد چرخه|Cycles',15,45,1],['dil','نمونه‌های رقیق ده‌برابر|Ten-fold dilutions',1,5,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){let s=shad(-150,110,118,11);const E1=1+p.eff/100,K=1e12,thr=5e10;
  /* machine */
  s+=P('M-232 -16L-216 -92Q-214 -100 -204 -100H-72Q-62 -100 -61 -92L-50 -16Z',g.lin(lt(BODY,.35),dk(BODY,.28)))+P('M-214 -22L-203 -80H-74L-66 -22Z',g.lin('#59677a','#8e9cad'));for(let j=0;j<3;j++)for(let i=0;i<6;i++)s+=E(-190+i*20.5,-68+j*17,6,3.4,'#3b4757');
  s+=P('M-248 24L-228 -20H-46L-30 24Z',g.lin(lt(BODY,.62),lt(BODY,.2)))+P('M-222 16L-209 -13H-65L-54 16Z',g.lin('#8d9bab','#58667a'));
  const cc=[L.a,L.b,L.c,L.d,mix(L.a,L.b,.5)];for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=-196+i*23+(i-2.5)*j*1.3,y=-9+j*9.5;s+=E(x,y,9,4,'#2f3947')+E(x,y-1.8,7.4,3.6,lt(cc[min(p.dil-1,floor(i*p.dil/6))],.25))+E(x-1.5,y-3,2.6,1.1,'#fff','opacity=".8"')}
  s+=P('M-248 24H-30V88Q-30 102 -44 102H-234Q-248 102 -248 88Z',g.lin(lt(BODY,.2),dk(BODY,.22)))+S('M-246 25H-32','#fff',2.6,'opacity=".8"')+lcd(-234,42,124,42,'95·60·72 °C','#6ff0b0',18)+C(-84,63,12,g.sph(L.a))+C(-52,63,12,g.sph(L.b))+P('M-88 57l10 6l-10 6Z','#fff')+R(-56,59,8,8,1.5,'#fff');
  if(+p.plot===0)return s;
  /* curve */
  const x0=6,y0=78,w=250,h=170,X=c=>x0+c/p.cyc*w,Y=v=>y0-v*h*.9,n=round(p.dil);s+=axes(L,x0,y0,w,h,'',null)+T(x0+w/2,y0+42,'Cycle',18,L.ink)+T(x0+8,y0-h-6,'Fluorescence',18,L.ink,'start');
  for(let t=10;t<=p.cyc;t+=10)s+=S(`M${f(X(t))} ${y0}v5`,L.ink,2)+T(X(t),y0+22,t,18,L.ink,'middle',400);
  s+=S(`M${x0} ${f(Y(thr/K))}H${x0+w}`,L.ink,1.6,'stroke-dasharray="4 6" opacity=".6"');let ct0=null;
  for(let i=n-1;i>=0;i--){const N0=10**(p.log-i),F=c=>K/(1+(K-N0)/N0*E1**-c),ct=Math.log((thr*(K-N0))/(N0*(K-thr)))/Math.log(E1),q=fnp(c=>[X(c),Y(F(c)/K)],0,p.cyc,60);s+=S(sm(q),cc[i],4.4);if(ct>0&&ct<=p.cyc){s+=S(`M${f(X(ct))} ${f(Y(thr/K))}V${y0}`,cc[i],1.6,'stroke-dasharray="3 5"')+ball(g,X(ct),Y(thr/K),5,cc[i]);if(!i)ct0=ct}}
  return s+T(x0+w,y0-h-28,ct0?`Ct = ${ct0.toFixed(1)}`:'Ct: none',20,cc[0],'end')}});

def('gel',{en:'Gel electrophoresis',g:'bio',n:'ژل الکتروفورز',k:'الکتروفورز آگارز باند نشانگر DNA قطعه gel electrophoresis agarose band ladder fragment bp SDS-PAGE restriction',
 d:{lanes:'1500; 900,600; 1500,900,600; 400',ag:1,run:85,stain:'uv',lab:1},par:[['lanes','قطعه‌ها (bp؛ هر ستون با ;)|Fragments (bp; lanes split by ;)','text'],['ag','غلظت آگارز (%)|Agarose (%)',.6,3,.1],['run','پیشرفت|Run progress',5,100,1],['stain','رنگ‌آمیزی|Stain',['uv:فلورسانس|Fluorescent','blue:آبی|Blue stain']],['lab','اندازه‌ها|Size labels',0,1,1]],
 draw(p,g,L){const ln=String(p.lanes).split(/[;؛|]/).slice(0,9).map(t=>(t.match(/\d+/g)||[]).map(Number).filter(v=>v>19&&v<50000).slice(0,10)),LD=[10000,5000,3000,2000,1500,1000,750,500,250,100],n=ln.length+1,st=34,w=max(150,n*st+22),h=236,x0=-w/2,y0=-h/2,uv=p.stain==='uv',run=p.run/100;
  /* mobility: near log-linear in the middle, compressed for long fragments; denser gels slow everything down */
  const Y=b=>y0+34+run*(h-52)*(1.06/(1+(b*p.ag**1.25/1300)**.8)),bg=uv?'#231a4d':'#dce8f6',bc=uv?'#ff9d3d':'#2b4fa8';let s=shad(6,h/2+20,w*.55,9);
  s+=R(x0-16,y0-16,w+32,h+32,12,g.lin('#cfe3ee','#8eb0c3'),'opacity=".9"')+R(x0-10,y0-10,w+20,h+20,8,uv?'#120d2b':'#f4f8fc')+R(x0,y0,w,h,6,g.lin(lt(bg,uv?.16:.2),bg))+S(`M${x0+3} ${y0+h-4}V${y0+4}H${x0+w-4}`,'#fff',2.4,`opacity="${uv?.35:.9}"`);
  const band=(x,b,k,W)=>{const y=Y(b),t=lerp(5.5,3.4,k)*lerp(.75,1,run);if(y>h/2-5)return'';return(uv?R(x-W/2-3,y-t-2,W+6,t*2+4,5,bc,'opacity=".22"'):'')+R(x-W/2,y-t/2-.8,W,t+1.6,2.4,bc,`opacity="${uv?.95:.85}"`)+R(x-W/2+2,y-t*.3,W-4,t*.5,1.2,uv?'#ffe9c4':'#1c357c','opacity=".9"')};
  for(let i=0;i<n;i++){const x=x0+w/2+(i-(n-1)/2)*st;s+=R(x-11,y0+14,22,7,1.5,uv?'#0b0720':'#8fa8c8')+R(x-11,y0+20,22,2,1,'#fff','opacity=".4"')+R(x-11,y0+22,22,max(0,Y(100)-y0-22),2,bc,'opacity=".07"');(i?ln[i-1]:LD).forEach(b=>s+=band(x,b,clamp(1-(b-100)/6000),21));s+=T(x,y0-24,i||'M',18,L.ink)}
  if(p.lab){let last=-1e9;LD.slice().forEach(b=>{const y=Y(b);if(y-last<19||y>h/2-5)return;last=y;s+=S(`M${x0-20} ${f(y)}H${x0-6}`,L.ink,2)+T(x0-24,y+6,b>=1000?b/1000+' kb':b+' bp',18,L.ink,'end',400)})}
  const X=x0+w+34;s+=C(X,y0+16,13,g.sph('#4a5768'))+T(X,y0+22,'−',22,'#fff')+C(X,y0+h-16,13,g.sph(L.b))+T(X,y0+h-9,'+',22,'#fff')+arr(X,y0+42,X,y0+h-42,L.ink,3.4);
  return s}});

def('wellplate',{en:'Multiwell plate with pipette',g:'bio',n:'پلیت چندخانه و پیپت',k:'پیپت پلیت چاهک رقیق‌سازی غربالگری الایزا pipette microplate 96-well screening ELISA assay serial dilution',
 d:{fmt:'96',pat:'dil',fac:2,hit:12,tip:1,col:''},par:[['fmt','تعداد چاهک|Wells',['6','24','96']],['pat','الگو|Pattern',['dil:رقیق‌سازی پیاپی|Serial dilution','screen:غربالگری|Screen hits','combo:ترکیب دو دارو|Two-drug matrix','even:یکنواخت|Uniform']],['fac','ضریب رقیق‌سازی|Dilution factor',1.2,10,.1],['hit','چاهک مثبت (%)|Hits (%)',0,100,1],['tip','پیپت|Pipette',0,1,1],['col','رنگ|Colour','color']],
 draw(p,g,L){const [nr,nc]={6:[2,3],24:[4,6],96:[8,12]}[p.fmt],W=276,H=186,c=p.col||L.b,r=rng(11),px=W/nc*.94,py=H/nr*.94,wr=min(px,py)*.43,sk=-.42,sy=.62,X=(x,y)=>x+y*sk,Y=y=>y*sy,D=24;
  const cv=(i,j)=>p.pat==='dil'?p.fac**-j:p.pat==='screen'?(r()*100<p.hit?.8+r()*.2:r()*.07):p.pat==='combo'?1-1/((1+p.fac*j/nc*1.6)*(1+p.fac*i/nr*1.6)):.8;
  const q=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]].map(([x,y])=>[X(x,y),Y(y)]);let s=P(`M${f(q[3][0]+6)} ${f(q[3][1]+D+8)}L${f(q[2][0]+8)} ${f(q[2][1]+D+8)}L${f(q[1][0]+16)} ${f(q[1][1]+D+8)}L${f(q[1][0])} ${f(q[1][1])}Z`,'#10182a','opacity=".14"');
  const pl='#dce7ef';s+=poly([q[3],q[2],[q[2][0]+5,q[2][1]+D],[q[3][0]-5,q[3][1]+D]],`fill="${g.lin(lt(pl,.1),dk(pl,.25))}"`)+poly([q[2],q[1],[q[1][0]+5,q[1][1]+D],[q[2][0]+5,q[2][1]+D]],`fill="${g.lin(dk(pl,.22),dk(pl,.4),0)}"`);
  s+=poly(q,`fill="${g.lin('#ffffff',pl)}" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"`)+S(`M${f(q[3][0]-3)} ${f(q[3][1]+D-7)}L${f(q[2][0]+4)} ${f(q[2][1]+D-7)}`,'#ffffff',2,'opacity=".8"');
  for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){const x=(j-(nc-1)/2)*px,y=(i-(nr-1)/2)*py,a=X(x,y),b=Y(y),v=clamp(cv(i,j)),k=mix('#f2f7fa',c,clamp(.04+.96*v)),ry=wr*sy*1.05,e=min(5,wr*.2);s+=E(a,b,wr,ry,'#93a9ba')+E(a+e*.25,b+e*.55,wr*.9,ry*.86,g.lin(dk(k,.22),lt(k,.18)))+S(`M${f(a-wr*.97)} ${f(b)}A${f(wr)} ${f(ry)} 0 0 0 ${f(a+wr*.97)} ${f(b)}`,'#ffffff',1.6)+E(a-wr*.3,b-ry*.1,wr*.2,ry*.16,'#fff','opacity=".65"')}
  if(p.tip){const i=floor(nr/2)-1+(nr>4?1:0),j=nc>3?floor(nc*.58):1,x=(j-(nc-1)/2)*px,y=(i-(nr-1)/2)*py,a=X(x,y),b=Y(y);
   s+=G(a,b+2,24,P('M-2.2 0L-7 -46H7L2.2 0Z','#e8f4fb',`stroke="${GL}" stroke-width="1.6" opacity=".92"`)+P('M-1.8 -1L-4.6 -27H4.6L1.8 -1Z',c)+P('M-7 -44L-9 -96H9L7 -44Z',g.lin('#f4f7fa','#8595a6',0))+P('M-9 -92C-20 -104 -20 -120 -19 -150C-19 -176 -17 -186 -11 -190H11C17 -186 19 -176 19 -150C20 -120 20 -104 9 -92Z',g.lin(lt(L.a,.35),dk(L.a,.35),0))+R(-10,-166,16,44,3,'#13252e')+[0,1,2].map(k=>T(-2,-152+k*14,[1,0,0][k],13,'#fff')).join('').replace(/<text.*?<\/text>/g,'')+S('M-6 -156h8M-6 -146h8M-6 -136h8M-6 -128h5','#6ff0b0',2.4)+P('M-18 -178C-34 -178 -34 -160 -28 -160C-24 -160 -24 -168 -18 -168Z',dk(L.a,.2))+R(-6,-206,12,18,2,g.lin('#e9eef3','#8696a6',0))+R(-10,-214,20,10,4,g.lin(lt(L.b,.3),dk(L.b,.25),0))+S('M-13 -110C-15 -126 -14 -160 -13 -176','#fff',2.6,'opacity=".6"'))}
  return s}});

def('petri',{en:'Petri dish with colonies',g:'bio',n:'پتری‌دیش و کلنی',k:'کشت باکتری آنتی‌بیوتیک هاله عدم رشد آگار petri dish colony culture antibiotic inhibition zone disc diffusion CFU agar',
 d:{n:60,disc:0,pot:55,hours:24,agar:'nut'},par:[['n','تعداد کلنی|Colonies (CFU)',0,300,1],['disc','دیسک آنتی‌بیوتیک|Antibiotic discs',0,6,1],['pot','اثر آنتی‌بیوتیک|Drug potency',0,100,1],['hours','زمان کشت (ساعت)|Incubation (h)',6,72,1],['agar','محیط کشت|Medium',['nut:آگار غذایی|Nutrient agar','blood:آگار خون‌دار|Blood agar','mac:مک‌کانکی|MacConkey']]],
 draw(p,g,L){const r=rng(21),Rd=108,ag={nut:'#ecd58c',blood:'#b8322e',mac:'#d9828f'}[p.agar],cc={nut:'#fbf4dc',blood:'#f1ead8',mac:'#b32c66'}[p.agar];let s=shad(14,16,126,122);
  /* lid leaning behind */
  s+=C(38,-34,Rd+8,'#d5eaf4','opacity=".55"')+C(38,-34,Rd+8,'none',`stroke="${GL}" stroke-width="3"`)+S(`M${f(38+cos(-1.1)*(Rd))} ${f(-34+sin(-1.1)*Rd)}A${Rd} ${Rd} 0 0 1 ${f(38+cos(-.2)*Rd)} ${f(-34+sin(-.2)*Rd)}`,'#fff',5,'opacity=".8"');
  s+=C(0,0,Rd+9,g.lin('#f3fafd','#9fc0d2'))+C(0,0,Rd+3,dk(ag,.35))+C(0,0,Rd,g.lin(lt(ag,.3),dk(ag,.1)));
  const D=[];for(let i=0;i<p.disc;i++){const a=i/max(1,p.disc)*TAU-PI/2,q=p.disc===1?0:Rd*.57;D.push([cos(a)*q,sin(a)*q,p.pot<3?0:(13+p.pot*.3*(1-.13*i))*(p.disc>4?.86:1)])}
  const grow=1-exp(-(p.hours-4)/22),zr=min(7.5,.9+4.6*grow*(p.n>120?.6:1));let q='';
  if(p.disc){q+=C(0,0,Rd-3,cc,`opacity="${f(.35+.4*grow)}"`);for(let i=0;i<150;i++){const a=r()*TAU,z=sqrt(r())*(Rd-6);q+=C(cos(a)*z,sin(a)*z,1.6,i%2?lt(cc,.5):dk(cc,.12),'opacity=".5"')}D.forEach(d=>{if(d[2])q+=C(d[0],d[1],d[2]+2,dk(cc,.1),'opacity=".4"')+C(d[0],d[1],d[2],lt(ag,p.agar==='blood'?.45:.12))+C(d[0],d[1],d[2],'none',`stroke="${dk(ag,.12)}" stroke-width="1.4" opacity=".6"`)})}
  const pt=[];let tr=0;while(pt.length<p.n&&tr++<p.n*14){const a=r()*TAU,z=sqrt(r())*(Rd-9),x=cos(a)*z,y=sin(a)*z,k=zr*(.7+r()*.6);if(D.some(d=>hypot(x-d[0],y-d[1])<max(d[2],10)+k+1)||pt.some(v=>hypot(v[0]-x,v[1]-y)<(v[2]+k)*.85))continue;pt.push([x,y,k])}
  pt.forEach(([x,y,k])=>q+=(p.agar==='blood'?C(x,y,k*1.8,'#ef8c6c','opacity=".55"'):C(x+k*.25,y+k*.35,k*1.05,dk(ag,.45),'opacity=".5"'))+C(x,y,k,k>2?g.sph(cc):cc));
  D.forEach(d=>q+=C(d[0]+1.5,d[1]+2.5,11,'#10182a','opacity=".22"')+C(d[0],d[1],11,g.lin('#ffffff','#dde4ea'))+C(d[0],d[1],11,'none','stroke="#c3cdd6" stroke-width="1.2"')+S(`M${f(d[0]-5.5)} ${f(d[1]-2.5)}h11M${f(d[0]-5.5)} ${f(d[1]+2.5)}h7.5`,L.a,2.2));
  s+=q+S(`M${f(cos(2.7)*(Rd+4))} ${f(sin(2.7)*(Rd+4))}A${Rd+4} ${Rd+4} 0 0 1 ${f(cos(4.5)*(Rd+4))} ${f(sin(4.5)*(Rd+4))}`,'#fff',5,'opacity=".9"')+C(0,0,Rd+9,'none',`stroke="${GL}" stroke-width="2.4"`);
  return s+E(-46,-62,34,13,'#fff','opacity=".18" transform="rotate(-40 -46 -62)"')+T(0,Rd+36,p.disc?`Ø ${round(D[0][2]*2*90/(Rd*2))} mm`:`${pt.length} CFU`,20,L.ink)}});

const NT={A:'#2fa84f',C:'#3b7fe0',G:'#d9a21c',T:'#e2503d'};
def('sanger',{en:'Sequencing chromatogram',g:'bio',n:'کروماتوگرام توالی‌یابی',k:'توالی‌یابی سنگر جهش ژن کیفیت خوانش sequencing Sanger electropherogram trace mutation read quality heterozygous base call',
 d:{seq:'GATTACAGGCTTCACGTA',noise:8,wid:42,het:9,alt:'T'},par:[['seq','توالی|Sequence','text'],['noise','نویز|Noise',0,60,1],['wid','پهنای قله|Peak width',28,85,1],['het','جایگاه هتروزیگوت (۰: ندارد)|Heterozygous site (0 = none)',0,40,1],['alt','باز دوم|Second base',['A','C','G','T']]],
 draw(p,g,L){const q=(String(p.seq).toUpperCase().replace(/U/g,'T').replace(/[^ACGT]/g,'')||'ACGT').slice(0,40),n=q.length,st=24,w=n*st,x0=-w/2,H=104,y0=52,r=rng(17),ht=[...q].map(()=>.72+r()*.28);let s=R(x0-18,-116,w+36,194,12,mix(L.paper,'#ffffff',.55),'opacity="0"');
  [0,1,2,3].forEach(i=>s+=S(`M${x0-6} ${y0-i*30}H${f(x0+w+6)}`,L.ink,1,`opacity="${i?.12:.5}"`));
  const hi=p.het>0&&p.het<=n&&q[p.het-1]!==p.alt?p.het-1:-1;if(hi>=0)s+=R(x0+hi*st,-104,st,y0+104+4,5,L.c,'opacity=".28"');
  const sg=st*p.wid/100*.62;for(const b of 'ACGT'){const amp=[...q].map((c,i)=>i===hi?(c===b||p.alt===b?ht[i]*.52:0):c===b?ht[i]:0),ph=b.charCodeAt(0),Q=[];for(let x=0;x<=w;x+=2.5){let v=0;const m=floor(x/st);for(let i=max(0,m-3);i<=min(n-1,m+3);i++)if(amp[i])v+=amp[i]*exp(-(((x-(i+.5)*st)/sg)**2)/2);v+=p.noise/100*.32*(.5+.5*sin(x*.21+ph)*sin(x*.083+ph*2));Q.push([x0+x,y0-min(1.12,v)*H*.92])}
   const d=L2(Q);s+=P(d+`L${f(x0+w)} ${y0}L${f(x0)} ${y0}Z`,NT[b],'opacity=".16"')+S(d,NT[b],2.8)}
  [...q].forEach((c,i)=>{const bad=p.noise*.8+(p.wid-40)*.8+i*.4,Q=clamp(1-bad/95,.12,1),x=x0+(i+.5)*st;s+=T(x,-72,i===hi?({AG:'R',CT:'Y',CG:'S',AT:'W',GT:'K',AC:'M'}[[c,p.alt].sort().join('')]||'N'):c,20,i===hi?L.ink:NT[c])+R(x-8,-96-Q*22,16,Q*22,2,mix('#e2503d','#3fae5a',Q),'opacity=".75"');if((i+1)%5===0)s+=T(x,y0+24,i+1,18,L.ink,'middle',400)});
  return s}});

def('flowcyto',{en:'Flow cytometry',g:'bio',n:'فلوسایتومتری',k:'فلوسیتومتری ایمونوفنوتایپ لیزر دروازه CD4 CD8 flow cytometer laser scatter gating immunophenotyping FACS fluorescence',
 d:{cd4:48,cd8:27,sep:70,n:420,gate:1,plot:1},par:[['cd4','CD4⁺ (%)|CD4⁺ (%)',0,80,1],['cd8','CD8⁺ (%)|CD8⁺ (%)',0,80,1],['sep','تفکیک جمعیت‌ها|Separation',10,100,1],['n','رویدادها|Events',60,900,10],['gate','درصد دروازه‌ها|Gate percentages',0,1,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){const r=rng(33),gs=()=>{let u=0;for(let i=0;i<6;i++)u+=r();return(u-3)*1.41};let s='';
  /* flow cell */
  const cx=-150;s+=R(cx-128,-9,128,18,0,'#63a6ff','opacity=".22"')+R(cx-128,-3.5,126,7,0,'#5aa0ff')+R(cx-128,-1.2,126,2.4,0,'#e6f2ff');
  s+=R(cx-150,-24,62,48,7,g.lin('#8e9cad',DARK))+S(`M${cx-144} -19H${cx-94}`,'#fff',2.4,'opacity=".5"')+R(cx-90,-10,8,20,2,'#5aa0ff');
  const d=`M${cx-40} -132V-96C${cx-40} -66 ${cx-13} -58 ${cx-13} -36V96H${cx+13}V-36C${cx+13} -58 ${cx+40} -66 ${cx+40} -96V-132Z`;s+=P(d,g.lin('#e6f5fc','#b9dcec',0),`opacity=".9" stroke="${GL}" stroke-width="3" stroke-linejoin="round"`)+S(`M${cx-32} -126V-96C${cx-32} -72 ${cx-7} -58 ${cx-7} -36V90`,'#fff',3.4,'opacity=".8"');
  s+=R(cx-9,-146,18,64,3,g.lin('#f0f4f8','#93a3b4',0))+P(`M${cx-9} -83H${cx+9}L${cx+4} -72H${cx-4}Z`,'#8494a5');
  const cc=[L.a,L.b,'#9aa6b4'];for(let i=0;i<8;i++){const y=-66+i*22,k=[0,1,2,0,0,1,0,2][i];s+=`<g>${`<animateMotion path="M0 0V22" dur="1s" begin="-.4s" repeatCount="indefinite"/>`}${ball(g,cx,y,6.6,cc[k])}</g>`}
  s+=C(cx,0,16,'#bfe0ff','opacity=".5"')+C(cx,0,8,'#ffffff','opacity=".8"');
  s+=P(`M${cx+6} 0L${cx+52} -13V13Z`,'#8fc2ff','opacity=".45"')+P(`M${cx+4} -4L${cx+40} -58L${cx+58} -44Z`,L.a,'opacity=".35"')+P(`M${cx+4} 4L${cx+40} 58L${cx+58} 44Z`,L.b,'opacity=".35"');
  [[62,0,0,'#6b7a8b'],[56,-60,-46,L.a],[56,60,46,L.b]].forEach(([x,y,a,c])=>s+=G(cx+x,y,a,R(-6,-16,34,32,6,g.lin(lt(c,.25),dk(c,.4)))+R(-9,-13,7,26,2,'#dff1fa')));
  s+=T(cx-119,46,'Laser',18,L.ink);
  if(+p.plot===0)return s;
  /* dot plot */
  const x0=-20,y0=96,w=210,h=210,m=p.sep/100,c4=p.cd4,c8=min(p.cd8,100-c4),lo=lerp(.42,.22,m),hiV=lerp(.6,.76,m),cut=(lo+hiV)/2,Q=[0,0,0,0];let dots=['','',''];s+=R(x0,y0-h,w,h,0,mix(L.paper,'#ffffff',.5),'opacity=".5"');
  for(let i=0;i<p.n;i++){const u=(i+.5)/p.n*100,k=u<c4?0:u<c4+c8?1:2,a=clamp((k===0?hiV:lo)+gs()*.062,.02,.98),b=clamp((k===1?hiV:lo)+gs()*.062,.02,.98);Q[(a>cut?1:0)+(b>cut?2:0)]++;const kk=a>cut&&b<=cut?0:b>cut&&a<=cut?1:2;dots[kk]+=`M${f(x0+a*w)} ${f(y0-b*h)}h.1`}
  [2,1,0].forEach(k=>dots[k]&&(s+=S(dots[k],k===2?mix('#8593a3',L.ink,.25):cc[k],4,'opacity=".62"')));
  s+=axes(L,x0,y0,w,h,'','')+T(x0+w/2,y0+26,'CD4',18,L.a)+`<g transform="translate(${x0-12} ${y0-h/2}) rotate(-90)">${T(0,0,'CD8',18,L.b)}</g>`;
  if(p.gate){s+=S(`M${f(x0+cut*w)} ${y0-h}V${y0}M${x0} ${f(y0-cut*h)}H${x0+w}`,L.ink,1.8);const z=i=>(Q[i]/p.n*100).toFixed(1)+'%';s+=T(x0+w-4,y0-10,z(1),18,L.ink,'end')+T(x0+7,y0-h+20,z(2),18,L.ink,'start')+T(x0+7,y0-10,z(0),18,L.ink,'start')+T(x0+w-4,y0-h+20,z(3),18,L.ink,'end')}
  return s}});

def('massspec',{en:'Mass spectrometer and isotope pattern',g:'chem',n:'طیف‌سنج جرمی',k:'طیف سنجی جرمی یون ایزوتوپ پروتئومیکس mass spectrometry electrospray time-of-flight isotope m/z ion charge proteomics',
 d:{mass:1296,z:2,nc:60,ions:12,plot:1},par:[['mass','جرم (Da)|Mass (Da)',100,6000,1],['z','بار یون|Charge state',1,5,1],['nc','تعداد کربن|Carbon atoms',5,300,1],['ions','یون در پرواز|Ions in flight',0,24,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){let s='';const cy=-86;
  /* source, quadrupole, reflectron TOF */
  s+=bx(g,-222,cy-26,206,58,16,'#c3cedb')+R(-214,cy-18,190,42,6,'#1b2836');
  s+=P(`M-292 ${cy-8}H-250L-226 ${cy+3}L-250 ${cy+14}H-292Z`,g.lin('#f1f5f8','#7f8fa0'))+S(`M-292 ${cy+3}C-312 ${cy+3} -306 ${cy+46} -326 ${cy+46}`,'#8ab2c8',5)+P(`M-228 ${cy+3}L-206 ${cy-9}V${cy+15}Z`,L.b,'opacity=".45"');for(let i=0;i<9;i++)s+=C(-221+i*1.9,cy+3+((i*7)%5-2)*i*.7,1.8,L.b);
  s+=R(-206,cy-10,3.5,26,0,'#dfe6ee')+[-9,9].map(k=>R(-192,cy+3+k-4.5,116,9,4,g.tube(k<0?'#e0b85a':'#c99a3c'))).join('')+R(-66,cy-10,3.5,26,0,'#dfe6ee')+R(-46,cy-8,14,22,2,g.lin('#a8b6c5','#5a6879',0));
  s+=bx(g,0,cy-26,250,120,16,'#c3cedb')+R(8,cy-18,234,104,8,'#1b2836');for(let i=0;i<6;i++)s+=R(196+i*7,cy-8,3,84,1,'#d8b45a');
  const det=[18,cy+52];s+=R(12,cy+44,14,32,3,g.lin(lt(L.b,.3),dk(L.b,.3),0));const pa=`M-200 ${cy+3}H20Q60 ${cy+2} 120 ${cy+8}L212 ${cy+20}Q230 ${cy+34} 212 ${cy+44}L30 ${cy+60}`;s+=S(pa,'#8fd0ff',1.8,'stroke-dasharray="3 7" opacity=".7"');
  for(let i=0;i<p.ions;i++)s+=orb(pa,3.2,i/p.ions*3.2+.1,ball(g,0,(i%3-1)*3,4.4,i%4?L.b:L.c));
  s+=T(-119,cy+56,'Quadrupole',18,L.ink)+T(125,cy+118,'Time of flight',18,L.ink)+T(-262,cy-20,'ESI',18,L.ink);
  if(+p.plot===0)return s;
  /* spectrum: binomial 13C envelope */
  const M=[],n=p.nc,a=.0107;let v=(1-a)**n;for(let i=0;i<9;i++){M.push(v);v=v*(n-i)/(i+1)*a/(1-a);if(v<0)v=0}const mx=max(...M),N=max(3,M.filter(v=>v/mx>.02).length),m0=(p.mass+p.z*1.00728)/p.z,dz=1.00336/p.z,x0=-222,y0=172,w=468,h=98,X=i=>x0+64+i*min(54,(w-150)/N);
  s+=axes(L,x0,y0,w,h,'m/z',null);for(let i=0;i<N;i++){const x=X(i),H=M[i]/mx*h*.88;s+=P(`M${f(x-7)} ${y0}Q${f(x-1.6)} ${y0} ${f(x)} ${f(y0-H)}Q${f(x+1.6)} ${y0} ${f(x+7)} ${y0}Z`,g.lin(L.a,dk(L.a,.2)))+S(`M${f(x)} ${y0}V${f(y0-H)}`,L.a,3.4)}
  const ap=M.indexOf(mx);s+=T(X(0)-10,y0-M[0]/mx*h*.88-8,m0.toFixed(2),18,L.ink,'middle')+(ap?'':'');
  const by=y0+16;s+=lg(S(`M${f(X(0))} ${by-6}v8H${f(X(1))}v-8`,L.b,2.4))+T((X(0)+X(1))/2,by+22,`1/${round(p.z)} = ${dz.toFixed(2)}`,18,L.b)+T(x0+w,y0-h+10,`z = ${round(p.z)}+`,20,L.ink,'end')+T(x0+w,y0-h+34,`M = ${big(p.mass)} Da`,18,L.ink,'end',400);
  return s}});

def('hplc',{en:'HPLC and chromatogram',g:'chem',n:'کروماتوگرافی مایع (HPLC)',k:'کروماتوگرام ستون پمپ حلال زمان بازداری تفکیک قله HPLC liquid chromatography retention resolution plates gradient peak detector',
 d:{org:45,plates:6000,flow:1,comp:4,sel:35,plot:1},par:[['org','حلال آلی (%)|Organic solvent (%)',20,80,1],['plates','بشقابک نظری|Theoretical plates',300,20000,100],['flow','جریان (mL/min)|Flow (mL/min)',.3,3,.1],['comp','تعداد ترکیب|Compounds',1,6,1],['sel','اختلاف آب‌گریزی|Hydrophobicity spread',5,100,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){let s=shad(-190,150,86,9);const cc=[L.a,L.b,L.c,L.d,mix(L.a,L.b,.5),mix(L.c,L.d,.5)],x=-262,w=128;
  const md=(y,h,c)=>bx(g,x,y,w,h,18,c||'#cbd6e1');s+=md(92,50)+C(x+34,117,15,g.sph('#7b8a9a'))+C(x+34,117,5,'#e8edf2')+C(x+72,117,15,g.sph('#7b8a9a'))+C(x+72,117,5,'#e8edf2')+C(x+110,117,5,L.c);
  s+=md(40,50)+R(x+10,50,74,30,4,'#1b2836');for(let i=0;i<4;i++)s+=R(x+15+i*17,58,11,20,2,g.lin(lt(cc[i],.4),cc[i],0))+R(x+16+i*17,54,9,5,1,'#e8edf2');s+=C(x+106,65,9,g.sph(L.a));
  s+=md(-32,70)+R(x+10,-24,108,54,4,'#1b2836')+R(x+22,-4,84,14,4,g.tube('#c9d3dc'))+R(x+14,-7,12,20,2,g.lin('#f3dca0','#a87f35',0))+R(x+102,-7,12,20,2,g.lin('#f3dca0','#a87f35',0));[0,1,2].forEach(i=>i<p.comp&&(s+=R(x+38+i*20,-3,7,12,1,cc[i],'opacity=".8"')));
  s+=md(-82,48)+lcd(x+10,-72,72,28,'254 nm','#8fd0ff',18)+C(x+106,-58,9,'#2b1c56')+C(x+106,-58,5,'#b79bff');
  s+=S(`M${x+8} 117H${x-10}V65H${x+4}M${x-10} 65V3H${x+14}M${x+w-10} 3H${x+w+26}V-58H${x+w+4}`,L.b,3)+[0,1].map(i=>{const X=x+26+i*50;return P(`M${X-13} -100V-126Q${X-13} -136 ${X-6} -138V-150H${X+6}V-138Q${X+13} -136 ${X+13} -126V-100Z`,i?'#f0d9a6':'#cfe9f6',`stroke="${GL}" stroke-width="2.4"`)+R(X-8,-156,16,8,2,g.lin(lt(L.a,.3),dk(L.a,.3),0))}).join('');
  if(+p.plot===0)return s;
  /* linear solvent strength: log k = log kw - S*phi */
  const n=round(p.comp),phi=p.org/100,t0=1.5/p.flow,P0=[];for(let i=0;i<n;i++){const lk=2+i*p.sel/100*.62;const k=10**(lk-3.6*phi);const tr=t0*(1+k);P0.push([tr,tr/sqrt(p.plates),[1,.7,.85,.6,.9,.5][i]])}
  const tm=max(P0[n-1][0]+4*P0[n-1][1],t0*2)*1.08,x0=-70,W=324,y0=128,h=190,X=t=>x0+t/tm*W,F=t=>P0.reduce((a,q)=>a+q[2]*(P0[0][1]/q[1])**.55*exp(-(((t-q[0])/q[1])**2)/2),0),pk=max(...P0.map(q=>F(q[0]))),Y=v=>y0-v/pk*h*.84;
  const ts=[];for(let t=0;t<=tm;t+=tm/130)ts.push(t);P0.forEach(q=>[-3,-2,-1.4,-.9,-.45,0,.45,.9,1.4,2,3].forEach(k=>ts.push(q[0]+k*q[1])));ts.sort((a,b)=>a-b);const Q=ts.filter(t=>t>=0&&t<=tm).map(t=>[X(t),Y(F(t)+.02*exp(-(((t-t0)/(t0*.02))**2)))]);
  P0.forEach((q,i)=>{const A=(q[2]*(P0[0][1]/q[1])**.55);s+=P(L2(fnp(t=>[X(t),Y(A*exp(-(((t-q[0])/q[1])**2)/2))],q[0]-3*q[1],q[0]+3*q[1],24))+'Z',cc[i],'opacity=".45"')});
  s+=S(L2(Q),L.ink,2.6)+axes(L,x0,y0,W,h,'','')+T(x0+W/2,y0+44,'Time (min)',18,L.ink)+T(x0+10,y0-h-4,'Absorbance',18,L.ink,'start');
  const stp=[.5,1,2,5,10,20,50,100,200].find(v=>tm/v<=6)||500;for(let t=stp;t<tm*.98;t+=stp)s+=S(`M${f(X(t))} ${y0}v5`,L.ink,2)+T(X(t),y0+22,+t.toFixed(1),18,L.ink,'middle',400);
  if(n>1){const Rs=min(...P0.slice(1).map((q,i)=>(q[0]-P0[i][0])*2/(4*(q[1]+P0[i][1]))));s+=T(x0+W,y0-h-4,`Rₛ = ${Rs.toFixed(1)}`,20,Rs>=1.5?'#2fa06a':L.b,'end')}
  return s}});

def('xrd',{en:'X-ray diffraction pattern',g:'chem',n:'پراش پرتو ایکس',k:'پراش سنجی بلور براگ شبکه مکعبی صفحه X-ray diffraction XRD Bragg cubic lattice hkl Scherrer crystallite powder pattern',
 d:{lat:'fcc',a:3.61,lam:'Cu',size:25,peak:1,plot:1},par:[['lat','شبکه|Lattice',['sc:مکعبی ساده|Simple cubic','bcc:مرکزپر|Body-centred','fcc:وجوه‌مرکزپر|Face-centred','dia:الماسی|Diamond']],['a','ثابت شبکه (Å)|Lattice constant (Å)',2.5,8,.01],['lam','پرتو|Radiation',['Cu:Cu Kα 1.541 Å','Co:Co Kα 1.789 Å','Mo:Mo Kα 0.709 Å']],['size','اندازه‌ی بلورک (nm)|Crystallite size (nm)',2,100,1],['peak','قله‌ی انتخابی|Selected reflection',1,6,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){const lam={Cu:1.5406,Co:1.78897,Mo:.7093}[p.lam],HK=[];for(let h=0;h<8;h++)for(let k=0;k<=h;k++)for(let l=0;l<=k;l++){const N=h*h+k*k+l*l;if(!N)continue;const od=(h%2)+(k%2)+(l%2),al=od===0||od===3;if(p.lat==='bcc'&&(h+k+l)%2)continue;if((p.lat==='fcc'||p.lat==='dia')&&!al)continue;if(p.lat==='dia'&&od===0&&(h+k+l)%4)continue;const sn=lam/(2*p.a)*sqrt(N);if(sn>=.966)continue;
    const zz=[h,k,l],mu=(l===0?(k===0?6:h===k?12:24):h===k&&k===l?8:(h===k||k===l)?24:48),th=Math.asin(sn),lp=(1+cos(2*th)**2)/(sin(th)**2*cos(th));HK.push({n:`${h}${k}${l}`,t:2*th*180/PI,I:mu*lp*exp(-3.2*(sn/lam)**2)*(p.lat==='dia'&&od===3?.5:1),th})}
  HK.sort((a,b)=>a.t-b.t);const U=[];HK.forEach(q=>{const u=U.find(v=>abs(v.t-q.t)<.01);if(u)u.I+=q.I;else U.push(q)});const x0=-190,W=400,y0=176,h=150,tmax=min(150,max(90,U.length?0:90)),X=t=>x0+t/tmax*W;let s='';
  const V=U.filter(q=>q.t<tmax),sel=V[min(V.length,round(p.peak))-1];
  /* goniometer */
  const cx=0,cy=-60,Rg=118,t2=sel?sel.t:40,th=t2/2*PI/180,src=[cx-cos(th)*Rg,cy-sin(th)*Rg],dt=[cx+cos(th)*Rg,cy-sin(th)*Rg];
  s+=S(`M${cx-Rg} ${cy}A${Rg} ${Rg} 0 0 1 ${cx+Rg} ${cy}`,'#9aa8b7',7)+S(`M${cx-Rg} ${cy-1.5}A${Rg} ${Rg} 0 0 1 ${cx+Rg} ${cy-1.5}`,'#e2e8ee',2.2)+S(`M${cx-Rg} ${cy}H${cx+Rg}`,L.ink,1.6,'stroke-dasharray="4 6" opacity=".5"');
  s+=P(`M${f(src[0])} ${f(src[1])}L${cx-7} ${cy}H${cx+7}Z`,L.b,'opacity=".28"')+P(`M${f(dt[0])} ${f(dt[1])}L${cx-7} ${cy}H${cx+7}Z`,L.a,'opacity=".28"')+S(L2([src,[cx,cy]]),L.b,3)+S(L2([[cx,cy],dt]),L.a,3);
  s+=G(cx,cy,0,R(-34,2,68,9,2,g.lin('#eef2f6','#8b9aaa'))+R(-20,-3,40,6,1,g.lin(lt(L.d,.3),dk(L.d,.3)))+P('M-14 11H14L20 40H-20Z',g.lin('#aab7c5','#5c6a7b',0)));
  s+=G(src[0],src[1],th*57.3,R(-46,-15,48,30,5,g.lin('#8492a3',DARK))+R(0,-8,8,16,2,L.b)+S('M-40 -10H-6','#fff',2.4,'opacity=".5"'))+G(dt[0],dt[1],-th*57.3,R(-6,-13,42,26,5,g.lin(lt(L.a,.3),dk(L.a,.4)))+R(-10,-9,6,18,2,'#e6eef5'));
  const ar=42;s+=S(`M${cx-ar} ${cy}A${ar} ${ar} 0 0 1 ${f(cx-cos(th)*ar)} ${f(cy-sin(th)*ar)}M${cx+ar} ${cy}A${ar} ${ar} 0 0 0 ${f(cx+cos(th)*ar)} ${f(cy-sin(th)*ar)}`,L.ink,2)+T(cx-ar-22,cy+22,'θ',20,L.ink)+T(cx+ar+22,cy+22,'θ',20,L.ink);
  if(sel){const d=lam/(2*sin(th));s+=T(0,cy+66,`2 × ${d.toFixed(3)} Å × sin ${(t2/2).toFixed(1)}° = ${lam.toFixed(3)} Å`,18,L.ink)}
  if(+p.plot===0)return s;
  /* pattern: Scherrer width */
  const mI=max(1e-9,...V.map(q=>q.I)),sgv=q=>max(.22,(.9*lam/(p.size*10*cos(q.th))*180/PI)/2.355),ts=[];for(let t=8;t<=tmax;t+=.8)ts.push(t);V.forEach(q=>{const w=sgv(q);[-3,-2,-1.3,-.8,-.4,0,.4,.8,1.3,2,3].forEach(k=>ts.push(q.t+k*w))});ts.sort((a,b)=>a-b);
  const F=t=>V.reduce((a,q)=>{const w=sgv(q);return a+q.I/mI*(.25/w)**.35*exp(-(((t-q.t)/w)**2)/2)},0),pk=max(1e-9,...V.map(q=>F(q.t))),Y=v=>y0-v/pk*h*.74-3,Q=ts.filter(t=>t>=8&&t<=tmax).map(t=>[X(t),Y(F(t)+.035*exp(-t/30))]);
  if(sel)s+=R(X(sel.t)-7,y0-h+6,14,h-6,4,L.c,'opacity=".35"');s+=P(L2(Q)+`L${f(X(tmax))} ${y0}L${f(X(8))} ${y0}Z`,L.a,'opacity=".2"')+S(L2(Q),L.a,2.8)+axes(L,x0,y0,W,h,'','');
  for(let t=20;X(t)<x0+W-64;t+=20)s+=S(`M${f(X(t))} ${y0}v5`,L.ink,2)+T(X(t),y0+23,t,18,L.ink,'middle',400);s+=T(x0+W+4,y0+23,'2θ (°)',18,L.ink,'end');
  let last=-99;V.forEach(q=>{const x=X(q.t),y=Y(F(q.t))-9;if(x-last<31&&q!==sel)return;if(V.some(v=>v!==q&&abs(X(v.t)-x)<20&&Y(F(v.t))<y+6))return;last=x;s+=T(x,y,q.n,18,q===sel?L.b:L.ink)});
  return s}});

def('titration',{en:'Titration and pH curve',g:'chem',n:'تیتراسیون و منحنی pH',k:'تیتر سنجش حجمی بورت اسید باز نقطه هم‌ارزی بافر titration burette acid base equivalence point buffer pKa indicator pH',
 d:{pka:4.8,ca:.1,cb:.1,va:25,vb:24,plot:1},par:[['pka','pKa اسید (زیر ۰: قوی)|Acid pKa (below 0 = strong)',-3,10,.1],['ca','غلظت اسید (M)|Acid (M)',.01,.5,.01],['cb','غلظت باز (M)|Base (M)',.01,.5,.01],['va','حجم اسید (mL)|Acid volume (mL)',10,50,1],['vb','باز افزوده (mL)|Base added (mL)',0,60,.5],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){const Ka=10**-p.pka,VB=pH=>{const H=10**-pH,D=H-1e-14/H,al=Ka/(Ka+H);return p.va*(p.ca*al-D)/(p.cb+D)},pHof=v=>{let a=0,b=14;for(let i=0;i<40;i++){const m=(a+b)/2;VB(m)<v&&p.cb+10**-m-10**(m-14)>0?a=m:b=m}return(a+b)/2};
  const ve=p.va*p.ca/p.cb,vm=max(20,min(120,ve*1.9)),vb=min(p.vb,vm),ph=pHof(vb),pe=pHof(ve),pk=clamp((ph-8)/1.7),fc=mix('#eef6fa','#ec4f9c',pk*.85);let s='';
  const cx=-166;s+=tube(`M${cx-58} 152V-168`,8,'#8b9aa8')+R(cx-76,148,150,12,5,g.lin('#5d6b7a','#39444f'))+tube(`M${cx-58} -98H${cx-12}`,7,'#8b9aa8');
  const lv=-152+min(1,vb/60)*150;s+=R(cx-9,-166,18,186,2,'#e4f3fa',`opacity=".6"`)+R(cx-8,lv,16,20-lv,0,g.lin('#d8ecf7','#a9d3ea',0))+E(cx,lv,8,2.4,'#f5fbfe')+S(`M${cx-9} -168V18L${cx-3} 32V52M${cx+9} -168V18L${cx+3} 32V52`,GL,2.6)+P(`M${cx-8} 19H${cx+8}L${cx+3} 32V52H${cx-3}V32Z`,'#a9d3ea','opacity=".8"');
  for(let i=0;i<=14;i++)s+=S(`M${cx+8} ${-156+i*12}h-${i%5?5:10}`,'#5f7d90',1.6);s+=R(cx-16,24,32,10,4,g.lin('#f6f8fa','#a5b5c4'))+R(cx+12,22,22,14,4,g.sph(L.b))+R(cx-15,-104,30,14,4,g.lin('#aab7c4','#5c6a7b'));
  s+=S(`M${cx-6} -160V14`,'#fff',2.6,'opacity=".8"')+E(cx,132,60,9,'#eef2f6')+R(cx-60,132,120,12,4,g.lin('#dfe6ec','#93a3b3'))+E(cx,132,60,8,'#f7f9fb')+erl(g,cx,100,1.72,fc,'e');
  s+=`<g><animateMotion path="M${cx} 56V92" dur="1.1s" begin="-.4s" repeatCount="indefinite"/>${P('M0 -5C2 -2 3.4 0 3.4 2A3.4 3.4 0 0 1 -3.4 2C-3.4 0 -2 -2 0 -5Z','#8cc6e6')}</g>`;
  if(+p.plot===0)return s;
  const x0=-44,y0=120,w=280,h=250,X=v=>x0+v/vm*w,Y=q=>y0-q/14*h*.96,Q=[];for(let q=.2;q<13.9;q+=.1){const v=VB(q);if(v>=0&&v<=vm&&p.cb+10**-q-10**(q-14)>0)Q.push([X(v),Y(q)])}
  s+=R(x0,Y(10),w,Y(8)-Y(10),0,'#ec4f9c','opacity=".16"')+[2,4,6,8,10,12].map(q=>S(`M${x0-5} ${f(Y(q))}h5`,L.ink,2)+T(x0-9,Y(q)+6,q,18,L.ink,'end',400)).join('');Q.sort((a,b)=>a[0]-b[0]);if(Q.length)Q.unshift([x0,Y(pHof(0))]);
  s+=S(L2(Q),L.a,5)+axes(L,x0,y0,w,h,'','pH')+T(x0+w/2+8,y0+46,'Base added (mL)',18,L.ink);const st=[5,10,20,50].find(v=>vm/v<=6)||50;for(let v=st;v<=vm;v+=st)s+=S(`M${f(X(v))} ${y0}v5`,L.ink,2)+T(X(v),y0+23,v,18,L.ink,'middle',400);
  if(ve<=vm)s+=S(`M${f(X(ve))} ${y0}V${f(Y(pe))}`,L.d,2,'stroke-dasharray="4 5"')+ball(g,X(ve),Y(pe),6.5,L.d)+T(X(ve)+13,Y(pe)+22,`pH ${pe.toFixed(1)}`,18,L.d,'start');
  if(p.pka>1&&ve/2<vm)s+=C(X(ve/2),Y(pHof(ve/2)),5,'none',`stroke="${L.ink}" stroke-width="2.4"`)+T(X(ve/2),Y(pHof(ve/2))+26,'pKₐ',18,L.ink);
  return s+ball(g,X(vb),Y(ph),8.5,L.b)+T(x0+w,y0-h-2,`pH = ${ph.toFixed(2)}`,20,L.b,'end')}});

const cflask=(g,x,y,s,c,conf,r)=>{const d='M-34 0L-34 -14Q-34 -20 -28 -20H14L30 -30H40V-19H36L30 -12V0Z';let q=G(0,0,0,P(d,'#dff0f8','opacity=".85"')+P('M-32 0V-9H28L29 0Z',g.lin(lt(c,.2),c))+S(d+'Z',GL,2)+R(38,-32,13,15,3,g.lin(lt('#e2503d',.2),dk('#e2503d',.25))));let k='';for(let i=0;i<conf*.13;i++)k+=E(-29+i*4.4,-1.6,2.4,1.5,'#7a4fa0');return G(x,y,0,q+k,s)};
def('incubator',{en:'CO₂ incubator',g:'bio',n:'انکوباتور CO₂',k:'کشت سلول گرمخانه فلاسک دما incubator cell culture flask temperature humidity confluence',
 d:{temp:37,co2:5,fl:6,conf:60,open:80},par:[['temp','دما (°C)|Temperature (°C)',20,45,.5],['co2','CO₂ (%)|CO₂ (%)',0,20,.5],['fl','فلاسک کشت|Culture flasks',0,9,1],['conf','تراکم یاخته|Confluence',0,100,1],['open','باز بودن در|Door opening',0,100,1]],
 draw(p,g,L){let s=shad(12,152,128,11);const w=196,x=-98,c='#cfd9e3';s+=[-80,68].map(k=>R(k,136,16,14,3,DARK)).join('')+bx(g,x,-150,w,290,26,c)+R(x+12,-106,w-24,232,8,dk(c,.35))+R(x+18,-100,w-36,220,5,g.lin('#eef3f7','#aebccb'));
  s+=lcd(x+14,-141,100,26,`${(+p.temp).toFixed(1)} °C`,abs(p.temp-37)<=1?'#6ff0b0':'#ffb05c')+lcd(x+118,-141,66,26,`${+p.co2}%`,'#8fd0ff');
  const my=['#ef8b8f','#e9a04f'][p.conf>85?1:0];let k=0;for(let j=0;j<3;j++){const y=-30+j*62;s+=R(x+20,y+1,w-40,5,1,g.lin('#f7fafc','#7f90a1'));for(let i=0;i<3;i++)if(k++<p.fl)s+=cflask(g,x+48+i*49,y,.62,my,p.conf)}
  for(let i=0;i<10;i++)s+=S(`M${x+30+i*15} ${95+26-6}v3`,'#8293a4',2);
  s+=E(-8,115,46,5,'#a9d3ea');
  /* glass door swinging out on the left hinge: projected width shrinks, near edge grows */
  const o=p.open/100*2.4,dp=sin(o)*34,X0=x+12;if(p.open<2)s+=R(X0,-106,w-24,232,8,'#d8effa','opacity=".28"')+R(X0,-106,w-24,232,8,'none',`stroke="${dk(c,.1)}" stroke-width="9"`)+S(`M${X0+24} 60L${X0+110} -90M${X0+48} 74L${X0+140} -86`,'#fff',6,'opacity=".35"')+R(X0+w-46,-14,8,44,4,g.lin('#8492a3',DARK,0));
  else{const e=X0+(w-24)*cos(o),D=[[X0,-106],[e,-106-dp*.4],[e,126+dp],[X0,126]];s+=poly(D,`fill="#d8effa" opacity=".45"`)+poly(D,`fill="none" stroke="${dk(c,.12)}" stroke-width="8" stroke-linejoin="round"`)+S(`M${f(lerp(X0,e,.7))} 40L${f(lerp(X0,e,.35))} -70`,'#fff',5,'opacity=".5"')+R(e-2,-10,7,44,3,g.lin('#8492a3',DARK,0))}
  return s}});

def('bioreactor',{en:'Bioreactor with growth curve',g:'bio',n:'بیوراکتور و منحنی رشد',k:'فرمانتور تخمیر رشد زیست‌توده همزن هوادهی bioreactor fermenter growth curve biomass substrate Monod batch culture stirred tank',
 d:{t:9,mu:.55,s0:20,rpm:400,air:50,plot:1},par:[['t','زمان (ساعت)|Time (h)',0,24,.5],['mu','بیشینه نرخ رشد (1/h)|Max growth rate (1/h)',.1,1.2,.05],['s0','سوبسترای آغازی (g/L)|Initial substrate (g/L)',2,40,1],['rpm','همزن (rpm)|Stirrer (rpm)',0,1000,50],['air','هوادهی|Aeration',0,100,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){const r=rng(12),Yx=.5,Ks=.5,TR=[];let X=.1,Z=p.s0;for(let i=0;i<=480;i++){TR.push([i*.05,X,Z]);const m=p.mu*Z/(Ks+Z)*(p.air>3?1:.25)*X*.05;const dx=min(m,Z*Yx);X+=dx;Z=max(0,Z-dx/Yx)}const now=TR[round(p.t/.05)],mxX=max(...TR.map(q=>q[1])),den=now[1]/22;let s=shad(-150,152,92,10);
  const cx=-150,w=66,top=-70,bot=132,d=`M${cx-w} ${top}V${bot-34}Q${cx-w} ${bot} ${cx-w+38} ${bot}H${cx+w-38}Q${cx+w} ${bot} ${cx+w} ${bot-34}V${top}Z`,lq=mix('#f2e6b4','#b98a3a',clamp(den*1.3)),y=-36;
  s+=R(cx-74,132,148,16,5,g.lin('#7d8b9a',DARK));
  let q=R(cx-w,y,w*2,190,0,g.lin(lt(lq,.18),dk(lq,.12)));const nb=round(p.air*.45);for(let i=0;i<nb;i++){const x=cx+(r()-.5)*100,z=1.8+r()*3.4;q+=`<g><animateMotion path="M${f(cx+(x-cx)*.4)} 112Q${f(x)} 60 ${f(x)} ${y+3}" dur="${f(1.6+r()*1.8)}s" begin="-${f(r()*3)}s" repeatCount="indefinite"/>${C(0,0,z,'#ffffff','opacity=".6"')}</g>`}
  for(let i=0;i<clamp(now[1]*7,2,120);i++)q+=E(cx+(r()-.5)*124,lerp(y+8,124,r()),2.6,1.6,dk(lq,.45),`opacity=".7" transform="rotate(${floor(r()*90)} ${cx} 40)"`);
  s+=P(d,'#e4f3fa','opacity=".6"')+`<g clip-path="${g.clip('v',`<path d="${d}"/>`)}">${q}</g>`+E(cx,y,w-2,7,lt(lq,.45));
  const bl=(yy)=>`<g transform="translate(${cx} ${yy})"><g>${p.rpm?`<animateTransform attributeName="transform" type="scale" values="1 1;.15 1;1 1" dur="${f(clamp(300/p.rpm,.3,3))}s" begin="-.02s" repeatCount="indefinite"/>`:''}${R(-32,-3,64,6,2,g.lin('#f2f5f8','#7f8f9f'))}${[-32,-14,6,22].map(k=>R(k,-11,10,22,2,g.lin('#eef2f6','#7f8f9f',0))).join('')}</g></g>`;
  s+=R(cx-3.5,-92,7,196,2,g.lin('#f6f8fa','#7c8c9c',0))+bl(24)+bl(82)+S(`M${cx-50} -92V112H${cx+26}`,'#8696a6',5)+S(`M${cx-50} -92V112H${cx+26}`,'#d6dee6',1.8)+[0,1,2,3].map(i=>C(cx-22+i*14,112,2,DARK)).join('')+R(cx+36,-92,9,120,3,g.lin(lt(L.b,.3),dk(L.b,.3),0))+R(cx+36,16,9,14,3,'#e9f3f8');
  s+=S(`M${cx-w} ${top}V${bot-34}Q${cx-w} ${bot} ${cx-w+38} ${bot}H${cx+w-38}Q${cx+w} ${bot} ${cx+w} ${bot-34}V${top}`,GL,3.6)+S(`M${cx-w+10} ${top+12}V${bot-40}`,'#fff',6,'opacity=".6"');
  s+=R(cx-78,-88,156,18,4,g.lin('#f4f7fa','#8797a8'))+[-66,-44,44,66].map(k=>R(cx+k-4,-94,8,8,2,DARK)).join('')+R(cx-24,-142,48,50,6,g.lin(lt(L.a,.3),dk(L.a,.35),0))+[0,1,2,3].map(i=>R(cx-24,-136+i*10,48,3,0,dk(L.a,.35),'opacity=".5"')).join('')+tube(`M${cx+56} -90V-122Q${cx+56} -132 ${cx+66} -132H${cx+88}`,6,'#aab7c5')+tube(`M${cx-50} -90V-114H${cx-88}`,6,'#aab7c5')+S(`M${cx-100} -114h16m-6 -6l7 6l-7 6`,L.d,3.6);
  if(+p.plot===0)return s;
  const x0=-20,y0=112,W=236,h=206,XX=t=>x0+t/24*W,YY=v=>y0-v/max(p.s0,mxX)*h*.9;s+=axes(L,x0,y0,W,h,'','g/L')+T(x0+W/2,y0+44,'Time (h)',18,L.ink)+[6,12,18,24].map(t=>S(`M${XX(t)} ${y0}v5`,L.ink,2)+T(XX(t),y0+23,t,18,L.ink,'middle',400)).join('');
  const cv=(i,c)=>S(L2(TR.filter((_,k)=>k%6===0).map(t=>[XX(t[0]),YY(t[i])])),c,4.6);s+=cv(2,L.d)+cv(1,L.a)+S(`M${f(XX(p.t))} ${y0}V${y0-h+22}`,L.ink,1.6,'stroke-dasharray="4 5" opacity=".6"')+ball(g,XX(p.t),YY(now[1]),7,L.a)+ball(g,XX(p.t),YY(now[2]),7,L.d);
  return s+T(x0+W,y0-h-20,`Biomass ${now[1].toFixed(1)}`,18,L.a,'end')+T(x0+W,y0-h+2,`Substrate ${now[2].toFixed(1)}`,18,L.d,'end')}});

def('fumehood',{en:'Fume hood',g:'chem',n:'هود شیمیایی',k:'هود آزمایشگاه تهویه ایمنی بخار fume hood ventilation face velocity sash safety exhaust airflow laboratory',
 d:{sash:45,flow:900,vap:60,col:''},par:[['sash','باز بودن شیشه (cm)|Sash opening (cm)',5,75,1],['flow','جریان هوا (m³/h)|Air flow (m³/h)',200,2500,50],['vap','بخار|Vapour',0,100,1],['col','رنگ محلول|Solution colour','color']],
 draw(p,g,L){const c=p.col||L.b,v=p.flow/3600/(1.2*p.sash/100),ok=v>=.4&&v<=.6;let s=shad(12,156,166,11);const x=-150,w=300,C0='#cdd8e2';
  s+=R(-30,-196,60,46,0,g.lin('#e6ecf2','#8998a8',0))+S('M-30 -180H30M-30 -164H30','#7c8c9c',2)+bx(g,x,-150,w,300,24,C0)+R(x+14,-104,w-28,186,4,'#23303d')+poly([[x+14,-104],[x+w-14,-104],[x+w-48,-86],[x+48,-86]],'fill="#3d4c5b"')+poly([[x+14,82],[x+w-14,82],[x+w-48,56],[x+48,56]],'fill="#aab8c5"')+R(x+48,-86,w-96,142,0,g.lin('#dfe8ef','#b7c6d3'))+[0,1,2].map(i=>R(x+60,-72+i*52,w-120,4,2,'#71808f')).join('');
  s+=R(x+36,50,w-72,8,2,'#8494a4')+erl(g,-54,34,1.15,c,'e1')+R(20,18,46,36,5,g.lin('#8593a3',DARK))+R(20,12,46,8,3,mix('#aebbc8','#ff8a4d',.5))+P('M26 12V-14H60V12Z','#e4f3fa',`opacity=".7" stroke="${GL}" stroke-width="2.4"`)+R(28,-4,30,15,1,g.lin(lt(L.a,.3),L.a));
  const nv=round(p.vap/11);for(let i=0;i<nv;i++)s+=`<g><animateMotion path="M${-54+(i%3)*3} -8C${-50+i*5} -40 ${-20+i*4} -56 0 -84" dur="3s" begin="-${f(i*3/nv+.2)}s" repeatCount="indefinite"/>${C(0,0,5+i%3*2,mix(c,'#ffffff',.55),'opacity=".5"')}</g>`;
  /* sash: opening measured from the work surface */
  const op=p.sash/75*150,ys=82-op;s+=R(x+14,-104,w-28,max(6,ys+104),0,'#cfeaf6','opacity=".33"')+S(`M${x+50} ${f(min(ys-10,-30))}L${x+92} -98M${x+76} ${f(min(ys-10,-26))}L${x+122} -98`,'#fff',5,'opacity=".4"')+R(x+10,ys-5,w-20,10,3,g.lin('#f2f5f8','#7d8d9d'))+R(-26,ys-3,52,6,3,DARK);
  const na=5,al=clamp(16+v*46,14,72);for(let i=0;i<na;i++){const X=x+46+i*(w-92)/(na-1),y1=min(108,82-op*.25+30);s+=arr(X,122,X+(i-2)*-4,122-al*.9,ok?L.d:L.b,4.4,10)}
  s+=arr(0,-160,0,-190-al*.25,L.ink,4.4,10);
  s+=R(x,128,w,22,2,g.lin(lt(C0,.1),dk(C0,.2)))+lcd(x+16,-141,104,28,`${v.toFixed(2)} m/s`,ok?'#6ff0b0':'#ff9a7a')+C(x+136,-127,7,g.sph(ok?'#3fae5a':'#e2503d'))+S(`M${x+w-70} -127h50`,dk(C0,.3),5);
  return s}});

def('glovebox',{en:'Glove box',g:'chem',n:'گلاوباکس',k:'اتمسفر بی‌اثر آرگون نیتروژن دستکش باتری glove box inert atmosphere argon oxygen moisture ppm antechamber battery air-sensitive',
 d:{gas:'Ar',o2:.5,h2o:.5,hands:1,item:'cell'},par:[['gas','گاز|Gas',['Ar','N₂']],['o2','O₂ (ppm)|O₂ (ppm)',0,50,.1],['h2o','H₂O (ppm)|H₂O (ppm)',0,50,.1],['hands','دستکش در کار|Gloves in use',0,1,1],['item','نمونه|Work item',['cell:باتری سکه‌ای|Coin cell','flask:ارلن|Flask','powder:پودر|Powder']]],
 draw(p,g,L){const bad=p.o2>1||p.h2o>1,C0='#cbd5df';let s=shad(20,152,210,12);s+=[-150,110].map(x=>tube(`M${x} 92V146`,12,'#7d8c9b')).join('')+R(-172,140,320,10,4,g.lin('#6b7a8a','#39444f'));
  /* antechamber */
  s+=R(150,-22,90,66,12,g.tube('#b9c5d1'))+R(228,-32,18,86,6,g.lin('#e9eef3','#7e8e9e',0))+C(251,11,10,g.sph('#4d5b6b'))+S('M251 -8V30M232 11H270','#7a8998',4);
  s+=bx(g,-170,-66,320,164,30,C0);const d='M-154 -56H134L122 34H-142Z';s+=P(d,g.lin('#eef6fa','#b4cad8'),`stroke="${dk(C0,.3)}" stroke-width="5" stroke-linejoin="round"`);let q=R(-150,14,280,30,0,g.lin('#c5d1dc','#93a4b4'));
  if(p.item==='cell')q+=[[-26,12],[4,10],[30,13]].map(([x,y],i)=>E(x,y+4,13,5,'#7f8f9f')+E(x,y,13,5,g.lin('#ffffff','#a5b3c0'))+(i===1?T(x,y+3,'+',18,'#6b7a89'):'')).join('');
  if(p.item==='flask')q+=erl(g,0,-4,1.05,L.b,'e');if(p.item==='powder')q+=E(0,14,34,8,'#eef3f7',`stroke="${GL}" stroke-width="2"`)+P('M-22 12Q-6 -14 2 -10Q12 -8 22 12Q0 18 -22 12Z',g.lin(lt(L.d,.3),dk(L.d,.25)));
  q+=R(-140,-50,50,40,3,'#8fa1b2')+[0,1].map(i=>R(-136+i*23,-36,18,26,3,g.lin(lt([L.a,L.c][i],.35),[L.a,L.c][i],0))+R(-136+i*23,-41,18,7,2,'#e9eef3')).join('');
  s+=`<g clip-path="${g.clip('w',`<path d="${d}"/>`)}">${q}</g>`+S('M-128 24L-104 -48M-108 26L-80 -48','#fff',6,'opacity=".45"');
  if(p.hands)[[-1,-84],[1,64]].forEach(([k,x])=>{s+=`<g clip-path="${g.clip('w',`<path d="M-154 -56H134L122 60H-142Z"/>`)}">${tube(`M${x} 66C${x-k*4} 40 ${x-k*16} 26 ${x-k*34} 12`,27,'#39434f')}${G(x-k*42,8,k<0?20:-20,`<g transform="scale(${-k} 1)">${[[-15,-9,-28],[-18,-2,-8],[-16,5,10]].map(v=>G(v[0],v[1],v[2],R(-13,-4,20,8,4,g.lin('#5a6675','#2b3440')))).join('')}${E(0,0,14,12,g.sph('#46525f'))}${G(0,-11,-50,R(-16,-4,18,8,4,'#4b5764'))}</g>`)}</g>`});
  [-84,64].forEach(x=>s+=C(x,66,31,g.lin('#f4f7fa','#7d8d9d'))+C(x,66,25,p.hands?'#222b36':'#39444f')+(p.hands?tube(`M${x} 82V60`,38,L.a):C(x,66,21,g.sph('#39434f'))+S(`M${x-12} 58q12 10 24 0M${x-14} 68q14 10 28 0`,'#5a6675',2.6))+C(x,66,28,'none','stroke="#a9b6c3" stroke-width="5"')+C(x,66,31,'none','stroke="#ffffff" stroke-width="1.6" opacity=".7"'));
  if(p.hands)[-84,64].forEach(x=>s+=P(`M${x-22} 74C${x-24} 100 ${x-28} 128 ${x-34} 150H${x+34}C${x+28} 128 ${x+24} 100 ${x+22} 74Q${x} 90 ${x-22} 74Z`,g.lin(lt(L.a,.25),dk(L.a,.3),0)));
  s+=lcd(-150,-124,104,28,`O₂ ${(+p.o2).toFixed(1)}`,p.o2>1?'#ff9a7a':'#6ff0b0')+lcd(-38,-124,112,28,`H₂O ${(+p.h2o).toFixed(1)}`,p.h2o>1?'#ff9a7a':'#6ff0b0')+T(80,-104,'ppm',18,L.ink,'start')+R(-156,-96,236,16,3,g.lin('#8d9bab','#55636f'));
  s+=tube('M190 -26V-88',9,'#8b9aa8')+R(166,-150,48,66,14,g.lin(lt(L.d,.3),dk(L.d,.35),0))+T(190,-110,p.gas,20,'#fff')+S('M174 -138V-96','#fff',4,'opacity=".5"');return s}});

def('balance',{en:'Analytical balance',g:'chem',n:'ترازوی آزمایشگاهی',k:'وزن توزین جرم دقت پودر analytical balance weighing mass powder precision tare draft shield',
 d:{mass:5.2,res:'4',boat:1,door:0,col:''},par:[['mass','جرم (g)|Mass (g)',0,200,.1],['res','دقت|Readability',['1:0.1 g','2:0.01 g','3:1 mg','4:0.1 mg']],['boat','ظرف توزین|Weighing dish',0,1,1],['door','باز بودن محفظه|Shield opening',0,100,1],['col','رنگ نمونه|Sample colour','color']],
 draw(p,g,L){const c=p.col||L.b,C0='#d5dee7',r=rng(5);let s=shad(10,122,140,11);
  s+=poly([[-86,-140],[98,-140],[98,40],[-86,40]],'fill="#dcf0f9" opacity=".4"')+R(-86,-146,184,9,2,g.lin('#f0f4f7','#8d9cab'));
  s+=P('M-118 60L-98 30H102L122 60V104Q122 116 108 116H-104Q-118 116 -118 104Z',g.lin(lt(C0,.5),dk(C0,.24)))+P('M-118 60L-98 30H102L122 60Z',lt(C0,.65))+lcd(-88,70,130,34,`${(+p.mass).toFixed(+p.res)} g`,'#6ff0b0',20)+R(56,76,26,20,5,g.lin(lt(L.a,.3),dk(L.a,.2)))+R(88,76,22,20,5,g.lin('#f4f7f9','#a5b3c0'))+S('M64 86h10','#fff',3);
  const dr=p.door/100*70;s+=R(-5,20,18,22,3,g.lin('#f1f4f7','#7f8f9f',0))+E(4,20,54,10,'#8a99a9')+E(4,16,54,10,g.lin('#ffffff','#b7c4d0'))+E(4,15,42,7,'none','stroke="#93a2b1" stroke-width="1.4"');
  const V=p.mass,k=Math.cbrt(V)*(p.boat?7.4:8.2),hy=p.boat?6:15;if(p.boat)s+=P('M-38 2H46L36 16H-28Z','#f6fafc','opacity=".75" stroke="#a9bccb" stroke-width="1.8"')+E(4,2,42,5.5,'#ffffff',`stroke="#a9bccb" stroke-width="1.8" opacity=".8"`);
  if(V>0){const w=min(38,k*1.35+4),h=min(k*1.25+2,52);let q=P(`M${f(4-w)} ${hy}C${f(4-w*.55)} ${f(hy-h*.55)} ${f(4-w*.28)} ${f(hy-h)} 4 ${f(hy-h)}C${f(4+w*.3)} ${f(hy-h)} ${f(4+w*.55)} ${f(hy-h*.5)} ${f(4+w)} ${hy}Q4 ${hy+8} ${f(4-w)} ${hy}Z`,g.lin(lt(c,.35),dk(c,.25)));for(let i=0;i<w*1.2;i++){const t=r()*2-1,u=r();q+=C(4+t*w*.8*(1-u*.7),hy-u*h*.8*(1-abs(t)*.6)+1,1.3,r()<.5?lt(c,.6):dk(c,.3))}s+=q}
  if(p.boat)s+=S('M-38 2A42 5.5 0 0 0 46 2','#ffffff',2.4);
  s+=R(-86-0,-138,6,180,0,g.lin('#f4f7f9','#93a2b1',0))+R(92,-138,6,180,0,g.lin('#dfe6ec','#7c8b9a',0))+R(-80+dr,-137,172-dr,176,0,'#cfeaf6','opacity=".2"')+(dr>1?R(-80+dr,-137,4,176,0,'#9fb7c6'):'')+S(`M${f(-56+dr*.6)} 6L${f(-20+dr*.6)} -118M${f(-36+dr*.6)} 6L${f(4+dr*.6)} -118`,'#fff',5,'opacity=".5"')+R(-86,-146,184,9,2,g.lin('#f0f4f7','#8d9cab'))+R(-96,34,204,7,3,g.lin('#eef2f5','#8f9eac'));
  if(p.door>50&&p.res==='4')s+=S('M-112 -60q14 -10 28 0t28 0M-112 -40q14 -10 28 0t28 0',L.d,3,'opacity=".7"');return s}});

/* approximate sRGB of a wavelength in nm */
const wl=n=>{let r=0,g=0,b=0;if(n<440){r=(440-n)/60;b=1}else if(n<490){g=(n-440)/50;b=1}else if(n<510){g=1;b=(510-n)/20}else if(n<580){r=(n-510)/70;g=1}else if(n<645){r=1;g=(645-n)/65}else r=1;const k=n<420?.35+.65*(n-380)/40:n>700?.35+.65*(780-n)/80:1,h=v=>round(255*(clamp(v)*clamp(k,.3,1))**.8).toString(16).padStart(2,'0');return'#'+h(r)+h(g)+h(b)};
def('spectro',{en:'Spectrophotometer and absorption spectrum',g:'chem',n:'اسپکتروفوتومتر و طیف جذب',k:'طیف‌سنجی جذب بیر لامبرت غلظت کووت UV-Vis spectrophotometer absorbance Beer-Lambert cuvette concentration wavelength monochromator',
 d:{lmax:540,eps:12000,conc:60,path:1,set:540,plot:1},par:[['lmax','بیشینه‌ی جذب (nm)|Absorption maximum (nm)',400,700,1],['eps','ε (M⁻¹cm⁻¹)|ε (M⁻¹cm⁻¹)',500,50000,500],['conc','غلظت (µM)|Concentration (µM)',0,200,1],['path','طول مسیر (cm)|Path length (cm)',.1,2,.1],['set','طول موج دستگاه (nm)|Set wavelength (nm)',400,700,1],['plot','نمودار|Plot',0,1,1]],
 draw(p,g,L){const A=l=>p.eps*p.conc*1e-6*p.path*(exp(-(((l-p.lmax)/34)**2)/2)+.28*exp(-(((l-p.lmax+75)/30)**2)/2)),a=A(p.set),Tr=10**-a,bc=wl(p.set);let R3=[0,0,0],n=0;for(let l=410;l<=690;l+=10){const h=SF.hx(wl(l)),t=10**-A(l);h.forEach((v,i)=>R3[i]+=v*t);n++}let nr=[0,0,0];for(let l=410;l<=690;l+=10)SF.hx(wl(l)).forEach((v,i)=>nr[i]+=v);const sc='#'+R3.map((v,i)=>round(clamp(v/nr[i])*235+18).toString(16).padStart(2,'0')).join('');let s='';const cy=-96;
  s+=P(`M-282 ${cy+38}H250V${cy+52}H-282Z`,g.lin('#8d9bab',DARK))+C(-252,cy,36,'#fff2b0','opacity=".35"')+C(-252,cy,22,g.sph('#ffd84f'))+R(-262,cy+20,20,20,3,g.lin('#aab7c4','#5c6a7b',0))+P(`M-252 ${cy-8}L-196 ${cy-5}V${cy+5}L-252 ${cy+8}Z`,'#fff7d0','opacity=".9"');
  s+=R(-206,cy-20,7,58,2,DARK)+R(-206,cy-4,7,8,0,'#fff7d0')+R(-200,cy-3,40,6,0,'#fff7d0');s+=poly([[-160,cy+20],[-134,cy-28],[-108,cy+20]],`fill="#dff2fb" stroke="${GL}" stroke-width="3" stroke-linejoin="round" opacity=".95"`)+R(-152,cy+20,36,18,2,g.lin('#aab7c4','#5c6a7b',0));
  [[440,14],[480,9],[520,3],[570,-3],[610,-8],[660,-13]].forEach(([l,o])=>s+=P(`M-126 ${cy+2}L-62 ${cy+o*1.9-2.6}V${cy+o*1.9+2.6}Z`,wl(l),'opacity=".8"'));
  s+=R(-62,cy-34,8,72,2,DARK)+R(-62,cy-4,8,8,0,bc)+R(-54,cy-4,52+8,8,0,bc,'opacity=".85"');const cw=clamp(14+p.path*18,16,52),X=18;
  s+=R(X-cw/2+0,cy-46,cw,84,3,'#e4f3fa',`opacity=".7"`)+R(X-cw/2+2,cy-28,cw-4,64,2,g.lin(lt(sc,.12),sc,0),'opacity=".92"')+P(`M${f(X-cw/2)} ${cy-4}H${f(X+cw/2)}V${f(cy+4*max(.12,Tr))}H${f(X+cw/2)}L${f(X-cw/2)} ${cy+4}Z`,lt(bc,.3),'opacity=".5"')+R(X-cw/2,cy-46,cw,84,3,'none',`stroke="${GL}" stroke-width="3"`)+S(`M${f(X-cw/2+6)} ${cy-40}V${cy+30}`,'#fff',3,'opacity=".7"');
  const bh=max(1,8*sqrt(Tr));s+=R(X+cw/2+1,cy-bh/2,110-cw/2,bh,0,bc,`opacity="${f(max(.15,.3+.6*Tr))}"`)+P(`M128 ${cy-20}H150Q166 ${cy-20} 166 ${cy}T150 ${cy+20}H128Z`,g.lin('#8492a3',DARK))+R(124,cy-14,6,28,2,'#cfe6f2')+R(138,cy+18,14,20,2,'#6b7a8a')+lcd(176,cy-20,84,36,`A ${a>4?'>4':a.toFixed(2)}`,'#6ff0b0',18)+S(`M166 ${cy}h10`,'#6b7a8a',4);
  if(+p.plot===0)return s;
  const x0=-206,y0=130,w=430,h=134,XX=l=>x0+(l-400)/300*w,am=max(.05,...fnp(l=>A(l),400,700,60)),st=[.05,.1,.2,.5,1,2,5,10,20].find(v=>am/v<=3)||50,YY=v=>y0-v/(am*1.12)*h*.95;
  const Q=fnp(l=>[XX(l),YY(A(l))],400,700,80);let bands='';for(let i=0;i<30;i++)bands+=R(XX(400+i*10),y0,w/30+.6,9,0,wl(405+i*10));
  for(let v=st;v<am*1.1;v+=st)s+=S(`M${x0-5} ${f(YY(v))}h5`,L.ink,2)+T(x0-9,YY(v)+6,+v.toFixed(2),18,L.ink,'end',400);
  s+=P(L2(Q)+`L${x0+w} ${y0}L${x0} ${y0}Z`,L.a,'opacity=".16"')+S(L2(Q),L.a,4.4)+axes(L,x0,y0,w,h,'','Absorbance')+bands+[400,500,600,700].map(l=>T(XX(l),y0+30,l,18,L.ink,'middle',400)).join('')+T(x0+w/2,y0+52,'Wavelength (nm)',18,L.ink);
  return s+S(`M${f(XX(p.set))} ${y0}V${f(YY(a))}`,L.b,2.4,'stroke-dasharray="4 5"')+ball(g,XX(p.set),YY(a),7.5,L.b)+T(x0+w,y0-h+2,`T = ${(Tr*100).toFixed(Tr<.1?1:0)}%`,20,L.b,'end')}});

def('organoid',{en:'Intestinal organoid',g:'bio',n:'ارگانوئید روده',k:'اندام‌واره سلول بنیادی کشت سه‌بعدی روده organoid intestinal crypt stem cell Lgr5 Paneth lumen 3D culture Matrigel',
 d:{buds:6,day:6,stem:50,lumen:55,gel:1},par:[['buds','جوانه‌ی کریپت|Crypt buds',0,9,1],['day','روز کشت|Culture day',1,10,.5],['stem','یاخته‌ی بنیادی|Stem cells',0,100,1],['lumen','لومن|Lumen',20,85,1],['gel','ماتریکس ژلی|Matrix dome',0,1,1]],
 draw(p,g,L){const r=rng(31),R0=30+p.day*4.2,n=round(p.buds),grow=clamp((p.day-1.5)/6),A=[],bl=[];for(let i=0;i<n;i++)bl.push([i/n*TAU+(r()-.5)*.35-.4,.7+r()*.5]);
  const rad=a=>{let v=R0;bl.forEach(([b,k])=>{let d=abs(((a-b+PI*3)%TAU)-PI);const w=min(.34,TAU/n*.3);v+=grow*k*(26+p.day*3.4)*exp(-((d/w)**4)*.9)});return v};
  let s='';if(p.gel)s+=P('M-190 128C-186 20 -120 -140 0 -142C120 -140 186 20 190 128Q0 158 -190 128Z',L.d,'opacity=".12"')+S('M-176 90C-164 0 -112 -112 -26 -128','#fff',5,'opacity=".5"')+Array.from({length:26},(_,i)=>{const a=r()*TAU,q=110+r()*50,x=cos(a)*q,y=sin(a)*q*.78;return S(`M${f(x)} ${f(y)}l${f((r()-.5)*36)} ${f((r()-.5)*24)}`,L.d,1.4,'opacity=".28"')}).join('');
  const N=360,O=[];for(let i=0;i<N;i++){const a=i/N*TAU,v=rad(a);O.push([cos(a)*v,sin(a)*v])}
  /* walk along the outline and place columnar cells of equal width */
  const th=clamp(22-p.lumen*.1,12,20),nrm=i=>{const a=O[(i+N-2)%N],b=O[(i+2)%N],l=hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]};let acc=0,cuts=[0];for(let i=1;i<=N;i++){acc+=hypot(O[i%N][0]-O[i-1][0],O[i%N][1]-O[i-1][1]);if(acc>=9.4&&i<N-1){cuts.push(i);acc=0}}
  const IN=O.map((q,i)=>{const m=nrm(i);return[q[0]-m[0]*th,q[1]-m[1]*th]}),ol='M'+O.map(q=>f(q[0])+' '+f(q[1])).join('L')+'Z';
  s+=`<g transform="translate(5 7)">${P(ol,'#10182a','opacity=".14"')}</g>`+P(ol,dk('#d98aa8',.25));const lm=mix('#fdf0f4','#f3d7e0',.4);s+=P('M'+IN.map(q=>f(q[0])+' '+f(q[1])).join('L')+'Z',lm);
  cuts.forEach((i,k)=>{const j=(cuts[k+1]??N)%N,a=O[i],b=O[j],c=IN[j],d=IN[i],m=[(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4],an=(i+((cuts[k+1]??N)))/2/N*TAU,tip=bl.some(([q,w])=>abs(((an-q+PI*3)%TAU)-PI)<.17)&&grow>.2,v=r(),kind=tip?(k%2?(v<p.stem/60?'st':'pa'):'pa'):v<p.stem/900?'st':v<.12?'go':'en';const cc={st:'#3fae5a',pa:'#e0952e',go:'#5fb3d4',en:'#e79ab4'}[kind];
   s+=P(rp([a,b,c,d],.82),g.lin(lt(cc,.28),dk(cc,.1)),`stroke="${dk(cc,.35)}" stroke-width=".9"`)+C(lerp(m[0],(a[0]+b[0])/2,.35),lerp(m[1],(a[1]+b[1])/2,.35),2.9,dk(cc,.5))});
  s+=S('M'+IN.map(q=>f(q[0])+' '+f(q[1])).join('L')+'Z',dk('#c9607f',.1),2);const nd=round(p.day*1.6);for(let i=0;i<nd;i++){const a=r()*TAU,q=sqrt(r())*R0*.5;s+=E(cos(a)*q,sin(a)*q,3.5+r()*2,2.6,'#c99aa8','opacity=".7"')}
  const y=p.gel?172:max(...O.map(q=>q[1]))+40;[['#3fae5a','Stem'],['#e0952e','Paneth'],['#e79ab4','Enterocyte']].forEach(([c,t],i)=>s+=lg(C([-150,-70,22][i],y-6,7,g.sph(c)))+T([-138,-58,34][i],y,t,18,L.ink,'start',400));return s}});

def('spheroid',{en:'Tumour spheroid with oxygen gradient',g:'bio',n:'اسفروئید توموری',k:'کره‌ی یاخته‌ای هیپوکسی نکروز اکسیژن سه‌بعدی spheroid hypoxia necrotic core oxygen diffusion proliferating 3D culture drug penetration',
 d:{r:330,o2:20,q:50,drug:0,lab:1},par:[['r','شعاع (µm)|Radius (µm)',60,600,5],['o2','اکسیژن محیط (%)|Oxygen outside (%)',1,21,1],['q','مصرف اکسیژن|Oxygen consumption',10,100,1],['drug','نفوذ دارو (µm)|Drug penetration (µm)',0,300,5],['lab','برچسب|Labels',0,1,1]],
 draw(p,g,L){/* zero-order consumption in a sphere: R²(1-3x²+2x³) = 6DC0/q gives the necrotic fraction x */
  const D=2e-9*1e12,C0=p.o2/21*.21,qv=p.q/50*.045,RL=sqrt(6*D*C0/qv),k=(RL/p.r)**2;let x=0;if(k<1){let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;1-3*m*m+2*m**3>k?a=m:b=m}x=(a+b)/2}
  const cAt=u=>{if(u<=x)return 0;return clamp(1-(p.r**2/(6*D*C0)*qv)*((1-u*u)-2*x**3*(1/u-1)))};let hy=x;for(let u=x;u<1;u+=.005)if(cAt(u)*p.o2<1.5)hy=u;
  const S0=54+p.r*.115,r=rng(8),cs=clamp(S0*8.5/p.r,7,11),col={p:'#4fb07a',h:'#e0a03a',n:'#6b5566'};let s=shad(6,S0+16,S0*.8,9);
  const Q=[],n=min(600,round(1.92*(S0/cs)**2));for(let i=0;i<n;i++){const u=sqrt((i+.5)/n),a=i*2.39996;Q.push([cos(a)*u*S0*.97+(r()-.5)*cs*.4,sin(a)*u*S0*.97+(r()-.5)*cs*.4,u])}
  s+=C(0,0,S0+2,dk(col.p,.45));const cut=q=>q[0]>-S0*.08||q[1]>S0*.2&&false;Q.filter(q=>q[0]>-S0*.05).forEach(q=>{const t=q[2]<x?'n':q[2]<hy?'h':'p',c=p.drug&&(1-q[2])*p.r<p.drug?mix(col[t],L.d,.55):col[t];s+=t==='n'?C(q[0],q[1],cs*.72,mix(c,'#3a2c3c',r()*.4),'opacity=".85"')+C(q[0]-cs*.2,q[1],cs*.2,'#2b1f2e'):C(q[0],q[1],cs*.92,g.sph(c))+C(q[0]+cs*.1,q[1]+cs*.1,cs*.32,dk(c,.5))});
  /* intact left half: surface cells */
  const ns=min(480,round(1.7*(S0/cs)**2));for(let i=ns-1;i>=0;i--){const z=1-(i+.5)/ns*1.02,u=sqrt(max(0,1-z*z)),a=i*2.39996,X=cos(a)*u*S0*.99,Y=sin(a)*u*S0*.99;if(X>S0*.02)continue;const c=p.drug?mix(col.p,L.d,.55):col.p,sh=clamp(.5-(X+Y)/S0*.35);s+=C(X,Y,cs*1.35,g.sph(mix(dk(c,.25),lt(c,.12),round(sh*5)/5)))}
  if(p.lab){const W=S0+26,ls=[[(1+hy)/2,'Proliferating',col.p],[(hy+x)/2,'Hypoxic',col.h],[x*.45,'Necrotic',col.n]].filter((v,i)=>i===0||i===1&&hy-x>.03||i===2&&x>.04);ls.forEach(([u,t,c],i)=>{const yy=-S0*.62+i*S0*.62*1.0,an=[-.75,0,.6][i],px=u*S0*cos(an),py=u*S0*sin(an);s+=S(`M${f(px)} ${f(py)}L${f(W-6)} ${f([-44,0,44][i])}`,L.ink,1.6,'opacity=".7"')+C(px,py,3,L.ink)+C(W+6,[-44,0,44][i],7,g.sph(c))+T(W+20,[-44,0,44][i]+6,t,18,L.ink,'start')});
   s+=S(`M0 ${S0+30}H${f(S0)}m0 -5v10M0 ${S0+25}v10`,L.ink,2.4)+T(S0/2,S0+54,`${p.r} µm`,18,L.ink)}
  return s}});

def('crisprflow',{en:'CRISPR editing workflow',g:'bio',n:'مراحل ویرایش ژن با کریسپر',k:'کریسپر RNA راهنما ناک‌اوت غربال کلون CRISPR Cas9 workflow guide RNA electroporation knockout clone screening genotype',
 d:{eff:45,kind:'ko',n:48,step:4,lab:1},par:[['eff','ویرایش هر آلل (%)|Editing per allele (%)',0,100,1],['kind','نوع ویرایش|Edit',['ko:ناک‌اوت|Knock-out','ki:ناک‌این|Knock-in']],['n','کلون‌ها|Clones',24,96,24],['step','تعداد گام|Steps shown',1,4,1],['lab','برچسب|Labels',0,1,1]],
 draw(p,g,L){const n=round(p.step),w=136,gp=30,x0=-(n*w+(n-1)*gp)/2;let s='';const ttl=['Guide RNA','Cas9 RNP','Delivery','Genotypes'];
  for(let i=0;i<n;i++){const x=x0+i*(w+gp)+w/2;s+=R(x-w/2+3,-77,w,158,16,'#10182a','opacity=".1"')+R(x-w/2,-80,w,158,16,mix(L.paper,'#ffffff',.6))+R(x-w/2,-80,w,158,16,'none',`stroke="${L.a}" stroke-width="2.4"`)+lg(C(x-w/2+6,-76,15,g.sph(L.a)))+T(x-w/2+6,-69,i+1,20,'#fff')+(p.lab?T(x,106,ttl[i],18,L.ink):'');if(i<n-1)s+=arr(x+w/2+5,0,x+w/2+gp-4,0,L.b,5,11);
   if(i===0){s+=helix(g,{x0:x-56,x1:x+56,R:15,K:TAU/62,c1:L.a,c2:L.d,seq:'ATGCCGTA',w:5,step:7}).replace(/<path/g,'<path').replace(/^/,`<g transform="translate(0 28)">`)+'</g>'+tube(`M${x-44} -8H${x+4}C${x+18} -8 ${x+14} -30 ${x+20} -44C${x+28} -58 ${x+40} -46 ${x+34} -34L${x+28} -10`,5.5,L.b);for(let k=0;k<7;k++)s+=S(`M${x-41+k*7} -5v8`,k%2?'#3fae5a':'#f2b632',3)}
   if(i===1)s+=G(x,0,0,P('M-46 6C-52 -28 -22 -52 6 -46C40 -44 52 -14 44 12C38 42 -2 50 -26 40C-40 34 -44 20 -46 6Z',g.sph('#5b9fcf'))+P('M-34 6C-30 -4 28 -6 36 4C30 16 -28 18 -34 6Z',dk('#5b9fcf',.4))+tube('M-30 5H10C20 5 18 -16 22 -24C28 -34 38 -26 34 -16L28 2',4.6,L.b)+E(-14,-26,14,8,'#fff','opacity=".25"'));
   if(i===2){s+=R(x-58,-34,9,74,3,g.lin('#e8edf2','#7d8c9c',0))+R(x+49,-34,9,74,3,g.lin('#e8edf2','#7d8c9c',0))+C(x,4,33,g.sph('#eab0c0'))+C(x+4,8,14,g.sph('#7a55b8'));for(let k=0;k<6;k++){const a=k/6*TAU+.4;s+=C(x+cos(a)*(k%2?24:42),4+sin(a)*(k%2?24:40),5.6,g.sph('#5b9fcf'))}s+=P(`M${x-9} -70l14 0l-6 12h9l-18 20l5 -14h-9Z`,'#f2b632','stroke="#c9861a" stroke-width="1" transform="translate(0 6)"')}
   if(i===3){const nc=p.n>48?12:p.n>24?8:6,nr=p.n/nc,sp=min(112/nc,92/nr),rr=sp*.42,r=rng(6),e=p.eff/100;s+=R(x-nc*sp/2-5,-4-nr*sp/2-8,nc*sp+10,nr*sp+10,6,g.lin('#ffffff','#cdd9e3'),'stroke="#9fb2c2" stroke-width="1.5"');
    for(let k=0;k<p.n;k++){const u=(k*37%p.n+.5)/p.n,t=u<e*e?2:u<e*e+2*e*(1-e)?1:0;s+=C(x+(k%nc-(nc-1)/2)*sp,-7+(floor(k/nc)-(nr-1)/2)*sp,rr,g.sph([ '#c8d2dc',L.c,L.b][t]))}
    s+=T(x,68,p.kind==='ko'?`−/− ${round(e*e*100)}%`:`KI/KI ${round(e*e*100)}%`,18,'#2b2b33')}}
  return s}});
/* ---------- organisms and ecology ---------- */
const leafP=(x,y,l,w,ro,c,g)=>G(x,y,ro,P(`M0 0C${f(l*.2)} ${f(-w)} ${f(l*.75)} ${f(-w)} ${l} 0C${f(l*.75)} ${f(w)} ${f(l*.2)} ${f(w)} 0 0Z`,g.lin(lt(c,.32),dk(c,.2)))+S(`M0 0H${f(l*.9)}`,lt(c,.45),1.6)+S([.25,.42,.6].map(t=>`M${f(l*t)} 0l${f(l*.12)} ${f(-w*.45)}M${f(l*t)} 0l${f(l*.12)} ${f(w*.45)}`).join(''),lt(c,.35),1.1));
def('insectlife',{en:'Insect life cycle',g:'bio',n:'چرخه‌ی زندگی حشره',k:'دگردیسی پروانه تخم لارو شفیره ملخ insect life cycle metamorphosis butterfly egg larva pupa adult nymph locust degree days temperature',
 d:{kind:'full',temp:25,t0:11.5,seg:9,lab:1},par:[['kind','دگردیسی|Metamorphosis',['full:کامل (پروانه)|Complete (butterfly)','half:ناقص (ملخ)|Incomplete (locust)']],['temp','دما (°C)|Temperature (°C)',14,36,.5],['t0','دمای پایه (°C)|Base temperature (°C)',5,13,.5],['seg','بندهای لارو|Larva segments',5,13,1],['lab','نام مرحله‌ها|Stage names',0,1,1]],
 draw(p,g,L){const full=p.kind==='full',dT=max(.5,p.temp-p.t0),St=full?[['Egg',45],['Larva',189],['Pupa',118],['Adult',0]]:[['Egg',210],['Nymph',430],['Adult',0]],n=St.length,Rr=128,lf='#6fae4c';let s='',tot=0;
  const pic={Egg:()=>leafP(-50,22,104,24,-10,lf,g)+[[-12,2],[4,-1],[-3,-12],[14,-12]].slice(0,full?1:4).map(([x,y])=>G(x,y,full?0:20,full?P('M-13 10C-15 -8 -6 -22 0 -22C6 -22 15 -8 13 10Q0 16 -13 10Z',g.sph('#f3e6a6'))+S('M-7 11C-9 -4 -4 -18 0 -21M0 12V-21M7 11C9 -4 4 -18 0 -21','#c9b45e',1.5):E(0,0,6,13,g.sph('#e2c27a')))).join(''),
   Larva:()=>{let q=leafP(-58,24,118,22,4,lf,g);const m=round(p.seg);for(let i=0;i<m;i++){const x=-44+i*84/(m-1||1),y=4-abs(sin(i/(m-1||1)*PI*1.5))*12,z=11.5;q+=S(`M${f(x)} ${f(y+9)}v7`,'#4d5a2a',3)+C(x,y,z,g.sph(i%2?'#2f3b45':'#f0c93a'))}const x=49,y=-6;return q+C(x,y,12.5,g.sph('#2f3b45'))+C(x+5,y-3,2.6,'#fff')+S(`M${x+2} ${y-11}q4 -10 12 -12M${x-4} ${y-11}q0 -10 6 -16`,'#2f3b45',2.6)},
   Pupa:()=>tube('M-46 -44Q0 -52 48 -38',7,'#8a6a3e')+S('M4 -44V-34','#e9e2cf',3)+P('M4 -36C22 -30 24 -4 16 14C12 28 6 38 2 42C-4 36 -14 24 -16 10C-20 -8 -14 -30 4 -36Z',g.lin('#9ed08a','#3f8a5a',0))+S('M-14 -8Q4 0 20 -10M-15 4Q2 12 17 4M-11 18Q2 24 12 18',lt('#7fbf74',.5),2)+S('M-12 -20Q4 -14 20 -22','#f2c433',3.4)+leafP(24,-44,44,13,38,lf,g),
   Adult:()=>full?(()=>{const w=k=>`<g transform="scale(${k} 1)">${P('M3 -4C10 -44 46 -56 58 -44C64 -26 42 -4 3 0Z',g.lin('#f59b3a','#d9622b'),'stroke="#2b2530" stroke-width="4" stroke-linejoin="round"')+P('M3 0C34 0 48 16 42 32C30 46 8 34 3 6Z',g.lin('#f3a745','#d56a2e'),'stroke="#2b2530" stroke-width="4" stroke-linejoin="round"')+S('M6 -4C20 -20 36 -36 52 -42M6 -3C22 -10 36 -16 46 -20M6 4C18 10 28 18 34 32','#2b2530',2.2)+[[56,-38],[52,-28],[46,-20],[42,24],[37,32]].map(v=>C(v[0]-3,v[1],2.4,'#fff')).join('')}</g>`;return w(-1)+w(1)+E(0,2,4.6,22,g.sph('#3b3340'))+C(0,-22,5.4,g.sph('#3b3340'))+S('M-2 -26Q-8 -40 -16 -44M2 -26Q8 -40 16 -44','#3b3340',2.2)})():loc(1),
   Nymph:()=>leafP(-52,26,104,18,0,lf,g)+G(0,0,0,loc(0),.78)};
  const loc=w=>{const c='#8fae3a';return S('M-6 12L-14 28L-22 30M12 12L16 28L24 30M26 8L34 24L42 26',dk(c,.3),3)+P('M-52 6C-44 -8 -8 -14 30 -14C44 -14 48 -2 42 6C24 16 -30 16 -52 6Z',g.lin(lt(c,.35),dk(c,.2)))+P('M18 -15C32 -20 46 -16 48 -4C48 8 38 12 28 8Z',g.sph(dk(c,.08)))+(w?P('M22 -14C-10 -24 -50 -14 -66 0C-40 6 0 4 24 -4Z',g.lin('#d8c68a','#a08a4a'))+S('M16 -12C-14 -16 -40 -8 -58 -1','#7d6a34',1.4):P('M20 -14C8 -20 -4 -16 -8 -8C2 -4 14 -4 22 -6Z','#b9a55c'))+tube('M8 2L-22 -26L-34 22',5.5,dk(c,.1))+S('M-34 22l-10 4',dk(c,.3),3)+C(42,-6,3.4,'#2f2a20')+S('M46 -12Q58 -26 70 -28M44 -13Q52 -28 62 -36',dk(c,.35),2)};
  const ps=St.map((_,i)=>{const a=-PI/2+i/n*TAU;return[cos(a)*Rr*1.18,sin(a)*Rr,a]});
  St.forEach(([t,dd],i)=>{const a=ps[i][2],b=a+TAU/n,ga=full?.42:.52,q=[];for(let k=0;k<=14;k++){const u=lerp(a+(full&&i===1?.8:ga),b-(full&&i===2?.86:ga),k/14);q.push([cos(u)*Rr*1.18,sin(u)*Rr])}const e=q[14],e0=q[13];s+=S(L2(q.slice(0,14)),i===n-1?mix(L.ink,L.paper,.55):[L.a,L.d,L.c][i%3],8)+arr(e0[0],e0[1],e[0],e[1],i===n-1?mix(L.ink,L.paper,.55):[L.a,L.d,L.c][i%3],7,14);const m=(a+b)/2,d=dd/dT;tot+=d;if(dd)s+=T(cos(m)*Rr*.74,sin(m)*Rr*.66+6,`${d<10?d.toFixed(1):round(d)} d`,20,L.ink)});
  St.forEach(([t],i)=>{s+=G(ps[i][0],ps[i][1],0,pic[t]());if(p.lab)s+=T(ps[i][0],ps[i][1]+(i===0?-50:66)+(t==='Pupa'?2:0),t,20,L.ink)});
  return s+T(0,-4,`${round(tot)} d`,26,L.ink)+T(0,20,`${+p.temp} °C`,18,L.ink,'middle',400)}});

def('flower',{en:'Flower anatomy',g:'bio',n:'کالبدشناسی گل',k:'گلبرگ کاسبرگ پرچم مادگی تخمدان تخمک گرده‌افشانی flower anatomy petal sepal stamen pistil ovary ovule pollen tube pollination angiosperm',
 d:{pet:5,sta:6,ovu:6,pos:'sup',tube:60,col:''},par:[['pet','گلبرگ|Petals',3,9,1],['sta','پرچم|Stamens',2,12,1],['ovu','تخمک|Ovules',1,12,1],['pos','تخمدان|Ovary',['sup:زبرین|Superior','inf:زیرین|Inferior']],['tube','رشد لوله‌ی گرده (%)|Pollen tube growth (%)',0,100,1],['col','رنگ گلبرگ|Petal colour','color']],
 draw(p,g,L){const c=p.col||'#e56b9a',gr='#6fae4c',inf=p.pos==='inf',oy=inf?92:40;let s='';
  s+=tube(`M0 ${inf?128:86}C4 140 -6 164 2 196`,15,gr)+leafP(4,166,86,22,-34,gr,g);
  const n=round(p.pet),pt=(a,k)=>G(0,62,a,P('M-9 0C-24 -40 -62 -92 -46 -136C-36 -160 -12 -156 0 -146C12 -156 36 -160 46 -136C62 -92 24 -40 9 0Z',g.lin(lt(c,k?.55:.38),dk(c,k?.02:.14)),`stroke="${dk(c,.18)}" stroke-width="1.6"`)+S('M0 -8V-128M-5 -14C-14 -50 -30 -84 -30 -122M5 -14C14 -50 30 -84 30 -122',lt(c,.62),2,'opacity=".6"'));
  const A=[];for(let i=0;i<n;i++)A.push((i/(n-1)-.5)*164);A.sort((a,b)=>abs(a)-abs(b));A.forEach((a,i)=>s+=pt(a,i%2));
  [-74,74].forEach(a=>s+=G(0,66,a*1.45,P('M-9 0C-16 -20 -14 -56 0 -74C14 -56 16 -20 9 0Z',g.lin(lt(gr,.3),dk(gr,.18)))+S('M0 -4V-58',lt(gr,.5),1.6)));
  s+=P(`M-30 60C-26 84 -14 ${inf?96:90} -9 ${inf?104:98}H9C14 ${inf?96:90} 26 84 30 60Q0 72 -30 60Z`,g.lin(lt(gr,.35),dk(gr,.2)));
  /* stamens */
  const m=round(p.sta);for(let i=0;i<m;i++){const u=m>1?(i/(m-1)-.5)*2:0,x=u*88+(abs(u)<.16?(u<0||!i?-22:22):0),y=-62+abs(u)*30+(i%2)*12;s+=tube(`M${f(u*17+(abs(u)<.16?sgn(u||-1)*8:0))} 60C${f(u*30)} 20 ${f(x*.95)} ${f(y+60)} ${f(x)} ${f(y)}`,4.2,'#f1e6b8')+G(x,y-6,u*26,E(-4.6,0,6,13,g.sph('#eeb02f'))+E(4.6,0,6,13,g.sph('#eeb02f'))+[0,1,2].map(k=>C(-6+k*6,-9+k*7,1.6,'#a86f12')).join(''))}
  /* pistil, cut open */
  const ry=inf?36:34,rx=27,pc='#a8c95c',st=-104;s+=P(`M-6 ${oy-ry+6}C-5 -20 -5 -60 -5 ${st}H5C5 -60 5 -20 6 ${oy-ry+6}Z`,g.lin(lt(pc,.45),dk(pc,.2),0))+P(`M-15 ${st+4}C-20 ${st-10} -8 ${st-14} 0 ${st-8}C8 ${st-14} 20 ${st-10} 15 ${st+4}Q0 ${st+12} -15 ${st+4}Z`,g.sph('#d8c14a'));
  s+=E(0,oy,rx,ry,g.sph(pc))+E(1,oy+1,rx-7,ry-8,dk(pc,.42))+E(2,oy+2,rx-8.5,ry-10,'#e6efbf');const o=round(p.ovu),rows=ceil(o/2);const OV=[];for(let i=0;i<o;i++){const y=oy-ry+16+(rows>1?floor(i/2)/(rows-1):.5)*(2*ry-32),k=i%2?1:-1;OV.push([o===1?0:k*8.5,y]);}s+=S(`M0 ${oy-ry+10}V${oy+ry-10}`,pc,2.6);OV.forEach(v=>s+=E(v[0],v[1],min(6.4,48/rows/2+1.4),min(5.2,44/rows/2),g.sph('#fffbe8'),`stroke="${dk(pc,.3)}" stroke-width="1"`));
  const tg=OV[0],ln=tg[1]-st,tL=p.tube/100*ln;for(let i=0;i<5;i++)s+=ball(g,-10+i*5,st-9-(i%2)*4,3.8,'#f2b632');if(p.tube>1)s+=S(`M0 ${st-6}V${f(st+min(tL,ln-12))}`+(tL>ln-12?`Q0 ${f(tg[1]-6)} ${f(tg[0]*(tL-ln+12)/12)} ${f(st+tL)}`:''),'#e0632f',3)+C(tL>ln-12?tg[0]*(tL-ln+12)/12:0,st+tL,3,'#e0632f');
  {const xL=-168,xR=168;s+=lead(L,8,st,xR,-128,'Stigma')+lead(L,4,-80,xR,-72,'Style')+lead(L,rx-4,oy,xR,oy-4,'Ovary')+lead(L,OV[o-1][0]+3,OV[o-1][1],xR,oy+30,'Ovule')+lead(L,m>1?-88:-20,-34+(m>1?0:-30),xL,-62,'Anther','end')+lead(L,m>1?-68:-18,m>1?14:-20,xL,-10,'Filament','end')+lead(L,-112,42,xL,42,'Petal','end')+lead(L,-62,74,xL,92,'Sepal','end')}
  return s}});


def('seedgerm',{en:'Seed germination',g:'bio',n:'جوانه‌زنی بذر',k:'جوانه زنی لپه ریشه‌چه ساقه‌چه لوبیا ذرت germination seedling radicle hypocotyl cotyledon coleoptile bean maize emergence thermal time degree days',
 d:{kind:'bean',n:5,temp:22,prog:100,depth:40},par:[['kind','گیاه|Plant',['bean:لوبیا (برون‌زمینی)|Bean (epigeal)','maize:ذرت (درون‌زمینی)|Maize (hypogeal)']],['n','تعداد مرحله|Stages',3,7,1],['temp','دمای خاک (°C)|Soil temperature (°C)',12,34,.5],['prog','پیشرفت آخرین مرحله|Final progress',30,100,1],['depth','عمق کاشت (mm)|Sowing depth (mm)',15,80,1]],
 draw(p,g,L){const n=round(p.n),sp=92,W=n*sp+20,gy=30,D=p.depth*.8,sy=gy+D,r=rng(3),bean=p.kind==='bean',gr='#69ad47',rt='#f0e2c4',tb=bean?8:10,TT=bean?165:140;let s='';
  s+=P(`M${-W/2} ${gy}Q${-W/4} ${gy-5} 0 ${gy}T${W/2} ${gy}V${gy+168}Q${W/2} ${gy+180} ${W/2-12} ${gy+180}H${-W/2+12}Q${-W/2} ${gy+180} ${-W/2} ${gy+168}Z`,g.lin('#9a6b43','#5f3d26'))+S(`M${-W/2+2} ${gy}Q${-W/4} ${gy-5} 0 ${gy}T${W/2-2} ${gy}`,'#c08c5a',4);for(let i=0;i<n*22;i++)s+=E((r()-.5)*(W-16),gy+10+r()*160,1.6+r()*3.6,1.2+r()*2.4,r()<.5?'#b98a5e':'#4a2e1c','opacity=".55"');
  const seed=(x,y,k,cut)=>bean?G(x,y,-18,P('M-19 0C-20 -14 -6 -17 4 -13C16 -10 22 2 14 10C8 16 2 8 -5 11C-14 14 -19 8 -19 0Z',g.sph('#c8553d'))+E(0,10,4,2.4,'#fbe9d2')):G(x,y,0,P('M-12 -12C-6 -18 8 -18 13 -11C16 0 8 14 0 18C-9 13 -16 0 -12 -12Z',g.sph('#efb82f'))+P('M-5 -4C-4 -9 5 -9 6 -4C7 3 3 10 0 13C-4 9 -6 3 -5 -4Z','#fbefcb'));
  for(let i=0;i<n;i++){const t=n>1?i/(n-1)*p.prog/100:1,x=(i-(n-1)/2)*sp,u=(a,b)=>clamp((t-a)/(b-a));let q='',top='';const rl=u(.1,.85)*min(112,gy+160-sy);
   if(rl>2){let d=`M${x} ${sy+6}C${x+5} ${f(sy+rl*.35)} ${x-5} ${f(sy+rl*.7)} ${x+2} ${f(sy+8+rl)}`,lat='';const m=floor(rl/13);for(let k=1;k<m;k++){const y=sy+8+k*rl/m*.86,l=u(.35,1)*28*(1-k/m*.7),z=k%2?1:-1;lat+=`M${x} ${f(y)}q${f(z*l*.6)} ${f(l*.12)} ${f(z*l)} ${f(l*.5)}`}q+=S(lat,dk(rt,.06),2.2)+tube(d,5.6,rt)}
   if(bean){const h=u(.28,.72),lf=u(.62,1),H=D+92*h*(h>.6?1:.8);if(h<=0)q+=seed(x,sy,1);else{const hy=sy-H*h,hook=h<.75;if(hook){q+=tube(`M${x} ${sy+8}C${x-4} ${f(lerp(sy,hy,.5))} ${x-3} ${f(hy)} ${x+8} ${f(hy-4)}Q${x+20} ${f(hy-4)} ${x+18} ${f(hy+13)}`,7,mix('#e9e3b0',gr,h))+G(x+18,hy+20,70,seed(0,0),.86)}
     else{q+=tube(`M${x} ${sy+8}C${x-5} ${f(sy-D)} ${x+3} ${f(hy+40)} ${x} ${f(hy)}`,7.4,gr);top+=G(x-3,hy+2,0,P('M0 0C-8 -12 -26 -13 -32 -4C-28 8 -10 9 0 0Z',g.sph('#a9c65a')))+G(x+3,hy+2,0,P('M0 0C8 -12 26 -13 32 -4C28 8 10 9 0 0Z',g.sph('#a9c65a')));if(lf>0)top+=S(`M${x} ${f(hy)}V${f(hy-34*lf)}`,gr,5)+leafP(x,hy-32*lf,42*lf+4,17*lf+2,-28,gr,g)+leafP(x,hy-32*lf,42*lf+4,17*lf+2,208,gr,g)}}}
   else{q+=seed(x,sy);const h=u(.22,.95);if(h>0){const H=D+118*h,tp=sy-14-H*h;q+=tube(`M${x} ${sy-8}V${f(max(tp,gy-24))}`,8,mix('#efe9c0',gr,h*.6));if(tp<gy-22)q+=S(`M${x} ${gy-18}V${f(tp+12)}`,gr,5.4);const l=u(.55,1);if(l>0)top+=[[0,-62],[26,-118],[52,-48]].map(([o,a],k)=>{const z=u(.55+k*.12,1);return z>0?P(`M${x} ${f(tp+12+o*.7)}C${f(x+(a>-90?1:-1)*20*z)} ${f(tp-26*z+o*.7)} ${f(x+(a>-90?1:-1)*36*z)} ${f(tp-22*z+o*.7)} ${f(x+(a>-90?1:-1)*44*z)} ${f(tp+18*z+o*.7)}C${f(x+(a>-90?1:-1)*30*z)} ${f(tp-6*z+o*.7)} ${f(x+(a>-90?1:-1)*16*z)} ${f(tp+o*.7)} ${x} ${f(tp+26+o*.7)}Z`,g.lin(lt(gr,.3),dk(gr,.2))):''}).join('')}}
   s+=q+top+T(x,gy+206,`${f(t*TT/max(.5,p.temp-tb))} d`,18,L.ink)}
  return s+T(0,gy+232,`${+p.temp} °C soil, base ${tb} °C`,18,L.ink,'middle',400)}});

def('fish',{en:'Fish anatomy',g:'bio',n:'کالبدشناسی ماهی',k:'ماهی آبشش کیسه شنا باله fish anatomy gill swim bladder fin fisheries aquaculture organ teleost',
 d:{cut:1,lab:1,gas:55,gon:45,col:''},par:[['cut','اندام‌های درونی|Internal organs',0,1,1],['gas','پرشدگی کیسه‌ی شنا|Swim bladder gas',0,100,1],['gon','رشد گناد|Gonad growth',0,100,1],['lab','برچسب|Labels',0,1,1],['col','رنگ بدن|Body colour','color']],
 draw(p,g,L){const c=p.col||'#5f9fb8',b='M-172 4C-160 -20 -120 -58 -48 -64C20 -68 84 -40 132 -16C146 -12 152 -10 156 -10V16C150 16 142 18 132 22C84 46 20 68 -48 62C-116 56 -158 30 -172 14Q-164 8 -172 4Z';let s=shad(0,100,140,9);
  const fin=(d,k=.1)=>P(d,g.lin(lt(c,.25-k),dk(c,.1+k)),`stroke="${dk(c,.3)}" stroke-width="1.6" stroke-linejoin="round"`);
  s+=fin('M146 -8C168 -20 186 -50 204 -58C200 -30 192 -12 192 3C192 18 200 36 204 62C186 54 168 26 146 14Z')+S('M160 -8L194 -42M164 -3L190 -20M166 3H188M164 9L190 26M160 14L194 46',dk(c,.3),1.6,'opacity=".6"');
  s+=fin('M-62 -60C-50 -92 -20 -104 14 -100C22 -88 40 -72 66 -48Z')+S('M-46 -64L-34 -92M-28 -66L-14 -99M-8 -66L4 -99M12 -62L20 -90M30 -58L34 -78',dk(c,.3),1.6,'opacity=".6"')+fin('M58 44C64 62 78 74 92 74C94 62 96 48 100 34Z',.16)+fin('M-26 60C-20 78 -4 88 10 88C10 76 12 66 10 58Z',.16);
  s+=P(b,g.lin(lt(c,.12),mix(c,'#ffffff',.78)),`stroke="${dk(c,.32)}" stroke-width="2.4"`);const id=g.clip('b',`<path d="${b}"/>`);let sc='';for(let i=0;i<20;i++)for(let j=0;j<9;j++){const x=-94+i*13+(j%2)*6.5,y=-60+j*14;if(p.cut&&x<78&&y>-30)continue;sc+=`M${f(x)} ${f(y-7)}q9 7 0 14`}s+=`<g clip-path="${id}">${S(sc,dk(c,.25),1.3,'opacity=".38"')}${E(-20,-52,130,18,lt(c,.5),'opacity=".3"')}</g>`;
  if(p.cut){const w='M-100 -22C-60 -40 30 -38 84 -16C96 -4 92 12 76 22C30 48 -50 52 -100 34C-108 14 -108 -4 -100 -22Z';s+=P(w,dk('#e79a8c',.42))+P(w,g.lin('#f6c9bb','#e39a88'),'transform="translate(2 3)"');let q='';
   q+=S('M-110 -32C-40 -46 40 -40 150 0',dk('#efe4cf',.25),7)+S('M-110 -32C-40 -46 40 -40 150 0','#f7efdf',4,'stroke-dasharray="6 3"')+P('M-84 -26C-40 -38 30 -34 78 -16C30 -22 -40 -26 -84 -18Z',g.lin('#a53b46','#7a2432'));
   const sb=.45+p.gas/100*.75;q+=G(6,-8,3,E(0,0,60,12*sb,g.sph('#dfeaf2'))+E(-14,-4*sb,26,3*sb,'#ffffff','opacity=".8"'));
   const go=.35+p.gon/100*.8;q+=P(`M6 ${f(9)}C30 ${f(9-9*go)} 64 ${f(4-6*go)} 82 6C64 ${f(12+12*go)} 30 ${f(14+13*go)} 6 14Z`,g.lin('#f7b05a','#db7a34'));
   q+=tube('M-74 6C-50 0 -40 10 -36 20C-32 34 -52 34 -54 24',15,'#eeb6a0')+tube('M-42 32C-20 42 -6 26 12 30C30 36 40 30 60 24C72 20 78 26 84 26',7.5,'#d98a78')+P('M-92 12C-86 2 -62 6 -56 16C-52 30 -66 40 -84 36C-96 30 -96 20 -92 12Z',g.sph('#8a3440'))+C(-60,30,5,g.sph('#5c9a4a'))+P('M-104 24C-98 18 -90 22 -90 30C-92 38 -102 40 -106 32Z',g.sph('#d8323a'));s+=q}
  /* head */
  s+=`<g clip-path="${id}">${P('M-180 -60H-116C-98 -34 -98 30 -118 66H-180Z',g.lin(lt(c,.18),mix(c,'#ffffff',.55)))}</g>`+S('M-116 -48C-98 -24 -98 24 -116 50',dk(c,.35),3.4);
  if(p.cut)s+=P('M-134 -22C-118 -16 -112 16 -126 32C-138 24 -142 -10 -134 -22Z',dk('#c9404a',.4))+[0,1,2,3].map(i=>S(`M${-134+i*5} ${-16+i*1.5}C${-124+i*4} -4 ${-124+i*4} 14 ${-133+i*5} 26`,i%2?'#e2545a':'#f08080',3)).join('');
  s+=C(-146,-12,9.5,'#ffffff')+C(-146,-12,9.5,'none',`stroke="${dk(c,.4)}" stroke-width="1.6"`)+C(-147,-12,5.6,'#1d2430')+C(-149,-14,1.8,'#fff')+S('M-172 9Q-160 14 -152 12',dk(c,.45),2.4)+fin('M-98 22C-78 20 -62 34 -58 52C-74 52 -92 42 -98 22Z',.14);
  if(p.lab){const T0=[[-130,4,-150,-86,'Gills',1],[-46,-32,-78,-112,'Kidney',1],[10,-10,60,-122,'Swim bladder',1],[-98,30,-150,96,'Heart',1],[-76,26,-92,120,'Liver',1],[-44,16,-14,120,'Stomach',1],[48,10,150,-84,'Gonad',1],[42,32,72,104,'Intestine',1]];(p.cut?T0:[[-130,30,-150,96,'Gill cover'],[0,-86,20,-122,'Dorsal fin'],[180,20,182,90,'Caudal fin'],[80,60,86,104,'Anal fin'],[-78,38,-60,112,'Pectoral fin'],[60,-10,110,-84,'Scales']]).forEach(([a,b2,x,y,t])=>s+=S(`M${a} ${b2}L${x} ${y+(y<0?6:-16)}`,L.ink,1.6,'opacity=".65"')+C(a,b2,2.8,L.ink)+T(x,y,t,18,L.ink))}
  return s}});

/* small organisms, about 60 units wide, facing right */
const eye=(x,y,r=1.8)=>C(x,y,r,'#1d2028')+C(x-r*.3,y-r*.35,r*.32,'#fff');
const CR={
 grass:(g)=>{let q='';const r=rng(5);for(let i=0;i<11;i++){const x=-22+i*4.4,b=(r()-.5)*22;q+=P(`M${f(x-2.4)} 24Q${f(x)} 0 ${f(x+b)} ${f(-14-r()*12)}Q${f(x+4)} 2 ${f(x+2.4)} 24Z`,g.lin(i%2?'#9ccb5c':'#7ab648',i%2?'#4f8f36':'#3d7a2f'))}return q},
 tree:(g)=>P('M-5 28L-3 0H3L5 28Z',g.lin('#a87a4c','#6f4b2c',0))+C(-12,-4,13,g.sph('#5da348'))+C(12,-3,13,g.sph('#4f963f'))+C(0,-16,16,g.sph('#6fb656')),
 flowerp:(g)=>S('M0 28C2 12 -2 4 0 -8','#5b9a40',3.4)+leafP(0,16,20,6,-30,'#6fae4c',g)+leafP(0,20,20,6,205,'#6fae4c',g)+[0,1,2,3,4].map(i=>G(0,-14,i*72,E(0,-9,6,8.5,g.sph('#e56b9a')))).join('')+C(0,-14,5,g.sph('#f2c433')),
 fern:(g)=>S('M0 28Q0 0 14 -24','#4f8f36',3)+Array.from({length:8},(_,i)=>{const t=i/8,x=14*t*t,y=24-t*46;return leafP(x,y,22*(1-t*.7),4,-20,'#5fa446',g)+leafP(x,y,22*(1-t*.7),4,200,'#5fa446',g)}).join(''),
 algae:(g)=>[[-14,6,11],[8,-8,12],[14,14,9],[-6,-16,7]].map(([x,y,r])=>C(x,y,r,g.sph('#6dbb5e'))+C(x+1,y+1,r*.45,'#2f6f36','opacity=".5"')).join(''),
 grasshopper:(g)=>{const c='#8fae3a';return S('M-4 12L-10 24M8 12L10 24M18 9L24 22',dk(c,.3),2.4)+P('M-34 6C-26 -6 0 -10 20 -10C30 -10 32 0 28 6C14 13 -20 13 -34 6Z',g.lin(lt(c,.35),dk(c,.2)))+tube('M4 4L-14 -18L-22 22',4,dk(c,.1))+eye(26,-3,2)+S('M29 -8Q36 -18 42 -20',dk(c,.35),1.6)},
 insect:(g)=>S('M-12 6l-8 14M0 8v14M12 6l8 14','#3b3340',2.2)+E(0,2,20,12,g.sph('#c8553d'))+S('M0 -9V13','#5c1f18',1.6)+[[-8,-1],[8,-1],[-5,7],[6,7]].map(v=>C(v[0],v[1],2.4,'#3a1a18')).join('')+C(20,2,7,g.sph('#3b3340'))+S('M24 -4q4 -8 10 -8','#3b3340',1.6),
 mammal:(g,c='#b98a5e')=>S('M-14 10v14M-6 12v12M12 10v14M18 8v16',dk(c,.2),4.6)+S('M-24 0Q-36 -2 -38 10',dk(c,.1),3)+P('M-26 0C-26 -14 -4 -14 10 -11C18 -20 34 -18 38 -6C38 2 28 4 23 4C20 14 -6 16 -20 12C-26 8 -26 4 -26 0Z',g.sph(c))+E(20,-17,3.6,6,g.sph(lt(c,.1)),'transform="rotate(-14 20 -17)"')+eye(29,-8)+C(38,-5,2,'#3a2a24'),
 hare:(g)=>{const c='#b39372';return C(-27,6,6,'#f6efe4')+S('M-14 16Q-8 24 2 23M14 12L17 23',dk(c,.15),5)+P('M-26 8C-28 -10 -8 -16 6 -10C10 -18 24 -20 29 -11C33 -4 26 2 20 3C20 14 4 19 -10 18C-20 18 -26 14 -26 8Z',g.sph(c))+G(13,-14,-22,E(0,-13,4,14,g.sph(lt(c,.1)))+E(0,-12,1.8,9,'#e8b9a8'))+G(18,-15,-4,E(0,-13,4,14,g.sph(c)))+eye(23,-9)+C(31,-7,1.8,'#6b3f38')},
 mouse:(g)=>{const c='#9a8f8a';return S('M-22 12Q-38 14 -40 0Q-42 -8 -34 -10','#d8a59b',2.6)+S('M-8 16v6M10 15v7',dk(c,.2),3)+P('M-24 10C-24 -8 -4 -14 10 -8C22 -6 32 4 34 8C26 16 -8 18 -18 16Q-24 14 -24 10Z',g.sph(c))+C(10,-9,7,g.sph(lt(c,.12)))+C(10.5,-8.5,4,'#e8b9a8')+eye(22,1)+C(34,8,1.9,'#b5605a')},
 fox:(g)=>{const c='#dd7a35';return P('M-20 2C-34 -14 -50 -6 -48 10C-44 18 -30 12 -20 10Z',g.sph(c))+P('M-48 10C-50 2 -46 -3 -41 -4C-42 4 -42 10 -40 13Q-45 14 -48 10Z','#fbf3ea')+S('M-14 10v14M-7 11v13M10 10v14M16 8v16',dk(c,.45),4.4)+P('M-24 2C-22 -12 -2 -13 8 -10L14 -24L20 -16L27 -22L29 -10C36 -6 42 -2 43 2C36 6 28 6 23 6C18 13 -6 15 -18 12C-24 9 -25 6 -24 2Z',g.sph(c))+P('M43 2C36 6 28 6 24 5C28 0 36 0 43 2Z','#fbf3ea')+eye(29,-6)+C(43,1.4,2.2,'#2b2024')},
 deer:(g)=>{const c='#b5793f';return S('M-15 8l-2 18M-8 10l1 16M9 9v17M15 7l2 19',dk(c,.3),3.4)+P('M-24 0C-24 -10 -4 -10 10 -8L18 -24C22 -30 32 -28 37 -21C35 -17 28 -17 26 -15L20 4C14 12 -8 13 -18 10C-23 8 -24 4 -24 0Z',g.sph(c))+S('M22 -28C18 -36 20 -44 14 -48M18 -38l-8 0M26 -28C30 -36 30 -42 36 -46M30 -37l8 -1','#7a5a3a',2.4)+eye(28,-23,1.6)},
 bird:(g,c='#6b8fb5')=>P('M-22 6L-42 14L-40 4L-20 -2Z',dk(c,.2))+S('M0 14v10M6 14v10','#d99a3a',2.2)+P('M-24 4C-14 -8 2 -14 12 -16C16 -26 30 -26 33 -16C34 0 20 16 2 16C-10 16 -20 12 -24 4Z',g.sph(c))+P('M-22 4C-12 -8 6 -8 12 0C6 10 -8 12 -22 4Z',g.lin(dk(c,.08),dk(c,.38)))+P('M32 -18L43 -14L32 -11Z','#eea63a')+eye(26,-17),
 hawk:(g)=>{const c='#8a6242';return P('M-4 -4C-26 -30 -48 -28 -58 -16C-44 -14 -36 -6 -28 -2C-34 0 -36 2 -36 4C-22 6 -12 8 -4 8Z',g.lin(lt(c,.25),dk(c,.25)))+P('M6 -4C20 -34 44 -36 56 -28C44 -22 38 -12 32 -6C38 -5 40 -3 41 0C28 6 14 8 6 8Z',g.lin(lt(c,.25),dk(c,.3)))+P('M-8 8L-20 26H-4L2 14Z',dk(c,.1))+E(2,2,9,14,g.sph(c),'transform="rotate(38 2 2)"')+C(13,-9,7,g.sph('#f4efe6'))+P('M18 -11Q26 -10 24 -3Q20 -6 17 -6Z','#eea63a')+eye(15,-11,1.6)},
 owl:(g)=>{const c='#a5825a';return P('M-16 -12L-18 -28L-6 -20H6L18 -28L16 -12C22 4 16 24 0 26C-16 24 -22 4 -16 -12Z',g.sph(c))+C(-7,-10,7.4,'#fff6e2')+C(7,-10,7.4,'#fff6e2')+eye(-7,-10,3.4)+eye(7,-10,3.4)+P('M-3 -5L0 3L3 -5Z','#e89b36')+S('M-8 8q3 4 6 0m2 0q3 4 6 0m-10 7q3 4 6 0','#6f5233',1.8)},
 snake:(g)=>tube('M-40 16C-30 0 -18 0 -10 12C-2 24 10 20 14 6C18 -8 26 -14 34 -12',8.5,'#7f9a45')+E(36,-12,8,6,g.sph('#7f9a45'))+eye(38,-14,1.5)+S('M44 -11l8 0m0 0l4 -3m-4 3l4 3','#d8402f',1.4),
 frog:(g)=>{const c='#5da650';return P('M-26 16C-34 6 -26 -4 -14 0L-4 16Z',g.sph(dk(c,.1)))+P('M-22 12C-22 -6 -2 -16 14 -14C30 -14 36 -4 32 4C24 14 0 18 -22 16Z',g.sph(c))+S('M-28 18h20M16 10l4 10h10',dk(c,.15),4.4)+C(20,-14,6,g.sph(lt(c,.15)))+eye(21,-14.6,3)+S('M34 -1Q24 4 16 1',dk(c,.4),1.6)},
 fish:(g,c='#5f9fb8')=>P('M-20 0L-40 -14Q-34 0 -40 14Z',g.lin(c,dk(c,.25)))+P('M-6 -13C0 -24 12 -22 18 -12Z',dk(c,.15))+P('M-24 0C-12 -18 18 -20 38 2C18 18 -12 16 -24 0Z',g.sph(c))+S('M18 -11Q12 0 18 11',dk(c,.35),1.8)+eye(27,-3,2.2),
 shark:(g)=>{const c='#7a8ea3';return P('M-34 0L-54 -20Q-48 -2 -50 14Z',c)+P('M-4 -12L4 -32L16 -12Z',dk(c,.1))+P('M4 8L-8 24L18 10Z',dk(c,.2))+P('M-38 0C-16 -18 26 -18 52 -2C30 14 -14 14 -38 0Z',g.sph(c))+P('M-24 5C0 13 30 11 46 1C24 6 0 7 -24 5Z','#eef3f7')+S('M22 -6v9M27 -6v9M32 -5v8',dk(c,.4),1.5)+eye(40,-5)},
 trilobite:(g)=>{const c='#9a7a55';return E(0,0,34,20,g.sph(c))+P('M14 -18C34 -18 38 -6 38 0C38 6 34 18 14 18C20 6 20 -6 14 -18Z',g.lin(lt(c,.2),dk(c,.2)))+S(Array.from({length:9},(_,i)=>`M${-28+i*5} ${-10-min(i,6)}Q${-24+i*5} 0 ${-28+i*5} ${10+min(i,6)}`).join(''),dk(c,.4),1.8)+S('M-33 -5H16M-33 5H16',dk(c,.45),2)+eye(25,-8,2.4)+eye(25,8,2.4)},
 tetrapod:(g,c='#7f9a5a')=>S('M-10 8L-18 20M14 8L22 19',dk(c,.2),5)+P('M-52 14C-38 2 -22 -6 0 -8C10 -16 30 -14 38 -4C40 2 34 6 26 6C14 14 -22 12 -52 14Z',g.sph(c))+S('M38 0Q30 4 24 2',dk(c,.45),1.6)+eye(29,-7,2),
 dino:(g)=>{const c='#6f9a72';return S('M-8 12L-4 26H4M8 12L12 26H20',dk(c,.2),6)+P('M-56 -6C-38 0 -28 -6 -14 -8C-2 -10 4 -20 10 -28C18 -36 34 -34 40 -26C40 -20 30 -19 24 -18C20 -10 22 6 12 14C2 20 -14 18 -22 10C-34 4 -46 2 -56 -6Z',g.sph(c))+S('M14 -2l8 4l-1 5',dk(c,.3),3)+eye(27,-28,2)+S('M40 -25L28 -23',dk(c,.45),1.4)},
 mushroom:(g)=>P('M-6 24C-4 12 -4 4 -5 -4H5C4 4 4 12 6 24Z',g.lin('#fbf3e2','#cdb893',0))+P('M-24 -2C-24 -30 24 -30 24 -2Q0 6 -24 -2Z',g.sph('#c8553d'))+[[-10,-12,3.4],[6,-17,3],[13,-7,2.6]].map(v=>C(...v,'#fff3e2')).join(''),
 bacteria:(g)=>[[-14,-6,30],[12,-10,-24],[2,12,8]].map(v=>rod(g,v[0],v[1],28,11,v[2],'#5b9fcf')).join(''),
 person:(g)=>C(0,-20,7,g.sph('#5b6b8c'))+P('M-10 -10H10L8 8H5L4 28H-4L-5 8H-8Z',g.lin('#7486ab','#46557a'))};
const crOf=t=>{const q=String(t).toLowerCase(),M=[['grasshopper|locust|cricket|ملخ','grasshopper'],['shrimp|krill|insect|beetle|bug|ant|zoopl|daphn|larva|حشر|سوسک|زئوپ','insect'],['grass|herb|crop|wheat|cereal|علف|گندم','grass'],['alga|phyto|plankton|diatom|جلبک|فیتو','algae'],['fern|سرخس','fern'],['flower|گل','flowerp'],['tree|plant|shrub|leaf|oak|acorn|درخت|گیاه|بوته','tree'],['hare|rabbit|خرگوش','hare'],['mouse|vole|rat|rodent|موش','mouse'],['fox|wolf|jackal|dog|روباه|گرگ','fox'],['deer|gazelle|antelope|goat|elk|آهو|گوزن|بز','deer'],['owl|جغد','owl'],['eagle|hawk|falcon|osprey|عقاب|شاهین','hawk'],['bird|duck|heron|gull|sparrow|پرنده|مرغ','bird'],['snake|مار','snake'],['frog|toad|قورباغه|وزغ','frog'],['shark|کوسه','shark'],['fish|perch|trout|pike|carp|tuna|cod|ماهی','fish'],['fung|mushroom|decompos|قارچ','mushroom'],['bacter|microb|باکتری|میکروب','bacteria'],['human|people|انسان','person'],['lizard|مارمولک','tetrapod']];const m=M.find(v=>v[0].split('|').some(k=>q.includes(k)));return m?m[1]:'mammal'};
def('foodweb',{en:'Food web',g:'bio',n:'شبکه‌ی غذایی',k:'زنجیره غذایی اکوسیستم شکار شکارچی سطح تروفی انقراض food web chain ecosystem predator prey trophic level extinction cascade biodiversity',
 d:{links:'Grass>Hare; Grass>Grasshopper; Tree>Deer; Tree>Mouse; Grass>Mouse; Grasshopper>Frog; Mouse>Fox; Hare>Fox; Hare>Eagle; Mouse>Snake; Frog>Snake; Snake>Eagle',rm:'',lev:1,w:470},par:[['links','پیوندها (طعمه>شکارچی؛)|Links (prey>predator;)','text'],['rm','گونه‌ی حذف‌شده|Removed species','text'],['lev','سطح تروفی|Trophic levels',0,1,1],['w','پهنا|Width',340,680,1]],
 draw(p,g,L){const E0=String(p.links).split(/[;؛\n]/).map(t=>t.split('>').map(v=>v.trim()).filter(Boolean)).filter(v=>v.length===2&&v[0]!==v[1]).slice(0,30),N=[...new Set(E0.flat())].slice(0,14),ed=E0.map(e=>e.map(v=>N.indexOf(v))).filter(e=>e[0]>=0&&e[1]>=0);if(!N.length)return T(0,0,'Prey > Predator',20,L.ink);
  /* trophic level = 1 + mean level of the prey */
  const tl=N.map(()=>1);for(let k=0;k<40;k++)N.forEach((_,i)=>{const q=ed.filter(e=>e[1]===i);if(q.length)tl[i]=min(8,1+q.reduce((a,e)=>a+tl[e[0]],0)/q.length)});
  const dead=new Set(),rm=N.findIndex(v=>v.toLowerCase()===String(p.rm).trim().toLowerCase()&&p.rm);if(rm>=0){dead.add(rm);for(let k=0;k<N.length;k++)N.forEach((_,i)=>{const q=ed.filter(e=>e[1]===i);if(q.length&&q.every(e=>dead.has(e[0])))dead.add(i)})}
  const rk=tl.map(v=>round(v)),lv=[...new Set(rk)].sort((a,b)=>a-b),hy=112,Y=v=>-(lv.indexOf(v)-(lv.length-1)/2)*hy,pos=[];lv.forEach(v=>{const q=N.map((_,i)=>i).filter(i=>rk[i]===v);if(v!==lv[0])q.sort((a,b)=>{const m=i=>{const e=ed.filter(e=>e[1]===i&&pos[e[0]]);return e.length?e.reduce((s,x)=>s+pos[x[0]][0],0)/e.length:0};return m(a)-m(b)});q.forEach((i,j)=>pos[i]=[(q.length>1?(j/(q.length-1)-.5)*min(p.w,q.length*(p.w/2.6))*(q.length<4?[.72,1,.66,.95][lv.indexOf(v)%4]:1):0),Y(v)+(j%2?8:-8)*(q.length>2?1:0)])});
  const cc=[L.c,L.a,L.d,L.b,L.b,L.b,L.b,L.b],Rr=36;let s='';
  ed.forEach(([a,b])=>{const u=pos[a],v=pos[b],off=dead.has(a)||dead.has(b),l=hypot(v[0]-u[0],v[1]-u[1])||1,dx=(v[0]-u[0])/l,dy=(v[1]-u[1])/l,k=(v[0]-u[0])*.08,x1=u[0]+dx*(Rr+2),y1=u[1]+dy*(Rr+2),eo=dy<-.45?Rr+26:Rr+6,x2=v[0]-dx*eo,y2=v[1]-dy*eo,c=off?mix(L.ink,L.paper,.75):mix(cc[rk[b]-1],L.ink,.15);s+=off?S(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`,c,2.4,'stroke-dasharray="3 7"'):qarr(x1,y1,(x1+x2)/2+dy*k,(y1+y2)/2-dx*k,x2,y2,c,3.6,10)});
  N.forEach((t,i)=>{const[x,y]=pos[i],d=dead.has(i),c=d?'#a4adb8':cc[rk[i]-1],q=C(x+2,y+4,Rr,'#10182a','opacity=".14"')+C(x,y,Rr,g.lin(mix('#ffffff',c,.12),mix('#ffffff',c,.4)),`stroke="${c}" stroke-width="3.4"`)+G(x-1,y+1,0,CR[crOf(t)](g),.74);s+=(d?`<g opacity=".38">${q}</g>`+(i===rm?S(`M${f(x-22)} ${f(y-22)}l44 44m0 -44l-44 44`,'#d8402f',6):''):q)+`<text x="${f(x)}" y="${f(y+Rr+19)}" font-size="18" font-weight="700" text-anchor="middle" fill="${L.ink}" stroke="${L.paper}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(t.slice(0,14))}</text>`;
   if(p.lev&&!d)s+=lg(C(x+27,y-27,15,g.sph(c)))+T(x+27,y-21,+tl[i].toFixed(1),18,'#fff')});return s}});

def('lifetime',{en:'Timeline of life forms',g:'bio',n:'خط زمان پیدایش جانداران',k:'فرگشت تکامل زمین‌شناسی دوره انقراض سنگواره evolution timeline geological periods fossils mass extinction Cambrian Jurassic paleontology',
 d:{from:541,n:9,ext:1,w:640,lab:1},par:[['from','آغاز (میلیون سال پیش)|Start (Ma)',140,541,1],['n','تعداد جاندار|Life forms',2,9,1],['ext','انقراض‌های بزرگ|Mass extinctions',0,1,1],['lab','نام‌ها|Names',0,1,1],['w','پهنا|Width',480,900,1]],
 draw(p,g,L){const PR=[['Cambrian','Cm',541,'#7fa056'],['Ordovician','O',485.4,'#009270'],['Silurian','S',443.8,'#b3e1b6'],['Devonian','D',419.2,'#cb8c37'],['Carboniferous','C',358.9,'#67a599'],['Permian','P',298.9,'#f04028'],['Triassic','T',251.9,'#812b92'],['Jurassic','J',201.3,'#34b2c9'],['Cretaceous','K',145,'#7fc64e'],['Paleogene','Pg',66,'#fd9a52'],['Neogene','N',23,'#ffe619']],F=[['trilobite','Trilobites',521],['fern','Land plants',470],['fish','Jawed fish',439],['tetrapod','Tetrapods',375],['dino','Dinosaurs',233],['mammal','Mammals',205],['bird','Birds',150],['flowerp','Flowers',132],['person','Humans',.3]].filter(v=>v[2]<=p.from),W=p.w,t0=p.from,X=t=>W/2-t/t0*W;let s='';
  PR.forEach(([n,a,st,c],i)=>{const e=i<PR.length-1?PR[i+1][2]:0;if(e>=t0)return;const x=X(min(st,t0)),x2=X(e),w=x2-x;s+=R(x,-16,w,34,0,g.lin(lt(c,.3),dk(c,.1)))+S(`M${f(x)} -16V18`,'#ffffff',1.4);const t=w>n.length*9.6+8?n:w>a.length*11+5?a:'';if(t)s+=T(x+w/2,7.5,t,18,/Sil|Neo|Paleog|Cret/.test(n)?'#2b2416':'#ffffff')});
  s+=R(-W/2,-16,W,34,3,'none',`stroke="${L.ink}" stroke-width="2"`);const st=t0>350?100:t0>180?50:25;for(let t=0;t<=t0;t+=st)s+=S(`M${f(X(t))} 18v7`,L.ink,2)+T(X(t),43,t||'0 Ma',18,L.ink,'middle',400);
  /* icons alternate above and below, pushed apart in each lane */
  const Q=F.slice(-round(p.n)),lane=[[],[]];Q.forEach((q,i)=>lane[i%2].push({q,x:X(q[2]),x0:X(q[2])}));lane.forEach((l,k)=>{const gp=p.lab?112:84;for(let it=0;it<60;it++){for(let i=1;i<l.length;i++){const d=gp-(l[i].x-l[i-1].x);if(d>0){l[i].x+=d/2;l[i-1].x-=d/2}}l.forEach(o=>o.x=clamp(o.x,-W/2+34,W/2-34))}l.forEach(o=>{const y=k?132:-104;s+=S(`M${f(o.x0)} ${k?18:-16}${k?`V52`:`V-34`}L${f(o.x)} ${k?y-42:y+44}`,L.ink,1.8,'opacity=".55"')+C(o.x0,k?18:-16,4,L.ink)+C(o.x,y,36,g.lin(mix('#ffffff',L.a,.08),mix('#ffffff',L.a,.32)),`stroke="${L.a}" stroke-width="3"`)+G(o.x,y,0,CR[o.q[0]](g),.76)+(p.lab?T(o.x,k?y+56:y-64,o.q[1],18,L.ink)+T(o.x,k?y+76:y-44,o.q[2]>=1?`${round(o.q[2])} Ma`:'0.3 Ma',18,L.ink,'middle',400):'')})});
  if(p.ext)[444,372,252,201,66].filter(t=>t<=t0).forEach(t=>s+=P(`M${f(X(t))} -14L${f(X(t)-8)} -30H${f(X(t)+8)}Z`,'#d8402f',`stroke="${L.paper}" stroke-width="1.6"`));return s}});

def('nodule',{en:'Nitrogen-fixing root nodule',g:'bio',n:'گرهک تثبیت نیتروژن',k:'ریزوبیوم حبوبات باکتروئید لگ‌هموگلوبین نیتروژناز nodule rhizobium legume nitrogen fixation bacteroid nitrogenase leghaemoglobin ammonium symbiosis soil',
 d:{act:80,no3:0,dens:70,n:4,lab:1},par:[['act','فعالیت نیتروژناز (%)|Nitrogenase activity (%)',0,100,1],['no3','نیترات خاک (mM)|Soil nitrate (mM)',0,20,.5],['dens','تراکم باکتروئید|Bacteroid density',5,100,1],['n','گرهک‌های کوچک|Small nodules',0,6,1],['lab','برچسب|Labels',0,1,1]],
 draw(p,g,L){const v=p.act/100/(1+p.no3/3),rc='#e3cfa3',pk=mix('#8fa870','#d8566a',clamp(v*1.25)),r=rng(19);let s='';
  s+=S('M-150 -128Q-190 -120 -204 -100M-96 -140Q-110 -176 -140 -184M60 -144Q80 -176 112 -180M130 -120Q168 -112 190 -124',dk(rc,.08),5)+tube('M-212 -118C-120 -136 60 -146 212 -112',40,rc)+S('M-212 -118C-120 -136 60 -146 212 -112','#c98f7f',8,'opacity=".7"')+S('M-212 -118C-120 -136 60 -146 212 -112','#7fa7d0',3,'stroke-dasharray="14 6" opacity=".9"');
  const sm2=[[-160,-94,17],[150,-92,18],[-172,-150,12],[112,-164,14],[186,-94,12],[-190,-92,10]];for(let i=0;i<p.n;i++){const[x,y,z]=sm2[i];s+=C(x,y,z,g.sph(mix(rc,pk,.35)))}
  const o=blob(rng(2),0,22,132,122,12,.05),i1=blob(rng(2),0,24,114,104,12,.05),i2=blob(rng(2),0,28,96,86,12,.05);s+=`<g transform="translate(5 7)">${P(o,'#10182a','opacity=".16"')}</g>`+P(o,g.sph(rc),`stroke="${dk(rc,.3)}" stroke-width="2"`)+P('M-34 -112Q0 -96 34 -112L26 -70H-26Z',rc)+P(i1,lt(rc,.35));
  s+=S('M0 -116C-6 -88 -50 -78 -84 -44C-108 -18 -108 40 -84 78M0 -116C6 -88 50 -78 84 -44C108 -18 108 40 84 78','#7fa7d0',7)+S('M0 -116C-6 -88 -50 -78 -84 -44C-108 -18 -108 40 -84 78M0 -116C6 -88 50 -78 84 -44C108 -18 108 40 84 78','#c98f7f',2.4);
  const q=[],R2=rng(8);let tr=0;while(q.length<26&&tr++<900){const a=R2()*TAU,z=sqrt(R2()),x=cos(a)*z*92,y=28+sin(a)*z*82;if(q.every(b=>hypot(b[0]-x,b[1]-y)>25))q.push([x,y])}const bxx=Array.from({length:24},(_,i)=>[cos(i/24*TAU)*98,28+sin(i/24*TAU)*88]);
  s+=P(i2,dk(pk,.35));vor(q,bxx).forEach((c,i)=>{if(c.length<3)return;s+=P(rp(shrink(c,.93),.8),g.sph(lt(pk,.12)));const m=c.reduce((a,b)=>[a[0]+b[0]/c.length,a[1]+b[1]/c.length],[0,0]),h=min(...c.map(b=>hypot(b[0]-m[0],b[1]-m[1])));for(let k=0;k<p.dens*.075;k++){const a=k*2.4+i,z=sqrt((k+.4)/(p.dens*.075+1))*h*.86,X=m[0]+cos(a)*z,Y=m[1]+sin(a)*z;s+=G(X,Y,k*70+i*31,S('M-4.4 0H4.4','#5e2b52',4)+S('M-3.6 -.8H3','#d9a3cb',1.3))}});
  const nN=round(v*4);for(let i=0;i<nN;i++)s+=`<g><animateMotion path="M${-210+i*4} ${70+i*13}Q-150 ${60+i*8} -78 ${30+i*8}" dur="4s" begin="-${f(i*4/nN+.4)}s" repeatCount="indefinite"/>${ball(g,-5,0,5.6,'#4767d8')+ball(g,5,0,5.6,'#4767d8')}</g>`+`<g><animateMotion path="M${10+i*3} ${10-i*4}Q40 -60 6 -96Q0 -124 ${40+i*14} -136" dur="4s" begin="-${f(i*.6+.2)}s" repeatCount="indefinite"/>${mol(g,'NH₃',0,0,.5)}</g>`;
  s+=qarr(-206,96,-170,84,-138,64,L.d,5,12)+T(-206,124,'N₂',24,L.d)+qarr(138,66,178,40,186,-66,L.b,5,12)+T(196,30,p.lab?'NH₄⁺':'NH₄⁺',24,L.b,'start');
  s+=qarr(-60,-168,-34,-164,-12,-140,L.c,4.4,11)+T(-68,-166,'Sugar',18,L.ink,'end');
  return s+T(0,176,'N₂ + 8 H⁺ + 8 e⁻ → 2 NH₃ + H₂',18,L.ink)+(p.lab?T(0,200,`Fixation ${round(v*100)}%`,18,L.ink,'middle',400):'')}});

def('thylakoid',{en:'Light reactions in the thylakoid',g:'bio',n:'واکنش‌های نوری در تیلاکوئید',k:'فتوسنتز فتوسیستم زنجیره انتقال الکترون سنتز ATP photosynthesis photosystem II I cytochrome b6f ATP synthase electron transport NADPH thylakoid lumen stroma proton gradient',
 d:{light:80,dcmu:0,unc:0,cyc:0,lab:1},par:[['light','نور|Light',0,100,1],['dcmu','مهار PSII (علف‌کش)|PSII blocked (herbicide)',0,1,1],['unc','نشت پروتون (%)|Proton leak (%)',0,100,1],['cyc','جریان چرخه‌ای|Cyclic flow',0,1,1],['lab','برچسب|Labels',0,1,1]],
 draw(p,g,L){const lf=p.light/(p.light+22),lin=p.dcmu?0:lf,cy=p.cyc?lf*.35:0,H=clamp((lin+cy)*(1-p.unc/100)*1.05),W=300,gr='#5da24a';let s='';
  s+=R(-W,-140,W*2,122,14,mix(L.wash,'#b8dca0',.35),'opacity=".55"')+R(-W,18,W*2,112,14,mix(L.wash,'#f0d27a',.25+H*.4),'opacity=".75"')+bil(g,-W+6,W-6,()=>-12,'#8cc06a','#6fa552');
  const pr=(x,w,h,c,t,tx=0,ty=7)=>G(x,0,0,P(`M${-w/2} -34C${-w/2-4} ${-h*.62} ${-w*.2} ${-h*.66} 0 ${-h*.6}C${w*.2} ${-h*.66} ${w/2+4} ${-h*.62} ${w/2} -34C${w/2-5} -8 ${w/2-5} 12 ${w/2} 32C${w/2+2} ${h*.58} ${w*.2} ${h*.62} 0 ${h*.56}C${-w*.2} ${h*.62} ${-w/2-2} ${h*.58} ${-w/2} 32C${-w/2+5} 12 ${-w/2+5} -8 ${-w/2} -34Z`,g.sph(c))+S(`M${-w*.32} -26C${-w*.28} -6 ${-w*.28} 10 ${-w*.32} 28`,'#fff',3.4,'opacity=".4"'))+(p.lab?T(x+tx,ty,t,18,'#ffffff'):'');
  const sun=(x)=>p.light>2?[0,1,2].map(i=>{const X=x-34+i*13;return S(`M${X-36} -158q9 -2 9 6t9 6t9 6t9 6t9 6`,'#f2b632',2.4+p.light*.022,`opacity="${f(.35+p.light/155)}"`)}).join('')+poly([[x+4,-108],[x+11,-124],[x-9,-116]],'fill="#f2b632"'):'';
  const col=p.dcmu?'#9aa5a0':'#3f9a52';s+=pr(-216,84,98,col,'PSII',0,-30)+pr(-62,70,92,'#c98a3a','b₆f',4,-22)+pr(76,84,98,'#2f8f86','PSI',12,38);
  /* ATP synthase */
  s+=G(224,0,0,R(-24,-26,48,58,10,g.tube('#9a86d0'))+[0,1,2,3].map(i=>R(-23+i*12,-26,10,58,5,g.lin(lt('#9a86d0',.35),dk('#9a86d0',.25),0))).join('')+R(-5,-62,10,40,3,g.lin('#d8cdf0','#7f6bb8',0))+[[-24,-78],[24,-78],[0,-70]].map(([x,y],i)=>E(x,y,19,25,g.sph(i%2?'#e07f9a':'#c9607f'))).join('')+E(0,-98,20,9,lt('#c9607f',.3),'opacity=".5"')+S('M34 28V-66Q34 -88 24 -96',dk('#9a86d0',.2),5));if(p.lab)s+=T(226,-124,'ATP synthase',18,L.ink);
  s+=E(-138,-2,13,9,g.sph('#e6c033'))+T(-138,-29,'PQ',18,L.ink)+E(10,46,14,9,g.sph('#4a8fd0'))+T(10,74,'PC',18,L.ink);
  const pa='M-216 48C-216 0 -208 -30 -186 -20C-160 -8 -110 -8 -92 0C-60 10 -50 38 -20 46C10 54 40 46 58 30C66 10 72 -20 84 -46Q100 -72 140 -92',ce='#1f5fd0';
  if(lin>.02){s+=S(pa,'#ffffff',2.6,'opacity=".7" stroke-dasharray="2 7"');const n=round(lin*9);for(let i=0;i<n;i++)s+=orb(pa,f(5.5/max(.3,lin)),i*(5.5/max(.3,lin))/n+.1,C(0,0,8,ce)+T(0,5,'−',18,'#fff'))}
  if(cy)s+=qarr(84,-52,10,-116,-52,-52,ce,3.4,10,'stroke-dasharray="7 6"');
  s+=sun(-216)+sun(76);if(p.dcmu)s+=C(-176,-54,14,g.sph('#d8402f'))+S('M-182 -60l12 12m0 -12l-12 12','#fff',3.4);
  /* protons: concentration in the lumen follows the flux */
  const r=rng(6),nh=round(3+H*22);for(let i=0;i<nh;i++){const x=-W+22+(i+.5)/nh*(W*2-44)+(r()-.5)*12,y=84+(i%3)*15+r()*5;s+=C(x,y,8.4,g.sph(L.b))+T(x,y+6,'+',18,'#fff')}
  if(H>.05)for(let i=0;i<3;i++)s+=orb('M224 92V-40',f(1.6/H),i*1.6/H/3,C(0,0,6.6,L.b)+T(0,5.5,'+',16.0,'#fff').replace('font-size="16"','font-size="18"'));
  const D=L.ink;s+=T(-262,72,'2 H₂O',18,D)+(lin>.02?T(-176,72,'O₂',20,L.b)+arr(-236,66,-192,66,D,2.6,7):'');
  s+=(lin>.02?arr(140,-90,136,-108,D,3,8)+T(122,-122,'NADPH',18,D):'')+(H>.05?T(146,-50,'ATP',20,L.b)+arr(196,-104,146,-70,L.b,3,8):'');
  return s+(p.lab?T(-108,-118,'Stroma',18,D,'start')+T(-W+10,122,'Lumen',18,D,'start'):'')+T(0,156,`ATP ${round(H*100)}%   NADPH ${round(lin*100)}%   lumen pH ${(7.8-H*2.2).toFixed(1)}`,18,L.ink)}});

/* ---------- pharmacology curves ---------- */
def('pkcurve',{en:'Pharmacokinetic curve',g:'med',n:'منحنی غلظت دارو',k:'فارماکوکینتیک نیمه عمر دوز غلظت پلاسما pharmacokinetics half-life dose plasma concentration one-compartment therapeutic window steady state dosing interval',
 d:{dose:500,ka:1.2,t12:6,vd:40,int:8,n:4},par:[['dose','دوز (mg)|Dose (mg)',50,1500,10],['ka','جذب kₐ (1/h)|Absorption kₐ (1/h)',.1,4,.1],['t12','نیمه‌عمر (ساعت)|Half-life (h)',.5,24,.5],['vd','حجم توزیع (L)|Volume of distribution (L)',5,120,1],['int','فاصله‌ی دوز (ساعت)|Dosing interval (h)',2,24,1],['n','تعداد دوز|Doses',1,6,1]],
 draw(p,g,L){const ke=Math.LN2/p.t12,ka=max(p.ka,ke*1.08),F=p.dose/p.vd*ka/(ka-ke),n=round(p.n),Tm=p.int*(n-1)+max(p.t12*4.2,p.int*1.6),Cf=t=>{let v=0;for(let i=0;i<n;i++){const u=t-i*p.int;if(u>0)v+=F*(exp(-ke*u)-exp(-ka*u))}return v},tmx=log10(ka/ke)*2.302585/(ka-ke),CC=fnp(t=>[Cf(t),t],0,Tm,1200),[Cmx,tpk]=CC.reduce((a,b)=>b[0]>a[0]?b:a);
  const x0=-230,y0=116,w=470,h=236,X=t=>x0+t/Tm*w,Y=v=>y0-v/(Cmx*1.1)*h*.94,MEC=Cmx*.3,MTC=Cmx*.92;let s='';
  s+=R(x0,Y(MTC),w,Y(MEC)-Y(MTC),0,'#3fae5a','opacity=".14"')+S(`M${x0} ${f(Y(MEC))}H${x0+w}M${x0} ${f(Y(MTC))}H${x0+w}`,'#3fae5a',1.8,'stroke-dasharray="6 5"')+T(x0+w-2,Y(MTC)-8,'Therapeutic window',18,'#2f8f52','end');
  const Q=fnp(t=>[X(t),Y(Cf(t))],0,Tm,420);s+=P(L2(Q)+`L${f(X(Tm))} ${y0}L${x0} ${y0}Z`,L.a,'opacity=".18"')+S(L2(Q),L.a,4.4)+axes(L,x0,y0,w,h,'','');
  for(let i=0;i<n;i++)s+=P(`M${f(X(i*p.int))} ${y0+30}l-8 14h16Z`,L.b)+C(X(i*p.int),y0+22,9,g.sph(L.b));
  const st=[1,2,4,6,12,24,48].find(v=>Tm/v<=8)||72;for(let t=0;t<=Tm;t+=st)s+=S(`M${f(X(t))} ${y0}v5`,L.ink,2)+T(X(t),y0+68,t,18,L.ink,'middle',400);
  s+=T(x0+w/2,y0+94,'Time (h)',18,L.ink)+T(x0+10,y0-h-16,'Plasma concentration (mg/L)',18,L.ink,'start');
  s+=S(`M${f(X(tpk))} ${f(Y(Cmx))}V${y0}`,L.ink,1.6,'stroke-dasharray="4 5" opacity=".6"')+ball(g,X(tpk),Y(Cmx),8,L.a);
  const AUC=p.dose*n/(p.vd*ke);return s+T(x0,y0-h-50,`Cₘₐₓ ${Cmx.toFixed(1)} mg/L`,20,L.a,'start')+T(x0+174,y0-h-50,`tₘₐₓ ${tmx.toFixed(1)} h, t½ ${+p.t12} h`,18,L.ink,'start',400)+T(x0+w,y0-h-50,`AUC ${big(AUC)} mg·h/L`,18,L.ink,'end',400)}});


def('doseresp',{en:'Dose-response curve',g:'med',n:'منحنی دوز-پاسخ',k:'دوز پاسخ EC50 هیل اثر دارو آنتاگونیست dose response EC50 IC50 Hill slope efficacy potency agonist antagonist pharmacology sigmoid',
 d:{ec50:50,hill:1,emax:100,ant:0,n2:0,err:8},par:[['ec50','EC₅₀ (nM)|EC₅₀ (nM)',.1,1000,.1],['hill','شیب هیل|Hill slope',.4,4,.1],['emax','بیشینه‌ی اثر (%)|Maximal effect (%)',10,100,1],['ant','جابه‌جایی با آنتاگونیست (برابر)|Antagonist shift (×)',0,100,1],['n2','منحنی دوم|Second curve',0,1,1],['err','خطای داده|Data scatter',0,25,1]],
 draw(p,g,L){const lo=-2,hi=4,x0=-210,y0=120,w=420,h=240,X=u=>x0+(u-lo)/(hi-lo)*w,Y=v=>y0-v/110*h*.94,E1=(u,k,em)=>em*10**(u*p.hill)/(10**(u*p.hill)+(p.ec50*k)**p.hill),r=rng(23);let s='';
  s+=[0,25,50,75,100].map(v=>S(`M${x0} ${f(Y(v))}H${x0+w}`,L.ink,1,'opacity=".12"')+T(x0-9,Y(v)+6,v,18,L.ink,'end',400)).join('');
  const cv=(k,c,dash)=>{const Q=fnp(u=>[X(u),Y(E1(u,k,p.emax))],lo,hi,90);return S(L2(Q),c,4.6,dash||'')};
  if(p.ant>0&&p.n2)s+=cv(max(1,p.ant),L.b);s+=cv(1,L.a);if(p.n2&&!p.ant)s+=cv(.1,L.d,'stroke-dasharray="9 7"');
  const pts=[-1.6,-1,-.5,0,.4,.8,1.3,2,2.8,3.6];pts.forEach(u=>{if(u<lo||u>hi)return;const v=E1(u,1,p.emax),e=p.err*(r()*2-1)*.6,E2=p.err*.8;s+=S(`M${f(X(u))} ${f(Y(v+e-E2))}V${f(Y(v+e+E2))}m-6 0h12m-12 ${f(Y(v+e-E2)-Y(v+e+E2))}h12`,L.a,2,'opacity=".8"')+C(X(u),Y(v+e),6,L.a)+C(X(u)-1.6,Y(v+e)-1.8,2.2,'#fff','opacity=".55"')});
  s+=axes(L,x0,y0,w,h,'','');for(let d=lo;d<=hi;d++)s+=S(`M${f(X(d))} ${y0}v5`,L.ink,2)+T(X(d),y0+24,d===0?'1':`10${sup(d)}`,18,L.ink,'middle',400);
  s+=T(x0+w/2,y0+50,'Concentration (nM)',18,L.ink)+T(x0+6,y0-h-6,'Response (%)',18,L.ink,'start');
  const ux=log10(p.ec50);if(ux>=lo&&ux<=hi)s+=S(`M${f(X(ux))} ${y0}V${f(Y(p.emax/2))}H${x0}`,L.ink,1.8,'stroke-dasharray="4 5" opacity=".7"')+ball(g,X(ux),Y(p.emax/2),8,L.a)+T(X(ux)-13,Y(p.emax/2)-11,'EC₅₀',18,L.a,'end');
  if(p.ant>0&&p.n2){const u2=log10(p.ec50*max(1,p.ant));if(u2<=hi)s+=ball(g,X(u2),Y(p.emax/2),8,L.b)+T(min(x0+w,X(u2)+12),Y(p.emax/2)+24,`× ${+p.ant}`,18,L.b,'start')}
  return s+T(x0+w,y0-h-6,`Eₘₐₓ ${+p.emax}%, nH ${(+p.hill).toFixed(1)}`,18,L.ink,'end',400)}});
SF.H.labs('microscope','centrifuge','pcr','gel','petri','sanger','flowcyto','massspec','hplc','xrd','titration','incubator','bioreactor','fumehood','glovebox','balance','spectro','organoid','spheroid','crisprflow','insectlife','flower','seedgerm','fish','foodweb','lifetime','nodule','thylakoid','pkcurve','doseresp');
}
