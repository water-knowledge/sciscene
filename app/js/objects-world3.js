/* World objects, part 3: agriculture, food, earth and environment. Needs objects-world.js (SF.W). Part 4 is objects-world4.js */
{
const {mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const {pt,ln,pth,st,el,rc,tx,sm,spin,run,flow,arr,glow,iso,ibox,vcyl,hcyl,mesh,skirt,pine,crown,tree,cloud}=SF.W;
const PI=Math.PI,PI2=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,exp=Math.exp,hyp=Math.hypot,clamp=(v,a,b)=>max(a,min(b,v)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const night=L=>parseInt(L.paper.slice(1,3),16)<90;
const at=(x,y,b,s=1,z='')=>`<g transform="translate(${f(x)} ${f(y)})${s!==1?` scale(${s})`:''}${z}">${b}</g>`;
const rot=(a,b,x=0,y=0)=>`<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">${b}</g>`;
const seq=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const shadow=(x,y,a,b,o=.2)=>el(x,y,a,b,'#1a1230',`opacity="${o}"`);
/* A cut block of ground: profile T(x), pushed back by E, strata [[bottom, colour, colour2]] and a surface colour surf(x) */
const fn=v=>typeof v==='function'?v:()=>v;
const sect=(g,x0,x1,E,T,lays,surf,n=48)=>{const X=seq(x0,x1,n);let s='',i=0;T=fn(T);const S=fn(surf);
 const col=i=>{const m=(T(X[i+1])-T(X[i]))/(X[1]-X[0]),l=clamp(Math.round(-m*4)/10,-.4,.3),c=S((X[i]+X[i+1])/2);return l>0?lt(c,l):dk(c,-l)};
 while(i<n){const c=col(i);let e=i+1;while(e<n&&col(e)===c)e++;const a=X.slice(i,e+1).map(x=>[x,T(x)]);s+=poly([...a,...a.map(q=>[q[0]+E[0],q[1]+E[1]]).reverse()],`fill="${c}" stroke="${c}" stroke-width=".6"`);i=e}
 let P=T;lays.forEach(([b,c,c2],li)=>{b=fn(b);const Q=P,B=x=>max(Q(x),b(x));const a=X.map(x=>[x,Q(x)]),d=X.map(x=>[x,B(x)]);if(d.some((q,i)=>q[1]-a[i][1]>.3))s+=poly([...a,...d.reverse().map(q=>[q[0],q[1]+(li<lays.length-1?.8:0)])],`fill="${g.lin(c,c2||dk(c,.16))}"`)+(B(x1)-Q(x1)>.3?poly([[x1,Q(x1)],[x1+E[0],Q(x1)+E[1]],[x1+E[0],B(x1)+E[1]+(li<lays.length-1?.8:0)],[x1,B(x1)+(li<lays.length-1?.8:0)]],`fill="${dk(c,.4)}"`):'');P=B});return s};
const grit=(r,n,x0,x1,a,b,c,w=2.2,o=.6)=>{a=fn(a);b=fn(b);let q='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),A=a(x),B=b(x);if(B-A>3)q+=`M${f(x)} ${f(A+2+r()*(B-A-4))}h${f(1+r()*3.4)}`}return q?st(q,c,w,`opacity="${o}"`):''};
/* Neutral standing or sitting figure, h = height, hands given in units of h/100 from the feet */
const man=(x,y,h,o={})=>{const c=o.c||'#4f7fb8',p=o.p||'#46506a',k=o.s||'#d9a27c',hr=o.hair||'#4a3326',A=o.arms||[[-17,-46],[17,-46]],u=h/100;let s='';
 const arm=(i,cc)=>{const S=[i?11:-11,-75],H=A[i],e=[(S[0]+H[0])/2+(i?4:-4),(S[1]+H[1])/2+4];return ln([S,e,H],cc,7)+`<circle cx="${f(H[0])}" cy="${f(H[1])}" r="3.6" fill="${k}"/>`};
 s+=o.sit?ln([[-5,-46],[17,-46],[18,-6]],dk(p,.25),10)+ln([[2,-46],[23,-45],[24,-4]],p,10)+ln([[19,-3],[27,-3]],'#2c2f38',6):ln([[5,-48],[6,-4]],dk(p,.25),10)+ln([[-5,-48],[-6,-4]],p,10)+ln([[-7,-2],[-11,-2]],'#2c2f38',5)+ln([[7,-2],[11,-2]],'#2c2f38',5);
 s+=arm(1,dk(c,.28))+rc(-3.4,-87,6.8,9,dk(k,.15))+pth('M-15 -73Q-14 -80 -5 -81H5Q14 -80 15 -73L11.5 -44H-11.5Z',`fill="${lt(c,.1)}"`)+pth('M5 -81Q14 -80 15 -73L11.5 -44H3Z',`fill="${dk(c,.2)}" opacity=".6"`)+(o.coat?pth('M-15 -73L-13 -28H-2V-78ZM15 -73L13 -28H2V-78Z',`fill="${o.coat}"`)+pth('M15 -73L13 -28H7V-79Z',`fill="${dk(o.coat,.2)}" opacity=".6"`):'');
 s+=`<circle cx="0" cy="-94" r="9.4" fill="${k}"/><path d="M0 -84.600a9.400 9.400 0 0 0 6.600 -16q0 9 -9 15.600z" fill="${dk(k,.2)}" opacity=".6"/>`+pth(o.long?'M-10 -82Q-13 -105 0 -105.500Q13 -105 10 -82Q7 -84 8.500 -95Q-1 -95 -5 -100Q-8 -96 -8.500 -92Q-8 -84 -10 -82Z':'M-9.800 -93Q-11 -105 0 -105.500Q11 -105 9.800 -93Q8 -99 0 -99Q-7 -99 -9.800 -93Z',`fill="${hr}"`)+arm(0,c);
 return at(x,y,s,+(u).toFixed(3),o.flip?' scale(-1 1)':'')};
/* Simple house: front gable w wide, wall h high, depth e */
const house=(g,x,y,w,h,e,c='#f1e3cc',rf='#c8553a')=>{const pk=h+w*.42,E=[e,-e*.45];return poly([[x+w,y],[x+w,y-h],[x+w+E[0],y-h+E[1]],[x+w+E[0],y+E[1]]],`fill="${dk(c,.26)}"`)+poly([[x,y],[x,y-h],[x+w/2,y-pk],[x+w,y-h],[x+w,y]],`fill="${g.lin(lt(c,.25),c)}"`)+poly([[x+w/2,y-pk-2],[x+w/2+E[0],y-pk+E[1]-2],[x+w*1.08+E[0],y-h+E[1]+w*.05],[x+w*1.08,y-h+w*.05]],`fill="${g.lin(lt(rf,.12),dk(rf,.12))}"`)+ln([[x-w*.07,y-h+w*.05],[x+w/2,y-pk-1],[x+w*1.07,y-h+w*.05]],dk(rf,.25),max(1.6,w*.05))+rc(x+w*.4,y-h*.62,w*.22,h*.62,'#7a4a33')+rc(x+w*.12,y-h*.72,w*.18,h*.3,'#7fb6d6')+rc(x+w*.72,y-h*.72,w*.18,h*.3,'#7fb6d6')};
/* Rosette plant (lettuce) seen from the side */
const leafy=(x,y,s,c)=>{let o='';[[-1,.2],[1,.2],[-.72,.62],[.72,.62],[-.3,.95],[.34,.95],[0,1.05]].forEach(([a,b],i)=>{const X=x+a*s,Y=y-b*s,m=x+a*s*.35,n=y-b*s*.15;o+=pth(`M${f(x)} ${f(y)}Q${f(m-s*.42)} ${f(Y+s*.1)} ${f(X)} ${f(Y)}Q${f(m+s*.5)} ${f(n)} ${f(x)} ${f(y)}Z`,`fill="${[dk(c,.24),dk(c,.3),c,dk(c,.14),lt(c,.14),c,lt(c,.28)][i]}"`)});return o};
const cow=(x,y,s,o={})=>{const w=o.c||'#f4efe8',k=o.k||'#3a3338';let b=[-13,20].map(X=>rc(X,-20,5,20,dk(w,.35),2)).join('')+st('M27 -36Q34 -30 31 -14',dk(w,.25),1.8)+el(31,-13,1.8,3.4,k);
 b+=pth('M-25 -34Q-25 -42 -14 -42L20 -41Q29 -41 28 -30L26 -17Q8 -11 -17 -15Q-25 -20 -25 -34Z',`fill="${w}"`)+pth('M28 -30L26 -17Q8 -11 -17 -15Q-22 -18 -24 -26Q0 -18 28 -30Z',`fill="${dk(w,.24)}" opacity=".55"`)+pth('M-12 -42Q-15 -30 -5 -28Q5 -28 3 -42ZM13 -41Q10 -31 18 -27Q26 -26 28 -32Q28 -41 20 -41ZM-2 -14Q3 -23 10 -13Z',`fill="${k}"`)+el(13,-13.500,5,3.200,'#e9a9a0')+[-20,13].map(X=>rc(X,-19,5.6,19,w,2)+rc(X,-3,5.6,3.200,k,1)).join('');
 b+=o.up?pth('M-24 -36L-33 -50L-26 -53L-13 -41Z',`fill="${w}"`)+pth('M-28 -54Q-35 -57 -38 -51L-45 -43Q-45 -38 -40 -38L-31 -43Q-26 -47 -28 -54Z',`fill="${k}"`)+el(-42.500,-41,3.400,3,'#e9a9a0')+ln([[-28,-52],[-22,-54]],k,3):pth('M-22 -40L-38 -18L-31 -12L-17 -22Z',`fill="${w}"`)+pth('M-34 -21Q-41 -20 -41 -14L-43 -3Q-40 1 -36 -1L-30 -10Q-28 -18 -34 -21Z',`fill="${k}"`)+el(-40,-2.500,3.300,2.700,'#e9a9a0')+ln([[-33,-19],[-26,-20]],k,3);
 return at(x,y,b,s,o.flip?' scale(-1 1)':'')};
const bee=(x,y,s,a=0)=>at(x,y,`<g transform="rotate(${f(a)})">${el(-1,-5,3.6,6,'#dff1fb','opacity=".85" transform="rotate(-24)"')}${el(4,-5,3,5.200,'#c4e0ef','opacity=".85" transform="rotate(18)"')}${el(0,0,7.500,4.400,'#f3b52c')}<path d="M-3.500 -4v8M0 -4.400v8.800M3.500 -3.900v7.800" stroke="#3a2a14" stroke-width="1.900"/><circle cx="-7.500" cy="0" r="3" fill="#3a2a14"/></g>`,s);
const fish=(x,y,s,c,flip)=>at(x,y,`<path d="M-11 0Q-3 -7 7 -1L13 -5.500V5.500L7 1Q-3 7 -11 0Z" fill="${c}"/><path d="M-10 -.5Q-3 -6 6 -1.200Q-3 -2 -10 -.5Z" fill="${lt(c,.5)}"/><circle cx="-7" cy="-1" r="1.100" fill="#16202b"/>`,s,flip?' scale(-1 1)':'');
const grass=(r,n,x0,x1,y,h,c)=>{let q='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),k=h*(.6+r()*.6),Y=fn(y)(x);q+=`M${f(x)} ${f(Y)}q${f((r()-.5)*3)} ${f(-k*.6)} ${f((r()-.5)*h*.7)} ${f(-k)}`}return st(q,c,1.6)};
const panel=(g,x,y,w,h)=>poly([[x,y],[x+w*.24,y-h],[x+w*1.24,y-h],[x+w,y]],`fill="${g.lin('#4a7fc4','#1b3a72')}" stroke="#d5dde6" stroke-width="1.600"`)+st(`M${f(x+w*.33)} ${y}l${f(w*.24)} ${-h}M${f(x+w*.66)} ${y}l${f(w*.24)} ${-h}M${f(x+w*.12)} ${f(y-h/2)}h${w}`,'#8fb4e0',1);
const waves=(x,y,c,n=3,s=1)=>Array.from({length:n},(_,i)=>`<g>${st(`M${f(x+(6+i*7)*s*.7)} ${f(y-(6+i*7)*.7)}A${6+i*7} ${6+i*7} 0 0 ${s>0?1:0} ${f(x+(6+i*7)*s*.7)} ${f(y+(6+i*7)*.7)}`,c,2.600)}<animate attributeName="opacity" values=".3;1;.3" dur="1.800s" begin="-${f(1.8-i*.35)}s" repeatCount="indefinite"/></g>`).join('');
SF.W3={at,rot,seq,shadow,sect,grit,man,house,leafy,cow,fish,panel,waves,fn,ss,clamp,night,grass};

/* ───────── AGRICULTURE AND FOOD ───────── */
def('livestock',{n:'دامداری و چرای گاو',en:'Barn and grazing cattle',g:'agri',k:'دام گاو طویله مرتع چرا متان شیر livestock cattle dairy barn pasture grazing methane emission',
 d:{cows:4,grass:70,ch4:1,barn:1,tree:1},
 par:[['cows','شمار دام|Number of cattle',1,8,1],['grass','پوشش مرتع|Pasture cover',0,100,1],['ch4','گسیل متان|Methane emission',0,1,1],['barn','طویله|Barn',0,1,1],['tree','سایه‌ی درخت|Shade trees',0,1,1]],
 draw(p,g){const r=rng(9),q=p.grass/100,G=mix('#c2a469','#86b957',q);let s=sect(g,-190,120,[72,-96],50,[[60,mix('#9c7a4c','#5f8a3f',q)],[84,'#8a5f3a','#6b4629']],G,1);
  const D=(x,t)=>[x+72*t,50-96*t];let a='',b='';for(let i=0;i<p.grass*2.2;i++){const t=r()*.95,e=D(-186+r()*302,t),h=5+t*-1+q*3;(i%2?a+=`M${f(e[0])} ${f(e[1])}l${f(r()*3-1.5)} ${f(-h)}`:b+=`M${f(e[0])} ${f(e[1])}l${f(r()*3-1.5)} ${f(-h)}`)}
  if(q<.75)for(let i=0;i<(1-q)*14;i++){const t=.08+r()*.8,e=D(-170+r()*260,t);s+=el(e[0],e[1],16+r()*14,5+r()*3,'#a98452','opacity=".6"')}s+=st(a,'#5c9440',1.6)+st(b,'#a5d070',1.6);
  if(p.tree)s+=shadow(168,-34,30,7)+tree(160,-36,82)+tree(118,-42,58,'#6daa4b');
  if(p.barn){const x=-108,y=-14;s+=shadow(x+66,y+2,96,9)+poly([[x+74,y],[x+74,y-46],[x+150,y-72],[x+150,y-24]],'fill="#93342a"');[.2,.45,.7].forEach(t=>s+=poly([[x+74+76*t,y-12-25*t],[x+74+76*t,y-32-25*t],[x+74+76*(t+.13),y-35-25*t],[x+74+76*(t+.13),y-15-25*t]],'fill="#4b2320" stroke="#f1e6da" stroke-width="1.6"'));
   s+=poly([[x,y],[x,y-46],[x+14,y-74],[x+37,y-90],[x+60,y-74],[x+74,y-46],[x+74,y]],`fill="${g.lin('#d9573f','#b23b2c')}"`);let v='';for(let i=1;i<9;i++)v+=`M${x+i*8.2} ${y}v-${46+min(i,9-i)*6}`;s+=st(v,'#a23427',1);
   s+=poly([[x+37,y-94],[x+113,y-119],[x+138,y-103],[x+60,y-77]],`fill="${g.lin('#aab3bf','#8892a0')}"`)+poly([[x+60,y-77],[x+138,y-103],[x+154,y-73],[x+77,y-44]],`fill="${g.lin('#7e8896','#5e6775')}"`)+ln([[x-4,y-43],[x+13,y-76],[x+37,y-93],[x+61,y-76],[x+78,y-43]],'#f6eee4',4)+rc(x+20,y-36,34,36,'#5a2620')+ln([[x+20,y],[x+20,y-36],[x+54,y-36],[x+54,y],[x+20,y-36]],'#f6eee4',2.6)+rc(x+29,y-66,16,16,'#5a2620')+`<path d="M${x+29} ${y-66}h16v16h-16z" fill="none" stroke="#f6eee4" stroke-width="2.4"/>`}
  let fe='';for(let i=0;i<=9;i++){const e=D(-190,i/9*.96);fe+=`M${f(e[0]+4)} ${f(e[1])}v-15`}s+=st(fe,'#8c6a48',3)+ln([[-186,40],[-117,-52]],'#a98760',2.4)+ln([[-186,46],[-117,-46]],'#a98760',2.4);
  const S=[[-20,.18,1.05,0],[78,.42,.95,1],[-120,.07,1.12,1],[70,.06,1.15,0],[-20,.5,.86,0],[-108,.42,.9,0],[8,.02,1.18,1],[104,.24,1,1]].slice(0,p.cows).sort((a,b)=>b[1]-a[1]);
  S.forEach(([x,t,k,fl],i)=>{const e=D(x,t);s+=shadow(e[0],e[1],32*k,6*k)+cow(e[0],e[1],k,{flip:fl,up:i%3===1,k:i%3===2?'#8a4f2e':'#3a3338'});if(p.ch4){const X=e[0]+(fl?1:-1)*(i%3===1?44:40)*k,Y=e[1]-(i%3===1?54:22)*k;s+=`<g opacity=".95">${flow(`M${f(X)} ${f(Y)}q-7 -8 0 -16t0 -16t0 -16`,'#e8642c',3.4,1.2,'9 6')}</g>`+pth(`M${f(X-6)} ${f(Y-46)}l6 -11l6 11z`,'fill="#e8642c"');if(i===S.length-1){s+=rc(52,-160,56,26,'#fff4e6',12,'stroke="#e8642c" stroke-width="1.500"')+tx(80,-141,'CH₄','#c2481c',19)}}});
  return s}});

def('beehive',{n:'کندوی زنبور عسل',en:'Beehive and honeybees',g:'agri',k:'زنبور عسل گرده افشانی کندو شان گل honey bee pollination apiary hive frame flower pollinator',
 d:{supers:2,honey:65,bees:9,cut:1,fl:5},
 par:[['supers','طبقه‌ی عسل|Honey supers',0,3,1],['honey','پر بودن شان|Honey stored',0,100,1],['bees','زنبورهای پرواز|Flying bees',0,20,1],['fl','گل‌ها|Flowers',0,9,1],['cut','نمای درون|Cutaway',0,1,1]],
 draw(p,g){const r=rng(21),W=104,E=[46,-24],x=-70,cm=['#f0d9a8','#e8c98e'];let s=shadow(10,86,150,15,.16)+pth('M-168 84Q-60 70 60 72Q150 74 172 88Q100 104 -20 103Q-120 102 -168 84Z',`fill="${g.lin('#9cc76c','#6f9f4b')}"`)+grass(r,60,-150,150,x=>84+sin(x*.03)*5,9,'#5c9440');
  s+=poly([[x-8,72],[x+W+8,72],[x+W+8+E[0],72+E[1]],[x-8+E[0],72+E[1]]],'fill="#c79d68"')+rc(x-8,72,W+16,8,'#a97b48')+poly([[x+W+8,72],[x+W+8+E[0],72+E[1]],[x+W+8+E[0],80+E[1]],[x+W+8,80]],'fill="#7d5732"')+[x,x+W-10].map(X=>rc(X,80,10,14,'#8a6238')).join('')+rc(x+W+34,58,8,13,'#6b4a29');
  const box=(y,h,c,i)=>{let o=poly([[x+W,y],[x+W+E[0],y+E[1]],[x+W+E[0],y+h+E[1]],[x+W,y+h]],`fill="${dk(c,.3)}"`)+rc(x,y,W,h,g.lin(lt(c,.18),dk(c,.06)))+ln([[x,y+1],[x+W,y+1]],lt(c,.6),1.6)+poly([[x+W+14,y+h*.42-8],[x+W+32,y+h*.42-17],[x+W+32,y+h*.42-11],[x+W+14,y+h*.42-2]],`fill="${dk(c,.55)}"`);
   if(p.cut&&i){const X=x+8,Y=y+6,w=W-16,hh=h-11;o+=rc(X-2,Y-2,w+4,hh+4,'#5b3d1f',2)+rc(X,Y,w,hh,'#8a5c2a')+rc(X,Y,w,5,'#e2bd84');const R=4.6,dx=R*1.75,dy=R*1.52,e=['','',''];let k=0;for(let j=0;Y+9+j*dy<Y+hh-2;j++)for(let q=0;X+5+q*dx+(j%2)*dx/2<X+w-3;q++){const cx=X+5+q*dx+(j%2)*dx/2,cy=Y+10+j*dy,t=r()*100;const m=i===1?(hyp(cx-(X+w/2),(cy-Y-hh/2-4)*1.4)<30?2:t<p.honey?0:1):(t*.6+(cy-Y)/hh*40<p.honey?0:1);let h6='';for(let v=0;v<6;v++)h6+=(v?'L':'M')+f(cx+cos(v*PI/3+PI/6)*R*.92)+' '+f(cy+sin(v*PI/3+PI/6)*R*.92);e[m]+=h6+'Z'}
    o+=pth(e[0],`fill="${g.lin('#ffc93d','#e38f12')}"`)+pth(e[1],'fill="#6d451c"')+pth(e[2],'fill="#f1dcae"')}
   else o+=rc(x+W/2-14,y+h*.38,28,6,dk(c,.5),3);return o};
  s+=box(18,54,'#e9e2d2',1);s+=rc(x+16,65,W-32,6,'#2c2016',3)+poly([[x+4,72],[x+W-4,72],[x+W-12,80],[x-4,80]],'fill="#d9b27c"');let y=18;for(let i=0;i<p.supers;i++){y-=34;s+=box(y,34,cm[i%2],2+i)}
  s+=poly([[x-5,y-9],[x+W+5,y-9],[x+W+5+E[0],y-9+E[1]],[x-5+E[0],y-9+E[1]]],`fill="${g.lin('#ffffff','#dfe5ea')}"`)+rc(x-5,y-9,W+10,10,g.lin('#eef2f5','#b8c2cc'))+poly([[x+W+5,y-9],[x+W+5+E[0],y-9+E[1]],[x+W+5+E[0],y+1+E[1]],[x+W+5,y+1]],'fill="#8a95a1"');
  const F=[];for(let i=0;i<p.fl;i++){const X=[-128,122,148,-150,-106,104,162,-138,132][i],h=[58,64,44,36,30,34,70,78,26][i],c=['#e0637f','#9b6fd0','#f0b63a','#ffffff','#e0637f','#ffffff','#e0637f','#9b6fd0','#f0b63a'][i];F.push([X,88-h]);s+=st(`M${X} 90Q${X+4} ${90-h/2} ${X} ${88-h}`,'#4f8a3c',3)+pth(`M${X+1} ${90-h*.4}q14 -14 22 -8q-6 12 -22 8zM${X+1} ${90-h*.25}q-14 -12 -20 -4q6 9 20 4z`,'fill="#68a84c"');for(let a=0;a<8;a++)s+=el(X+cos(a*PI/4)*8,88-h+sin(a*PI/4)*8,5.6,3.6,a>2&&a<6?dk(c,.12):c,`transform="rotate(${a*45} ${f(X+cos(a*PI/4)*8)} ${f(88-h+sin(a*PI/4)*8)})"`);s+=`<circle cx="${X}" cy="${88-h}" r="5" fill="${g.sph('#e9a21c')}"/>`}
  for(let i=0;i<p.bees;i++){const a=i*2.4,R=60+(i*37%60),X=20+cos(a)*(R+50),Y=-14+sin(a)*R*.85+(i%3)*4,m=F.length?F[i%F.length]:[X+40,Y];if(X<x+W+E[0]+6&&X>x-10&&Y>y-34&&Y<70)s+=bee(X>0?x+W+62+r()*36:x-24-r()*50,Y,1.15,r()*40-20);else s+=bee(X,Y,1.15,r()*40-20)}
  if(F.length&&p.bees){const m=F[0];s+=st(`M${x+30} 66Q${f((x+m[0])/2)} 10 ${m[0]+6} ${m[1]-8}`,'#b9862c',1.8,'stroke-dasharray="2 6"')+run(`M${x+30} 66Q${f((x+m[0])/2)} 10 ${m[0]+6} ${m[1]-8}`,4,1.5,bee(0,0,1))}
  return s}});

def('vineyard',{n:'ردیف‌های تاکستان',en:'Vineyard rows',g:'agri',k:'انگور تاک باغ رسیدگی آبیاری قطره ای داربست grape vine trellis ripening veraison drip irrigation viticulture',
 d:{rows:3,ripe:80,leaf:70,drip:1,roots:1},
 par:[['rows','شمار ردیف|Rows',1,4,1],['ripe','رسیدگی انگور|Grape ripeness',0,100,1],['leaf','تاج برگ|Canopy',20,100,1],['drip','آبیاری قطره‌ای|Drip irrigation',0,1,1],['roots','ریشه‌ها|Roots',0,1,1]],
 draw(p,g){const r=rng(4),E=[74,-104],x0=-185,x1=112,n=p.rows,H=62,y=46,gc=mix('#a5cf5c','#5b2a78',p.ripe/100);let s=sect(g,x0,x1,E,y,[[y+8,'#6f9a4c'],[y+52,'#a27247','#74492b']],'#94c166',1)+grit(r,70,x0+4,x1-4,y+9,y+50,'#c79a6b');
  if(p.roots){let q='';for(let i=0;i<5;i++){const X=x0+30+i*59;for(let k=-2;k<=2;k++)q+=`M${X} ${y}Q${f(X+k*5)} ${y+20} ${f(X+k*11+r()*6-3)} ${f(y+44-abs(k)*7)}`}s+=st(q,'#e7cfa6',2)}
  for(let j=n-1;j>=0;j--){const t=n===1?.06:.06+j*.86/max(2,n-1)*(n>2?1:.62),X0=x0+E[0]*t,Y=y+E[1]*t,k=1-t*.12;s+=poly([[X0+4,Y+4],[X0+x1-x0-6,Y+4],[X0+x1-x0+4,Y-10],[X0+14,Y-10]],'fill="#a9794c"');
   const cl=(X,Yy,q)=>{let a='',b='';[[0,0],[-5,0],[5,0],[-2.5,4.6],[2.5,4.6],[0,9],[-5,-4],[5,-4],[0,-4.500]].slice(0,j?7:9).forEach(([u,v],i)=>{const c=`M${f(X+u*q-3.2*q)} ${f(Yy+v*q)}a${f(3.2*q)} ${f(3.2*q)} 0 1 0 ${f(6.4*q)} 0a${f(3.2*q)} ${f(3.2*q)} 0 1 0 ${f(-6.4*q)} 0`;a+=c;b+=`M${f(X+u*q-1)} ${f(Yy+v*q-1.2)}h.1`});return pth(a,`fill="${gc}" stroke="${dk(gc,.35)}" stroke-width=".8"`)+st(b,lt(gc,.65),1.8)};
   for(let i=0;i<=5;i++){const X=X0+8+i*(x1-x0-20)/5;s+=rc(X-2,Y-H*k-8,4,H*k+8,g.lin('#b08a5c','#7d5b37',0))}
   [.38,.68,.98].forEach(h=>s+=ln([[X0+8,Y-H*k*h],[X0+x1-x0-12,Y-H*k*h]],'#9aa3ad',1.2));if(p.drip)s+=ln([[X0+4,Y-10],[X0+x1-x0-8,Y-10]],'#2c3440',2.6);
   for(let i=0;i<5;i++){const X=X0+30+i*59;s+=st(`M${f(X)} ${f(Y+1)}q-4 -12 1 -19q4 -7 0 -11M${f(X)} ${f(Y-28)}Q${f(X-12)} ${f(Y-31)} ${f(X-24)} ${f(Y-27)}M${f(X)} ${f(Y-28)}Q${f(X+12)} ${f(Y-31)} ${f(X+24)} ${f(Y-27)}`,'#6b4a30',5)+st(`M${f(X-1.5)} ${f(Y)}q-4 -12 1 -19`,'#a67d55',1.4);
    const R=9+p.leaf*.1,Cc=mix('#5b9c47','#7d9a3f',p.ripe/160);s+=j?crown(X-16,Y-46,R*1.05,dk(Cc,.06))+crown(X+15,Y-49,R*1.1,Cc):crown(X-19,Y-44,R*.95,dk(Cc,.06))+crown(X+19,Y-45,R*.95,dk(Cc,.06))+crown(X,Y-52,R*1.12,Cc);
    [-20,2,21].forEach((d,m)=>s+=cl(X+d,Y-27+(m%2)*3,.92*k));if(p.drip)s+=`<g>${`<path d="M${f(X)} ${f(Y-9)}q-3 5 0 7q3 -2 0 -7z" fill="#4fa9dc"/>`}${fade(1.2,i*.3)}</g>`}}
  return s}});

def('riceterrace',{n:'شالیزار پلکانی',en:'Rice terraces',g:'agri',k:'برنج تراس شالیزار کوهستان آبیاری غرقابی rice paddy terrace hillside flooded padi',
 d:{levels:6,stage:35,water:75,flow:1,hut:1},
 par:[['levels','شمار پله|Terraces',3,9,1],['stage','رشد برنج|Rice growth',0,100,1],['water','غرقابی|Flooded area',0,100,1],['flow','آب پله به پله|Cascading water',0,1,1],['hut','کلبه|Hut',0,1,1]],
 draw(p,g){const n=p.levels,r=rng(17),h=min(19,84/n+4),rice=p.stage<70?mix('#7cc04a','#4f9e3a',p.stage/70):mix('#4f9e3a','#e3b53c',(p.stage-70)/30);let s=shadow(6,92,178,24,.15);
  const B=i=>{const t=i/n,R=172*(1-t*.8),Y=70-i*(h+72/n*.55)-t*6,X=sin(i*1.3)*7;return[X,Y,R,R*.32,i]},out=(b,k,dy)=>{const q=[];for(let a=0;a<36;a++){const A=a/36*PI2,w=1+.055*sin(A*5+b[4]*1.7)+.04*sin(A*3-b[4]);q.push([b[0]+cos(A)*b[2]*w*k,b[1]+sin(A)*b[3]*w*k+dy])}return q};
  for(let i=0;i<n;i++){const b=B(i),w=i/n*100<p.water||p.water>98,H=i?h:18;for(let k=H;k>0;k-=3)s+=pth(sm(out(b,1,k),1),`fill="${mix('#6b4629','#a5774a',1-k/H)}"`);
   s+=pth(sm(out(b,1,0),1),`fill="${g.lin('#a3cc66','#77a848')}"`)+pth(sm(out(b,.955,1),1),`fill="${w?g.lin('#d5effa','#5fb1d9'):g.lin('#c9ab74','#a98350')}"`);if(w)s+=el(b[0]-b[2]*.45,b[1]+b[3]*.3,b[2]*.26,b[3]*.18,'#ffffff','opacity=".45"');
   const nx=i<n-1?B(i+1):null;let q='',q2='';const hh=2.5+p.stage*.1,m=Math.round(34+b[2]*.62);for(let a=0;a<m;a++){const A=r()*PI2,k=.5+r()*.42,x=b[0]+cos(A)*b[2]*k,y=b[1]+sin(A)*b[3]*k;if(nx&&((x-nx[0])/nx[2])**2+((y-nx[1]-h*.4)/(nx[3]+h*.6))**2<1.06)continue;const z=`M${f(x)} ${f(y)}l-2 ${f(-hh)}M${f(x)} ${f(y)}l.4 ${f(-hh*1.2)}M${f(x)} ${f(y)}l2.4 ${f(-hh*.9)}`;a%2?q+=z:q2+=z}s+=st(q,dk(rice,.18),1.7)+st(q2,lt(rice,.12),1.7);
   if(p.flow&&w&&i){const A=PI/2+(i%2?.55:-.5),x=b[0]+cos(A)*b[2],y=b[1]+sin(A)*b[3]-1;s+=ln([[x,y],[x,y+h+1]],'#e4f6fd',5)+flow(`M${f(x)} ${f(y)}v${f(h+2)}`,'#6fc0ea',2,.7,'4 5')}}
  const t=B(n-1);if(p.hut)s+=house(g,t[0]-15,t[1]+4,20,13,14,'#c9a36b','#a98246')+tree(t[0]+26,t[1]+3,30);return s}});

def('soilprobe',{n:'حسگر رطوبت خاک',en:'Soil moisture probe',g:'agri',k:'رطوبت خاک تی دی آر سنسور تله متری آبیاری هوشمند جبهه رطوبتی soil water content TDR capacitance sensor telemetry wetting front irrigation scheduling',
 d:{front:55,wet:75,n:4,curve:1,tele:1},
 par:[['front','ژرفای جبهه‌ی رطوبتی|Wetting front depth',0,100,1],['wet','رطوبت خاک خیس|Moisture above the front',20,100,1],['n','شمار حسگر|Sensors',2,6,1],['curve','نیمرخ رطوبت|Moisture profile',0,1,1],['tele','ارسال داده|Telemetry',0,1,1]],
 draw(p,g,L){const r=rng(31),y0=-22,y1=118,x0=-150,x1=104,E=[56,-34],zf=y0+6+p.front*1.28,th=y=>.12+(p.wet/100*.36-.02)*(1-ss(zf-9,zf+9,y));const col=y=>mix('#d9b584','#5a3c27',clamp((th(y)-.1)/.36,0,1));let s='';
  const nb=14,B=[];for(let i=0;i<nb;i++)B.push([y0+(y1-y0)*(i+1)/nb+(i<nb-1?0:0),col(y0+(y1-y0)*(i+.5)/nb),col(y0+(y1-y0)*(i+1)/nb)]);s+=sect(g,x0,x1,E,y0,B.map((b,i)=>[x=>b[0]+(i<nb-1?sin(x*.05+i*.2)*3:0),b[1],b[1]]),'#8fbf62',1)+sect(g,x0,x1,E,y0,[[y0+6,'#5f8a3f']],'#8fbf62',1);
  let a='',b='';for(let i=0;i<120;i++){const x=x0+5+r()*(x1-x0-10),y=y0+10+r()*(y1-y0-14),q=1.4+r()*2.6;a+=`M${f(x-q)} ${f(y)}a${f(q)} ${f(q*.7)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q*.7)} 0 1 0 ${f(-2*q)} 0`;if(y<zf&&i%2&&th(y)>.2)b+=`M${f(x+6)} ${f(y-3)}q-3.4 5 0 7q3.400 -2 0 -7z`}s+=pth(a,'fill="#f0dcb8" opacity=".35"')+pth(b,'fill="#66bdec"');
  if(p.front>2&&p.front<99)s+=st(sm(seq(x0,x1,12).map(x=>[x,zf+sin(x*.05)*3])),'#a5dbf7',2,'stroke-dasharray="6 6"');
  [-118,-78,-38].forEach((x,i)=>{let q='';for(let k=-2;k<=2;k++)q+=`M${x} ${y0}Q${x+k*4} ${y0+24} ${f(x+k*8+r()*5)} ${f(y0+56-abs(k)*10)}`;s+=st(q,'#f0ddba',1.7);s+=st(`M${x} ${y0}Q${x+2} ${y0-24} ${x} ${y0-44}`,'#4f8a3c',4);[-1,1].forEach(k=>[[10,16],[22,20],[34,17]].forEach(([h,l],j)=>s+=pth(`M${x} ${y0-h}Q${f(x+k*l*.6)} ${f(y0-h-16)} ${f(x+k*l*1.25)} ${f(y0-h-2+j)}Q${f(x+k*l*.5)} ${y0-h-6} ${x} ${y0-h}Z`,`fill="${k<0?'#79b955':'#4f8f3f'}"`)));s+=pth(`M${x} ${y0-40}q-5 -14 0 -22q5 8 0 22z`,'fill="#8fc968"')});
  const px=20;s+=rc(px-8,y0-20,16,y1-y0+6,g.lin('#f6f8fa','#8d99a6',0),7)+rc(px-10,y0-30,20,16,g.lin('#4d5766','#28303c'),4)+el(px,y0+1,14,4,'#3c2a1a','opacity=".4"');
  for(let i=0;i<p.n;i++){const y=y0+16+i*(y1-y0-42)/(p.n-1),c=mix('#e8792f','#2f8fe0',clamp((th(y)-.12)/.3,0,1));s+=`<ellipse cx="${px}" cy="${f(y)}" rx="26" ry="11" fill="${c}" opacity=".28"><animate attributeName="rx" values="18;30;18" dur="2.600s" begin="-${f(1.3+i*.3)}s" repeatCount="indefinite"/></ellipse>`+rc(px-8,y-5,16,10,g.lin(lt(c,.45),dk(c,.2),0),2)}
  if(p.curve){const X=54,w=44;s+=rc(X-4,y0+10,w+8,y1-y0-18,'#ffffff',4,'opacity=".86"')+ln([[X+2,y0+15],[X+2,y1-13]],'#4a5260',1.6)+ln([[X+2,y0+15],[X+w,y0+15]],'#4a5260',1.6)+st(sm(seq(y0+16,y1-14,18).map(y=>[X+2+th(y)*86,y])),'#2470c0',3.4);for(let i=0;i<p.n;i++){const y=y0+16+i*(y1-y0-42)/(p.n-1);s+=`<circle cx="${f(X+2+th(y)*86)}" cy="${f(y)}" r="4" fill="#d9562b" stroke="#ffffff" stroke-width="1.4"/>`}s+=tx(X+w-7,y1-14,'θ','#22331f',20)}
  if(p.tele){const X=118,Y=y0-20;s+=st(`M${px+9} ${y0-22}Q${px+40} ${y0-14} ${X-4} ${Y+2}`,'#2c3440',2.6)+rc(X-3,Y-88,6,92,g.lin('#d5dbe2','#7d8996',0))+shadow(X,Y+4,12,4)+rc(X-13,Y-52,26,30,g.lin('#ffffff','#c3ccd5'),3)+rc(X-9,Y-46,18,9,'#2f8f6a',1)+`<circle cx="${X}" cy="${Y-30}" r="2.600" fill="#5be07a"/>`+panel(g,X-30,Y-62,38,20)+ln([[X,Y-86],[X,Y-108]],'#7d8996',3)+ball(g,X,Y-109,4,'#d9562b')+waves(X+3,Y-109,L.b)+waves(X-3,Y-109,L.b,3,-1)}
  return s}});

def('hydroponic',{n:'کشت هیدروپونیک',en:'Hydroponic rack (NFT)',g:'agri',k:'هیدروپونیک کشت بدون خاک کاهو محلول غذایی نور ال ای دی hydroponics nutrient film technique lettuce recirculating soilless',
 d:{tiers:3,grow:65,flow:60,ec:55,led:1},
 par:[['tiers','طبقه‌ها|Tiers',2,4,1],['grow','رشد گیاه|Plant growth',10,100,1],['flow','جریان محلول|Nutrient flow',0,100,1],['ec','غلظت عناصر (EC)|Nutrient strength (EC)',0,100,1],['led','نور LED|LED light',0,1,1]],
 draw(p,g,L){const n=p.tiers,x0=-128,x1=112,hg=58,yt=60-n*hg+12,wc=mix('#a9dcf2','#3fae7a',p.ec/100),ch=p.ec<20?mix('#e3d86a','#7dbb4a',p.ec/20):p.ec>85?mix('#5fae45','#b7a33c',(p.ec-85)/15):'#64b348';let s=shadow(0,116,160,12,.18);
  [x0-14,x1+14].forEach(x=>s+=rc(x+12,yt-46,7,156-yt,'#8893a0')+rc(x-3.5,yt-42,7,156-yt,g.lin('#eef2f6','#93a0ae',0)));s+=poly([[x0-17,yt-42],[x0-2,yt-47],[x1+33,yt-47],[x1+18,yt-42]],'fill="#dfe5ea"');
  for(let i=0;i<n;i++){const y=yt+i*hg,d=i%2?-1:1,a=[x0,y-d*3],b=[x1,y+d*3];
   if(p.led){s+=poly([[x0+6,y-34],[x1-6,y-34],[x1+8,y-2],[x0-8,y-2]],'fill="#ff8fd8" opacity=".2"')+rc(x0-14,y-42,x1-x0+28,8,g.lin('#dfe5ea','#8e9aa7'),2);for(let k=0;k<16;k++)s+=rc(x0+2+k*15,y-34,9,3,k%4===3?'#5a7bff':'#ff5fa8',1)}
   const N=6;for(let k=0;k<N;k++){const x=x0+20+k*(x1-x0-40)/(N-1),Y=y-8+d*3*((x-(x0+x1)/2)/120);s+=leafy(x,Y-1,6+p.grow*.155,k%2?ch:lt(ch,.06))+rc(x-8,Y-3,16,6,'#3d444f',2)}
   s+=`<path d="M${x0} ${f(a[1]-9)}L${x1} ${f(b[1]-9)}V${f(b[1]+9)}L${x0} ${f(a[1]+9)}Z" fill="${g.tube('#eef2f6')}"/>`+el(x0,a[1],4.500,9,'#c9d2db')+el(x1,b[1],4.500,9,'#c9d2db')+ln([[x0+8,a[1]+5],[x1-8,b[1]+5]],wc,5);if(p.flow)s+=flow(d>0?`M${x0+8} ${f(a[1]+5)}L${x1-8} ${f(b[1]+5)}`:`M${x1-8} ${f(b[1]+5)}L${x0+8} ${f(a[1]+5)}`,'#ffffff',2.2,2.4-p.flow*.02,'7 12');
   const e=d>0?[x1,b[1]]:[x0,a[1]],k=d>0?1:-1,ye=i<n-1?e[1]+hg-3:92,q=[[e[0],e[1]],[e[0]+k*9,e[1]+3],[e[0]+k*9,ye-6],i<n-1?[e[0],ye]:[e[0]+k*9,ye]];s+=ln(q,'#9aa6b3',7)+ln(q,wc,4)}
  // reservoir and pump
  const bx=-92,bw=212;s+=poly([[bx,82],[bx+10,75],[bx+bw+10,75],[bx+bw,82]],'fill="#4d5766"')+rc(bx,82,bw,34,g.lin('#6a7686','#3a4350'),4)+rc(bx+10,89,bw-20,21,g.lin(lt(wc,.25),dk(wc,.2)),3)+st(`M${bx+14} 92h${bw-90}`,'#ffffff',1.8,'opacity=".7"')+rc(bx+20,95,24,15,g.lin('#3f7fc0','#1f4a80'),3)+el(bx+32,102,6,6,'#a9c9ea');
  const up=[[bx+32,95],[bx+32,70],[x0-27,70],[x0-27,yt-14],[x0-3,yt-14],[x0-1,yt-6]];s+=ln(up,'#2f5f96',7)+ln(up,wc,3.6);if(p.flow)s+=flow('M'+pt(up),'#ffffff',2,2-p.flow*.016,'6 10');
  s+=rc(bx+bw-48,93,34,14,'#1c2630',2)+tx(bx+bw-31,113,'','#ffffff')+st(`M${bx+bw-44} 103l6 -5l6 3l6 -4l6 2`,'#5be07a',1.8);return s}});

def('vertfarm',{n:'مزرعه‌ی عمودی',en:'Vertical farm room',g:'agri',k:'کشاورزی عمودی گلخانه بسته نور ال ای دی شهری vertical farming indoor plant factory LED controlled environment',
 d:{tiers:4,racks:3,red:70,grow:60,fan:1},
 par:[['tiers','طبقه‌ها|Tiers',2,6,1],['racks','ردیف قفسه|Racks',1,4,1],['red','سهم نور سرخ|Red light share',0,100,1],['grow','رشد گیاه|Plant growth',10,100,1],['fan','تهویه|Ventilation',0,1,1]],
 draw(p,g){const W=122,I0=iso(W),I=(x,y,z)=>{const q=I0(x,y,z);return[q[0]-28,q[1]-12]},H=132,c=mix('#4a6cff','#ff4f6a',p.red/100),X=1.45,r=rng(6);let s=ibox(I,-.04,-.04,-12,X+.08,1.08,12,['#c9d2da','#8f9ba8','#5f6b78'])+poly([I(0,0,0),I(X,0,0),I(X,0,H),I(0,0,H)],`fill="${g.lin('#f4f7fa','#cfd8e0')}"`)+poly([I(0,0,0),I(0,1,0),I(0,1,H),I(0,0,H)],`fill="${g.lin('#dbe3ea','#aab6c2')}"`)+poly([I(0,0,0),I(X,0,0),I(X,1,0),I(0,1,0)],`fill="${mix('#dfe6ec',c,.18)}"`);
  s+=ln([I(X,0,H),I(0,0,H),I(0,1,H)],'#ffffff',3);if(p.fan)[.3,1.1].forEach(x=>{const q=I(x,0,H-20);s+=`<g transform="matrix(1 .5 0 1 ${f(q[0])} ${f(q[1])})"><circle r="13" fill="#5f6b78"/><circle r="11" fill="#2c3440"/><g>${[0,1,2,3].map(i=>`<path d="M0 0Q8 -7 10 0Q6 3 0 0Z" fill="#cfd8e0" transform="rotate(${i*90})"/>`).join('')}${spin(2,0,0)}</g></g>`});
  const n=p.tiers,dz=(H-14)/n,rw=.2,gr=mix('#8ed05a','#3f9a3c',p.grow/100);
  for(let k=0;k<p.racks;k++){const y=.08+k*(p.racks===1?.35:.72/(p.racks-1)),x0=.1,x1=1.36;[[x0,y],[x1,y]].forEach(q=>s+=ln([I(...q,0),I(...q,H-10)],'#8f9ba8',2.6));
   for(let i=0;i<n;i++){const z=6+i*dz;s+=ibox(I,x0,y,z,x1-x0,rw,5,['#eef2f5','#c3ccd5','#8d98a4'])+poly([I(x0+.02,y+.02,z+5),I(x1-.02,y+.02,z+5),I(x1-.02,y+rw-.02,z+5),I(x0+.02,y+rw-.02,z+5)],'fill="#4d5b3f"');
    const h=min(dz-9,3+p.grow*.14),R=3.4+p.grow*.03;let a='',b='',d='';[.05,.15].forEach(v=>{const nj=p.racks*n>15?10:13;for(let j=0;j<nj;j++){const q=I(x0+.06+j*(x1-x0-.1)/(nj-.4),y+v,z+5+h*.4),e=R*(.85+r()*.3);const m=(X,Y,e)=>`M${f(X-e)} ${f(Y)}a${f(e)} ${f(e*.8)} 0 1 0 ${f(2*e)} 0a${f(e)} ${f(e*.8)} 0 1 0 ${f(-2*e)} 0`;a+=m(q[0]+1,q[1]+1,e*1.2);b+=m(q[0],q[1]-h*.25,e);d+=m(q[0]-1,q[1]-h*.4,e*.5)}});s+=pth(a,`fill="${dk(gr,.35)}"`)+pth(b,`fill="${gr}"`)+pth(d,`fill="${lt(gr,.35)}"`);
    const zt=z+dz-1.5;s+=poly([I(x0,y+rw,z+5),I(x1,y+rw,z+5),I(x1,y+rw,zt),I(x0,y+rw,zt)],`fill="${c}" opacity=".3"`)+poly([I(x1,y+rw,z+5),I(x1,y,z+5),I(x1,y,zt),I(x1,y+rw,zt)],`fill="${c}" opacity=".36"`);if(i===n-1)s+=ibox(I,x0,y,zt,x1-x0,rw,4,['#eef2f5','#c3ccd5','#8d98a4']);s+=ln([I(x0+.02,y+rw,zt),I(x1-.02,y+rw,zt)],lt(c,.45),3)}
   [[x0,y+rw],[x1,y+rw]].forEach(q=>s+=ln([I(...q,0),I(...q,H-7)],'#b9c4ce',3))}
  return s}});

def('harvester',{n:'کمباین برداشت',en:'Combine harvester',g:'agri',k:'کمباین برداشت گندم غله عملکرد دانه combine harvest wheat grain yield threshing header',
 d:{yield:70,tank:60,cut:25,speed:50,unload:0,col:''},
 par:[['yield','عملکرد محصول|Crop yield',10,100,1],['tank','پر بودن مخزن|Grain tank fill',0,100,1],['cut','بلندی برش|Cutting height',5,60,1],['speed','سرعت|Speed',0,100,1],['unload','تخلیه‌ی دانه|Unloading',0,1,1],['col','رنگ|Colour','color']],
 draw(p,g){const C=p.col||'#3f9a4a',Cd=dk(C,.3),r=rng(12),y=62,T=p.speed?7-p.speed*.055:0;let s=sect(g,-190,178,[22,-14],y,[[y+6,'#b99350'],[y+36,'#8f6440','#6b4629']],'#d8b765',1)+grit(r,70,-186,174,y+8,y+34,'#c79a6b');
  const st0=p.cut*.42+4;let a='';for(let x=-186;x<92;x+=6.5)a+=`M${f(x+r()*3)} ${y-2}v${f(-st0*(.8+r()*.3))}`;s+=st(a,'#c79a3c',2.2);
  // standing crop
  const H=58+p.yield*.16,m=12+Math.round(p.yield*.3);[1,0].forEach(k=>{let q='',e='';for(let i=0;i<m;i++){const x=104+(i+r()*.6)*(86/m)+k*8,h=H*(.88+r()*.16),Y=y-k*9;q+=`M${f(x)} ${Y}q-1 ${f(-h*.6)} 1 ${f(-h)}`;e+=`M${f(x+1)} ${f(Y-h+3)}l1.600 -12`}s+=st(q,k?'#b98d34':'#d3a644',1.8)+st(e,k?'#c79228':'#edbd4c',5+p.yield*.012)});
  const wheel=(x,R,hub)=>{const Y=y-R;let q='';for(let i=0;i<16;i++){const A=i/16*PI2;q+=`M${f(cos(A)*R*.8)} ${f(sin(A)*R*.8)}L${f(cos(A+.12)*R)} ${f(sin(A+.12)*R)}`}return at(x,Y,`<g><circle r="${R*.96}" fill="${g.sph('#3d3f49')}"/>${st(q,'#1d1e24',R*.13)}<circle r="${R*.58}" fill="#17181d"/><circle r="${R*.52}" fill="${g.sph('#efc14a')}"/><circle r="${R*.34}" fill="#c9962c"/>${[0,1,2,3,4].map(i=>`<circle cx="${f(cos(i*1.257)*R*.23)}" cy="${f(sin(i*1.257)*R*.23)}" r="${f(R*.05)}" fill="#7c5a1c"/>`).join('')}<circle r="${R*.12}" fill="#e9edf1"/>${T?spin(T*R/42,0,0):''}</g>`)};
  // chopped straw
  if(p.speed){let q='';for(let i=0;i<26;i++){const t=r();q+=`M${f(-146-t*34)} ${f(-14+t*t*62+r()*10)}l${f(5+r()*4)} ${f(r()*4-2)}`}s+=st(q,'#dcb75c',2.2)}
  s+=shadow(-20,y,136,7,.25)+wheel(-104,25);
  // body
  s+=pth('M-150 -46Q-150 -56 -138 -56H20V22H-72L-96 4H-136L-150 -10Z',`fill="${g.lin(lt(C,.24),dk(C,.12))}"`)+pth('M-150 -20H20V22H-72L-96 4H-136L-150 -10Z',`fill="${Cd}" opacity=".55"`)+pth('M-146 -52H20V-46H-148Z',`fill="${lt(C,.5)}" opacity=".8"`);
  s+=rc(-140,-44,34,18,'#2c3440',3);for(let i=0;i<5;i++)s+=rc(-137+i*6.4,-41,3,12,'#5f6b78');s+=rc(-96,-38,60,30,dk(C,.14),4)+ln([[-94,-37],[-38,-37]],lt(C,.35),1.6)+rc(-92,-14,52,3,'#f3c94a');
  // grain tank, glass side
  const tz=-84,th=p.tank*.27;s+=pth('M-98 -56L-108 -88H-14L-20 -56Z',`fill="${g.lin('#dfe8ee','#a9b9c5')}"`)+pth(`M-98 -58L${f(-98-th*.3)} ${f(-58-th)}Q-60 ${f(-62-th-p.tank*.12)} ${f(-20+th*.18)} ${f(-58-th)}L-20 -58Z`,`fill="${g.lin('#f8d676','#d99a26')}"`)+ln([[-98,-56],[-108,-88],[-14,-88],[-20,-56]],Cd,3);let gr='';for(let i=0;i<p.tank*.5;i++)gr+=`M${f(-94+r()*70)} ${f(-59-r()*th*.92)}h2.200`;s+=st(gr,'#fdeeb0',1.8);
  // auger
  if(p.unload){s+=ln([[-86,-78],[-86,-98],[-168,-116]],'#2c3440',12)+ln([[-86,-78],[-86,-98],[-168,-116]],'#f3c94a',8)+pth('M-174 -118l-8 16l10 3l6 -14z','fill="#2c3440"')+flow('M-176 -98Q-180 -40 -180 40','#eab63e',7,.5,'3 7')+pth('M-190 62Q-180 26 -168 62Z','fill="#eab63e"')}else s+=ln([[-14,-80],[-128,-68]],'#2c3440',11)+ln([[-14,-80],[-128,-68]],'#f3c94a',7);
  s+=rc(-122,-78,6,22,'#4d5766',1);if(p.speed)for(let i=0;i<3;i++)s+=`<g>${drift(-20,-18,2.4,i*.8+.2)}<g>${fade(2.4,i*.8+.2)}<circle cx="-119" cy="-84" r="4" fill="#a9aeb8"/></g></g>`;
  // cab with the driver
  s+=pth('M20 -78H52Q64 -76 68 -50L72 -14H20Z',`fill="${g.lin('#dff2f9','#8fbfd4')}"`)+pth('M28 -72H46L30 -26H26Z','fill="#ffffff" opacity=".5"')+`<circle cx="40" cy="-46" r="7.500" fill="#d9a27c"/><path d="M31 -48q8 -13 18 -1z" fill="${Cd}"/><path d="M30 -16Q30 -37 41 -37Q50 -36 52 -25L62 -27" fill="#3f5f86" stroke="#3f5f86" stroke-width="3" stroke-linejoin="round"/>`+ln([[60,-20],[64,-34]],'#2c3440',3)+ln([[20,-78],[20,-14],[72,-14],[68,-50]],C,5)+rc(14,-86,52,10,g.lin(lt(C,.35),Cd),4)+rc(20,-14,54,14,Cd,2)+st('M58 0L66 34M68 0L76 34M60 10h11M62 20h11','#4d5766',2.4);
  s+=wheel(26,42);
  // header and reel
  const hy=y-st0-6;s+=pth(`M58 20L96 ${f(hy-22)}L104 ${f(hy-4)}L70 40Z`,`fill="${g.lin(lt(C,.1),Cd)}"`)+pth(`M88 ${f(hy-34)}H98L104 ${f(hy)}H140L134 ${f(hy+7)}H92Z`,`fill="${g.lin('#d9483a','#94281f')}"`)+rc(104,hy-13,30,12,g.tube('#c9d2db'),6)+st(`M108 ${f(hy-12)}l6 10M116 ${f(hy-12)}l6 10M124 ${f(hy-12)}l6 10`,'#7d8996',2);
  s+=ln([[92,hy-30],[126,hy-38]],'#7f231b',5)+at(126,hy-38,`<g>${[0,1,2,3,4,5].map(i=>`<g transform="rotate(${i*60})"><path d="M0 0H27" stroke="#f3c94a" stroke-width="2.600"/><path d="M27 -9V9" stroke="#d9483a" stroke-width="4.400" stroke-linecap="round"/></g>`).join('')}<path d="${[0,1,2,3,4,5].map(i=>(i?'L':'M')+f(cos(i*PI/3)*20)+' '+f(sin(i*PI/3)*20)).join('')}Z" fill="none" stroke="#f3c94a" stroke-width="2"/><circle r="4.500" fill="#7f231b"/>${T?spin(T*.6,0,0):''}</g>`);
  return s}});

def('grainsilo',{n:'سیلوی غلات',en:'Grain silo with aeration',g:'agri',k:'سیلو انبار غله رطوبت دما هوادهی کپک گندم grain storage bin temperature moisture hot spot aeration spoilage',
 d:{fill:72,moist:13,air:60,n:3,lab:1},
 par:[['fill','پر بودن سیلو|Fill level',5,100,1],['moist','رطوبت دانه (٪)|Grain moisture (%)',10,22,.5],['air','هوادهی|Aeration',0,100,1],['n','شمار سیلو|Silos',1,3,1],['lab','نمایشگر دما|Temperature readout',0,1,1]],
 draw(p,g,L){const r=rng(3);let s=pth('M-190 94Q-60 72 60 74Q170 78 190 96Q80 112 -40 110Q-150 108 -190 94Z',`fill="${g.lin('#a3cb70','#729f4c')}"`);
  // hot spot: respiration heating grows with moisture above 13.5 % and is checked by aeration
  const dT=max(0,(p.moist-13.5)*4.6)*(1-p.air*.0085)*p.fill/72,T=18+dT,hot=clamp(dT/26,0,1);
  const silo=(x,y,R,H,c,cut)=>{const ry=R*.24;let o=shadow(x+12,y+4,R*1.2,ry*1.2,.2)+vcyl(g,x,y+5,R+5,ry+2,7,'#b7b2a8','#d5d0c6')+vcyl(g,x,y,R,ry,H,c,dk(c,.2));let q='';for(let i=1;i<H/9;i++){const Y=y-i*9;q+=`M${f(x-R)} ${f(Y)}A${R} ${f(ry)} 0 0 0 ${f(x+R)} ${f(Y)}`}o+=st(q,dk(c,.25),1,'opacity=".55"');
   if(cut){const w=R*.76,t=y-6,h=H-10,lv=t+ry*.62-(h-6)*p.fill/100,cl=`M${f(x-w)} ${f(t+ry*.63)}V${f(t-h+ry*.5)}Q${x} ${f(t-h+ry*1.15)} ${f(x+w)} ${f(t-h+ry*.5)}V${f(t+ry*.63)}Q${x} ${f(t+ry*1.32)} ${f(x-w)} ${f(t+ry*.63)}Z`,k=g.clip('s',`<path d="${cl}"/>`);
    o+=pth(cl,'fill="#46525f"')+`<g clip-path="${k}">${rc(x-w,t-h,w*.6,h+20,'#5d6b7a')}${pth(`M${f(x-w)} ${f(lv+10)}Q${f(x-w*.3)} ${f(lv+4)} ${x} ${f(lv-12)}Q${f(x+w*.3)} ${f(lv+4)} ${f(x+w)} ${f(lv+10)}V${y+20}H${f(x-w)}Z`,`fill="${g.lin('#f7d173','#c98a22')}"`)}`;let a='',b='';for(let i=0;i<260;i++){const X=x-w+r()*2*w,Y=lv+8+r()*(y-lv);(i%2?a+=`M${f(X)} ${f(Y)}h2.800`:b+=`M${f(X)} ${f(Y)}h2.800`)}o+=st(a,'#fbe7a4',2,'opacity=".8"')+st(b,'#a8701a',2,'opacity=".5"');
    if(hot>.03){const hy=lv+(y-lv)*.42;o+=glow(x+4,hy,4,14+hot*26,'#e8361c',.1+hot*.12,6)}
    if(p.air)[-.62,-.2,.2,.62].forEach((k,i)=>o+=flow(`M${f(x+k*w)} ${f(y+2)}Q${f(x+k*w+8)} ${f((y+lv)/2)} ${f(x+k*w)} ${f(lv+16)}`,'#d5f2ff',2.6,3-p.air*.024,'9 8'));
    for(const k of[-.42,.05,.5]){o+=ln([[x+k*w,t-h],[x+k*w,y-12]],'#2c3440',1.8);for(let j=0;j<5;j++){const Y=y-20-j*(H-34)/4,d=hyp(x+k*w-x-4,Y-(lv+(y-lv)*.42)),c=mix('#3f9fd8','#e8361c',Y>lv?clamp(hot*1.25*exp(-d*d/900),0,1):0);o+=`<circle cx="${f(x+k*w)}" cy="${f(Y)}" r="4" fill="${c}" stroke="#ffffff" stroke-width="1.400"/>`}}
    o+='</g>'+st(cl,'#eef3f7',2.4)}
   const rf=R*.62;o+=pth(`M${f(x-R*1.06)} ${f(y-H)}L${x-6} ${f(y-H-rf)}H${x+6}L${f(x+R*1.06)} ${f(y-H)}A${f(R*1.06)} ${f(ry*1.06)} 0 0 1 ${f(x-R*1.06)} ${f(y-H)}Z`,`fill="${g.lin('#f2f5f8','#7f8b98',0)}"`);let v='';for(let i=1;i<8;i++){const A=PI-i*PI/8;v+=`M${f(x+cos(A)*6)} ${f(y-H-rf+1)}L${f(x+cos(A)*R*1.05)} ${f(y-H+sin(A)*ry*1.05)}`}o+=st(v,'#8b97a4',1,'opacity=".6"')+rc(x-8,y-H-rf-8,16,10,'#8b97a4',2);return o};
  if(p.n>1)s+=silo(-104,72,38,104,'#cdd6df',0);if(p.n>2)s+=silo(120,74,36,92,'#cdd6df',0);
  const X=10,H=136;s+=silo(X,84,62,H,'#cdd6df',1);
  // elevator leg and spouts
  s+=rc(-62,-134,10,214,g.lin('#e9edf1','#8a96a3',0))+rc(-66,-144,18,14,'#d9562b',2)+st('M-62 -100h10M-62 -60h10M-62 -20h10M-62 20h10','#6c7886',1.4)+ln([[-54,-138],[X-4,-96]],'#9aa6b3',7)+ln([[-54,-139.500],[X-4,-97.500]],'#e9edf1',2.4);if(p.n>1)s+=ln([[-62,-138],[-100,-62]],'#9aa6b3',6);
  // fan
  s+=ln([[62,92],[92,92]],'#7d8996',11)+at(104,88,`<circle r="17" fill="${g.sph('#4f8fc0')}"/><circle r="11" fill="#1f3348"/><g>${[0,1,2,3,4].map(i=>`<path d="M0 0Q3 -10 9 -8Q7 -2 0 0Z" fill="#dfe8ef" transform="rotate(${i*72})"/>`).join('')}${p.air?spin(3-p.air*.025,0,0):''}</g>`)+rc(90,103,28,5,'#4d5766');
  if(p.lab)s+=rc(108,-118,88,54,g.lin('#ffffff','#dfe6ec'),6)+rc(113,-112,78,42,'#1c2a38',4)+tx(152,-94,f(T)+' °C',hot>.35?'#ff8a5c':'#6fe0a0',18)+tx(152,-75,p.moist+' %','#8fd0f5',18)+st(`M108 -88Q94 -84 ${X+40} -70`,L.ink,1.8,'stroke-dasharray="4 5"');
  return s}});

def('foodline',{n:'خط فرآوری غذا',en:'Food processing line',g:'agri',k:'صنایع غذایی پاستوریزاسیون بسته بندی بطری ایمنی میکروب پرکن food processing pasteurisation filling packaging safety HACCP log reduction conveyor',
 d:{temp:75,hold:15,speed:50,prod:'juice',lab:1},
 par:[['temp','دمای پاستوریزاسیون (°C)|Pasteurising temperature (°C)',55,90,1],['hold','زمان نگه‌داری (s)|Holding time (s)',1,60,1],['prod','فراورده|Product',['juice:آبمیوه|Juice','milk:شیر|Milk','sauce:سس گوجه|Tomato sauce']],['speed','سرعت خط|Line speed',0,100,1],['lab','نمایش محاسبه|Show readout',0,1,1]],
 draw(p,g,L){const C={juice:'#f29a2e',milk:'#f6f3ea',sauce:'#d23f2a'}[p.prod],r=rng(7);
  // first-order kill: D(72 °C) = 3 s, z = 7 °C
  const D=3*Math.pow(10,(72-p.temp)/7),lg=min(12,p.hold/D);let s=poly([[-196,92],[-176,78],[200,78],[186,92]],'fill="#cfd6dc"')+rc(-196,92,382,9,'#9aa5b0');
  const pi=(q,w=9)=>ln(q,'#7b8794',w)+ln(q,lt(C,.1),w*.45)+(p.speed?flow('M'+pt(q),lt(C,.7),2,2-p.speed*.014,'6 10'):'');
  // raw tank
  s+=pi([[-150,20],[-150,44],[-116,44],[-116,-50],[-96,-50]])+[-176,-130].map(x=>rc(x,20,5,62,'#8b97a4')).join('')+pth('M-184 -4H-120V8Q-134 26 -148 28H-156Q-170 26 -184 8Z',`fill="${g.lin('#8b97a4','#59646f',0)}"`)+vcyl(g,-152,2,33,9,72,'#c7d0d9','#aab5c0')+pth('M-172 -44V-10Q-152 -2 -132 -10V-44Q-152 -36 -172 -44Z','fill="#39444f"')+pth('M-172 -34V-10Q-152 -2 -132 -10V-34Q-152 -26 -172 -34Z',`fill="${g.lin(lt(C,.2),dk(C,.1))}"`);
  // raw ingredient on top
  if(p.prod==='milk')s+=rc(-164,-96,24,28,g.tube('#dfe5ea'),4)+rc(-158,-102,12,8,'#aab5c0',2);else [[-166,-70,10],[-140,-71,10],[-153,-77,11]].forEach(q=>s+=ball(g,...q,p.prod==='juice'?'#f08a1c':'#d8321f')+pth(`M${q[0]} ${q[1]-q[2]+1}q5 -6 10 -3q-3 6 -10 3z`,'fill="#4f8f3f"'));
  // plate heat exchanger and holding coil
  s+=rc(-98,-64,60,140,g.lin('#f3f6f8','#b8c3cd'),6)+rc(-92,-56,48,46,'#2c3743',4);let co='';for(let i=0;i<5;i++)co+=`M-86 ${-49+i*8}H-50`+(i<4?`${i%2?`M-86 ${-49+i*8}`:''}a4 4 0 0 ${i%2?0:1} 0 8`:'');const hc=clamp((p.temp-55)/35,0,1);s+=st(co,mix('#f0b63a','#ff3f1f',hc),4.6)+st(co,lt(C,.5),1.4)+glow(-68,-33,4,30,'#ff6a2a',.03+hc*.05,5);
  s+=rc(-92,-4,48,30,'#101d28',4)+tx(-68,18,p.temp+'°','#ffb45c',22);for(let i=0;i<3;i++)s+=`<circle cx="${-84+i*16}" cy="40" r="4.500" fill="${['#4fc06a','#f0b63a','#d9562b'][i]}"/>`;s+=rc(-92,52,48,18,'#a3afba',3)+st('M-86 57h36M-86 61h36M-86 65h36','#6f7c89',1.6);
  s+=pi([[-38,-46],[-20,-46],[-20,-76],[26,-76],[26,-62]])+at(-4,-76,`<circle r="9" fill="${g.sph('#e9edf1')}"/><path d="M0 0L4 -5" stroke="#d9562b" stroke-width="2.400"/>`);
  // conveyor
  s+=[-8,60,128,180].map(x=>rc(x,58,6,24,'#6c7886')).join('')+poly([[-22,50],[-12,42],[198,42],[190,50]],'fill="#59646f"')+rc(-22,50,212,10,g.lin('#8b97a4','#4d5766'),5);for(let i=0;i<9;i++)s+=`<circle cx="${-14+i*24.600}" cy="55" r="3.400" fill="#d5dce3"/>`;
  // bottles, filled under the nozzle; survivors as dots
  const nb=lg>=11?0:Math.round(clamp(8-lg*1.15,0,8));const bot=(x,fl,cap)=>{const q='M-9 0V-24Q-9 -31 -4 -35V-41H4V-35Q9 -31 9 -24V0Q0 2 -9 0Z';let o=pth(q,'fill="#dff1f8" opacity=".95" stroke="#8fb4c8" stroke-width="1.200"');if(fl>0){const t=-2-fl*28;o+=pth(`M-7.500 -1V${f(t)}Q0 ${f(t+2)} 7.500 ${f(t)}V-1Q0 .6 -7.500 -1Z`,`fill="${g.lin(lt(C,.15),dk(C,.12))}"`);for(let i=0;i<nb;i++)o+=`<circle cx="${f(-5+r()*10)}" cy="${f(-4-r()*20*fl)}" r="1.700" fill="#2f8f3c"/>`}if(cap)o+=rc(-9,-20,18,11,'#ffffff',0,'opacity=".9"')+rc(-5.500,-46,11,7,L.a,1.5);return at(x,49,o+pth('M-6 -4V-25q0 -4 3 -6','fill="none" stroke="#ffffff" stroke-width="1.800" opacity=".7"'))};
  s+=bot(-2,0)+rc(6,-64,40,36,g.lin('#e9edf1','#a3afba'),5)+rc(12,-58,28,14,g.lin(lt(C,.2),dk(C,.1)),2)+pth('M21 -28H31L28.500 -14H23.500Z','fill="#6c7886"')+(p.speed?flow('M26 -14V20',C,3.4,.35,'7 4'):'')+bot(26,.55)+bot(54,1);
  s+=rc(66,-46,34,28,g.lin('#e9edf1','#a3afba'),4)+rc(79,-18,8,10,'#59646f')+rc(75,-9,16,5,L.a,1)+rc(97,-40,6,92,'#8b97a4')+bot(83,1,1)+bot(112,1,1);
  // carton
  s+=poly([[134,49],[134,16],[176,16],[176,49]],`fill="${g.lin('#d9ac72','#b98548')}"`)+poly([[176,49],[176,16],[190,6],[190,39]],'fill="#8f6233"')+[143,155,167].map(x=>rc(x-5.500,4,11,7,L.a,1.5)+rc(x-8,10,16,10,'#dff1f8')).join('')+poly([[134,16],[176,16],[190,6],[180,14],[134,20]],'fill="#e9c592"')+pth('M150 40v-12l-4 4M150 28l4 4M162 40v-12l-4 4M162 28l4 4','fill="none" stroke="#7a4f22" stroke-width="2"');
  if(p.lab){const ok=lg>=5;s+=rc(58,-118,132,58,g.lin('#ffffff','#e3e9ee'),7)+tx(68,-95,'t = '+p.hold+' s','#33404d',18,'start')+tx(68,-70,(lg>=12?'> 12':f(lg))+' log₁₀',ok?'#1f8f55':'#d0402a',20,'start')+at(172,-101,`<circle r="10" fill="${ok?'#2fae6a':'#e0503a'}"/>`+st(ok?'M-5 0l4 4l7 -8':'M-4 -4l8 8M4 -4l-8 8','#ffffff',3))}
  return s}});

def('fishcage',{n:'قفس پرورش ماهی',en:'Fish cage aquaculture',g:'agri',k:'آبزی پروری شیلات قفس دریایی سالمون خوراک پسماند aquaculture sea cage net pen salmon feed waste mariculture',
 d:{fish:28,depth:62,cur:30,feed:50,moor:1,waste:1},
 par:[['fish','شمار ماهی|Fish stocked',4,60,1],['depth','ژرفای تور|Net depth',30,90,1],['cur','جریان آب|Current speed',0,100,1],['feed','خوراک|Feeding',0,100,1],['waste','پسماند|Waste plume',0,1,1],['moor','مهار|Mooring lines',0,1,1]],
 draw(p,g){const r=rng(14),x0=-185,x1=140,E=[52,-36],wy=-52,bed=x=>100+sin(x*.035)*6;let s=sect(g,x0,x1,E,wy,[[bed,'#4fb3df','#0f4d80'],[x=>bed(x)+26,'#c9ad7c','#8f7450']],'#7fcdec',1);
  for(let i=0;i<10;i++){const t=.1+r()*.8,x=x0+20+r()*(x1-x0-50);s+=ln([[x+E[0]*t,wy+E[1]*t],[x+E[0]*t+16+r()*14,wy+E[1]*t]],'#d9f3fd',1.6,'opacity=".7"')}
  [[-150,40],[-90,60],[70,50]].forEach(([x,w])=>s+=poly([[x,wy],[x+w*.5,wy],[x+w*1.4,60],[x+w*.6,60]],'fill="#ffffff" opacity=".07"'));
  const cx=-22,R=88,ry=22,dp=34+p.depth*1.08,k=p.cur*.38,ww=t=>.98-.3*t*t-(t>.86?(t-.86)*3:0),sh=t=>k*t*t*1.2,pr=a=>seq(0,1,9).map(t=>[cx+cos(a)*R*ww(t)+sh(t),wy-6+sin(a)*ry*ww(t)+dp*t]);
  if(p.moor){[[-R-2,-168],[R+2,128]].forEach(([a,b])=>{s+=st(`M${cx+a} ${wy-4}Q${f((cx+a+b)/2)} ${wy+70} ${b} ${f(bed(b)-4)}`,'#e8d9a8',2.2,'stroke-dasharray="6 4"')+rc(b-9,bed(b)-8,18,12,'#6c7886',2);const m=cx+a*1.26;s+=ball(g,m,wy-3,7,'#f0812c')})}
  // waste plume leaves the net floor, spreads with the current
  if(p.waste&&p.feed){let a='',b='';for(let i=0;i<30+p.fish*2.4+p.feed;i++){const t=r(),X=cx+sh(1)+(r()-.5)*70*(1+t)+t*p.cur*1.1,Y=wy+dp*.96+t*(bed(X)-wy-dp*.96);if(X<x1-4)(i%2?a+=`M${f(X)} ${f(Y)}h.1`:b+=`M${f(X)} ${f(Y)}h.1`)}s+=st(a,'#7a5a34',3.4,'opacity=".85"')+st(b,'#4f8f5a',3)+pth(`M${f(max(x0,cx-46+p.cur*.8))} ${f(bed(-20)+1)}Q${f(cx+sh(1)+p.cur*.9)} ${f(bed(0)-4-p.feed*.1)} ${f(min(x1,cx+60+p.cur*1.4))} ${f(bed(60)+1)}Z`,'fill="#6b4c2b"')}
  // back of the net, fish, front of the net
  const net=(a0,a1,c,w,o)=>{let q='';for(let i=0;i<=12;i++)q+='M'+pt(pr(a0+(a1-a0)*i/12));for(let t=.12;t<1;t+=.125)q+='M'+pt(seq(a0,a1,14).map(a=>[cx+cos(a)*R*ww(t)+sh(t),wy-6+sin(a)*ry*ww(t)+dp*t]));return st(q,c,w,`opacity="${o}"`)};
  s+=net(PI,PI2,'#0d3a5e',1.2,.55);const fs=[];for(let i=0;i<p.fish;i++){const t=.16+((i*.618)%1)*.7,a=i*2.399,q=cos(a)*.78;fs.push([cx+q*R*ww(t)+sh(t),wy-2+dp*t+sin(a)*ry*.5,.95+r()*.35,sin(a)>0])}fs.sort((a,b)=>a[2]-b[2]).forEach((q,i)=>s+=`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;${q[3]?-7:7} ${i%2?2:-2};0 0" dur="${f(2.6+i%5*.4)}s" begin="-${f(i*.37)}s" repeatCount="indefinite"/>`}${fish(q[0],q[1],q[2]*1.1,i%4?'#b9c6d2':'#e8926a',!q[3])}</g>`);
  if(p.feed){let q='';for(let i=0;i<p.feed*.7;i++)q+=`M${f(cx-20+r()*42+r()*k*.4)} ${f(wy+r()*dp*.6)}h.1`;s+=`<g>${st(q,'#a8602a',3.6)}</g>`}
  s+=net(0,PI,'#eaf6fc',1.3,.75)+pth(`M${x0} ${wy}H${x1}`,'stroke="#d9f3fd" stroke-width="2.400" fill="none"');
  // floating collar and walkway
  s+=el(cx,wy-6,R,ry,'none','stroke="#1c2630" stroke-width="9"')+el(cx,wy-8,R,ry,'none','stroke="#59646f" stroke-width="4"')+el(cx,wy-22,R*.96,ry*.96,'none','stroke="#f0b63a" stroke-width="2.600"');let po='';for(let i=0;i<16;i++){const a=i*PI/8;po+=`M${f(cx+cos(a)*R)} ${f(wy-7+sin(a)*ry)}L${f(cx+cos(a)*R*.96)} ${f(wy-22+sin(a)*ry*.96)}`}s+=st(po,'#f0b63a',2.4);
  // feed barge
  s+=poly([[84,wy-2],[94,wy+9],[158,wy+9],[170,wy-6],[170,wy-10],[84,wy-10]],`fill="${g.lin('#d9562b','#94341a')}"`)+rc(118,wy-36,40,26,g.lin('#ffffff','#cfd8e0'),2)+rc(123,wy-31,12,9,'#5f9fc4',1)+rc(140,wy-31,12,9,'#5f9fc4',1)+vcyl(g,102,wy-10,11,3,30,'#aab5c0');if(p.feed)s+=st(`M108 ${wy-34}Q60 ${wy-66} ${cx+10} ${wy-18}`,'#2c3440',3.4)+flow(`M108 ${wy-34}Q60 ${wy-66} ${cx+10} ${wy-18}`,'#e8a24c',2,1,'3 7');
  if(p.cur)[-20,14].forEach((y,i)=>s+=arr([[-176,y],[-160,y-2],[-146+p.cur*.14,y]],'#ffffff',3+p.cur*.02,'opacity=".9"'));
  return s}});

def('compost',{n:'کمپوست لایه‌ای',en:'Compost layers',g:'agri',k:'کمپوست کود آلی پسماند کرم خاکی دمای گرمادوست بازیافت compost organic waste worms thermophilic decomposition carbon nitrogen',
 d:{day:10,wet:55,layers:5,worms:3,curve:1},
 par:[['day','روز فرایند|Day of composting',0,90,1],['wet','رطوبت|Moisture',10,90,1],['layers','لایه‌ها|Layers',3,8,1],['worms','کرم خاکی|Earthworms',0,8,1],['curve','نمودار دما|Temperature curve',0,1,1]],
 draw(p,g,L){const r=rng(41),D=p.day/90,opt=exp(-(((p.wet-55)/26)**2));
  // mesophilic start, thermophilic peak near day 8, cooling and curing
  const T=d=>20+(48*opt+3)*(1-exp(-d/2.6))*(d<12?1:exp(-(d-12)/24)),t=T(p.day),x0=-128,x1=62,E=[62,-40],yb=92,y1=-46+D*46;let s=shadow(0,98,160,12,.18);const X=x0+8,Y=x1-8;
  s+=poly([[x0,yb],[x0+E[0],yb+E[1]],[x0+E[0],-58+E[1]],[x0,-58]],'fill="#6b4a2c"')+poly([[x0+E[0],-58+E[1]],[x1+E[0],-58+E[1]],[x1+E[0],yb+E[1]],[x0+E[0],yb+E[1]]],'fill="#8a6540"');for(let i=0;i<6;i++)s+=rc(x0+E[0],-56+E[1]+i*25,x1-x0,2.4,'#5b3f24');
  const n=p.layers,h=(yb-4-y1)/n,ly=i=>x=>y1+h*i+(i?sin(x*.06+i*2)*3*(1-D*.5):sin(x*.045)*5),kinds=[['#5d9a3f','g'],['#b98a4e','b'],['#5a3b26','s']],Ls=[],hum='#3b281b';for(let i=0;i<n;i++){const k=i===n-1?kinds[2]:kinds[i%3===2?2:i%3];Ls.push([i===n-1?yb-4:ly(i+1),mix(k[0],hum,D*.92),k[1]])}
  s+=sect(g,X,Y,[E[0]-4,E[1]+3],ly(0),Ls.map(q=>[q[0],q[1],dk(q[1],.1)]),mix('#79ad55',hum,D*.9),24);
  // fragments of the raw materials fade as they decompose
  const al=clamp(1-D*1.15,0,1);Ls.forEach((q,i)=>{const a=ly(i),b=i===n-1?()=>yb-4:ly(i+1);let u='',v='';for(let k=0;k<34;k++){const x=X+6+r()*(Y-X-14),yy=a(x)+4+r()*max(1,b(x)-a(x)-8);if(q[2]==='g')u+=`M${f(x)} ${f(yy)}q5 -6 11 -1q-5 5 -11 1z`;else if(q[2]==='b')v+=`M${f(x)} ${f(yy)}l${f(7+r()*6)} ${f(r()*6-3)}`;else v+=`M${f(x)} ${f(yy)}h2`}if(al>.03)s+=`<g opacity="${f(al)}">`+(u?pth(u,'fill="#a5d06a"')+pth(u,'fill="none" stroke="#3f7a2c" stroke-width=".9"'):'')+(q[2]==='b'?st(v,i%2?'#e3bf86':'#8a5f30',2.6):'')+'</g>';if(q[2]==='s')s+=st(v,'#8a6243',2.4)});
  if(al>.3)[[-96,.3,'#e8792f'],[-44,.45,'#d9402f'],[8,.25,'#f3d04a'],[34,.5,'#f3f0e4']].forEach(([x,k,c],i)=>{const e=[x+E[0]*k,ly(0)(x)+E[1]*k-2];s+=i===3?pth(`M${e[0]-8} ${e[1]}a8 9 0 0 1 16 0l-4 -3l-4 3l-4 -3z`,'fill="#f6f1e2" stroke="#cbbf9f" stroke-width="1"'):i===2?st(`M${e[0]-9} ${e[1]-4}q9 9 18 0`,c,6):i===0?poly([[e[0]-12,e[1]-2],[e[0]+10,e[1]-7],[e[0]+11,e[1]-1]],`fill="${c}"`):ball(g,e[0],e[1]-5,8,c)});
  for(let i=0;i<p.worms;i++){const x=X+18+(i*53)%(Y-X-46),y=yb-14-(i*31%5)*h*.36;s+=st(`M${f(x)} ${f(y)}q6 -9 12 0t12 0`,'#a8505a',5.4)+st(`M${f(x+1)} ${f(y-1.5)}q6 -9 11 0`,'#e59aa0',1.6)}
  // slatted front
  [x0,x1-8].forEach(x=>s+=rc(x,-60,9,yb+62,g.lin('#c29560','#8a6238',0),1));[-56,72].forEach(y=>s+=rc(x0,y,x1-x0,11,g.lin('#cfa46e','#a07443'),1));s+=poly([[x1,-60],[x1+E[0],-60+E[1]],[x1+E[0],-48+E[1]],[x1,-48]],'fill="#7d5834"')+poly([[x1,yb],[x1+E[0],yb+E[1]],[x1+E[0],yb-12+E[1]],[x1,yb-12]],'fill="#7d5834"')+rc(x1+E[0]-6,-60+E[1],7,yb+60,'#8a6238');
  if(t>35)for(let i=0;i<4;i++){const x=-86+i*40;s+=`<g>${drift(0,-16,3,i*.8)}<g>${fade(3,i*.8)}${st(`M${x} ${f(y1-16)}q-8 -10 0 -20t0 -20`,mix('#dfe5ea',L.ink,.15),4,`opacity="${f(clamp((t-30)/40,.2,.75))}"`)}</g></g>`}
  // thermometer
  const tc=mix('#f0b63a','#e0321c',clamp((t-20)/45,0,1));s+=ln([[-18,y1-44],[-18,yb-40]],'#d5dce3',5)+ln([[-18,y1-20],[-18,yb-42]],tc,2.4)+at(-18,y1-52,`<circle r="27" fill="${g.sph('#dfe5ea')}"/><circle r="22" fill="#ffffff"/>`+tx(0,7,Math.round(t)+'°','#33404d',20));
  if(p.curve){const cx=134,w=86,yy=62;s+=rc(cx-6,-56,w+14,yy+66,'#ffffff',6,'opacity=".94"')+ln([[cx+4,-44],[cx+4,yy-18],[cx+w,yy-18]],'#4a5260',1.8);const q=seq(0,90,45).map(d=>[cx+4+d/90*(w-8),yy-18-(T(d)-15)*1.55]);s+=pth('M'+pt([[cx+4,yy-18],...q,[cx+w-4,yy-18]])+'Z','fill="#f6a35c" opacity=".3"')+ln(q,'#d9562b',3)+`<circle cx="${f(cx+4+p.day/90*(w-8))}" cy="${f(yy-18-(t-15)*1.55)}" r="5" fill="#d9562b" stroke="#ffffff" stroke-width="1.600"/>`+tx(cx+w/2,yy+2,'90 d','#33404d',18)+tx(cx+w-4,-34,'°C','#33404d',18,'end')}
  return s}});

def('pesttrap',{n:'تله‌ی حشرات',en:'Insect pest trap',g:'agri',k:'آفت تله فرومونی چسبنده زرد پایش مدیریت تلفیقی حشره pest trap pheromone sticky card monitoring IPM threshold moth whitefly',
 d:{type:'delta',n:12,thr:10,lure:60,fly:6},
 par:[['type','گونه‌ی تله|Trap type',['delta:دلتای فرومونی|Pheromone delta','sticky:کارت زرد|Yellow card']],['n','حشره‌ی گرفته‌شده|Insects caught',0,40,1],['thr','آستانه‌ی اقدام|Action threshold',1,40,1],['lure','پخش فرومون|Lure plume',0,100,1],['fly','حشره‌ی در پرواز|Flying insects',0,14,1]],
 draw(p,g,L){const r=rng(19),moth=(x,y,s,a,o='')=>at(x,y,`<g transform="rotate(${f(a)})"><path d="M0 -3Q-15 -13 -17 -2Q-13 8 0 4Q13 8 17 -2Q15 -13 0 -3Z" fill="#a8855c"/><path d="M0 -2Q-12 -9 -14 -2Q-8 1 0 1Q8 1 14 -2Q12 -9 0 -2Z" fill="#d3b68c"/><circle cx="-9" cy="-3" r="1.900" fill="#6b4a2c"/><circle cx="9" cy="-3" r="1.900" fill="#6b4a2c"/><ellipse rx="2.300" ry="7" fill="#6b4a2c"/><path d="M-1 -7q-3 -5 -6 -6M1 -7q3 -5 6 -6" stroke="#6b4a2c" stroke-width="1" fill="none"/></g>`,s),wf=(x,y,s,a)=>at(x,y,`<g transform="rotate(${f(a)})"><ellipse cx="-3" cy="1" rx="3" ry="6" fill="#ffffff" transform="rotate(16)"/><ellipse cx="3" cy="1" rx="3" ry="6" fill="#dfe6ec" transform="rotate(-16)"/><ellipse rx="1.600" ry="4.500" fill="#5a5230"/></g>`,s);
  const B=p.type==='delta'?moth:wf,k=p.type==='delta'?.62:1;let s='';
  const leaf=(x,y,l,a,c)=>at(x,y,`<g transform="rotate(${a})"><path d="M0 0Q${l*.35} ${-l*.34} ${l} 0Q${l*.35} ${l*.3} 0 0Z" fill="${c}"/><path d="M0 0Q${l*.35} ${-l*.34} ${l} 0Z" fill="${lt(c,.22)}"/><path d="M2 0H${l*.9}" stroke="${dk(c,.3)}" stroke-width="1.300"/></g>`);
  s+=st('M-190 -92Q-90 -112 20 -98Q100 -88 178 -104','#5b3f28',13)+st('M-190 -95Q-90 -115 20 -101Q100 -91 178 -107','#9a6f48',5);[[-160,-98,54,40,'#4f8f3f'],[-120,-104,48,-30,'#68a84c'],[-96,-104,56,70,'#5b9c47'],[70,-94,54,58,'#4f8f3f'],[104,-94,50,-28,'#68a84c'],[136,-98,54,46,'#5b9c47'],[40,-98,44,-36,'#5b9c47'],[-60,-108,40,-46,'#4f8f3f']].forEach(q=>s+=leaf(...q));
  [[-140,-68,17],[118,-62,18]].forEach(q=>s+=st(`M${q[0]} ${q[1]-14}q2 -10 -2 -18`,'#6b4a2c',3)+ball(g,...q,'#d8402f'));
  const cx=-14;s+=st(`M${cx} -99V-58`,'#59646f',2.4);
  // odour plume drifting downwind
  if(p.lure&&p.type==='delta'){for(let i=0;i<5;i++)s+=`<path d="${sm(seq(0,1,8).map(t=>[cx+20+t*(60+p.lure*1.05),20+(i-2)*(4+t*24)+sin(t*9+i)*4]))}" fill="none" stroke="${L.d}" stroke-width="${f(4.6-i%2)}" stroke-linecap="round" opacity="${f(.16+p.lure*.002)}" stroke-dasharray="16 9"><animate attributeName="stroke-dashoffset" from="25" to="0" dur="2s" begin="-0s" repeatCount="indefinite"/></path>`}
  const spots=n=>{const o=[];for(let j=0;j<5;j++)for(let i=0;i<8;i++)o.push([(i+.5)/8+(r()-.5)*.05,(j+.5)/5+(r()-.5)*.08,r()*360]);const q=o.map(a=>[...a,r()]).sort((a,b)=>a[3]-b[3]);return q.slice(0,n)};
  if(p.type==='delta'){const A=[cx-92,44],Bp=[cx+46,44],C=[cx-23,-58],E=[52,-30],m=(q,t=1)=>[q[0]+E[0]*t,q[1]+E[1]*t];
   s+=poly([A,Bp,m(Bp),m(A)],'fill="#f7f1d3"');s+=poly([m(A),m(Bp),m(C)],'fill="#5f7a3f" opacity=".0"');
   s+=poly([[A[0],A[1]],[C[0],C[1]],m(C),m(A)],`fill="${g.lin('#b9c96a','#8aa046')}"`)+poly([A,Bp,[Bp[0]+3,Bp[1]+22],[A[0]-3,A[1]+22]],'fill="#fbf6dc"');
   spots(p.n).forEach(([u,v,a])=>{const x=A[0]-1+u*(Bp[0]-A[0])+v*0,y=A[1]+3+v*17;s+=moth(x,y,.42,a)});
   s+=poly([Bp,C,m(C),m(Bp)],`fill="${g.lin('#f3f8d2','#cfdc8a')}"`)+poly([[Bp[0]-16,Bp[1]-20],[C[0]+17,C[1]+24],m([C[0]+17,C[1]+24]),m([Bp[0]-16,Bp[1]-20])],'fill="#e6efb4"');
   s+=ln([A,C,Bp],'#7f9440',3)+ln([C,m(C)],'#ffffff',2.4)+st(`M${C[0]} ${C[1]+2}V-14`,'#59646f',1.8)+rc(C[0]-8,-14,16,24,g.lin('#e59ac0','#b8447c'),5)+el(C[0],-3,3,5,'#ffffff','opacity=".5"');
   s+=ln([[A[0]-3,A[1]+22],[Bp[0]+3,Bp[1]+22]],'#d3c88f',2.4)+poly([[Bp[0]+3,Bp[1]+22],m([Bp[0]+3,Bp[1]+22]),m(Bp),Bp],'fill="#d9cf9a"')}
  else{const x=cx-62,y=-52,w=112,h=126;s+=poly([[x+w,y],[x+w+7,y-5],[x+w+7,y+h-5],[x+w,y+h]],'fill="#b98d12"')+rc(x,y,w,h,g.lin('#ffe45c','#f2c522'),3)+rc(cx-13,y-10,14,16,'#59646f',2);let q='';for(let i=1;i<8;i++)q+=`M${x+i*14} ${y+8}v${h-16}`;for(let i=1;i<8;i++)q+=`M${x+6} ${y+8+i*14}h${w-12}`;s+=st(q,'#d9ab14',.9)+poly([[x+6,y+6],[x+40,y+6],[x+6,y+70]],'fill="#ffffff" opacity=".28"');spots(p.n).forEach(([u,v,a])=>s+=wf(x+6+u*(w-12),y+8+v*(h-16),.92,a))}
  for(let i=0;i<p.fly;i++){const x=p.type==='delta'?74+(i*47%118):[-150,-128,96,130,-108,110,150,-164,78,128,-140,92,154,-120][i],y=-34+(i*37%112);s+=`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;${x>0?-8:8} -5;0 0" dur="${f(1.8+i%4*.3)}s" begin="-${f(i*.3)}s" repeatCount="indefinite"/>`}${B(x,y,k,x>0?-60+r()*30:60)}</g>`}
  // count against the threshold
  const X=-176,w=128,y=88,M=max(40,p.n),hot=p.n>=p.thr;s+=rc(X,y,w+190,14,mix(L.paper,L.ink,.14),7)+rc(X,y,max(14,(w+190)*p.n/M),14,hot?'#e0452c':'#3fa05a',7);const tx0=X+(w+190)*p.thr/M;s+=ln([[tx0,y-7],[tx0,y+21]],L.ink,3)+pth(`M${f(tx0)} ${y-6}l-7 -11h14z`,`fill="${L.ink}"`)+tx(X+w+208,y+15,p.n,hot?'#e0452c':'#3fa05a',24,'start');
  return s}});

def('canalgate',{n:'کانال آبیاری و دریچه',en:'Irrigation canal with sluice gate',g:'agri',k:'کانال دریچه کشویی دبی پرش هیدرولیکی آبیاری آبیاری ثقلی irrigation canal sluice gate discharge hydraulic jump open channel',
 d:{open:35,head:70,tail:55,lab:1,fields:1},
 par:[['open','بازشدگی دریچه|Gate opening',0,100,1],['head','عمق بالادست|Upstream depth',30,100,1],['tail','عمق پایاب|Tailwater depth',10,100,1],['lab','نوشته‌ها|Labels',0,1,1],['fields','کشتزار|Fields',0,1,1]],
 draw(p,g,L){const r=rng(5),X0=-190,X1=150,E=[66,-52],yb=52,h1=20+p.head*.85,a=p.open*.42,xg=-40;
  // free flow under the gate: q = Cd·a·√(2g·h1), contracted depth .61a, then the conjugate depth of the jump
  const y1=.61*a,G=9.81,q=a>0?y1*Math.sqrt(2*G*max(1,h1-y1))*.98:0,Fr=y1>0?q/Math.sqrt(G*y1**3):0,y2=y1/2*(Math.sqrt(1+8*Fr*Fr)-1),jump=a>0&&Fr>1.05;
  const tw=a>0?min(h1*.96,p.tail*.55+4):0,drown=jump&&tw>=y2,xj=jump?(drown?xg+20:xg+24+clamp((y2-tw)*3.2,0,104)):xg+20,yd=jump?(drown?tw:y2):tw;
  const wy=x=>x<xg?h1:!a?0:x<xg+12?a+(y1-a)*ss(xg,xg+12,x):drown?max(y1,(tw-(h1-tw)*.12*exp(-(x-xg)/40))*ss(xg+2,xg+14,x)):x<xj?y1+(x-xg)*.012*y1:y1+(yd-y1)*ss(xj,xj+30+y2*.9,x);
  let s='';const D=(x,y,t)=>[x+E[0]*t,y+E[1]*t],top=-64;
  s+=sect(g,X0,X1,E,yb,[[yb+14,'#c9c4ba','#a39d92'],[yb+44,'#8f6440','#6b4629']],'#b9b3a8',1);
  // far bank with fields
  s+=poly([D(X0,yb,1),D(X1,yb,1),D(X1,top,1),D(X0,top,1)],`fill="${g.lin('#ddd8cd','#b3ada1')}"`);for(let i=1;i<7;i++)s+=ln([D(X0+i*48.500,yb,1),D(X0+i*48.500,top,1)],'#9c968b',1.2);
  if(p.fields){const B0=D(X0,top,1),B1=D(X1,top,1);s+=poly([B0,B1,[B1[0]+36,B1[1]-28],[B0[0]+36,B0[1]-28]],`fill="${g.lin('#a9cf6c','#86b957')}"`);let c='';for(let i=0;i<3;i++)for(let j=0;j<32;j++)c+=`M${f(B0[0]+34-i*12+j*10.400)} ${f(B0[1]-22+i*8.500)}l-3 -7M${f(B0[0]+34-i*12+j*10.400)} ${f(B0[1]-22+i*8.500)}l3 -8`;s+=st(c,'#4f8f3a',2)}
  // water, sliced from the profile
  const xs=seq(X0,X1,85),up=xs.filter(x=>x<=xg-2),dn=xs.filter(x=>x>=xg),wat=(A,c1,c2)=>{if(!A.length||wy(A[A.length>1?1:0])<1.5)return'';let o='';for(let i=0;i<A.length-1;i++){const m=wy(A[i+1])-wy(A[i]),c=m>1.2?'#c9ecf9':m>.3?'#9fd8ef':'#7ec8e8';o+=poly([[A[i],yb-wy(A[i])],[A[i+1],yb-wy(A[i+1])],D(A[i+1],yb-wy(A[i+1]),1),D(A[i],yb-wy(A[i]),1)],`fill="${c}" stroke="${c}" stroke-width=".7"`)}return[o,poly([...A.map(x=>[x,yb-wy(x)]),[A[A.length-1],yb],[A[0],yb]],`fill="${g.lin(c1,c2)}"`)+ln(A.map(x=>[x,yb-wy(x)]),'#e8f8ff',2.4)]};
  const d=wat(dn,'#5fb9e2','#2a7fb8');if(d)s+=d[0]+poly([[X1,yb-wy(X1)],D(X1,yb-wy(X1),1),D(X1,yb,1),[X1,yb]],'fill="#1f5c8a"');
  // gate frame, far post first
  const go=yb-a,post=t=>{const q=D(xg,yb,t);return poly([[q[0]-7,q[1]],[q[0]+9,q[1]],[q[0]+9,top-38+E[1]*t],[q[0]-7,top-38+E[1]*t]],`fill="${g.lin('#8794a1','#4d5966',0)}"`)};s+=post(1);
  const u=wat([...up,xg],'#4aa3d6','#1d5f98');s+=u[0];
  s+=poly([[xg,go],D(xg,go,1),D(xg,go-104,1),[xg,go-104]],`fill="${g.lin('#6f9fc4','#2f5f8a')}"`)+[.2,.5,.8].map(t=>ln([D(xg,go-3,t),D(xg,go-101,t)],'#24496c',2)).join('')+ln([[xg,go],D(xg,go,1)],'#1a3550',4);
  s+=u[1]+(d?d[1]:'');s+=poly([[xg-3,go],[xg+4,go],[xg+4,go-104],[xg-3,go-104]],'fill="#24496c"')+post(0);
  const tb=[D(xg,top-38,-.06),D(xg,top-38,1.06)];s+=ln(tb,'#4d5966',11)+ln(tb.map(q=>[q[0]-1,q[1]-3]),'#9aa8b5',3.4);const c=D(xg,top-40,.5);s+=ln([[c[0],go-104+E[1]*.5],[c[0],c[1]-22]],'#c9d2db',4)+el(c[0],c[1]-16,20,7,'none','stroke="#d9562b" stroke-width="5"')+ln([[c[0]-19,c[1]-16],[c[0]+19,c[1]-16]],'#d9562b',3)+el(c[0],c[1]-16,4,2.500,'#7a2c14');
  // flow lines and roller
  if(a>0){[.2,.5,.8].forEach((k,i)=>s+=flow('M'+pt([[X0+4,yb-h1*k],[-110,yb-h1*k*.98],[-66,yb-(h1*k*.6+a*k*.35)],[xg,yb-a*k*.86],[xg+16,yb-y1*k]]),'#e4f6fd',2,2.2-min(1.5,q/600),'9 11'));s+=flow(`M${xg+18} ${f(yb-y1*.5)}H${f(max(xg+22,xj))}`,'#ffffff',2.2,.5,'10 8');
   if(jump){const w=26+y2*.8;for(let i=0;i<26;i++){const x=xj+r()*w,h=wy(x);s+=`<circle cx="${f(x)}" cy="${f(yb-h+1+r()*h*.45)}" r="${f(1.6+r()*3)}" fill="#ffffff" opacity=".85"/>`}s+=st(`M${f(xj+w*.8)} ${f(yb-yd*.72)}a${f(8+y2*.08)} ${f(6+y2*.1)} 0 1 0 -4 9`,'#0f4a78',2.4)+flow(`M${f(xj+w)} ${f(yb-yd*.3)}H${X1-6}`,'#e4f6fd',2,1.3,'9 11')}}
  if(p.lab){const dim=(x,h,t,k=1)=>ln([[x,yb-h],[x,yb]],'#ffffff',2)+pth(`M${x} ${f(yb-h)}l-4 7h8zM${x} ${yb}l-4 -7h8z`,'fill="#ffffff"')+tx(x+k*8,yb-h/2+6,t,'#ffffff',18,k>0?'start':'end');s+=dim(X0+18,h1,'h₁');if(yd>30)s+=dim(X1-34,yd,'h₂');s+=tx(-20,yb+36,a>0&&jump?`Fr₁ = ${f(Fr)}`:a>0?'Fr₁ < 1':'q = 0','#fff4e2',20)}
  return s}});

/* ───────── EARTH AND ENVIRONMENT ───────── */
def('landslide',{n:'زمین‌لغزش',en:'Landslide, rotational slip',g:'earth',k:'زمین لغزش شیب پایداری سطح لغزش ضریب اطمینان آب منفذی landslide slope stability slip surface factor of safety pore pressure rotational slump',
 d:{ang:32,wt:60,coh:12,move:38,fs:1},
 par:[['ang','زاویه‌ی شیب (°)|Slope angle (°)',18,42,1],['wt','تراز آب زیرزمینی|Water table',0,100,1],['coh','چسبندگی خاک (kPa)|Cohesion (kPa)',0,40,1],['move','جابه‌جایی توده|Displacement',0,100,1],['fs','ضریب اطمینان|Factor of safety',0,1,1]],
 draw(p,g,L){const r=rng(8),x0=-190,x1=170,E=[56,-38],W=168,H=W*Math.tan(p.ang*PI/180),A=[-104,0],yb=112,yt=62-H,T0=x=>x<-88?yt:x<-88+W?yt+(x+88)*H/W:62,xa=-112,xb=-88+W+6,Pa=[xa,yt],Pb=[xb,62];
  // slip circle through crest and toe
  const mx=(Pa[0]+Pb[0])/2,my=(Pa[1]+Pb[1])/2,ch=hyp(Pb[0]-Pa[0],Pb[1]-Pa[1]),nx=(Pb[1]-Pa[1])/ch,ny=-(Pb[0]-Pa[0])/ch,dd=ch*.52,O=[mx+nx*dd,my+ny*dd],R=hyp(ch/2,dd),sl=x=>x<=xa||x>=xb?T0(x):max(T0(x),O[1]+Math.sqrt(max(0,R*R-(x-O[0])**2)));
  const wy=x=>{const q=T0(x)+4+(100-p.wt)*.62*(1-ss(-60,120,x)*.55);return min(q,yb)};
  // ordinary method of slices, 1 px = 0.2 m, soil 19 kN/m3, friction angle 24 degrees
  let up=0,dn=0;const N=40,b=(xb-xa)/N,m=.2;for(let i=0;i<N;i++){const x=xa+(i+.5)*b,h=(sl(x)-T0(x))*m,al=Math.asin(clamp((O[0]-x)/R,-1,1)),w=19*h*b*m,l=b*m/cos(al),u=9.81*max(0,(sl(x)-wy(x))*m);up+=p.coh*l+max(0,w*cos(al)-u*l)*Math.tan(24*PI/180);dn+=w*sin(al)}const FS=up/max(1,dn);
  const dl=-p.move*.0024,ca=cos(dl),sa=sin(dl),ro=q=>[O[0]+(q[0]-O[0])*ca-(q[1]-O[1])*sa,O[1]+(q[0]-O[0])*sa+(q[1]-O[1])*ca];
  let s=sect(g,x0,x1,E,x=>p.move?sl(x):T0(x),[[x=>max(sl(x)+(x>xa&&x<xb?0:22),T0(x)+20),'#a97c4e','#96693f'],[x=>max(sl(x)+30,T0(x)+44),'#8a6350','#775041'],[yb,'#7b7480','#57515f']],x=>p.move&&x>xa&&x<xb?'#9a6a42':'#86b957',90)+grit(r,90,x0+4,x1-4,x=>sl(x)+3,yb-4,'#c9a47c',2.2,.45);
  // moving mass
  const X=seq(xa,xb,40),tp=X.map(x=>ro([x,T0(x)])),bt=X.map(x=>ro([x,sl(x)]));if(p.move){for(let i=0;i<40;i++){const a=tp[i],c=tp[i+1],k=i%9===8&&p.move>12?'#8a6240':i%2?'#8fbf5c':'#86b957';s+=poly([a,c,[c[0]+E[0],c[1]+E[1]],[a[0]+E[0],a[1]+E[1]]],`fill="${k}" stroke="${k}" stroke-width=".6"`)}}
  const mass=poly([...tp,...bt.slice().reverse()],`fill="${g.lin('#c0915c','#9c6d42')}"`),kp=g.clip('m',poly([...tp,...bt.slice().reverse()],''));s+=mass+`<g clip-path="${kp}">`;
  const wl=seq(x0,x1,40).map(x=>[x,wy(x)]);if(p.wt)s+=`<g opacity=".45">${poly([...wl.filter(q=>q[0]>=xa-4&&q[0]<=xb+4),[xb,yb],[xa,yb]],'fill="#3f8fd0"')}</g>`;let gr='';for(let i=0;i<80;i++){const x=xa+r()*(xb-xa),y=T0(x)+r()*(sl(x)-T0(x)+20);gr+=`M${f(x)} ${f(y)}h${f(1+r()*4)}`}s+=st(gr,'#e2c092',2.4,'opacity=".7"')+'</g>';
  s+=ln(tp,'#a9d070',4);if(p.wt)s+=ln(wl.filter(q=>q[1]>T0(q[0])),'#bfe6fa',2.4,'stroke-dasharray="8 6"');
  s+=ln(X.map(x=>[x,sl(x)]),'#d9361f',4.4)+ln(X.map(x=>[x,sl(x)-1]),'#ff8f6a',1.4);
  if(p.move>12)[.22,.45,.68].forEach(k=>{const i=Math.round(k*40),q=tp[i];s+=pth(`M${f(q[0]-3)} ${f(q[1]-1)}l3 ${f(10+p.move*.14)}l4 ${f(-9-p.move*.13)}z`,'fill="#4a2f1c"')+ln([q,[q[0]+E[0],q[1]+E[1]]],'#4a2f1c',2.4)});
  // trees: those on the mass tilt with it
  const TR=[[-168,.3],[-140,.7],[-150,.05],[-80,.55],[-48,.2],[-18,.65],[14,.3],[128,.6]].sort((a,b)=>b[1]-a[1]);TR.forEach(([x,t],i)=>{const on=x>xa&&x<xb,q=on?ro([x,T0(x)]):[x,T0(x)],e=[q[0]+E[0]*t,q[1]+E[1]*t];s+=rot(on?dl*57.3*1.1+(p.move?(i%2?14:-20)*p.move/60:0):0,tree(0,0,36),0,0).replace('<g ',`<g data-t="1" `).replace(/^/,`<g transform="translate(${f(e[0])} ${f(e[1])})">`)+'</g>'});
  s+=house(g,118,60,26,18,15);
  if(p.move>4){const q=[.3,.6].map(k=>{const x=xa+(xb-xa)*k,a=Math.atan2(sl(x+3)-sl(x-3),6),y=(T0(x)+sl(x))/2+4,e=ro([x,y]);return arr([[e[0]-cos(a)*22,e[1]-sin(a)*22],[e[0],e[1]+1],[e[0]+cos(a)*24,e[1]+sin(a)*24]],'#ffffff',5)});s+=q.join('')}
  if(p.fs)s+=rc(64,-104,118,38,mix(L.paper,L.ink,.06),8,`stroke="${FS<1?'#d9361f':'#2f9a5a'}" stroke-width="2.600"`)+tx(123,-78,'FS = '+FS.toFixed(2),FS<1?'#e0452c':'#2f9a5a',21);
  return s}});

def('faultblock',{n:'گسل و زمین‌لرزه',en:'Earthquake fault block',g:'earth',k:'زلزله گسل کانون امواج لرزه ای عادی معکوس امتدادلغز earthquake fault hypocentre epicentre seismic waves normal reverse strike-slip',
 d:{type:'normal',slip:45,dip:62,foc:58,wave:55},box:p=>{const k=p.slip/100,t=p.type==='strike'?128+24*k:p.type==='reverse'?128+34*k:128;return{x:-184,y:-t,width:402+(p.type==='strike'?31*k:0),height:t+116}},
 par:[['type','گونه‌ی گسل|Fault type',['normal:عادی|Normal','reverse:معکوس|Reverse','strike:امتدادلغز|Strike-slip']],['slip','جابه‌جایی|Slip',0,100,1],['dip','شیب گسل (°)|Fault dip (°)',35,88,1],['foc','ژرفای کانون|Focal depth',15,90,1],['wave','پیشروی موج|Wave travel',0,100,1]],
 draw(p,g,L){const x0=-180,x1=140,Y0=-40,Y1=112,E=[74,-56],dp=(p.type==='strike'?88:p.dip)*PI/180,xf=-14-60/Math.tan(dp),F=y=>xf+(y-Y0)/Math.tan(dp),k=p.slip*.34*(p.type==='reverse'?-1:1),str=p.type==='strike',ox=str?0:cos(dp)*k,oy=str?0:sin(dp)*k,sh=str?p.slip/100*.42:0;
  const LY=[[Y0,'#7fae52'],[Y0+7,'#c79a62'],[Y0+38,'#a86f4a'],[Y0+64,'#d2b07a'],[Y0+92,'#8b7a86'],[Y0+122,'#655c6c'],[Y1,0]],D=(x,y,t)=>[x+E[0]*t,y+E[1]*t];let s='';
  // right (hanging wall) block
  const O=(x,y)=>[x+E[0]*sh,y+E[1]*sh],rt=Y0+oy,xr=F(Y0)+ox;
  s+=poly([O(xr,rt),O(x1,rt),O(...D(x1,rt,1)),O(...D(xr,rt,1))],`fill="${g.lin('#a5cd6c','#86b957')}"`);
  for(let i=0;i<LY.length-1;i++){const c=LY[i][1],a=LY[i][0]+oy,b=i===LY.length-2?Y1:min(Y1,LY[i+1][0]+oy);if(b<=a)continue;s+=poly([O(F(a),a),O(x1,a),O(x1,b),O(F(b),b)],`fill="${g.lin(lt(c,.06),dk(c,.08))}"`)+poly([O(x1,a),O(...D(x1,a,1)),O(...D(x1,b,1)),O(x1,b)],`fill="${dk(c,.4)}"`)}
  const road=(xa,xb,y,t)=>poly([D(xa,y,t),D(xb,y,t),D(xb,y,t+.13),D(xa,y,t+.13)],'fill="#6b7078"')+ln([D(xa+4,y,t+.065),D(xb-4,y,t+.065)],'#f3efe6',1.8,'stroke-dasharray="8 7"'),riv=(xa,xb,y,t)=>poly([D(xa,y,t),D(xb,y,t),D(xb,y,t+.1),D(xa,y,t+.1)],'fill="#4fa9dc"')+ln([D(xa,y,t+.05),D(xb,y,t+.05)],'#cdeaf8',1.4);
  const hs=(x,y,t)=>{const q=D(x,y,t);return house(g,q[0],q[1],24,17,14)};
  s+=`<g transform="translate(${f(E[0]*sh)} ${f(E[1]*sh)})">${riv(xr,x1,rt,.74)+road(xr,x1,rt,.38)+hs(82,rt,.12)+tree(...D(46,rt,.16),30)+tree(...D(114,rt,.6),30)+tree(...D(70,rt,.62),26)}</g>`;
  // left (footwall) block, scarp or exposed fault plane
  s+=poly([[x0,Y0],[F(Y0),Y0],D(F(Y0),Y0,1),D(x0,Y0,1)],`fill="${g.lin('#a5cd6c','#8fc060')}"`)+riv(x0,F(Y0),Y0,.74)+road(x0,F(Y0),Y0,.38)+hs(-132,Y0,.1)+hs(-96,Y0,.58)+tree(...D(-150,Y0,.62),32)+tree(...D(-74,Y0,.12),30)+tree(...D(-52,Y0,.6),28);
  for(let i=0;i<LY.length-1;i++){const c=LY[i][1],a=LY[i][0],b=LY[i+1][0];s+=poly([[x0,a],[F(a),a],[F(b),b],[x0,b]],`fill="${g.lin(lt(c,.1),dk(c,.05))}"`);if(str&&sh)s+=poly([[F(a),a],[F(b),b],D(F(b),b,sh),D(F(a),a,sh)],`fill="${dk(c,.34)}"`)}
  if(p.type==='normal'&&k>0){const q=F(Y0)+ox;s+=poly([[F(Y0),Y0],[q,rt],D(q,rt,1),D(F(Y0),Y0,1)],`fill="${g.lin('#d8b083','#9a6c44')}"`);for(let i=1;i<7;i++)s+=ln([D(F(Y0),Y0,i/7),D(q,rt,i/7)],'#7b5233',1.2,'opacity=".6"')}
  // rings from the focus
  const fy=Y0+18+p.foc*1.2,fx=F(fy)+(str?0:0),kc=g.clip('w',poly([[x0,Y0+(k<0?oy:0)],[x1,Y0+(k<0?oy:0)],[x1,Y1],[x0,Y1]],''));if(p.wave){let q='';for(let i=0;i<4;i++){const R=p.wave*1.75-i*20;if(R>4)q+=`<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(R)}" fill="none" stroke="#ffe27a" stroke-width="${f(3.6-i*.5)}" opacity="${f(1-i*.17)}"/>`;const S=R/1.732;if(S>4&&i<3)q+=`<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(S)}" fill="none" stroke="#ff7a4a" stroke-width="${f(3.2-i*.5)}" stroke-dasharray="7 5" opacity="${f(1-i*.2)}"/>`}s+=`<g clip-path="${kc}">${q}</g>`}
  s+=ln([[F(Y0),Y0],[F(Y1),Y1]],'#2b1d24',3.6)+ln([[F(Y0),Y0],D(F(Y0),Y0,1)],'#2b1d24',2.8);
  s+=glow(fx,fy,4,17,'#ff5a2a',.18,5)+pth(seq(0,PI2,16).slice(0,16).map((a,i)=>(i?'L':'M')+f(fx+cos(a)*(i%2?5:12))+' '+f(fy+sin(a)*(i%2?5:12))).join('')+'Z','fill="#ff4a22" stroke="#ffffff" stroke-width="1.600"');
  if(p.slip){const m=Y0+80,c=F(m),u=[cos(dp),sin(dp)],q=k>0?1:-1;if(str){s+=arr([D(F(Y0)-34,Y0,.72),D(F(Y0)-34,Y0,.5),D(F(Y0)-34,Y0,.2)],'#ffffff',6)+arr([D(F(Y0)+34,Y0,.3+sh),D(F(Y0)+34,Y0,.5+sh),D(F(Y0)+34,Y0,.82+sh)],'#ffffff',6)}
   else s+=arr([[c+26-u[0]*24*q,m-u[1]*24*q],[c+26,m],[c+26+u[0]*24*q,m+u[1]*24*q]],'#ffffff',6)+arr([[c-26+u[0]*24*q,m+u[1]*24*q],[c-26,m],[c-26-u[0]*24*q,m-u[1]*24*q]],'#ffffff',6)}
  return s}});

def('tsunami',{n:'سونامی',en:'Tsunami generation and run-up',g:'earth',k:'سونامی موج دریا زلزله زیردریایی ساحل سیل shoaling wave run-up inundation seafloor uplift coast hazard',
 d:{t:44,up:65,slope:50,town:1,fault:1},
 par:[['t','پیشروی موج|Travel stage',0,100,1],['up','بالاآمدگی بستر|Seafloor uplift',10,100,1],['slope','شیب ساحل|Shore slope',10,100,1],['fault','گسل|Fault',0,1,1],['town','شهر ساحلی|Coastal town',0,1,1]],
 draw(p,g){const x0=-195,x1=165,E=[60,-46],sea=-14,xs=74,land=10+p.slope*.34,xu=-120,bed0=x=>sea+78*(1-ss(-60,xs,x)**.8)-ss(xs-6,x1,x)*land+(x<-60?4*sin(x*.05):0),bed=x=>bed0(x)-(x>xu?p.up*.12*exp(-(((x-xu)/40)**2)):0),A0=7+p.up*.12;
  // linear long waves: travel time from the local depth, height from Green's law
  const X=seq(x0,x1,180),dx=X[1]-X[0],dep=x=>max(3.2,bed(x)-sea),tau=[];let a=0;X.forEach((x,i)=>{tau.push(a);a+=dx/Math.sqrt(dep(x))});const ti=x=>{const q=clamp((x-x0)/dx,0,X.length-1.001),i=Math.floor(q);return tau[i]+(tau[i+1]-tau[i])*(q-i)},t0=ti(xu),tS=ti(xs),t=t0+(tS*1.06-t0)*p.t/100;
  const eta=x=>{if(x>xs+3)return 0;const G=min(3.4,Math.pow(82/dep(x),.25)),q=(ti(x)-t)/3.1,l=(ti(x)-(2*t0-t))/3.1;return A0*G*((1/Math.cosh(q))**2-.34*exp(-((q-2.1)**2)))+(p.t<40?A0*G*(1/Math.cosh(l))**2*(p.t<3?0:1):0)};
  const ru=p.t>90?(p.t-90)/10*A0*2.5:0,wy=x=>x<=xs?sea-eta(x)-(x>xs-40?ru*.5*ss(xs-40,xs,x):0):sea-ru*(1-(x-xs)/(x1-xs)*.35),T=x=>min(bed(x),wy(x));
  let s=sect(g,x0,x1,E,T,[[bed,'#4fb3df','#0f4a7c'],[x=>bed(x)+9,'#d9bd88','#c7a76d'],[x=>max(bed(x)+36,104),'#94765c','#7a5e49'],[116,'#6d6673']],x=>wy(x)<bed(x)-.6?(eta(x)>A0*1.25?'#a9e0f3':'#6cc3e6'):x<xs+16?'#ecd6a2':'#93c163',110);
  // foam on the front
  let pk=x0,pv=-9;X.forEach(x=>{const e=eta(x);if(x>xu-6&&e>pv){pv=e;pk=x}});if(pv>9)for(const k of seq(0,1,9)){const q=[pk+4+E[0]*k,wy(pk+4)+E[1]*k];s+=el(q[0]+3,q[1]+2,8,3+pv*.09,'#ffffff','opacity=".92"')}
  s+=ln(X.filter(x=>wy(x)<bed(x)).map(x=>[x,wy(x)]),'#e9f9ff',2.6)+ln([[x0,sea],[xs,sea]],'#ffffff',1.6,'stroke-dasharray="7 7" opacity=".8"');
  const D=(x,k)=>[x+E[0]*k,bed(x)+E[1]*k];if(p.town)[[112,.72,0],[138,.6,1],[104,.3,0],[134,.12,1]].forEach(([x,k,b],i)=>{const q=D(x,k);s+=i%2?rc(q[0],q[1]-36,20,36,g.lin('#e4eaf0','#b7c3cf'))+poly([[q[0]+20,q[1]],[q[0]+20,q[1]-36],[q[0]+30,q[1]-42],[q[0]+30,q[1]-6]],'fill="#8794a1"')+poly([[q[0],q[1]-36],[q[0]+20,q[1]-36],[q[0]+30,q[1]-42],[q[0]+10,q[1]-42]],'fill="#f6f9fb"')+st(`M${q[0]+3} ${q[1]-29}h14M${q[0]+3} ${q[1]-21}h14M${q[0]+3} ${q[1]-13}h14`,'#5f86a8',4):house(g,q[0]-6,q[1],20,14,12)});s+=tree(...D(92,.5),24)+tree(...D(156,.42),26);
  if(ru>2){const q=seq(xs-4,min(x1,xs+30+ru*2.4),16).filter(x=>wy(x)<bed(x)+1);if(q.length>2)s+=poly([...q.map(x=>[x,wy(x)]),...q.slice().reverse().map(x=>[x+E[0],wy(x)+E[1]])],'fill="#5fb9e2" opacity=".62"')}
  // boat riding the deep-water wave
  {const x=-20,k=.5,q=[x+E[0]*k,wy(x)+E[1]*k];s+=pth(`M${f(q[0]-14)} ${f(q[1]-5)}H${f(q[0]+16)}L${f(q[0]+10)} ${f(q[1]+4)}H${f(q[0]-9)}Z`,'fill="#c8452f"')+rc(q[0]-5,q[1]-13,11,8,'#ffffff')}
  if(p.fault){const y=bed(xu);s+=ln([[xu-38,114],[xu+16,y+2]],'#2b1d24',3.4)+arr([[xu+16,y+46],[xu+22,y+34],[xu+28,y+18]],'#ffffff',5)+arr([[xu-34,y+22],[xu-39,y+32],[xu-45,y+46]],'#ffffff',4.4)+glow(xu-14,86,4,15,'#ff5a2a',.18,5)+pth(seq(0,PI2,14).slice(0,14).map((a,i)=>(i?'L':'M')+f(xu-14+cos(a)*(i%2?4.500:10))+' '+f(86+sin(a)*(i%2?4.500:10))).join('')+'Z','fill="#ff4a22"')}
  return s+arr([[pk-46,wy(pk)-26],[pk-24,wy(pk)-27],[pk,wy(pk)-26]],'#e0562b',5)}});

def('sedcore',{n:'مغزه‌ی رسوبی',en:'Sediment core and proxy record',g:'earth',k:'مغزه رسوب دیرینه اقلیم سن سنجی ایزوتوپ دریاچه لایه خاکستر sediment core paleoclimate proxy isotope age model varve tephra turbidite',
 d:{rate:40,cyc:3,ash:1,event:1,noise:30},
 par:[['rate','آهنگ رسوب‌گذاری (cm/ka)|Sedimentation rate (cm/ka)',10,100,1],['cyc','چرخه‌های اقلیمی|Climate cycles',1,7,1],['ash','لایه‌ی خاکستر|Volcanic ash',0,3,1],['event','لایه‌ی سیل|Flood layers',0,3,1],['noise','نوفه‌ی داده|Data scatter',0,100,1]],
 draw(p,g,L){const r=rng(23),x=-66,w=74,y0=-138,H=276,m=138;let s='';const cl=k=>.5+.42*sin(k*PI2*p.cyc+.6)+.1*sin(k*PI2*p.cyc*2.7),col=k=>mix('#e3cda0','#5a4a44',clamp(1-cl(k)+.05,0,1));
  s+=`<g transform="translate(5 7)" opacity=".22">${rc(x-9,y0-12,w+18,H+24,'#1a1230',12)}</g>`+rc(x-9,y0-4,w+18,H+8,g.lin('#eef6fa','#9fb4c2',0),6);
  for(let i=0;i<m;i++){const k=i/m,c=mix(col(k),i%2?'#ffffff':'#3a2c2a',.06+r()*.13);s+=rc(x,y0+k*H,w,H/m+.7,c)}
  let gr='';for(let i=0;i<150;i++)gr+=`M${f(x+4+r()*(w-9))} ${f(y0+3+r()*(H-6))}h${f(1+r()*3)}`;s+=st(gr,'#fff4dc',1.6,'opacity=".45"');
  [.3,.62,.84].slice(0,p.ash).forEach(k=>s+=rc(x,y0+k*H,w,7,g.lin('#6f6a78','#2b2832'))+st(`M${x+3} ${f(y0+k*H+3.500)}H${x+w-3}`,'#bdb8c6',1.6,'stroke-dasharray="1.500 4"'));
  [.46,.13,.73].slice(0,p.event).forEach(k=>{s+=rc(x,y0+k*H,w,15,g.lin('#d9b06c','#a4713a'));let q='';for(let i=0;i<22;i++){const v=r();q+=`M${f(x+4+r()*(w-8))} ${f(y0+k*H+3+v*10)}h.1`}s+=st(q,'#6f4a26',3)});
  s+=rc(x,y0,w,H,g.lin('#ffffff','#1a1230',0),0,'opacity=".14"')+rc(x+5,y0,7,H,'#ffffff',0,'opacity=".28"');
  s+=[[y0-16,1],[y0+H,0]].map(([y])=>rc(x-12,y,w+24,16,g.lin('#f0b050','#b8651c',0),5)).join('');
  // scale: depth on the left, age from the sedimentation rate on the right
  const X=x-24;s+=ln([[X,y0],[X,y0+H]],L.ink,2);for(let i=0;i<=6;i++)s+=ln([[X-(i%2?6:10),y0+i*H/6],[X,y0+i*H/6]],L.ink,2)+(i%2?'':tx(X-14,y0+i*H/6+7,i/2+(i?'':''),L.ink,20,'end'));s+=tx(X-14,y0+H/6+8,'m',L.ink,18,'end',500);
  const cx=34,cw=84,ax=136;s+=rc(cx-4,y0-6,cw+8,H+12,mix(L.paper,L.ink,.05),6);const pts=seq(0,1,54).map(k=>[cx+8+(cw-16)*clamp(cl(k)+(r()-.5)*p.noise*.005,.02,.98),y0+k*H]),sm2=seq(0,1,60).map(k=>[cx+8+(cw-16)*clamp(cl(k),0,1),y0+k*H]);
  s+=pth('M'+pt([[cx+cw/2,y0],...sm2,[cx+cw/2,y0+H]])+'Z',`fill="${L.d}" opacity=".2"`)+ln([[cx+cw/2,y0],[cx+cw/2,y0+H]],L.ink,1.4,'stroke-dasharray="4 5" opacity=".6"')+ln(sm2,L.d,3.2)+pts.map(q=>`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.600" fill="${L.b}"/>`).join('')+tx(cx+cw/2,y0-18,'δ¹⁸O',L.ink,20);
  const tot=300/p.rate,stp=[.5,1,2,5,10].find(v=>tot/v<=6);s+=ln([[ax,y0],[ax,y0+H]],L.ink,2);for(let a=0;a<=tot+.001;a+=stp)s+=ln([[ax,y0+a/tot*H],[ax+9,y0+a/tot*H]],L.ink,2)+tx(ax+14,y0+a/tot*H+7,f(a),L.ink,18,'start');s+=tx(ax+12,y0-18,'ka',L.ink,20);return s}});

def('permafrost',{n:'خاک یخ‌زده‌ی دائمی',en:'Permafrost thaw',g:'earth',k:'پرمافراست یخبندان لایه فعال ترموکارست گوه یخی متان توندرا permafrost active layer ice wedge thermokarst talik tundra methane thaw',
 d:{warm:2.5,ice:55,gas:1,house:1,trees:5},
 par:[['warm','گرمایش (°C)|Warming (°C)',0,6,.1],['ice','یخ زمین|Ground ice',0,100,1],['gas','گسیل گاز|Gas release',0,1,1],['house','ساختمان|Building',0,1,1],['trees','درختان|Trees',0,8,1]],
 draw(p,g,L){const r=rng(15),k=p.warm/6,x0=-185,x1=140,E=[62,-46],yb=118,al=13+k*44,lw=k>.12?18+k*62:0,xl=42,sub=x=>k*p.ice*.05*(1+sin(x*.045+1))+(lw?20*k*exp(-(((x-xl)/(lw*.62+1))**2))+4*exp(-(((x-xl)/(lw*.62+1))**2)):0),T=x=>-34+sub(x)+sin(x*.03)*2,wl=-34+k*p.ice*.05+5+k*3,isLk=x=>lw&&abs(x-xl)<lw&&T(x)>wl,tk=x=>lw?(18+k*52)*exp(-(((x-xl)/(lw*.75+1))**2)):0,fr=x=>T(x)+al+tk(x)+sin(x*.07)*2;
  let s=sect(g,x0,x1,E,x=>isLk(x)?wl:T(x),[[T,'#3f8fae','#23607c'],[x=>T(x)+6,'#6f8f45'],[fr,'#7a5636','#5f4028'],[yb,'#b9cbd8','#7f98ac']],x=>isLk(x)?'#6fb9cf':sin(x*.21)>.2?'#a9b45f':'#8fa957',72);
  // ice wedges and lenses only survive below the thaw front
  const N=Math.round(p.ice/14);for(let i=0;i<N;i++){const x=x0+26+i*(x1-x0-50)/max(1,N-1),y=fr(x)+3,d=yb-14-y;if(d>12){const w=min(13,4+p.ice*.1);s+=pth(`M${f(x-w)} ${f(y)}Q${f(x-3)} ${f(y+d*.5)} ${f(x)} ${f(y+d)}Q${f(x+3)} ${f(y+d*.5)} ${f(x+w)} ${f(y)}Z`,`fill="${g.lin('#ffffff','#cfe7f5')}"`)+st(`M${f(x-w*.45)} ${f(y+3)}L${f(x-.5)} ${f(y+d*.8)}M${f(x+w*.45)} ${f(y+3)}L${f(x+.8)} ${f(y+d*.7)}`,'#93bdd8',1.2)}}
  let q='';for(let i=0;i<p.ice*.6;i++){const x=x0+6+r()*(x1-x0-24),y=fr(x)+10+r()*(yb-fr(x)-16);if(y>fr(x)+6)q+=`M${f(x)} ${f(y)}h${f(5+r()*9)}`}s+=st(q,'#eef8fd',2.6,'opacity=".8"')+grit(r,60,x0+4,x1-4,x=>T(x)+7,fr,'#b08a5c',2.2,.7);
  s+=ln(seq(x0,x1,40).map(x=>[x,fr(x)]),'#d9402a',2.8,'stroke-dasharray="9 6"')+tx(x0+42,min(yb-8,fr(x0+60)+20),'0 °C','#a3261a',19,'start');
  // slumping: things on the surface tilt as ice is lost
  const tl=k*p.ice*.34,D=(x,t)=>[x+E[0]*t,T(x)+E[1]*t];[[-160,.62],[-120,.8],[-66,.72],[-150,.12],[-12,.86],[104,.7],[-34,.16],[126,.2]].slice(0,p.trees).sort((a,b)=>b[1]-a[1]).forEach(([x,t],i)=>{const e=D(x,t);s+=at(e[0],e[1],`<g transform="rotate(${f((i%2?1:-1)*tl*(.6+r()*.5))})">${rc(-1.500,-6,3,8,'#6b4a30')+pine(0,-3,34,'#4a7f56')}</g>`)});
  if(p.house){const e=D(-112,.34);s+=at(e[0],e[1],`<g transform="rotate(${f(tl*.42)})">${[2,18,34].map(x=>rc(x,-7,4,9,'#6b4a30')).join('')+house(g,0,-6,40,22,20,'#e6dccb','#a94a3a')}</g>`)+(tl>6?st(`M${e[0]+8} ${e[1]-8}l5 -7l-3 -5l6 -7`,'#5a4636',1.8):'')}
  if(lw){for(let i=0;i<3;i++)s+=ln([[xl-lw*.4+i*20,wl-7-i*9],[xl-lw*.4+i*20+16,wl-7-i*9]],'#d5f0f7',1.8)}
  if(p.gas&&p.warm>.3){const n=1+Math.round(k*4);for(let i=0;i<n;i++){const m=i%2,x=(m?-34:xl+8)+(i>>1)*24*(m?1:1),y=wl-12;for(let j=0;j<2;j++)s+=`<g>${drift(4,-44,4.5,j*2.25+i*.8)}<g>${fade(4.5,j*2.25+i*.8)}${mol(g,m?'CO₂':'CH₄',x+20,y-10,.62)}</g></g>`}
   s+=arr([[xl+26,wl-30],[xl+28,wl-54],[xl+26,wl-80]],L.b,4+k*5)+tx(xl+26,wl-88,'CH₄',L.ink,20)+arr([[-8,-62],[-6,-82],[-8,-104]],L.b,3+k*4)+tx(-8,-112,'CO₂',L.ink,20)}
  return s}});

def('wetland',{n:'تالاب',en:'Wetland',g:'earth',k:'تالاب نیزار پالایش آب نیترات پرنده زیستگاه wetland marsh reeds nutrient removal habitat constructed heron',
 d:{level:55,plants:60,load:65,birds:2,flow:1},
 par:[['level','تراز آب|Water level',10,100,1],['plants','پوشش نی|Reed cover',0,100,1],['load','بار مواد مغذی|Nutrient load',0,100,1],['birds','پرندگان|Birds',0,3,1],['flow','جریان آب|Flow through',0,1,1]],
 draw(p,g,L){const r=rng(27),x0=-190,x1=140,E=[66,-60],yb=104,wl=-4-p.level*.24,bd=x=>-34+76*Math.pow(clamp(1-abs(x+22)/150,0,1),.55)+sin(x*.09)*2,kR=(.004+p.plants*.00016),cn=x=>p.load/100*exp(-kR*(x-x0)),wc=x=>mix('#57b3dc','#7a8a2c',cn(x)*.95),isw=x=>bd(x)>wl;
  let s=sect(g,x0,x1,E,x=>min(bd(x),wl+(isw(x)?0:99)),[[bd,'#4f9fc6'],[x=>bd(x)+18,'#4a3a2e','#3a2c24'],[x=>bd(x)+48,'#7a5d48','#694e3c'],[yb,'#a58a6a','#8a7052']],x=>isw(x)?wc(x):'#86b957',80);
  // water in slices so that the colour clears along the flow
  const xs=seq(x0,x1,80).filter(isw);for(let i=0;i<xs.length-1;i+=4){const a=xs.slice(i,i+5);if(a.length<2)break;s+=poly([...a.map(x=>[x,wl]),...a.slice().reverse().map(x=>[x+.5,bd(x)])],`fill="${wc(a[0])}"`)}const wa=xs[0],wb=xs[xs.length-1];s+=poly([...xs.map(x=>[x,wl]),...xs.slice().reverse().map(x=>[x,bd(x)])],`fill="${g.lin('#ffffff','#0c3a5c')}" opacity=".24"`)+ln([[wa,wl],[wb,wl]],'#e4f6fb',2.4);
  let n1='';for(let i=0;i<p.load*.9;i++){const x=wa+r()*(wb-wa);if(r()<exp(-kR*(x-x0)*1.6)&&bd(x)-wl>10)n1+=`M${f(x)} ${f(wl+5+r()*(bd(x)-wl-8))}h.1`}s+=st(n1,'#e8d23c',4.6);s+=grit(r,60,x0+4,x1-4,x=>bd(x)+20,yb-3,'#d2b38c',2.2,.5);
  if(p.flow)s+=flow(`M${f(wa+8)} ${f(wl+10)}Q-20 ${f(wl+18)} ${f(wb-10)} ${f(wl+10)}`,'#ffffff',2.4,1.6,'10 12','opacity=".85"')+arr([[x0-34,wl-2],[x0-14,wl-4],[x0+6,wl-2]],mix('#4f9fc6','#7a8a2c',p.load/100),8)+arr([[x1+2,wl-22],[x1+22,wl-25],[x1+44,wl-22]],wc(x1),8);
  // reeds and cattails, back to front
  const D=(x,t)=>[x+E[0]*t,(isw(x)?min(wl,bd(x)):bd(x))+E[1]*t],R=[];for(let i=0;i<p.plants*.75;i++){const k=r(),x=k<.5?-170+r()*62:44+r()*76,t=.02+r()*.95;R.push([x,t,34+r()*26,r()])}for(let i=0;i<p.plants*.1;i++)R.push([-90+r()*110,.72+r()*.25,30+r()*16,r()]);
  const pad=[[-70,.35,11],[-44,.55,9],[-18,.3,12],[6,.62,10],[-60,.72,9]];pad.forEach(([x,t,q],i)=>{const e=D(x,t);s+=pth(`M${f(e[0])} ${f(e[1])}L${f(e[0]+q)} ${f(e[1]-2)}A${q} ${f(q*.42)} 0 1 0 ${f(e[0]+q*.8)} ${f(e[1]+q*.24)}Z`,`fill="${i%2?'#5fa84c':'#79bd5a'}"`)+(i%2===0?[-1,0,1].map(k=>pth(`M${f(e[0]-3)} ${f(e[1]-1)}q${k*8-2} -10 ${k*6} -13q${4-k*2} 6 4 13z`,`fill="${k?'#f2b8d2':'#fbe3ee'}"`)).join(''):'')});
  const birds=[()=>{const e=D(-6,.1);return at(e[0],e[1],st('M-2 4V-26M5 4V-24','#5a5148',2.4)+pth('M-16 -30Q-4 -46 12 -38L24 -28Q8 -20 -6 -23Z',`fill="${g.lin('#c9d5e0','#7f93a6')}"`)+pth('M10 -34Q22 -26 30 -23Q14 -22 2 -27Z','fill="#4d5f73"')+st('M-11 -31Q-24 -40 -14 -50Q-6 -58 -13 -64','#c9d5e0',5)+`<circle cx="-14" cy="-65" r="4.600" fill="#dfe7ee"/>`+pth('M-17 -67L-36 -62L-17 -62Z','fill="#e9a93a"')+st('M-12 -68l12 -1','#2c3440',2.4))},()=>{const e=D(-84,.12);return at(e[0],e[1],pth('M-16 -4Q-14 -13 0 -11L14 -14Q14 2 0 3Q-14 4 -16 -4Z',`fill="${g.lin('#b99a74','#7d5f42')}"`)+pth('M-12 -6Q-18 -20 -10 -21Q-3 -20 -6 -8Z','fill="#1f7a55"')+pth('M-16 -18l-8 2l8 2z','fill="#e9a93a"')+st('M-13 -9h7','#ffffff',2))},()=>at(-54,-116,pth('M0 0Q-14 -18 -34 -14Q-16 -10 -6 4L18 8L8 0Q20 -18 40 -20Q18 -22 0 0Z',`fill="${mix('#5f7488',L.ink,.1)}"`))];
  R.sort((a,b)=>b[1]-a[1]).forEach(([x,t,h,k])=>{const e=D(x,t);if(k>.55)s+=ln([[e[0],e[1]+2],[e[0]+2,e[1]-h]],'#5d8a3c',2.4)+ln([[e[0]+1.500,e[1]-h+3],[e[0]+2.200,e[1]-h-9]],'#7a4a28',5.6)+ln([[e[0]+2.200,e[1]-h-10],[e[0]+2.500,e[1]-h-17]],'#b99a5c',1.4);else s+=st(`M${f(e[0])} ${f(e[1]+2)}q-1 ${f(-h*.6)} ${f(k*18-6)} ${f(-h)}M${f(e[0]+2)} ${f(e[1]+2)}q2 ${f(-h*.5)} ${f(6+k*12)} ${f(-h*.8)}`,k>.25?'#6fa648':'#4f8a3c',2.6)});
  for(let i=0;i<p.birds;i++)s+=birds[i]();s+=tree(...D(132,.7),44);return s}});

def('mangrove',{n:'جنگل حرا',en:'Mangrove shoreline',g:'earth',k:'حرا مانگرو ساحل ریشه هوایی کربن آبی جزر و مد موج mangrove prop roots blue carbon tide wave attenuation coastal protection',
 d:{tide:55,trees:4,wave:55,fish:6,carbon:1},
 par:[['tide','جزر و مد|Tide level',0,100,1],['trees','تراکم درخت|Tree density',1,7,1],['wave','بلندی موج|Incoming waves',0,100,1],['fish','ماهی|Fish',0,12,1],['carbon','ذخیره‌ی کربن خاک|Soil carbon',0,1,1]],
 draw(p,g,L){const r=rng(18),x0=-190,x1=160,E=[56,-44],yb=112,bd=x=>62-52*ss(-150,130,x)+sin(x*.06)*2,ms=36-p.tide*.42,ka=.0016+p.trees*.0034,am=x=>p.wave*.13*(x<-70?1:exp(-ka*(x+70))),wy=x=>ms-am(x)*sin((x+190)*.16),isw=x=>bd(x)>wy(x);
  let s=sect(g,x0,x1,E,x=>min(bd(x),wy(x)),[[bd,'#5fc0d6','#1f7f9c'],[x=>bd(x)+34,'#5b4636','#453327'],[yb,'#a3835f','#866847']],x=>isw(x)?'#7ed2e0':'#8d7458',88);const xs=seq(x0,x1,88).filter(isw);s+=ln(xs.map(x=>[x,wy(x)]),'#eafaff',2.8)+grit(r,70,x0+4,x1-4,x=>bd(x)+38,yb-3,'#d6b88f',2.2,.5);
  if(p.carbon){let q='';for(let i=0;i<70;i++){const x=-90+r()*240;q+=`M${f(x)} ${f(bd(x)+6+r()*24)}h.1`}s+=st(q,'#1e1712',4.6)+tx(96,bd(96)+27,'C','#ffd98a',22)}
  // envelope of wave height falling through the stand
  if(p.wave>5)s+=ln(seq(-186,150,40).filter(isw).map(x=>[x,ms-am(x)-3]),L.b,2.2,'stroke-dasharray="6 5"');
  for(let i=0;i<p.fish;i++){const x=-172+(i*47%200),d=bd(x)-ms;if(d>16)s+=`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;-9 2;0 0" dur="${f(3+i%4*.5)}s" begin="-${f(i*.6)}s" repeatCount="indefinite"/>`}${fish(x,ms+12+(i*13%max(4,d-20)),1,['#f2a03c','#e8d44a','#d9562b'][i%3],i%2)}</g>`}
  const N=p.trees,T=[];for(let i=0;i<N;i++)T.push([-62+(N>1?i*186/(N-1):90),i%2?.62:.14]);const C=['#4f9a4c','#5fab52','#438a48'];
  T.sort((a,b)=>b[1]-a[1]).forEach(([x,t],i)=>{const X=x+E[0]*t,Y=bd(x)+E[1]*t,h=94+(i%3)*7,j=Y-38;let b='',hl='';for(let k=-4;k<=4;k++){const w=k*8.500+sin(i+k)*3,o=abs(k)*3.400;b+=`M${f(X+k*.8)} ${f(j+o)}Q${f(X+w*1.05)} ${f(j+o+4)} ${f(X+w)} ${f(Y+3-abs(k)*.3)}`}s+=shadow(X,Y+2,34,7,.22)+st(b,'#6b4632',4.2)+`<g transform="translate(-1 -.8)">${st(b,'#a87a58',1.4)}</g>`+pth(`M${f(X-4)} ${f(j+6)}Q${f(X-2)} ${f(j-22)} ${f(X-3)} ${f(Y-h+16)}H${f(X+3)}Q${f(X+5)} ${f(j-20)} ${f(X+5)} ${f(j+6)}Z`,`fill="${g.lin('#9a6e4e','#5f3f2c',0)}"`)+st(`M${f(X)} ${f(j-16)}L${f(X-20)} ${f(Y-h+18)}M${f(X)} ${f(j-20)}L${f(X+20)} ${f(Y-h+14)}`,'#6b4632',3.4)+crown(X-22,Y-h+10,17,C[(i+1)%3])+crown(X+23,Y-h+8,17,C[(i+2)%3])+crown(X,Y-h-3,24,C[i%3]);
   // front water over the roots of the nearer trees
   if(t<.4&&isw(x))s+=poly([[X-42,wy(x)+E[1]*t],[X+42,wy(x)+E[1]*t],[X+44,Y+5],[X-44,Y+5]],'fill="#4fb3cc" opacity=".34"')});
  s+=[-150,-128,-100].map((x,i)=>{const y=bd(x);return isw(x)?st(`M${x} ${f(y)}q-5 -8 0 -15M${x+6} ${f(y)}q6 -8 2 -17`,'#3f8f5a',2.6):''}).join('');return s}});

def('coralreef',{n:'آب‌سنگ مرجانی',en:'Coral reef',g:'earth',k:'مرجان سفید شدگی گرمایش اقیانوس زیست بوم دریا coral reef bleaching ocean warming symbiosis zooxanthellae biodiversity',
 d:{bleach:10,cover:75,fish:9,light:60,sand:1},
 par:[['bleach','سفیدشدگی|Bleaching',0,100,1],['cover','پوشش مرجان|Coral cover',10,100,1],['fish','ماهی|Fish',0,18,1],['light','نور|Light',0,100,1],['sand','جلبک و شن|Algae and sand',0,1,1]],
 draw(p,g){const r=rng(33),x0=-180,x1=130,E=[60,-42],wy=-104,yb=112,bd=x=>78-36*exp(-(((x-30)/90)**2))-14*exp(-(((x+110)/40)**2))+sin(x*.08)*3,q=p.bleach/100,B=(c,k=0)=>mix(c,'#fbf8f1',clamp(q*1.25-k*.25,0,1)*.93),D=(x,t)=>[x+E[0]*t,bd(x)+E[1]*t];
  let s=sect(g,x0,x1,E,wy,[[wy+2,'#a9e4f2']],'#8fd9ee',1)+rc(x0,wy,x1-x0,bd(-30)-wy+60,g.lin('#62c4e2','#1a6ea6'))+poly([[x1,wy],[x1+E[0],wy+E[1]],[x1+E[0],yb+E[1]],[x1,yb]],`fill="${g.lin('#3a93bd','#124f7c')}"`);
  s+=sect(g,x0,x1,[0,0],bd,[[x=>bd(x)+14,'#e3cf9f','#c9ab74'],[yb,'#a89a86','#7d7061']],'#e9d8ae',60)+poly([[x1,bd(x1)],[x1+E[0],bd(x1)+E[1]],[x1+E[0],yb+E[1]],[x1,yb]],'fill="#6d6256"');
  if(p.light)for(let i=0;i<4;i++){const x=-150+i*66;s+=`<g opacity="${f(p.light*.0022)}">${poly([[x,wy],[x+22,wy],[x+66,bd(x+50)],[x+18,bd(x+20)]],'fill="#ffffff"')}</g>`}
  let w='';for(let i=0;i<9;i++){const t=.1+r()*.8,x=x0+14+r()*(x1-x0-40);w+=`M${f(x+E[0]*t)} ${f(wy+E[1]*t)}h${f(12+r()*16)}`}s+=st(w,'#e9fbff',2,'opacity=".85"')+ln([[x0,wy],[x1,wy]],'#eafcff',2.4)+grit(r,80,x0+4,x1-4,x=>bd(x)+16,yb-3,'#d6cbb6',3,.5);
  // coral growth forms
  const br=(x,y,h,c)=>{let a='';const go=(X,Y,A,l,n)=>{const e=[X+cos(A)*l,Y+sin(A)*l];a+=`M${f(X)} ${f(Y)}L${f(e[0])} ${f(e[1])}`;if(n)[-.48,.42].forEach(k=>go(e[0],e[1],A+k*(.8+r()*.5),l*.74,n-1))};[-2.15,-1.57,-1,-1.85,-1.28].forEach(A=>go(x,y,A,h*.36,2));return st(a,dk(c,.28),h*.15)+`<g transform="translate(-1 -1)">${st(a,c,h*.1)}${st(a,lt(c,.45),h*.03)}</g>`};
  const brain=(x,y,R,c)=>{let m='';for(let i=-3;i<=3;i++)m+=sm(seq(-1,1,8).map((t,j)=>[x+t*R*.92*Math.sqrt(max(0,1-(i/4)**2)),y-R*.42+i*R*.17+sin(j*2.4+i)*R*.07]));return pth(`M${f(x-R)} ${f(y)}A${f(R)} ${f(R*.92)} 0 0 1 ${f(x+R)} ${f(y)}Q${f(x)} ${f(y+R*.28)} ${f(x-R)} ${f(y)}Z`,`fill="${g.sph(c)}"`)+st(m,dk(c,.38),1.8,'opacity=".7"')};
  const table=(x,y,R,c)=>pth(`M${f(x-R*.16)} ${f(y)}L${f(x-R*.3)} ${f(y-R*.5)}H${f(x+R*.3)}L${f(x+R*.16)} ${f(y)}Z`,`fill="${dk(c,.45)}"`)+el(x,y-R*.52,R,R*.27,dk(c,.35))+el(x,y-R*.6,R,R*.25,g.lin(lt(c,.35),c))+st(seq(0,PI2,20).slice(0,20).map(a=>`M${f(x+cos(a)*R*.55)} ${f(y-R*.6+sin(a)*R*.14)}L${f(x+cos(a)*R*.95)} ${f(y-R*.6+sin(a)*R*.23)}`).join(''),dk(c,.2),1.2,'opacity=".6"');
  const tube=(x,y,h,c)=>[[-9,.8],[8,.68],[0,1]].map(([d,k])=>pth(`M${f(x+d-4)} ${f(y+2)}L${f(x+d-6)} ${f(y-h*k)}H${f(x+d+6)}L${f(x+d+4)} ${f(y+2)}Z`,`fill="${g.lin(lt(c,.35),dk(c,.3),0)}"`)+el(x+d,y-h*k,6,2.400,dk(c,.55))).join('');
  const fan=(x,y,h,c)=>{let a='';for(let i=-4;i<=4;i++){const A=-1.57+i*.2;a+=`M${f(x)} ${f(y)}Q${f(x+cos(A)*h*.5+i)} ${f(y+sin(A)*h*.5)} ${f(x+cos(A)*h)} ${f(y+sin(A)*h)}`}for(let k=.35;k<1;k+=.16)a+=sm(seq(-.8,.8,8).map(v=>[x+cos(-1.57+v)*h*k,y+sin(-1.57+v)*h*k]));return st(a,dk(c,.12),2)+`<g transform="translate(-.8 -.6)">${st(a,lt(c,.25),.9)}</g>`};
  const S=[[brain,-104,.12,25,'#d99a3c'],[br,-62,.3,50,'#e8694f'],[table,34,.5,40,'#5fae7a'],[fan,86,.34,54,'#9b5fc8'],[br,8,.06,54,'#f2a23c'],[tube,60,.04,42,'#d9518c'],[brain,100,.02,21,'#7fb24a'],[tube,-142,.32,36,'#6f7fe0'],[table,-34,.04,28,'#c96fb8'],[br,-128,.02,34,'#4fa6c8'],[br,108,.66,42,'#e8694f'],[brain,-8,.62,20,'#c9803c'],[fan,-84,.7,42,'#e0567a']];
  S.slice(0,Math.max(2,Math.round(p.cover/100*S.length))).sort((a,b)=>b[2]-a[2]).forEach(([F,x,t,h,c],i)=>{const e=D(x,t*.55);s+=el(e[0],e[1]+2,h*.5,h*.13,'#1a2a30','opacity=".25"')+F(e[0],e[1],h,B(c,i%3*.35))});
  if(p.sand){s+=st([-158,-20,120,-80,44].map(x=>`M${x} ${f(bd(x)+3)}q-5 -8 0 -16M${x+5} ${f(bd(x)+3)}q5 -9 1 -19M${x-4} ${f(bd(x)+3)}q-7 -5 -5 -12`).join(''),q>.6?'#6f8a3a':'#3f9a6a',2.8)+at(-52,bd(-52)+6,pth(seq(-PI/2,PI*1.5,10).slice(0,10).map((a,i)=>(i?'L':'M')+f(cos(a)*(i%2?4:10))+' '+f(sin(a)*(i%2?3:7))).join('')+'Z','fill="#e8792f" stroke="#e8792f" stroke-width="2.500" stroke-linejoin="round"'))}
  const cF=['#f8c12f','#4f7fe8','#ff7a3c','#f3f3f3','#e0518a'];for(let i=0;i<p.fish*(1-q*.35);i++){const x=-160+(i*61%285),y=-82+(i*37%78),z=i%5;s+=`<g>${`<animateTransform attributeName="transform" type="translate" values="0 0;${i%2?12:-12} ${i%3-1};0 0" dur="${f(3+i%4*.6)}s" begin="-${f(i*.5)}s" repeatCount="indefinite"/>`}${at(x,y,`<path d="M-10 0Q-2 -10 9 -1.500L15 -7V7L9 1.500Q-2 10 -10 0Z" fill="${cF[z]}"/><path d="M-3 -6.500Q0 0 -3 6.500M3 -5Q5.500 0 3 5" stroke="${z===3?'#3a3a48':'#ffffff'}" stroke-width="2.200" fill="none"/><circle cx="-6.500" cy="-1.500" r="1.400" fill="#16202b"/>`,.85+i%3*.14,i%2?' scale(-1 1)':'')}</g>`}
  return s}});

def('wildfire',{n:'جبهه‌ی آتش‌سوزی جنگل',en:'Wildfire front',g:'earth',k:'آتش سوزی جنگل باد دود سوخت شعله جبهه آتش wildfire forest fire spread wind fuel smoke ember burn scar',
 d:{pos:46,wind:55,fuel:70,slope:35,smoke:1},
 par:[['pos','جای جبهه‌ی آتش|Fire front position',5,95,1],['wind','سرعت باد|Wind speed',0,100,1],['fuel','خشکی سوخت|Fuel dryness',10,100,1],['slope','شیب زمین|Uphill slope',0,100,1],['smoke','دود|Smoke',0,1,1]],
 draw(p,g){const r=rng(28),x0=-190,x1=140,E=[74,-70],T=x=>66-ss(-150,140,x)*p.slope*.62+sin(x*.04)*2,xf=x0+20+(x1-x0-40)*p.pos/100,I=.35+p.fuel*.0065,Hf=26+I*46,ln0=p.wind*.34;const jag=t=>sin(t*9)*8+sin(t*23)*4;
  let s='';if(p.smoke){const n=16;for(let i=n-1;i>=0;i--){const t=i/n,R=17+t*34,x=xf+36+t*(20+p.wind*1.5)+(r()-.5)*24,y=T(xf)-Hf*.9-24-t*(96-p.wind*.3)+(r()-.5)*12,c=mix('#4d4650','#b9b2b8',t);s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}" opacity="${f(.95-t*.35)}"/><circle cx="${f(x-R*.26)}" cy="${f(y-R*.28)}" r="${f(R*.64)}" fill="${lt(c,.2)}" opacity="${f(.9-t*.35)}"/>`}}
  s+=sect(g,x0,x1,E,T,[[x=>T(x)+7,'#6f8f45'],[x=>T(x)+44,'#8f6440','#6b4629']],'#8fb458',60);
  // burnt ground up to the irregular front, then a glowing edge
  const D=(x,t)=>[x+E[0]*t,T(x)+E[1]*t],ed=seq(0,1,14).map(t=>D(xf+jag(t),t));let bl=[];for(const x of seq(x0,xf,14))bl.push([x,T(x)]);s+=poly([...bl,...ed,...seq(xf,x0,14).map(x=>D(x,1))],'fill="#4a4043"')+poly([...bl,...bl.slice().reverse().map(q=>[q[0],q[1]+7])],'fill="#33292c"')+st(sm(ed),'#ff6a1f',13,'opacity=".55"')+st(sm(ed),'#ffc04a',6);let as='';for(let i=0;i<60;i++){const t=r(),x=x0+6+r()*max(1,xf-x0-22),e=D(x,t);as+=`M${f(e[0])} ${f(e[1])}h${f(3+r()*6)}`}s+=st(as,'#8a7f82',2.2,'opacity=".6"');
  const lean=ln0*.8+p.slope*.08,flame=(x,y,h)=>{const F=(k,c)=>{const w=h*.24*k,H=h*k,l=lean*k*h/60;return pth(`M${f(x-w)} ${f(y)}C${f(x-w*1.7)} ${f(y-H*.45)} ${f(x-w*.1+l*.3)} ${f(y-H*.5)} ${f(x+l)} ${f(y-H)}C${f(x+w*.7+l*.6)} ${f(y-H*.62)} ${f(x+w*.5+l*.4)} ${f(y-H*.5)} ${f(x+w*1.05+l*.4)} ${f(y-H*.64)}C${f(x+w*1.9)} ${f(y-H*.3)} ${f(x+w*1.4)} ${f(y)} ${f(x+w)} ${f(y)}Q${f(x)} ${f(y+h*.06)} ${f(x-w)} ${f(y)}Z`,`fill="${c}"`)};return`<g>${F(1,'#e8411a')+F(.74,'#ff8a24')+F(.46,'#ffd858')}<animateTransform attributeName="transform" type="translate" values="0 0;${f(1+lean*.06)} -2.500;0 0" dur="${f(.7+(h%5)*.09)}s" begin="-${f(h%3*.2)}s" repeatCount="indefinite"/></g>`};
  const A=[];for(let i=0;i<38;i++){const t=((i*.754878+.1)%1)*.93+.03,x=x0+10+((i*.569840+.3)%1)*(x1-x0-22);A.push([x,t,0,i])}for(let i=0;i<8;i++)A.push([xf+jag(i/8)+4,i/8+.02,1,i]);
  A.sort((a,b)=>b[1]-a[1]).forEach(([x,t,k,i])=>{const e=D(x,t),h=36+(i%4)*5;if(k)s+=flame(e[0],e[1]+2,Hf*(.8+(i%3)*.16));else{const d=x-xf-jag(t);if(d<-13)s+=ln([[e[0],e[1]],[e[0]+1,e[1]-h*.8]],'#2b2326',4)+st(`M${f(e[0])} ${f(e[1]-h*.35)}l-8 -8M${f(e[0]+.5)} ${f(e[1]-h*.45)}l8 -9M${f(e[0]+.5)} ${f(e[1]-h*.6)}l-5 -7`,'#2b2326',2)+(d>-60?`<circle cx="${f(e[0])}" cy="${f(e[1]-4)}" r="2.500" fill="#ff7a2a"/>`:'');else if(d<14)s+=pine(e[0],e[1],h,'#8a5a2c')+flame(e[0],e[1]-h*.1,h*.95);else s+=i%3?pine(e[0],e[1],h,'#3f8a4c'):tree(e[0],e[1],h*.95,'#5b9c47')}});
  for(let i=0;i<8+p.wind*.12;i++){const a=r()*6,X=xf+20+r()*50,Y=T(xf)-Hf*.6-r()*30;s+=run(`M${f(X)} ${f(Y)}q${f(20+p.wind*.4)} ${f(-26-r()*20)} ${f(34+p.wind*.5)} ${f(-6+r()*34)}`,2.4,r()*2.4,`<circle r="${f(1.6+r()*1.4)}" fill="${i%2?'#ffb648':'#ff6a24'}"/>`)}
  if(p.wind)[0,1,2].forEach(i=>s+=arr([[x0+2+i*8,-64-i*20],[x0+26+i*8,-68-i*20],[x0+40+i*8+p.wind*.36,-64-i*20]],'#5b9fd0',3+p.wind*.03));
  return s}});

def('heatisland',{n:'جزیره‌ی گرمایی شهر',en:'Urban heat island',g:'earth',k:'جزیره گرمایی شهر دما فضای سبز سطح نفوذناپذیر حومه urban heat island temperature profile city park rural albedo',
 d:{dT:5,green:35,base:28,time:'day',park:1},
 par:[['dT','بیشینه‌ی اختلاف دما (°C)|Peak heat difference (°C)',0,10,.5],['green','سبزی و بام روشن|Greening and cool roofs',0,100,1],['base','دمای روستا (°C)|Rural temperature (°C)',10,40,1],['park','بوستان میان شهر|City park',0,1,1],['time','زمان|Time',['day:روز|Day','night:شب|Night']]],
 draw(p,g,L){const r=rng(6),x0=-200,x1=200,y=72,nt=p.time==='night',cl=1-p.green*.0055;const zn=x=>{let v=.88*exp(-((abs(x)/88)**3.2))+.36*exp(-((abs(x)/150)**6));v*=cl;if(p.park)v-=(.3+.2*p.green/100)*exp(-(((x-46)/17)**2))*cl;return max(0,v)},TT=x=>p.base+p.dT*zn(x)/1.24,Y=x=>-54-zn(x)*p.dT*7.2;
  const sky=nt?['#1c2450','#4b4a86']:['#bfe3f6','#fbeed2'];let s=rc(x0,-136,x1-x0,y+136,g.lin(...sky),10);if(nt){let q='';for(let i=0;i<36;i++)q+=`M${f(x0+8+r()*384)} ${f(-130+r()*70)}h.1`;s+=st(q,'#fff4cf',2.2)+`<circle cx="-164" cy="-108" r="13" fill="#f6efcf"/><circle cx="-158" cy="-112" r="11" fill="#232a58"/>`}else s+=glow(-166,-108,12,24,'#ffd24a',.14,5)+ball(g,-166,-108,13,'#ffc53a');
  // warm dome under the curve
  const X=seq(x0,x1,80),hc=x=>mix('#4aa3d8','#e8371c',clamp(zn(x)*p.dT/8.5,0,1));for(let i=0;i<80;i+=2)s+=poly([[X[i],Y(X[i])],[X[i+1],Y(X[i+1])],[X[i+2],Y(X[i+2])],[X[i+2],y],[X[i],y]],`fill="${hc(X[i+1])}" opacity="${f(.12+.3*clamp(zn(X[i+1])*p.dT/8,0,1))}" shape-rendering="crispEdges"`);
  // buildings
  const B=[[-92,30,26,1],[-64,24,48],[-42,24,72],[-18,28,92],[8,20,64],[66,22,52],[88,22,34,1]];if(!p.park)B.push([30,18,58],[49,16,44]);B.sort((a,b)=>b[2]-a[2]).forEach(([x,w,h],i)=>{const c=mix(['#c7a68f','#aeb9c6','#cdbfa8','#9fb0c2','#d3a58c'][i%5],nt?'#232a58':'#ffffff',nt?.58:.08);s+=rc(x,y-h,w,h,g.lin(lt(c,.18),dk(c,.12),0))+poly([[x+w,y],[x+w,y-h],[x+w+7,y-h-5],[x+w+7,y]],`fill="${dk(c,.34)}"`)+poly([[x,y-h],[x+w,y-h],[x+w+7,y-h-5],[x+7,y-h-5]],`fill="${p.green>25+i*8?'#6fb455':lt(c,.3)}"`);let a='',b='';for(let v=y-h+7;v<y-6;v+=9)for(let u=x+4;u<x+w-4;u+=6.500)(nt&&r()<.55?a+=`M${f(u)} ${f(v)}h3v4h-3z`:b+=`M${f(u)} ${f(v)}h3v4h-3z`);s+=pth(b,`fill="${nt?'#151a3a':'#5f86a8'}"`)+(a?pth(a,'fill="#ffd772"'):'')});
  [[-138,20],[-116,18],[118,18],[142,20]].forEach(([x,w],i)=>s+=house(g,x,y,w,13,9,nt?'#8f86a0':'#f1e3cc',nt?'#6b3f56':'#c8553a'));
  const tc=nt?'#2f6a4c':'#5b9c47';[-188,-172,-150,-124,134,166,182,194].forEach((x,i)=>s+=tree(x,y+1,22+i%3*5,tc));for(let i=0;i<p.green*.09;i++)s+=tree([-98,-68,-46,-14,14,66,96,110,-30][i],y+2,18,tc);if(p.park)s+=el(47,y+1,21,5,nt?'#2f6a4c':'#79b955')+tree(36,y+1,28,tc)+tree(58,y+1,26,tc)+tree(47,y+3,22,tc)+el(47,y+3,8,2,'#5fb9e2');
  let fr='';for(let i=0;i<7;i++)fr+=`M${x0+4+i*7} ${y+3}l4 -7`;s+=st(fr,'#d9b34a',3)+rc(x0,y,x1-x0,8,g.lin(nt?'#3f4a5a':'#8f959e',nt?'#2b3342':'#6b7078'))+rc(x0,y,50,8,'#7fa850')+rc(158,y,42,8,'#7fa850')+rc(x0,y+8,x1-x0,16,g.lin('#8f6440','#6b4629'));
  // the profile itself, coloured by temperature
  for(let i=0;i<80;i++)s+=ln([[X[i],Y(X[i])],[X[i+1],Y(X[i+1])]],hc((X[i]+X[i+1])/2),5);const tcx=nt?'#fff4e0':'#33201a';let xm=0;X.forEach(x=>{if(Y(x)<Y(xm))xm=x});
  s+=[[xm,1],[-170,0],[172,0]].map(([x])=>`<circle cx="${f(x)}" cy="${f(Y(x))}" r="5" fill="#ffffff" stroke="${hc(x)}" stroke-width="2.600"/>`+tx(x,Y(x)-11,f(TT(x))+'°',tcx,20)).join('');if(p.park&&p.dT>=2)s+=tx(47,Y(47)+24,f(TT(47))+'°',tcx,18);
  return s}});

def('airplume',{n:'پلوم آلودگی دودکش (گاوسی)',en:'Stack plume (Gaussian)',g:'earth',k:'آلودگی هوا دودکش پراکنش گاوسی پایداری جو باد غلظت air pollution gaussian plume dispersion stability class Pasquill stack ground level concentration',
 d:{cls:'C',wind:5,h:55,q:60,curve:1},
 par:[['cls','پایداری جو|Stability class',['A:A ناپایدار|A unstable','B:B|B','C:C|C','D:D خنثی|D neutral','E:E|E','F:F پایدار|F stable']],['wind','سرعت باد (m/s)|Wind speed (m/s)',1,15,.5],['h','بلندی دودکش|Stack height',25,100,1],['q','شدت گسیل|Emission rate',10,100,1],['curve','غلظت در سطح زمین|Ground concentration',0,1,1]],
 draw(p,g,L){const x0=-190,x1=170,E=[56,-40],gy=62,xs=-150,m=310/5000,hs=26+p.h*.72;
  // Briggs open-country sigmas; 1 px = 12 m along the wind, 4 m upward
  const S={A:[.22,.2,0,0],B:[.16,.12,0,0],C:[.11,.08,.0002,-.5],D:[.08,.06,.0015,-.5],E:[.06,.03,.0003,-1],F:[.04,.016,.0003,-1]}[p.cls],sy=x=>S[0]*x/Math.sqrt(1+.0001*x),sz=x=>S[1]*x*Math.pow(1+S[2]*x,S[3]),He=hs*4+min(120,240/p.wind),C=(X,z)=>{if(X<=0)return 0;const a=sz(X),b=sy(X);return p.q/(p.wind*a*b)*(exp(-((z-He)**2)/(2*a*a))+exp(-((z+He)**2)/(2*a*a)))},wx=x=>(x-xs)*12;
  let s=sect(g,x0,x1,E,gy,[[gy+7,'#7fa850'],[gy+34,'#8f6440','#6b4629']],'#a3c96a',1);const D=(x,t)=>[x+E[0]*t,gy+E[1]*t];
  // footprint on the ground, half width from the lateral sigma
  const cg=x=>C(wx(x),0),pk=seq(xs+2,x1,160).reduce((a,x)=>cg(x)>cg(a)?x:a,xs+2),cm=cg(pk);const gc=['#f6d36a','#f39a3c','#dc4a2c'];[.12,.4,.75].forEach((k,i)=>{const a=[],b=[];for(const x of seq(xs+4,x1-2,60)){const c=cg(x)*p.q/60;if(c>cm*k&&c>1e-9){const w=clamp(sy(wx(x))*Math.sqrt(2*Math.log(c/(cm*k)))/12*.024,0,.46);a.push(D(x,.5+w));b.push(D(x,.5-w))}}if(a.length>2)s+=poly([...a,...b.reverse()],`fill="${gc[i]}" opacity="${.45+i*.12}"`)});
  s+=house(g,D(20,.86)[0],D(20,.86)[1],15,10,9)+house(g,D(74,.9)[0],D(74,.9)[1],15,10,9)+tree(...D(110,.92),22)+tree(...D(-30,.9),22)+house(g,D(98,.1)[0],D(98,.1)[1],18,12,10)+tree(...D(48,.08),24)+tree(...D(140,.12),24);
  // centre-plane section: nested concentration levels, found by scanning each column
  const base=D(xs,.5),o=(x,z)=>[x+base[0]-xs,base[1]-z/4],zM=(gy+E[1]*.5+176)*4,c0=C(wx(xs+34),He)*60/p.q;const pc=night(L)?['#4b4370','#6b5f8c','#8d7fa6','#b3a5bd','#d9cbd0','#fff0dd']:['#d9d2dc','#bdb3c2','#9c90a6','#7a6d88','#5d5069','#453a50'];[.02,.055,.13,.28,.55,1.1].forEach((k,i)=>{const up=[],dn=[];for(const x of [...seq(xs+1,xs+20,10),...seq(xs+22,x1-26,70)]){let hi=-1,lo=-1;for(let z=zM;z>=0;z-=6){if(C(wx(x),z)>c0*k){if(hi<0)hi=z;lo=z}else if(hi>=0)break}if(hi>=0){up.push(o(x,hi));dn.push(o(x,max(0,lo-2)))}}if(up.length>1){const h0=o(xs,hs*4);s+=pth('M'+pt([h0,...up,...dn.reverse()])+'Z',`fill="${pc[i]}" opacity="${[.5,.55,.6,.65,.75,.85][i]}"`)}});
  // plant and stack
  const b=base;s+=shadow(b[0]+6,b[1]+3,34,7)+rc(b[0]-34,b[1]-30,30,31,g.lin('#d9cdbb','#ab9c86'))+poly([[b[0]-34,b[1]-30],[b[0]-26,b[1]-38],[b[0]-24,b[1]-30],[b[0]-16,b[1]-38],[b[0]-14,b[1]-30],[b[0]-6,b[1]-38],[b[0]-4,b[1]-30]],'fill="#8c5a44"')+st(`M${b[0]-30} ${b[1]-20}h22M${b[0]-30} ${b[1]-10}h22`,'#5f86a8',5)+pth(`M${b[0]-8} ${b[1]+1}L${b[0]-4.500} ${f(b[1]-hs)}H${b[0]+4.500}L${b[0]+8} ${b[1]+1}Z`,`fill="${g.lin('#f1e8dd','#9a8d7f',0)}"`)+[.68,.84].map(k=>rc(b[0]-5.500,b[1]-hs*k-5,11,7,'#d2452f')).join('')+el(b[0],b[1]-hs,4.500,1.600,'#4a3d42');
  s+=[0,1].map(i=>arr([[x0-4,-92+i*22],[x0+14,-95+i*22],[x0+26+p.wind*2.600,-92+i*22]],'#4f9fd4',4)).join('');
  if(p.wind)s+=tx(x0+20,-106,'u = '+f(p.wind),L.ink,18,'start');s+=tx(x1+30,-106,p.cls,L.ink,30)+tx(D(pk,.5)[0],-999,'','#000000');
  if(p.curve){const Y=x=>gy+88-cg(x)/cm*(8+p.q*.38),q=seq(xs+1,x1,80).map(x=>[x+28,Y(x)]);s+=ln([[xs+28,gy+44],[xs+28,gy+88],[x1+28,gy+88]],L.ink,2)+pth('M'+pt([[xs+28,gy+88],...q,[x1+28,gy+88]])+'Z','fill="#ef7a3a" opacity=".35"')+ln(q,'#dc4a2c',3.200)+ln([[pk+28,gy-20],[pk+28,gy+80-p.q*.38]],'#dc4a2c',1.8,'stroke-dasharray="5 5"')+`<circle cx="${f(pk+28)}" cy="${f(gy+80-p.q*.38)}" r="4.500" fill="#dc4a2c"/>`+tx(clamp(pk+38,xs+50,x1-60),gy+(pk>40?118:108),(pk>x1-3?'> ':'')+f(wx(pk)/1000)+' km',L.ink,18,pk>90?'end':'start')+tx(xs+18,gy+64,'C₀',L.ink,18,'end')}
  return s.replace(/<text[^>]*y="-999"[^>]*><\/text>/,'')}});

def('carbonblock',{n:'چرخه‌ی کربن',en:'Carbon cycle budget',g:'earth',k:'چرخه کربن بودجه جهانی انتشار سوخت فسیلی جذب اقیانوس خشکی carbon cycle global budget fossil emissions land sink ocean sink atmosphere GtC',
 d:{fos:10,luc:1,land:3,sea:3,lab:'num'},
 par:[['fos','سوخت فسیلی (GtC/yr)|Fossil emissions (GtC/yr)',0,20,.1],['luc','تغییر کاربری زمین (GtC/yr)|Land-use change (GtC/yr)',0,4,.1],['land','جذب خشکی (GtC/yr)|Land sink (GtC/yr)',0,8,.1],['sea','جذب اقیانوس (GtC/yr)|Ocean sink (GtC/yr)',0,8,.1],['lab','نوشته|Labels',['num:عدد|Numbers','none:هیچ|None']]],
 draw(p,g,L){const x0=-195,x1=145,E=[62,-46],yb=112,T=x=>x<-20?16-ss(-190,-120,x)*10+ss(-60,8,x)*22:38+ss(-20,60,x)*42,sea=34,net=p.fos+p.luc-p.land-p.sea,r=rng(2);const isS=x=>T(x)>sea,W=q=>q>10?10+(q-10)*.35:3+q*.7;
  let s=sect(g,x0,x1,E,x=>min(T(x),isS(x)?sea:999),[[T,'#4aa8d8','#1b5c94'],[x=>T(x)+7,'#7f9a4a','#c9ad7c'],[x=>max(T(x)+24,64),'#8f6440','#74492f'],[yb,'#7b7480','#57515f']],x=>isS(x)?'#6fc4e6':'#8fc05c',70)+ln([[11,sea],[x1,sea]],'#e4f6fd',2.4);
  s+=poly([[-180,86],[-90,80],[-60,86],[-70,97],[-176,98]],'fill="#2b2529"')+st('M-170 91l20 -3l24 3l30 -5','#5a4f55',2);let gr='';for(let i=0;i<40;i++){gr+=`M${f(28+r()*110)} ${f(48+r()*24)}h.1`}s+=st(gr,'#d5f0fb',3,'opacity=".7"');
  const D=(x,t)=>[x+E[0]*t,T(x)+E[1]*t];s+=[[-70,.8],[-46,.62],[-88,.5],[-26,.78],[-58,.3],[-36,.18],[-84,.1]].map((q,i)=>tree(...D(...q),36+i%3*5,['#4f8f46','#5b9c47','#6daa4b'][i%3])).join('');
  // factory and shaft to the coal seam
  const a=D(-162,.2);s+=ln([[a[0]+8,a[1]],[a[0]-12,86]],'#2b2529',4,'stroke-dasharray="5 4"')+rc(a[0]-18,a[1]-26,48,27,g.lin('#d9cdbb','#ab9c86'))+poly([[a[0]+30,a[1]+1],[a[0]+30,a[1]-26],[a[0]+44,a[1]-36],[a[0]+44,a[1]-9]],'fill="#84765f"')+poly([[a[0]-18,a[1]-26],[a[0]-6,a[1]-38],[a[0]-4,a[1]-26],[a[0]+8,a[1]-38],[a[0]+10,a[1]-26],[a[0]+22,a[1]-38],[a[0]+30,a[1]-26]],'fill="#8c5a44"')+[-8,8].map(d=>pth(`M${a[0]+d-4} ${a[1]-30}L${a[0]+d-3} ${a[1]-66}h6l1 36z`,`fill="${g.lin('#f1e8dd','#9a8d7f',0)}"`)+rc(a[0]+d-3.500,a[1]-62,7,5,'#d2452f')).join('');
  // atmosphere
  const wm=clamp(net/10,-1,1),ac=net>=0?mix('#dfeef6','#f3a06a',wm*.75):mix('#dfeef6','#7ac0e8',-wm*.75),ax=-172,aw=346;s+=rc(ax,-154,aw,42,g.lin(lt(ac,.35),ac),21,`stroke="${dk(ac,.14)}" stroke-width="1.500"`);for(let i=0;i<9;i++)s+=mol(g,'CO₂',ax+30+i*36,-133+(i%2?7:-7),.42);
  const up=(x,y,q,c,t,dy=0)=>q>0?arr([[x,y],[x-3,(y-108)/2],[x,-108]],c,W(q))+(p.lab==='num'?lb(x+W(q)*.9+4,-70+dy,f(q),c):''):'',dn=(x,y,q,c,dy=0)=>q>0?arr([[x,-108],[x+3,(y-108)/2],[x,y]],c,W(q))+(p.lab==='num'?lb(x+W(q)*.9+4,-70+dy,f(q),c):''):'',lb=(x,y,t,c)=>rc(x-2,y-17,String(t).length*10.5+12,23,mix(L.paper,L.ink,.04),6,'opacity=".94"')+tx(x+4,y,t,night(L)?lt(c,.35):dk(c,.2),20,'start');
  s+=up(-150,a[1]-72,p.fos,'#d9402a')+up(-96,-28,p.luc,'#e09a2c')+dn(-38,-52,p.land,'#3f9a4a')+dn(100,14,p.sea,'#2f7fc4');
  if(p.lab==='num'){const t=(net>=0?'+':'−')+f(abs(net)),wd=t.length*13+20;s+=rc(-wd/2,-150,wd,34,'#ffffff',10,'opacity=".92"')+tx(0,-125,t,net>0?'#c2361c':'#1f6fa8',25)}
  return s}});

def('drybed',{n:'بستر رود از خشکی تا سیل',en:'Riverbed, drought to flood',g:'earth',k:'خشکسالی سیل بستر ترک خورده رودخانه کم آبی drought flood cracked mud dry riverbed water scarcity extremes',
 d:{state:18,crack:60,veg:45,bridge:1,rain:1},
 par:[['state','از خشکی تا سیل|Drought to flood',0,100,1],['crack','ترک گِل|Mud cracking',0,100,1],['veg','پوشش گیاهی|Vegetation',0,100,1],['bridge','پل|Bridge',0,1,1],['rain','آسمان|Sky',0,1,1]],
 draw(p,g){const r=rng(44),x0=-185,x1=125,E=[92,-96],yb=112,q=p.state/100,bd=x=>-6+62*Math.pow(clamp(1-abs(x+30)/124,0,1),.62),wl=q<.24?999:56-ss(.1,1,q)*74,isw=x=>bd(x)>wl,inb=x=>bd(x)>30,wet=ss(.05,.5,q),mud=mix('#cfae82','#7d5c3f',wet),gn=mix('#cdb06a','#7fb555',clamp(wet*.8+p.veg*.002,0,1)),D=(x,t)=>[x+E[0]*t,bd(x)+E[1]*t];let s='',rn='';
  if(p.rain){if(q<.45)s+=glow(134,-140,16,34,'#ffc53a',.16,5)+ball(g,134,-140,18,'#ffb52a');else{for(let i=0;i<14;i++){const x=20+r()*120,y=-118+r()*24;rn+=`<g>${drift(-8,34,.9,r()*.9)}${ln([[x,y],[x-3,y+11]],'#4f9fd8',2.6)}</g>`}s+=cloud(g,80,-140,1.050,mix('#ffffff','#8b98a8',q),mix('#a9bccf','#4f5d70',q))}}
  s+=sect(g,x0,x1,E,x=>min(bd(x),wl),[[bd,mix('#4fb0dc','#a3764a',clamp(q-.35,0,.6)),mix('#1f6aa3','#6f4c2e',clamp(q-.35,0,.6))],[x=>bd(x)+(inb(x)?20:9),inb(0)?mud:gn],[x=>bd(x)+42,'#9a6f48','#7d5636'],[yb,'#7b7480','#5c5564']],x=>isw(x)?mix('#79cbe9','#bb9468',clamp(q-.35,0,.6)):inb(x)?mud:gn,90);
  if(!(wl<40)){// polygonal cracks: shrunken jittered cells mapped on to the bed
   const nx=11,nt=8,xa=-112,xb=52,G=[];for(let i=0;i<=nx;i++){G.push([]);for(let j=0;j<=nt;j++)G[i].push([xa+(i+(j%2?.5:0)+(i&&i<nx?(r()-.5)*.55:0))*(xb-xa)/(nx+.5),clamp((j+(j&&j<nt?(r()-.5)*.5:0))/nt,0,1)])}const gp=p.crack*.0021*(1-wet);let a='',b='';for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){const c=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]],m=[c.reduce((u,v)=>u+v[0],0)/4,c.reduce((u,v)=>u+v[1],0)/4],k=1-gp*(1+r()*.5),e=c.map(v=>D(m[0]+(v[0]-m[0])*k,m[1]+(v[1]-m[1])*k));const P='M'+pt(e)+'Z';(r()<.5)?a+=P:b+=P}if(gp>.004)s+=poly([...seq(xa-6,xb+6,20).map(x=>D(x,0)),...seq(xb+6,xa-6,20).map(x=>D(x,1))],`fill="${dk(mud,.55)}"`)+`<g transform="translate(0 2)">${pth(a+b,`fill="${dk(mud,.3)}"`)}</g>`+pth(a,`fill="${lt(mud,.2)}" stroke="${lt(mud,.2)}" stroke-width=".6"`)+pth(b,`fill="${lt(mud,.07)}" stroke="${lt(mud,.07)}" stroke-width=".6"`);
   if(p.crack>20&&wet<.6){let c='';for(let i=0;i<9;i++){const x=-104+i*17;c+=`M${f(x-2.5)} ${f(bd(x))}l2.500 ${f(8+p.crack*.12)}l2.500 ${f(-8-p.crack*.12)}z`}s+=pth(c,`fill="${dk(mud,.6)}"`)}
   if(q<.12)s+=at(...D(-20,.26),pth('M-20 0Q-14 -8 -4 -4L10 -5Q16 -12 20 -6Q18 0 10 2L-8 3Z','fill="#f3ead8"')+st('M-6 -4l2 7M0 -4.500l2 7M6 -5l2 7','#b8a88c',1.4)+`<circle cx="-14" cy="-3" r="1.500" fill="#4a3d32"/>`)}
  if(wl<900){const xs=seq(x0,x1,90).filter(isw);if(xs.length>1){s+=ln([[xs[0],wl],[xs[xs.length-1],wl]],'#eaf8ff',2.6);const v=2.600-q*2;for(let i=0;i<4+q*9;i++){const t=.1+r()*.62,x=xs[0]+12+r()*(xs[xs.length-1]-xs[0]-24);s+=`<g>${drift(-14,15,v,r()*v)}${ln([[x+E[0]*t+7,wl+E[1]*t-7],[x+E[0]*t-4,wl+E[1]*t+4]],'#ffffff',2,'opacity=".7"')}</g>`}
   if(q>.6)[[-60,.3],[-10,.6]].forEach(([x,t],i)=>s+=`<g transform="translate(${f(x+E[0]*t)} ${f(wl+E[1]*t)}) rotate(-24)">${rc(-18,-4,36,7,g.tube('#8a6040'),3)}</g>`)}}
  s+=grit(r,60,x0+4,x1-4,x=>bd(x)+22,yb-3,'#cfae86',2.2,.5);
  const V=[[-172,.2],[-168,.6],[-160,.9],[108,.15],[100,.5],[114,.82],[-176,.42],[98,.94]].sort((a,b)=>b[1]-a[1]);
  if(p.bridge){const t=.66,h=-34,a=[-160+E[0]*t,h+E[1]*t],b=[102+E[0]*t,h+E[1]*t];s+=[-86,-30,26].map(x=>rc(x+E[0]*t-5,h+E[1]*t,10,bd(x)-h,g.lin('#d5d0c6','#968f84',0))).join('')+poly([a,b,[b[0]+12,b[1]-12],[a[0]+12,a[1]-12]],'fill="#8f959e"')+rc(a[0],a[1],b[0]-a[0],8,g.lin('#dcd8cf','#aaa59c'))+st(Array.from({length:14},(_,i)=>`M${f(a[0]+4+i*19.500)} ${a[1]}v-9`).join('')+`M${a[0]} ${a[1]-9}H${b[0]}`,'#6c7683',1.8);if(isw(-30)&&wl<20)s+=[-86,-30,26].map(x=>el(x+E[0]*t,wl+E[1]*t+1,10,3,'#ffffff','opacity=".8"')).join('')}
  V.forEach(([x,t],i)=>{const e=D(x,t);if(i*12<p.veg)s+=wet<.25&&i%2?ln([[e[0],e[1]],[e[0],e[1]-24]],'#7d5c40',4)+st(`M${f(e[0])} ${f(e[1]-14)}l-9 -12M${f(e[0])} ${f(e[1]-18)}l9 -13M${f(e[0])} ${f(e[1]-22)}l-3 -13`,'#7d5c40',2.4):tree(e[0],e[1],38,wet<.25?'#a99a4a':'#5b9c47')});
  return s+rn}});

def('weatherstation',{n:'ایستگاه هواشناسی',en:'Automatic weather station',g:'earth',k:'هواشناسی بادسنج دما رطوبت باران سنج تابش سنج weather station anemometer rain gauge radiation temperature humidity meteorology',
 d:{wind:6,dir:60,temp:22,rh:55,rain:1},
 par:[['wind','سرعت باد (m/s)|Wind speed (m/s)',0,25,.5],['dir','جهت بادنما (°)|Vane direction (°)',0,360,5],['temp','دما (°C)|Temperature (°C)',-20,45,1],['rh','رطوبت نسبی (٪)|Relative humidity (%)',5,100,1],['rain','باران|Rain',0,1,1]],
 draw(p,g,L){const r=rng(13);let s=pth('M-180 104Q-70 82 40 84Q150 86 186 106Q90 122 -30 121Q-140 120 -180 104Z',`fill="${g.lin('#a3cb70','#729f4c')}"`)+grass(r,60,-160,165,102,8,'#5c9440');const X=-20,mt=c=>g.lin('#f1f4f7','#7f8c99',0);
  if(p.rain){s+=cloud(g,144,-112,.6,'#e9eef3','#8a99aa');for(let i=0;i<13;i++){const x=106+r()*72;s+=`<g>${drift(-4,80,1,r())}${ln([[x,-92],[x-1.500,-82]],'#4f9fd8',2.6)}</g>`}}
  s+=ln([[X,20],[X-46,98]],'#8b97a4',5)+ln([[X,20],[X+44,100]],'#6c7886',5)+rc(X-4,-128,8,230,mt())+shadow(X,102,26,6)+rc(X-14,98,28,6,'#a8a297',2);
  // cross arm with cup anemometer and vane
  s+=rc(X-74,-126,150,6,g.lin('#f1f4f7','#8b97a4'),3)+rc(X-73,-140,5,16,'#59646f')+rc(X+69,-142,5,18,'#59646f');const cups=a=>{let o='';[0,1,2].forEach(i=>{const A=a+i*PI2/3,x=cos(A)*24,y=sin(A)*6;o+=ln([[0,0],[x,y]],'#59646f',2.6);const k=cos(A+PI/2);o+=pth(`M${f(x)} ${f(y-7)}A7 7 0 0 ${k>0?1:0} ${f(x)} ${f(y+7)}Z`,'fill="#3f4a56"')+el(x,y,max(1,abs(k)*2.200),7,k>0?'#8794a1':'#c9d2db')});return o};
  const T=p.wind?clamp(5/p.wind,.25,5):0,F=8;s+=at(X-70.500,-144,Array.from({length:p.wind?F:1},(_,i)=>`<g${i?' opacity="0"':''}>${cups(.35+i/F*PI2/3)}${p.wind?`<animate attributeName="opacity" values="${Array.from({length:F},(_,j)=>j===i?1:0).join(';')}" calcMode="discrete" dur="${f(T)}s" begin="-0s" repeatCount="indefinite"/>`:''}</g>`).join('')+`<circle r="4.500" fill="${g.sph('#59646f')}"/>`);
  const va=p.dir*PI/180,vx=sin(va),vy=-cos(va)*.3;s+=at(X+71.500,-147,ln([[-vx*28,-vy*28],[vx*30,vy*30]],'#59646f',3.4)+pth(`M${f(vx*38)} ${f(vy*38)}L${f(vx*26-3)} ${f(vy*26-5)}L${f(vx*26+3)} ${f(vy*26+5)}Z`,'fill="#d9402a"')+poly([[-vx*14,-vy*14-1],[-vx*32,-vy*32-12],[-vx*34,-vy*34+8],[-vx*15,-vy*15+3]],'fill="#d9402a"')+`<circle r="4.500" fill="${g.sph('#59646f')}"/>`);
  // radiation shield, pyranometer, logger, panel
  s+=rc(X-46,-70,44,5,'#8b97a4');for(let i=0;i<7;i++)s+=pth(`M${X-68+(i?0:3)} ${-84+i*8}Q${X-48} ${-90+i*8} ${X-28-(i?0:3)} ${-84+i*8}L${X-31} ${-79+i*8}H${X-65}Z`,`fill="${g.lin('#ffffff','#a9b5c0')}"`);
  s+=rc(X+3,-86,44,4,'#8b97a4')+rc(X+30,-92,26,7,g.lin('#e9edf1','#8b97a4'),2)+pth(`M${X+34} -92A9 9 0 0 1 ${X+52} -92Z`,'fill="#bfe3f3" stroke="#ffffff" stroke-width="1.200"')+el(X+43,-93,4,1.600,'#1c2630');
  s+=panel(g,X+6,-26,52,30)+ln([[X+4,-34],[X+22,-32]],'#59646f',4)+rc(X-24,-20,48,46,g.lin('#ffffff','#c9d2db'),4)+rc(X-18,-14,36,20,'#1c2a38',2)+st(`M${X-14} -2l6 -5l6 4l7 -7l7 5`,'#5be07a',2)+`<circle cx="${X-12}" cy="16" r="3" fill="#5be07a"/><circle cx="${X-2}" cy="16" r="3" fill="#f0b63a"/>`+st(`M${X-48} -28Q${X-46} 6 ${X-24} 4`,'#3a4250',2.4);
  // tipping-bucket gauge
  s+=rc(118,62,6,38,'#8b97a4')+shadow(121,100,20,5)+vcyl(g,121,64,17,5,48,'#dfe5ea','#6c7886')+el(121,16,13.500,3.800,'#33404d')+rc(107,34,28,16,'#1c2a38',2)+pth('M121 38L111 47H131Z','fill="#f0b63a"');
  // readouts
  const bx=-186,by=-44,ro=(i,t,c)=>rc(bx,by+i*33,84,28,mix(L.paper,L.ink,.07),6)+rc(bx,by+i*33,5,28,c,2)+tx(bx+13,by+i*33+21,t,L.ink,19,'start');return s+ro(0,f(p.wind)+' m/s','#59a5d8')+ro(1,p.temp+' °C',p.temp>25?'#e0562b':'#4f8fd0')+ro(2,p.rh+' %','#3fae8a')}});

def('lysimeter',{n:'لایسیمتر وزنی',en:'Weighing lysimeter',g:'earth',k:'لایسیمتر تبخیر تعرق زهاب بیلان آب خاک weighing lysimeter evapotranspiration drainage soil water balance load cell',
 d:{rain:60,et:42,drain:15,crop:65,lab:1},
 par:[['rain','بارش (mm)|Precipitation (mm)',0,120,1],['et','تبخیر–تعرق (mm)|Evapotranspiration (mm)',0,120,1],['drain','زهاب (mm)|Drainage (mm)',0,80,1],['crop','رشد گیاه|Crop growth',5,100,1],['lab','بیلان آب|Water balance',0,1,1]],
 draw(p,g,L){const r=rng(51),x0=-180,x1=130,E=[56,-40],y0=-26,yb=122,a=-88,b=44,dS=p.rain-p.et-p.drain,W=q=>q?3+q*.09:0,w=clamp(.42+dS/160,.05,.95);let s=sect(g,x0,x1,E,y0,[[y0+7,'#6f8f45'],[y0+36,'#8a5c3a','#7b5033'],[yb,'#a47a50','#7d5938']],'#8fbf62',1)+grit(r,100,x0+4,x1-4,y0+10,yb-4,'#cfa678',2.2,.5);
  const h=22+p.crop*.36,cr=(x,y,k)=>{let o=st(`M${x} ${y}V${f(y-h*k)}`,'#4f8a3c',2.8);[-1,1].forEach(d=>[.25,.5,.75].forEach((t,j)=>o+=pth(`M${x} ${f(y-h*k*t)}q${f(d*h*.18)} ${f(-h*.26)} ${f(d*h*.38)} ${f(-h*.02)}q${f(-d*h*.2)} ${f(-h*.1)} ${f(-d*h*.38)} ${f(h*.02)}z`,`fill="${(j+(d>0))%2?'#68a84c':'#4f8f3f'}"`)));return o+(p.crop>60?pth(`M${x-2.600} ${f(y-h*k+4)}q-2 -12 2.600 -18q4.600 6 2.600 18z`,'fill="#d9b34a"'):'')};
  [[-156,.7],[-126,.75],[-96,.72],[-64,.75],[-32,.7],[0,.75],[32,.72],[66,.75],[100,.7]].forEach(([x,t])=>s+=cr(x+E[0]*t,y0+E[1]*t,.86));[-164,-136,-112,68,94,116].forEach(x=>s+=cr(x,y0+(0),1));
  // chamber
  s+=rc(a-14,y0-4,b-a+28,yb-y0-4,g.lin('#dcd6ca','#a8a195'),2)+rc(a-7,y0,b-a+14,yb-y0-15,g.lin('#39444f','#1f2831'));
  const top=mix('#b98d5f','#4a3122',w),bot=mix('#c9a06f','#5a3f2c',w),yk=58;s+=rc(a,y0+3,b-a,yk-y0,g.lin(top,bot))+grit(r,70,a+3,b-3,y0+8,yk-6,'#e3c39a',2.2,.6);let gv='';for(let i=0;i<44;i++){const x=a+5+r()*(b-a-10),y=yk-8+r()*8,q=2+r()*1.600;gv+=`M${f(x-q)} ${f(y)}a${f(q)} ${f(q)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2*q)} 0`}s+=rc(a,yk-11,b-a,14,'#8d8a86')+pth(gv,'fill="#c9c5bf"');
  let ro='';[-66,-22,22].forEach(x=>{for(let k=-2;k<=2;k++)ro+=`M${x} ${y0+3}Q${x+k*4} ${y0+24} ${f(x+k*9+r()*4)} ${f(y0+16+(56-abs(k)*9)*(.4+p.crop*.006))}`});s+=st(ro,'#f0ddba',1.8);let dr='';for(let i=0;i<w*30;i++)dr+=`M${f(a+8+r()*(b-a-16))} ${f(y0+12+r()*62)}q-3 4.500 0 6.300q3 -1.800 0 -6.300z`;s+=pth(dr,'fill="#69bdee"');
  s+=st(`M${a} ${y0-3}V${yk+4}H${b}V${y0-3}`,'#c9d2db',5)+[-66,-22,22].map(x=>cr(x,y0+3,1.080)).join('');
  // load cells and display
  [a+18,b-18].forEach(x=>s+=rc(x-10,yk+7,20,7,'#d9402a',2)+rc(x-6,yk+14,12,10,g.lin('#e9edf1','#7d8996',0))+rc(x-12,yk+24,24,6,'#59646f',1));s+=rc(a-7,yk+30,b-a+14,yb-yk-45,'#59646f');
  // drainage
  s+=ln([[-22,yk+4],[-22,yk+18]],'#8fa0b0',6)+rc(-34,yk+14,24,17,'#dff1f8',2)+rc(-32,yk+30-p.drain*.17,20,p.drain*.17,'#4fa9dc',1)+(p.drain?`<g>${drift(0,9,.8,.2)}<circle cx="-22" cy="${yk+17}" r="2.600" fill="#4fa9dc"/></g>`:'');
  const AR=(x,y1,y2,q,c,t,o='start')=>q>0?arr([[x,y1],[x+1,(y1+y2)/2],[x,y2]],c,W(q)):'';s+=AR(-44,-160,-96-0,p.rain,'#3f8fd8')+AR(8,-90,-154,p.et,'#3fa05a');if(p.drain)s+=arr([[b+30,yk-16],[b+31,yk+6],[b+30,yk+34]],'#7a5fc0',W(p.drain));
  if(p.lab){const T=(x,y,t,o='start')=>tx(x,y,t,L.ink,19,o);s+=T(-53-W(p.rain),-126,'P '+p.rain,'end')+T(18+W(p.et),-122,'ET '+p.et)+tx(b+46,yk+14,'D '+p.drain,'#fff4e2',19,'start')+rc(110,-150,86,58,mix(L.paper,L.ink,.07),8)+tx(153,-127,'ΔS',L.ink,19)+tx(153,-102,(dS>=0?'+':'−')+abs(dS),dS>=0?'#3f8fd8':'#e0562b',23)}
  return s}});

def('subduction',{n:'فرورانش صفحه‌ها',en:'Subduction zone',g:'earth',k:'زمین ساخت فرورانش صفحه اقیانوسی گودال آتشفشان کمان زلزله گوشته tectonic plate subduction trench volcanic arc Benioff zone mantle wedge',
 d:{dip:45,rate:55,volc:60,quake:16,conv:1},
 par:[['dip','زاویه‌ی فرورانش (°)|Slab dip (°)',20,70,1],['rate','سرعت همگرایی|Convergence rate',10,100,1],['volc','فوران کمان|Arc volcanism',0,100,1],['quake','زمین‌لرزه|Earthquakes',0,30,1],['conv','جریان گوشته|Mantle flow',0,1,1]],
 draw(p,g){const r=rng(37),x0=-195,x1=165,E=[52,-36],yb=138,sea=-52,D=p.dip*PI/180,xt=-62;
  // slab centre line: the dip builds up over the bend, then stays constant
  const P=[];{let x=x0-6,y=-20,A=0;for(let i=0;i<150;i++){P.push([x,y,A]);const k=ss(xt-34,xt+46,x);A=D*k;x+=4*cos(A);y+=4*sin(A);if(y>yb+40||x>x1+30)break}}const off=d=>P.map(q=>[q[0]-sin(q[2])*d,q[1]+cos(q[2])*d]),top=off(0),yS=x=>{for(let i=1;i<top.length;i++)if(top[i][0]>=x){const a=top[i-1],b=top[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 999},dep=78,xv=(()=>{for(const q of top)if(q[1]>-20+dep)return q[0];return 110})(),vx=clamp(xv,-10,122);
  const ct=x=>{const a=ss(xt+2,xt+46,x),v=max(0,1-abs(x-vx)/26);return -24-a*42-34*v**1.300-(x>vx+20?5*sin(x*.13):0)*a},surf=x=>x<xt+2?yS(x):min(ct(x),yS(x));const wat=x=>surf(x)>sea;
  let s=sect(g,x0,x1,E,x=>min(surf(x),sea),[[surf,'#4aa8d8','#1b5c94'],[yb,'#c9583a','#8a2f2a']],x=>wat(x)?'#6fc4e6':x>vx-18&&x<vx+18?'#8d7f7c':'#93b765',90);const k=g.clip('f',poly([...seq(x0,x1,90).map(x=>[x,surf(x)]),[x1,yb],[x0,yb]],''));s+=`<g clip-path="${k}">`;
  s+=rc(x0,-30,x1-x0,170,g.lin('#e08a4e','#b23a2c'));
  if(p.conv){const A=[[60+vx*.3,70,34],[-130,92,26]];s+=flow(`M${x1-4} 34Q${f(vx+18)} 34 ${f(vx-6+20)} ${f(min(118,yS(vx+4)-14))}`,'#ffd9a0',3,2,'10 9','opacity=".85"')+flow(`M${f(vx+30)} 128Q${x1-20} 120 ${x1-10} 62`,'#ffd9a0',3,2,'10 9','opacity=".7"')+flow(`M-170 118Q-120 96 -92 126`,'#ffd9a0',3,2,'10 9','opacity=".7"')}
  // overriding plate: lithosphere then crust
  const ov=(d,c)=>{const a=seq(xt-4,x1+2,50).map(x=>[x,surf(x)-1]),b=seq(x1+2,xt-4,50).map(x=>[x,min(d+ss(xt,xt+60,x)*0,yS(x))]);s+=poly([...a,...b],`fill="${c}"`)};ov(26,g.lin('#8f7b74','#7a635f'));ov(-6,g.lin('#d9b98a','#b98f62'));
  const cr=[];for(let i=0;i<14;i++)cr.push(`M${f(xt+50+r()*170)} ${f(-46+r()*36)}l${f(8+r()*12)} ${f(r()*5-2)}`);s+=st(cr.join(''),'#9a744c',2,'opacity=".6"');
  // accretionary wedge
  s+=[0,1,2,3].map(i=>st(`M${xt+4+i*9} ${f(surf(xt+4+i*9))}Q${xt+10+i*9} ${f(yS(xt+16+i*9)-6)} ${xt+22+i*9} ${f(yS(xt+22+i*9))}`,'#8a6640',2)).join('');
  // slab: cold lithosphere, basaltic crust, sediment
  const band=(a,b,c)=>poly([...off(a),...off(b).reverse()],`fill="${c}"`);s+=band(9,40,g.lin('#8a94a8','#5d6680'))+band(0,10,'#3d4a5c')+ln(off(1.500),'#cbb287',3)+st(sm(off(24).filter((q,i)=>i%6===0)),'#aab4c6',2,'stroke-dasharray="16 14" opacity=".55"');
  // melt rises from about 100 km above the slab
  const my=yS(vx)-6;for(let i=0;i<5;i++){const t=i/5,x=vx+sin(i*2)*5,y=my-t*(my-14);s+=pth(`M${f(x)} ${f(y-9)}q-7 9 0 14q7 -5 0 -14z`,'fill="#ffb648"')}s+=el(vx,-2,17,9,'#ffb648')+el(vx,-2,11,5,'#ffe08a')+ln([[vx,-6],[vx,surf(vx)+2]],'#ff8a2e',5)+glow(vx,my,4,20,'#ffb648',.15,5);
  for(let i=0;i<p.quake;i++){const j=Math.floor((.2+.72*((i*.618+.1)%1))*P.length),q=off(5+r()*7)[j];if(q&&q[0]>xt-14){const d=clamp((q[1]+20)/150,0,1);s+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(3+r()*2.400)}" fill="${mix('#ffe04a','#e0218a',d)}" stroke="#ffffff" stroke-width="1"/>`}}
  s+='</g>'+ln(seq(x0,x1,90).filter(wat).map(x=>[x,sea]),'#e4f6fd',2.4);
  if(p.volc){const n=4+Math.round(p.volc*.09);for(let i=n-1;i>=0;i--){const t=i/n,R=7+t*17,c=mix('#6b6470','#c0bac4',t);s+=`<circle cx="${f(vx+6+t*t*36+(r()-.5)*7)}" cy="${f(surf(vx)-10-t*(20+p.volc*.45))}" r="${f(R)}" fill="${c}"/><circle cx="${f(vx+3+t*t*36)}" cy="${f(surf(vx)-13-t*(20+p.volc*.45))}" r="${f(R*.6)}" fill="${lt(c,.25)}"/>`}s+=st(`M${f(vx)} ${f(surf(vx))}q-5 9 -9 15`,'#ff6a24',4)}
  const aw=26+p.rate*.4;s+=arr([[-176,yS(-176)+22],[-176+aw/2,yS(-150)+22],[-176+aw,yS(-150)+22]],'#ffffff',7)+arr([[152,8],[152-aw*.3,8],[152-aw*.5,8]],'#ffffff',6);
  return s+[[vx+34,.4],[vx+50,.7],[vx+22,.75],[x1-6,.3]].filter(q=>q[0]<x1).map(([x,t])=>pine(x+E[0]*t,surf(x)+E[1]*t,18)).join('')}});

def('meander',{n:'پیچان‌رود',en:'River meander',g:'earth',k:'پیچان رود مئاندر فرسایش کناره بار نقطه ای دریاچه شاخ گاوی ژئومورفولوژی meander sinuosity point bar cut bank oxbow lake erosion deposition fluvial',
 d:{sin:72,wid:50,erode:1,ox:1,veg:55},
 par:[['sin','زاویه‌ی پیچ (°)|Bend angle (°)',10,105,1],['wid','پهنای رود|Channel width',20,90,1],['erode','فرسایش و نهشت|Erosion and deposition',0,1,1],['ox','دریاچه‌ی شاخ‌گاوی|Oxbow lake',0,1,1],['veg','پوشش گیاهی|Vegetation',0,100,1]],
 draw(p,g,L){const W=150,I0=iso(W),I=(x,y,z=0)=>{const q=I0(x,y,z);return[q[0]-28,q[1]-90]},LX=1.36,LY=1,r=rng(55),om=p.sin*PI/180,N=160;
  // sine-generated curve (Langbein and Leopold): direction = w sin(2 pi s / M)
  let P=[],x=0,y=0;const n=2.5;for(let i=0;i<=N;i++){const A=om*sin(i/N*n*PI2);P.push([x,y,A,cos(i/N*n*PI2)]);x+=cos(A);y+=sin(A)}const X=x,sinu=N/X;const k=(LX+.04)/X;P=P.map(q=>[q[0]*k-.02,q[1]*k,q[2],q[3]]);const ys=P.map(q=>q[1]),mid=(min(...ys)+max(...ys))/2;P=P.map(q=>[q[0],q[1]-mid+.47,q[2],q[3]]);
  const w=.028+p.wid*.00055,off=(d,F)=>P.map((q,i)=>{const e=typeof d==='function'?d(q,i):d;return[clamp(q[0]-sin(q[2])*e,0,LX),clamp(q[1]+cos(q[2])*e,0,LY),0]}),band=(a,b,z=0)=>[...off(a),...off(b).reverse()].map(q=>I(q[0],q[1],z));
  let s=ibox(I,0,0,-46,LX,LY,18,['#8d8697','#7f7888','#565063'])+ibox(I,0,0,-28,LX,LY,17,['#a5805a','#b08a5c','#775a3a'])+ibox(I,0,0,-11,LX,LY,11,['#93c163','#7a9a4c','#56703a'])+(()=>{let q='';for(let i=0;i<70;i++){const l=i%2,a=r(),z=-26+r()*13,e=l?I(a*LX,LY,z):I(LX,a*LY,z);q+=`M${f(e[0])} ${f(e[1])}l3 ${l?1.5:-1.5}`}return st(q,'#dcbd90',2,'opacity=".6"')})();
  for(let i=0;i<4;i++)s+=poly([I(.02,.06+i*.24),I(LX-.02,.06+i*.24),I(LX-.02,.16+i*.24),I(.02,.16+i*.24)],'fill="#9fcb70" opacity=".6"');
  // meander scars and oxbow
  if(p.ox){const c=[LX*.8,.13],A=(R,q)=>seq(PI*.1,PI*1.150,18).map(a=>[c[0]+cos(a+PI)*R*1.150,max(.02,c[1]+.03-sin(a+PI)*-R*.9)]),R1=.13,R2=.075;const a=seq(-.35,PI+.35,20).map(t=>[c[0]+cos(t)*R1,c[1]-.03+sin(t)*R1*.92]),b=seq(PI+.2,-.2,20).map(t=>[c[0]+cos(t)*R2,c[1]-.03+sin(t)*R2*.86]);const q=[...a,...b].map(e=>I(e[0],max(.01,e[1])));s+=pth(sm(q,1),'fill="#b99a68" stroke="#b99a68" stroke-width="5"')+pth(sm(q,1),`fill="${g.lin('#6fb9c9','#3f8fae')}"`)}
  // banks, point bars on the inner side of each bend, cut banks outside
  s+=poly(band(-w-.016,w+.016),'fill="#a8804f"');const cv=q=>q[3],bar=q=>max(0,abs(cv(q))-.12)*sin(om)*.075*(1+w*6);[1,-1].forEach(sg=>{s+=poly(band(q=>sg*(w*.55),q=>sg*(w+.012+(cv(q)*sg>0?bar(q):0))),'fill="#ecd59c"')});
  const wt=(q,sg)=>sg*w*(cv(q)*sg>0?1-.5*max(0,abs(cv(q))-.1)*sin(om):1);s+=poly(band(q=>wt(q,-1),q=>wt(q,1)),`fill="${g.lin('#7ccbea','#3a93c9')}"`)+poly(band(q=>wt(q,-1)*(cv(q)<0?.5:.9)*.8,q=>wt(q,1)*(cv(q)>0?.5:.9)*.8),'fill="#2f7fb8" opacity=".45"');
  let cb='';[1,-1].forEach(sg=>{let on=0;P.forEach((q,i)=>{if(cv(q)*sg<-.45&&p.sin>25){const e=I(clamp(q[0]-sin(q[2])*sg*(w+.008),0,LX),clamp(q[1]+cos(q[2])*sg*(w+.008),0,LY));cb+=(on?'L':'M')+f(e[0])+' '+f(e[1]);on=1}else on=0})});s+=st(cb,'#6b4526',5);
  // the fastest thread crosses from outer bank to outer bank
  const th=P.map((q,i)=>{const j=max(0,i-5),e=-P[j][3]*sin(om)*w*.62;return I(clamp(q[0]-sin(q[2])*e,0,LX),clamp(q[1]+cos(q[2])*e,0,LY))}).filter((q,i)=>i%4===0);s+=flow(sm(th),'#ffffff',2.6,1.3,'11 12');
  // end sections
  const last=P[N],c1=I(LX,clamp(last[1]-w,0,1)),c2=I(LX,clamp(last[1]+w,0,1));s+=pth(`M${pt([c1])}L${pt([c2])}Q${f((c1[0]+c2[0])/2+2)} ${f((c1[1]+c2[1])/2+17)} ${pt([c1])}Z`,'fill="#24699c"');
  if(p.erode&&p.sin>25)P.forEach((q,i)=>{if(i%(N/n/2)===Math.round(N/n/2)*0&&i>6&&i<N-6){const sg=cv(q)>0?-1:1,a=[q[0]-sin(q[2])*sg*(w+.02),q[1]+cos(q[2])*sg*(w+.02)],b=[a[0]-sin(q[2])*sg*.1,a[1]+cos(q[2])*sg*.1];if(b[1]>.03&&b[1]<.97)s+=arr([I(...a),I((a[0]+b[0])/2,(a[1]+b[1])/2),I(...b)],'#e0452c',5)}});
  const clear=(u,v)=>{let m=9;for(const q of P)m=min(m,hyp(q[0]-u,q[1]-v));return m};const V=[];for(let i=0;i<p.veg*1.100;i++){const u=.03+r()*(LX-.06),v=.03+r()*.94;if(clear(u,v)>w+.075&&!(p.ox&&hyp(u-LX*.8,v-.13)<.19))V.push([u,v,r()])}V.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([u,v,z])=>{const e=I(u,v);s+=z>.45?tree(e[0],e[1],17+z*8,z>.7?'#5b9c47':'#6daa4b'):pine(e[0],e[1],17)});
  return s+tx(-176,104,'S = '+sinu.toFixed(2),L.ink,20,'start')}});

def('floodplain',{n:'پهنه‌ی سیل‌گیر و سیل‌بند',en:'Floodplain and levee',g:'earth',k:'سیل دشت سیلابی دوره بازگشت سیل بند خطر شهر گمبل flood plain inundation return period levee hazard risk Gumbel',
 d:{T:'100',levee:55,town:5,warm:0,lab:1},
 par:[['T','دوره‌ی بازگشت (سال)|Return period (years)',['2','10','50','100','500']],['levee','بلندی سیل‌بند|Levee height',0,100,1],['warm','افزایش سیل با گرمایش (٪)|Flood increase with warming (%)',0,50,1],['town','ساختمان‌ها|Buildings',0,7,1],['lab','نوشته|Label',0,1,1]],
 draw(p,g,L){const r=rng(61),x0=-195,x1=165,E=[58,-46],yb=116,T=+p.T,lv=p.levee*.36,xl=-24,
  gr=x=>x<-150?6-16*ss(-150,-190,x):x<-56?6+50*Math.pow(clamp(1-abs(x+103)/47,0,1),.5):6-ss(70,165,x)*30+5*exp(-(((x-30)/60)**2)),G=x=>gr(x)-lv*clamp((22-abs(x-xl))/15,0,1);
  // Gumbel stage for the return period, then test against the levee crest
  const zT=yT=>44-(yT-0)*9.200*(1+p.warm/100),yv=T=>-Math.log(-Math.log(1-1/T)),wl=zT(yv(T)),crest=G(xl),over=wl<crest,xb=x=>x<xl?1:over,wy=x=>x<xl?wl:over?max(wl+3,wl):999,isw=x=>x<-150?gr(x)>wl:G(x)>wy(x);
  let s=sect(g,x0,x1,E,x=>isw(x)?wy(x):G(x),[[G,'#5aaed8','#26699f'],[x=>G(x)+7,'#6f8f45'],[x=>gr(x)+36,'#8f6440','#7a5434'],[yb,'#a58a6a','#8a7052']],x=>isw(x)?(x>xl?mix('#79c4e3','#b08c60',.35):'#7cc8e6'):abs(x-xl)<22&&lv>2?'#b9a06a':'#93c163',110)+grit(r,80,x0+4,x1-4,x=>gr(x)+40,yb-3,'#d2b38c',2.2,.5);
  const xs=seq(x0,x1,110);[xs.filter(x=>x<xl&&isw(x)),xs.filter(x=>x>=xl&&isw(x))].forEach(a=>{if(a.length>1)s+=ln([[a[0],wy(a[0])],[a[a.length-1],wy(a[0])]],'#e4f6fd',2.8)});
  // ordinary water level and the levels of rarer floods as a staff gauge
  s+=[[-103,.3],[-116,.7],[-92,.55]].map(([x,t])=>`<g>${drift(-10,8,2,t*2)}${ln([[x+E[0]*t,wl+E[1]*t],[x+E[0]*t+15,wl+E[1]*t]],'#ffffff',2,'opacity=".8"')}</g>`).join('');
  if(over){s+=[.1,.35,.6,.85].map(t=>flow(`M${f(xl-14+E[0]*t)} ${f(wl+E[1]*t-1)}Q${f(xl+6+E[0]*t)} ${f(crest-3+E[1]*t)} ${f(xl+30+E[0]*t)} ${f(wy(9)+4+E[1]*t)}`,'#ffffff',3,.7,'9 7')).join('')}
  const D=(x,t)=>[x+E[0]*t,G(x)+E[1]*t];[[14,.74],[50,.16],[56,.7],[92,.2],[98,.74],[130,.3],[138,.8]].slice(0,p.town).sort((a,b)=>b[1]-a[1]).forEach(([x,t],i)=>{const e=D(x,t),tall=i%3===1,bl=tall?rc(e[0],e[1]-44,24,45,g.lin('#e4eaf0','#b7c3cf'))+poly([[e[0]+24,e[1]+1],[e[0]+24,e[1]-44],[e[0]+36,e[1]-52],[e[0]+36,e[1]-8]],'fill="#8794a1"')+poly([[e[0],e[1]-44],[e[0]+24,e[1]-44],[e[0]+36,e[1]-52],[e[0]+12,e[1]-52]],'fill="#f6f9fb"')+st(`M${f(e[0]+4)} ${f(e[1]-36)}h16M${f(e[0]+4)} ${f(e[1]-26)}h16M${f(e[0]+4)} ${f(e[1]-16)}h16`,'#5f86a8',5):house(g,e[0],e[1],24,16,14);const y=over&&isw(x)?wy(x)+E[1]*t:999;if(y<e[1]-2){const w=tall?37:40;s+=`<g opacity=".22">${bl}</g><g clip-path="${g.clip('b'+i,rc(e[0]-20,-300,90,y+302,'#000000'))}">${bl}</g>`;if(e[1]-(tall?52:34)<y)s+=ln([[e[0]-4,y+3],[e[0]+25,y+3],[e[0]+w,y-4]],'#eaf8ff',2.200)}else s+=bl});
  s+=[[-176,.2],[-168,.65],[-186,.85]].map((q,i)=>tree(...D(...q),34+i*3)).join('');
  if(p.lab){const X=-190;[2,10,100,500].forEach(t=>{const y=zT(yv(t));s+=ln([[-146,y],[-64,y]],t===T?'#e0452c':'#ffffff',t===T?3:1.500,'stroke-dasharray="6 6" opacity=".95"')});s+=rc(-190,-126,132,34,mix(L.paper,L.ink,.07),8)+tx(-124,-102,'T = '+T+' yr',over?'#e0452c':L.ink,20)}
  return s}});
}
