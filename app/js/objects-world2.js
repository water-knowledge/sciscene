/* World objects, part 2: engineering, energy, physics and space. Load objects-world.js first (it provides SF.W) */
{
const {mix,lt,dk,rng,f,poly,ball,drift,fade,mol,def}=SF;
const {pt,ln,pth,st,el,rc,tx,sm,spin,run,flow,arr,glow,iso,ibox,vcyl,hcyl,mesh,pine,tree,globe}=SF.W;
const PI=Math.PI,PI2=PI*2,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const night=L=>parseInt(L.paper.slice(1,3),16)<90;
/* Visible wavelength (nm) to colour */
const WL=[[380,'#6a00a8'],[420,'#5a1fe0'],[450,'#2a4bff'],[480,'#00a2ff'],[500,'#00c48a'],[530,'#22c52a'],[565,'#b4d400'],[585,'#ffd000'],[605,'#ff9200'],[630,'#ff4a12'],[660,'#ee1c1c'],[750,'#a80c14']];
const wl=n=>{for(let i=1;i<WL.length;i++)if(n<=WL[i][0]){const a=WL[i-1],b=WL[i];return mix(a[1],b[1],clamp((n-a[0])/(b[0]-a[0]),0,1))}return'#a80c14'};
/* A pipe along a polyline */
const pipe=(p,w,c='#8d9bab')=>ln(p,dk(c,.42),w)+ln(p,c,f(w*.74))+`<g transform="translate(${f(-w*.1)} ${f(-w*.16)})">${ln(p,lt(c,.5),f(w*.24))}</g>`;
const steam=(x,y,n,s,r,c='#e9eef3',dx=6,dy=11)=>{let o='';for(let i=0;i<n;i++){const t=i/n;o+=`<circle cx="${f(x+i*dx+(r()-.5)*s*.8)}" cy="${f(y-i*dy)}" r="${f(s*(.55+t*.9))}" fill="${mix(c,'#ffffff',t*.4)}" opacity="${f(Math.max(.2,.95-t*.75))}"/>`}return o};

/* ───────── ENGINEERING ───────── */
def('dam',{n:'سد و مخزن',en:'Dam and reservoir',g:'eng',k:'آب برقابی سرریز نیروگاه توربین فشار هیدروستاتیک dam reservoir spillway penstock hydropower hydrostatic pressure',
 d:{level:80,spill:45,turb:60,press:0,scene:1},
 par:[['level','تراز مخزن|Reservoir level',10,100,1],['spill','دبی سرریز|Spillway flow',0,100,1],['turb','جریان توربین|Turbine flow',0,100,1],['press','نیمرخ فشار آب|Water pressure profile',0,1,1],['scene','دره و درختان|Valley and trees',0,1,1]],
 draw(p,g,L){const X0=-175,X1=190,yb=82,yc=-92,E=[78,-52],r=rng(5),wy=yb-16-p.level*1.5,xd=-22,xt=92;let s='';const at=(q,t)=>[q[0]+E[0]*t,q[1]+E[1]*t],o=q=>at(q,1);
  const face=y=>y<yc+26?xd+20:xd+20+(y-yc-26)*(xt-xd-20)/(yb-yc-26),Qs=p.level>=60?p.spill/100:0,Qt=wy<22?p.turb/100:0;
  if(p.scene){s+=pth(`M${X0+E[0]-8} ${yb+E[1]}V-120Q${X0+110} -176 ${xd+50} -150L${xd+E[0]+4} ${yc+E[1]-8}V${yb+E[1]}Z`,`fill="${g.lin('#8fb873','#5c8a4e')}"`)+pth(`M${xd+E[0]+4} ${yb+E[1]+12}V${yc+E[1]+4}Q170 -120 ${X1+E[0]} -72V${yb+E[1]+12}Z`,`fill="${g.lin('#7fae64','#4d7a45')}"`);
   const T=[];for(let i=0;i<24;i++){const a=i<14;T.push([a?X0+E[0]+4+r()*140:xd+E[0]+50+r()*140,a?-132+r()*24:-74+r()*52,18+r()*10])}T.sort((a,b)=>a[1]-b[1]).forEach(q=>s+=pine(...q,'#3b7d4a'))}
  s+=poly([[X0,wy],[xd,wy],o([xd,wy]),o([X0,wy])],`fill="${g.lin('#8fd2ee','#4ba6d8')}"`);for(let i=0;i<8;i++){const t=.12+i*.1,x=X0+20+r()*90;s+=ln([at([x,wy],t),at([x+18+r()*18,wy],t)],'#e8f8ff',1.5,'opacity=".7"')}
  s+=poly([[X0,wy],[xd,wy],[xd,yb],[X0,yb-14]],`fill="${g.lin('#4aa5dc','#1d5f9c')}"`);
  s+=poly([[X0,yb-14],[xd-6,yb],[xt+4,yb],[X1,yb-6],[X1,yb+50],[X0,yb+50]],`fill="${g.lin('#8d8590','#5b5562')}"`)+poly([[X1,yb-6],o([X1,yb-6]),o([X1,yb+50]),[X1,yb+50]],'fill="#443f4b"');
  let rk='';for(let i=0;i<16;i++)rk+=`M${f(X0+12+r()*(X1-X0-40))} ${f(yb+8+r()*34)}l${f(8+r()*12)} ${f(4-r()*8)}l6 7`;s+=st(rk,'#48434f',1.5);
  const ty=yb-20-Qs*5-Qt*3;s+=poly([[xt-14,ty],[X1,ty],o([X1,ty]),o([xt-14,ty])],`fill="${g.lin('#8fd2ee','#5ab0dc')}"`)+poly([[xt-14,ty],[X1,ty],[X1,yb-6],[xt+4,yb]],`fill="${g.lin('#4aa5dc','#2a75b0')}"`)+poly([[X1,ty],o([X1,ty]),o([X1,yb-6]),[X1,yb-6]],'fill="#1f5c90"');
  // downstream face with three spillway bays
  const T0=[xd+20,yc],T1=[xd+20,yc+26],T2=[face(ty+3),ty+3];s+=poly([T0,T1,o(T1),o(T0)],'fill="#c3c0ba"')+poly([T1,T2,o(T2),o(T1)],`fill="${g.lin('#b9b5ae','#8a8680')}"`);
  for(let i=1;i<5;i++){const y=yc+26+i*(ty-yc-26)/5,q=[face(y),y];s+=ln([q,o(q)],'#77736d',1,'opacity=".55"')}
  [.28,.52,.76].forEach(t=>{const w=.085;s+=poly([at(T0,t-w),at(T0,t+w),at(T1,t+w),at(T1,t-w)],'fill="#4f5b68"')+poly([at(T1,t-w),at(T1,t+w),at(T2,t+w),at(T2,t-w)],'fill="#9d9891"')+ln([at(T0,t-w-.02),at(T1,t-w-.02),at(T2,t-w-.02)],'#e3e0d9',2.4);if(Qs){const h=.025+Qs*.055,m=(q,k)=>at(q,t+k*h),tp=[T0[0],yc+10];s+=poly([m(tp,-1),m(tp,1),m(T1,1),m(T2,1),m(T2,-1),m(T1,-1)],'fill="#eef9fe"');[-.5,.4].forEach(k=>s+=flow('M'+pt([m(tp,k),m(T1,k),m(T2,k)]),'#7cc4ea',2,.6,'9 9'));const q=at(T2,t);for(let j=0;j<5;j++)s+=`<circle cx="${f(q[0]+j*6-6)}" cy="${f(q[1]+(j%2)*3)}" r="${f(3.5+Qs*5)}" fill="#ffffff" opacity=".85"/>`}});
  // dam in section
  s+=poly([[xd,yc],T0,o(T0),o([xd,yc])],'fill="#dedbd4"');let ra='';[3,18].forEach(k=>{ra+=`M${pt([[xd+k,yc-6],at([xd+k,yc-6],1)])}`;for(let i=0;i<6;i++){const q=at([xd+k,yc],i/5);ra+=`M${f(q[0])} ${f(q[1])}v-6`}});s+=st(ra,'#6c7683',1.5);
  s+=pth(`M${xd} ${yc}H${xd+20}V${yc+26}L${xt} ${yb}L${xt-14} ${yb+16}H${xd-4}V${yb}Z`,`fill="${g.lin('#dcd8cf','#aaa59c')}"`);let gr='';for(let i=0;i<70;i++){const y=yc+8+r()*160;gr+=`M${f(xd+4+r()*(face(y)-xd-9))} ${f(y)}h${f(1+r()*2.4)}`}s+=st(gr,'#8b867e',2,'opacity=".6"')+rc(xd+14,yb-24,12,15,'#54505a',5);
  // penstock and powerhouse
  const ps=[[xd-2,22],[xd+18,24],[62,56],[102,60]];s+=ln(ps,'#4d5766',15)+ln(ps,Qt?'#4fb0e4':'#7b8694',10);if(Qt)s+=flow('M'+pt(ps),'#e8f8ff',2.4,1.5-Qt,'8 10');s+=rc(xd-7,8,6,28,'#4d5766')+st(`M${xd-6} 13h4M${xd-6} 19h4M${xd-6} 25h4M${xd-6} 31h4`,'#c7d0da',1.4);
  const px=92,pw=54,py=8,pb=yb-10;s+=poly([[px,py],[px+pw,py],[px+pw+24,py-16],[px+24,py-16]],'fill="#e2694a"')+poly([[px+pw,py],[px+pw+24,py-16],[px+pw+24,pb-16],[px+pw,pb]],'fill="#a99680"')+rc(px,py,pw,pb-py,g.lin('#f3e8d6','#d3c3aa'))+rc(px+6,py+25,pw-12,pb-py-29,'#39485c',3)+rc(px+18,py+6,18,16,g.lin('#e9a24c','#b86a24',0),2)+rc(px+25,py+20,4,22,'#c9d2dc');
  s+=`<g transform="translate(${px+27} ${py+44})"><g>${[0,1,2,3,4,5].map(i=>`<path d="M0 0Q8 -4 12 2L13 -2Q9 -9 0 0Z" fill="#dfe7ee" transform="rotate(${i*60})"/>`).join('')}<circle r="4" fill="#8f9cab"/>${Qt?spin(3.2-Qt*2.4,0,0):''}</g></g>`;
  const lx=px+pw+12,mc=night(L)?'#c3cede':'#5d6877';s+=ln([[lx,py-8],[lx,-54]],mc,3)+ln([[lx-11,-46],[lx+11,-46]],mc,2.4)+ln([[lx-8,-36],[lx+8,-36]],mc,2.4)+st(`M${px+28} ${py}Q${px+40} -22 ${lx-10} -45M${lx+10} -45Q${lx+44} -36 ${X1+E[0]-6} -70`,mc,1.4);
  if(p.press){const H=yb-3-wy;for(let i=1;i<=6;i++){const y=wy+H*i/6-3,l=10+62*i/6;s+=arr([[xd-l,y],[xd-l/2,y],[xd-1,y]],'#ffd24a',3.4)}s+=ln([[xd-3,wy],[xd-73,yb-6]],'#ffd24a',2.2,'stroke-dasharray="5 5"')}
  return s+ln([[X0,wy],[xd,wy]],'#e8f8ff',2.4)}});

def('wwtp',{n:'تصفیه‌خانه‌ی فاضلاب',en:'Wastewater treatment',g:'eng',k:'فاضلاب لجن فعال هوادهی ته‌نشینی محیط زیست sewage activated sludge aeration clarifier effluent environmental',
 d:{load:75,air:70,stages:'3',ras:1},
 par:[['load','آلودگی ورودی|Influent pollution',10,100,1],['air','هوادهی|Aeration',0,100,1],['stages','مرحله‌ها|Treatment stages',['1:ته‌نشینی اولیه|Primary','2:تا زیستی|Up to biological','3:تا گندزدایی|Up to disinfection']],['ras','برگشت لجن|Sludge return',0,1,1]],
 draw(p,g){const W=130,I0=iso(W),I=(x,y,z)=>{const q=I0(x,y,z);return[q[0]-97,q[1]-92]},r=rng(33),n=+p.stages;let s=ibox(I,-.06,-.02,-20,2.22,.84,12,['#8a5f3a','#94683f','#65442b'])+ibox(I,-.06,-.02,-8,2.22,.84,8,['#9ac56f','#6f9a4c','#4f7538']);
  // pollution left after each unit
  const c0=p.load/100,c1=c0*.68,ae=p.air/100*(p.ras?1:.55),c2=c1*(1-.88*ae),c3=c2*.75,c4=c3*.4,col=c=>mix('#5bbfe6','#6d5433',clamp(c,0,1)*.95);
  s+=poly([I(0,.05,0),I(2.1,.05,0),I(2.1,.67,0),I(0,.67,0)],'fill="#cdd1d6"');
  const P=(a,c,on=1)=>{const q=a.map(k=>I(...k));return pipe(q,9,'#a9b4c0')+(on?flow('M'+pt(q),lt(c,.35),2.6,1.1,'7 9'):'')};
  // round clarifier with rotating scraper bridge
  const tank=(x,y,R,H,c,on,nm)=>{const q=I(x,y,0),rx=R*W*1.414,ry=rx/2,t=q[1]-H;let o=el(q[0]+8,q[1]+5,rx*1.05,ry*1.05,'#2b3340','opacity=".25"')+vcyl(g,q[0],q[1],rx,ry,H,'#c9ced6','#eef1f4')+el(q[0],t,rx*.9,ry*.9,'#7f8894');
   o+=`<g clip-path="${g.clip(nm,`<ellipse cx="${f(q[0])}" cy="${f(t)}" rx="${f(rx*.9)}" ry="${f(ry*.9)}"/>`)}">${el(q[0],t+5,rx*.9,ry*.9,on?g.lin(lt(c,.22),dk(c,.12)):'#9aa2ad')}${on?el(q[0]-rx*.2,t+1,rx*.45,ry*.3,'#ffffff','opacity=".25"')+el(q[0],t+5,rx*.72,ry*.72,'none',`stroke="${lt(c,.4)}" stroke-width="1.6" opacity=".7"`):''}</g>`;
   return o+`<g transform="translate(${f(q[0])} ${f(t+1)}) scale(1 .5)"><g><path d="M0 -4H${f(rx*.93)}V4H0Z" fill="#f0b63a"/><path d="M0 4H${f(rx*.93)}V9H0Z" fill="#a87718"/>${on?spin(16,0,0,20):''}</g></g>`+vcyl(g,q[0],t+6,6,3,12,'#7d8996')};
  s+=P([[-.3,.36,7],[-.02,.36,7]],col(c0))+tank(.27,.36,.24,20,col((c0+c1)/2),1,'k1')+P([[.53,.36,7],[.66,.36,7]],col(c1),n>1);
  const ax=.68,ay=.08,aw=.62,ad=.56,H=20,m=.022,cc=n>1?mix(col((c1+c2)/2),'#8a6a3e',.25):'#9aa2ad';s+=ibox(I,ax,ay,0,aw,ad,H,['#eef1f4','#c3c9d1','#929ba7'])+poly([I(ax+m,ay+m,H),I(ax+aw-m,ay+m,H),I(ax+aw-m,ay+ad-m,H),I(ax+m,ay+ad-m,H)],'fill="#7f8894"')+poly([I(ax+m,ay+m,H-4),I(ax+aw-m,ay+m,H-4),I(ax+aw-m,ay+ad-m,H),I(ax+m,ay+ad-m,H)],`fill="${cc}"`);
  if(n>1){let b='',b2='';for(let i=0;i<p.air*1.1;i++){const q=I(ax+.05+r()*(aw-.1),ay+.05+r()*(ad-.1),H-2),k=1.4+r()*2.6,t=`M${f(q[0]-k)} ${f(q[1])}a${f(k)} ${f(k*.7)} 0 1 0 ${f(2*k)} 0a${f(k)} ${f(k*.7)} 0 1 0 ${f(-2*k)} 0`;i%2?b+=t:b2+=t}s+=pth(b,'fill="#ffffff" opacity=".55"')+pth(b2,'fill="none" stroke="#ffffff" stroke-width="1" opacity=".9"');if(p.air)for(let i=0;i<9;i++){const q=I(ax+.08+r()*(aw-.16),ay+.08+r()*(ad-.16),H),t=r()*1.8;s+=`<g>${drift(0,-16,1.8,t)}<g>${fade(1.8,t)}<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.4" fill="#ffffff"/></g></g>`}}
  [.33,.66].forEach(t=>{const x=ax+aw*t;s+=poly([I(x-.014,ay,H+1),I(x+.014,ay,H+1),I(x+.014,ay+ad,H+1),I(x-.014,ay+ad,H+1)],'fill="#f4f6f8"')+ln([I(x+.014,ay+ad,H+1),I(x+.014,ay,H+1)],'#8b949f',1.4)});
  s+=P([[1.31,.36,7],[1.42,.36,7]],col(c2),n>1)+tank(1.66,.36,.22,20,col(c3),n>1,'k2');
  if(p.ras&&n>1){const q=[[1.66,.62,3],[1.66,.74,3],[1,.74,3],[1,.65,3]].map(k=>I(...k));s+=pipe(q,7,'#a87a48')+flow('M'+pt(q),'#f0d9a8',2.2,1.4,'5 9')}
  s+=ibox(I,1.95,.2,0,.13,.32,22,['#eef1f4','#c3c9d1','#929ba7']);if(n>2)for(let i=0;i<4;i++){const q=I(1.955,.25+i*.07,22),e=I(2.075,.25+i*.07,22);s+=ln([q,e],'#8f6bff',5,'opacity=".45"')+ln([q,e],'#efe6ff',2)}else s+=poly([I(1.965,.22,22),I(2.065,.22,22),I(2.065,.5,22),I(1.965,.5,22)],'fill="#9aa2ad"');
  const out=n>2?c4:n>1?c3:c1,q=I(2.34,.36,0);s+=P([[2.08,.36,7],[2.32,.36,7]],col(out))+el(q[0]+4,q[1]+19,24,10,g.lin(lt(col(out),.25),dk(col(out),.1)))+st(`M${f(q[0]-7)} ${f(q[1]-6)}q10 4 9 22`,col(out),7)+st(`M${f(q[0]-7)} ${f(q[1]-7)}q10 4 9 21`,lt(col(out),.5),2);
  return s}});

def('romembrane',{n:'غشای اسمز معکوس',en:'Reverse-osmosis membrane',g:'eng',k:'نمک زدایی آب شیرین کن شوری فشار اسمزی یون desalination RO membrane osmotic pressure salt ions water permeate',
 d:{press:62,salt:45,pore:22,pores:6,foul:0},
 par:[['press','فشار اعمالی|Applied pressure',0,100,1],['salt','شوری خوراک|Feed salinity',5,100,1],['pore','اندازه‌ی منفذ|Pore size',10,100,1],['pores','شمار منفذ|Pores',3,9,1],['foul','گرفتگی|Fouling',0,100,1]],
 draw(p,g,L){const H=214,y0=-H/2,xa=-24,xb=40,X=172,E=[34,-24],r=rng(12),J=(p.press-p.salt*.75)/100*(1-p.foul*.0085),pw=4+p.pore*.13,leak=clamp((p.pore-48)/52,0,1);let s='';const o=(x,y)=>[x+E[0],y+E[1]];
  s+=poly([[-X,y0],[X,y0],o(X,y0),o(-X,y0)],'fill="#d5edf7"')+poly([[X,y0],o(X,y0),o(X,-y0),[X,-y0]],`fill="${g.lin('#7cc4e6','#4a97c4')}"`);
  const Cf=mix('#a8dcef','#3f86ad',p.salt*.008),Cp=mix('#c9eefa','#8fcbe2',leak*.8);s+=rc(-X,y0,X+xa,H,g.lin(lt(Cf,.2),Cf))+rc(xb,y0,X-xb,H,g.lin(lt(Cp,.4),Cp));
  // membrane: thin dense skin, porous support, backing fabric
  s+=poly([[xa,y0],[xb,y0],o(xb,y0),o(xa,y0)],'fill="#f3e3bf"')+poly([[xa,y0],[xa+9,y0],o(xa+9,y0),o(xa,y0)],`fill="${lt(L.a,.3)}"`)+rc(xa,y0,9,H,g.lin(L.a,dk(L.a,.25)))+rc(xa+9,y0,xb-xa-17,H,g.lin('#ecd5a4','#cda766'))+rc(xb-8,y0,8,H,g.lin('#d9dee4','#a3adb9'));
  let v='';for(let i=0;i<70;i++){const x=xa+13+r()*(xb-xa-26),y=y0+6+r()*(H-12),q=1.2+r()*2.4*(x-xa)/40;v+=`M${f(x-q)} ${f(y)}a${f(q)} ${f(q*1.5)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q*1.5)} 0 1 0 ${f(-2*q)} 0`}s+=pth(v,'fill="#a97f42" opacity=".6"');let w='';for(let i=0;i<33;i++)w+=`M${xb-7.5} ${f(y0+3+i*6.3)}l7 3`;s+=st(w,'#7c8896',1.1);
  const Y=Array.from({length:p.pores},(_,i)=>y0+H*(i+.5)/p.pores);
  Y.forEach(y=>s+=pth(`M${xa-1} ${f(y-pw/2)}H${xa+9}C${xa+20} ${f(y-pw*.9)} ${xb-22} ${f(y-pw*1.05)} ${xb+1} ${f(y-pw*1.1)}V${f(y+pw*1.1)}C${xb-22} ${f(y+pw*1.05)} ${xa+20} ${f(y+pw*.9)} ${xa+9} ${f(y+pw/2)}H${xa-1}Z`,`fill="${g.lin('#5fb6e0','#bfe8f7',0)}"`));
  for(let i=0;i<p.foul*.55;i++)s+=el(xa-3-r()*p.foul*.09,y0+8+r()*(H-16),3+r()*4,3.5+r()*4,['#8f9a4a','#a5843f','#6f7f3f'][i%3],'opacity=".92"');
  const wm=(x,y,k)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r()*180)})">${mol(g,'H₂O',0,0,k)}</g>`;for(let i=0;i<13;i++)s+=wm(-X+48+r()*(X+xa-70),y0+14+r()*(H-28),.5);for(let i=0;i<9+Math.max(0,J)*12;i++)s+=wm(xb+18+r()*(X-xb-32),y0+14+r()*(H-28),.5);
  // ions crowd at the skin (concentration polarisation)
  const ion=(x,y,k)=>ball(g,x,y,k?8:9.5,k?'#a05fd0':'#3fae5a')+(k?st(`M${f(x-4)} ${f(y)}h8M${f(x)} ${f(y-4)}v8`,'#ffffff',2):st(`M${f(x-4)} ${f(y)}h8`,'#ffffff',2)),n=Math.round(4+p.salt*.34),A=[];
  for(let t=0;t<n*30&&A.length<n;t++){const u=r(),x=xa-14-(1-Math.pow(u,.75*(1-Math.max(0,J)*.5)))*(X+xa-62),y=y0+13+r()*(H-26);if(A.every(q=>Math.hypot(q[0]-x,q[1]-y)>17.5))A.push([x,y])}A.forEach((q,i)=>s+=ion(q[0],q[1],i%2));
  for(let i=0;i<Math.round(n*leak*.5);i++)s+=ion(xb+22+r()*(X-xb-40),y0+16+r()*(H-32),i%2);
  // water crosses in the direction of the net driving pressure
  if(Math.abs(J)>.02)Y.forEach((y,i)=>{const N=1+Math.round(Math.min(2,Math.abs(J)*5)),T=clamp(2.2/Math.sqrt(Math.abs(J)+.05),2.2,8),d=J>0?`M${xa-34} ${f(y+(i%2?9:-9))}Q${xa-14} ${f(y)} ${xa} ${f(y)}H${xb}Q${xb+20} ${f(y)} ${xb+46} ${f(y+(i%2?-8:8))}`:`M${xb+46} ${f(y)}H${xa}L${xa-34} ${f(y)}`;for(let k=0;k<N;k++)s+=run(d,T,(k/N*T+i*.8+.6)%T,mol(g,'H₂O',0,0,Math.min(.62,.3+pw*.028)))});
  const px=-X+4+p.press*.16;s+=rc(-X-40,-9,px+X+44,18,g.tube('#b9c3ce'))+rc(px,y0+1,13,H-2,g.lin('#dfe5eb','#7f8b99',0),2)+st(`M${f(px+3)} ${y0+8}h7M${f(px+3)} ${-y0-8}h7`,'#4d5766',3)+arr([[-X-58-p.press*.3,0],[-X-50,0],[-X-26,0]],L.b,5+p.press*.13);
  if(Math.abs(J)>.02){const k=J>0?1:-1,a=X-58,l=30+Math.abs(J)*55;s+=arr([[a-k*l/2,-y0+20],[a,-y0+20],[a+k*l/2,-y0+20]],'#2f8fd0',5+Math.abs(J)*9)}
  return s+st(`M${-X} ${y0}V${-y0}H${X}V${y0}ZL${-X+E[0]} ${y0+E[1]}H${X+E[0]}V${-y0+E[1]}L${X} ${-y0}M${X} ${y0}L${X+E[0]} ${y0+E[1]}`,night(L)?'#ffffff':'#8fbfd6',2.2)}});

def('pipenet',{n:'شبکه‌ی آب‌رسانی و پمپ',en:'Pipe network with pump',g:'eng',k:'لوله پمپ مخزن هوایی خط انرژی هیدرولیک شبکه توزیع آب water distribution pump tower head loss hydraulic grade line',
 d:{pump:65,valve:80,use:55,leak:0,hgl:1},
 par:[['pump','توان پمپ|Pump head',10,100,1],['valve','باز بودن شیر|Valve opening',0,100,1],['use','مصرف|Demand',0,100,1],['leak','نشت|Leak',0,100,1],['hgl','خط تراز هیدرولیکی|Hydraulic grade line',0,1,1]],
 draw(p,g,L){const k=p.valve/100,Q=k<.02?0:Math.sqrt(p.pump/100)*(.25+.75*k)*(.35+.4*p.use/100+.35*p.leak/100),yP=62,ym=yP-34,xt=150,ty=-88,W=13;let s='';
  s+=pth(`M-190 ${yP+22}Q-60 ${yP+16} 20 ${yP+20}T200 ${yP+10}V${yP+70}H-190Z`,`fill="${g.lin('#9a7046','#6b4629')}"`)+pth(`M-190 ${yP+22}Q-60 ${yP+16} 20 ${yP+20}T200 ${yP+10}V${yP+50}Q80 ${yP+56} 20 ${yP+58}T-190 ${yP+56}Z`,`fill="${g.lin('#93c468','#6d9d4c')}"`);
  const lv=56-p.use*.1;s+=vcyl(g,-152,yP+20,34,11,88,'#b9c6d2')+rc(-160,yP-58,14,70,'#5d6b7a',4)+rc(-157,yP+9-lv,8,lv,g.lin('#8fd3f2','#3f97d6'),2);
  s+=ln([[xt-24,ty+30],[xt-32,yP+14]],'#8693a1',5)+ln([[xt+24,ty+30],[xt+32,yP+14]],'#6c7886',5)+st(`M${xt-27} ${ty+62}L${xt+30} ${ty+104}M${xt+27} ${ty+62}L${xt-30} ${ty+104}M${xt-29} ${ty+104}H${xt+29}`,'#9aa6b3',2.6);
  const pp=(q,v)=>pipe(q,W,'#8fa0b2')+(v>.02?flow('M'+pt(q),'#8fdcff',4,clamp(.5/v,.35,4),'9 11'):'');
  // houses hang on the lower loop
  [[-4,0],[40,1],[84,2]].forEach(([x,c])=>{const y=yP+30-c*2;s+=ln([[x,yP+4],[x,y]],'#8fa0b2',5)+rc(x-14,y,28,19,g.lin('#f6ead6','#d8c6a9'))+poly([[x-18,y+1],[x,y-13],[x+18,y+1]],`fill="${['#b8432c','#c8553a','#d26a44'][c]}"`)+rc(x-9,y+5,7,7,p.use>8?'#7fcdf0':'#9aa2ad')+rc(x+3,y+5,7,14,'#7a4a33')});
  s+=pp([[-4,ym],[-4,yP+2],[84,yP+2],[84,ym]],Q*.55)+pp([[xt,ym],[xt,ty+30]],Q*.4)+pp([[-120,yP],[-84,yP]],Q)+pp([[-52,yP-18],[-52,ym],[xt,ym]],Q);
  const fl=(x,y,v)=>v?rc(x-3,y-10,6,20,g.lin('#d5dce4','#6c7886',0),1.5):rc(x-10,y-3,20,6,g.lin('#d5dce4','#6c7886'),1.5);s+=fl(-114,yP,1)+fl(-90,yP,1)+fl(-52,yP-24,0)+fl(-18,ym,1)+fl(10,ym,1)+fl(70,ym,1)+fl(98,ym,1)+fl(xt,yP-50,0)+fl(20,yP+2,1)+fl(62,yP+2,1);
  s+=rc(-90,yP+16,72,8,'#4d5766',2)+hcyl(g,-44,yP,34,14,'#e08a3c',5,'#b8601f')+st(`M-38 ${yP-8}h26M-38 ${yP-2}h26M-38 ${yP+4}h26M-38 ${yP+9}h26`,'#a3561c',1.6)+pth(`M-66 ${yP+22}a22 22 0 1 1 8 -41v-3h12v22a22 22 0 0 1 -20 22Z`,`fill="${g.sph('#3f86c6')}"`)+`<circle cx="-66" cy="${yP}" r="13" fill="#17324c"/><g transform="translate(-66 ${yP})"><g>${[0,1,2,3,4,5].map(i=>`<path d="M0 0Q7 -2 9 6L12 4Q9 -6 0 0Z" fill="#dff1fb" transform="rotate(${i*60})"/>`).join('')}${Q?spin(2.4-p.pump*.018,0,0,0,1):''}</g></g>`;
  s+=`<g transform="translate(32 ${ym})"><path d="M-14 -11L14 11V-11L-14 11Z" fill="${g.lin('#e2604a','#9c2f22')}"/><path d="M0 0V-20" stroke="#6c7886" stroke-width="4"/><g transform="translate(0 -22) scale(1 .4)"><circle r="13" fill="none" stroke="#c23f2c" stroke-width="5"/><path d="M-13 0H13M0 -13V13" stroke="#c23f2c" stroke-width="3" transform="rotate(${f(p.valve*3.6)})"/></g></g>`;
  const hd=p.pump/100*(.3+.7*k);s+=ln([[-24,ym-6],[-24,ym-20]],'#6c7886',4)+`<circle cx="-24" cy="${ym-34}" r="17" fill="#6c7886"/><circle cx="-24" cy="${ym-34}" r="14" fill="#ffffff"/>`+st(`M-34 ${ym-30}A10.5 10.5 0 1 1 -14 ${ym-30}`,'#c9d2dc',3)+`<path d="M-25.4 ${ym-34}L-24 ${ym-45}L-22.6 ${ym-34}Z" fill="#d8402f" transform="rotate(${f(-110+hd*220)} -24 ${ym-34})"/><circle cx="-24" cy="${ym-34}" r="2.4" fill="#2c3340"/>`;
  const tl=clamp(.25+hd*.7,0,1);s+=pth(`M${xt-36} ${ty-14}H${xt+36}V${ty+10}Q${xt+34} ${ty+34} ${xt} ${ty+36}Q${xt-34} ${ty+34} ${xt-36} ${ty+10}Z`,`fill="${g.lin('#dfe7ee','#7f8fa0',0)}"`)+pth(`M${xt-40} ${ty-14}L${xt} ${ty-38}L${xt+40} ${ty-14}Q${xt} ${ty-6} ${xt-40} ${ty-14}Z`,`fill="${g.lin('#4f93cc','#2a5f92',0)}"`)+rc(xt-7,ty-6,14,34,'#4d5b69',4)+rc(xt-4,ty+25-28*tl,8,28*tl,g.lin('#a6e0f7','#3f97d6'),2);
  if(p.leak){const n=3+Math.round(p.leak*.06);for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2,h=20+p.leak*.34;s+=flow(`M58 ${ym-7}Q${f(58+a*14)} ${f(ym-7-h)} ${f(58+a*(18+p.leak*.2))} ${f(ym-2)}`,'#4fb0ec',2.6,.6,'4 6')}s+=st(`M54 ${ym-4}l4 5l-2 4`,'#1c2430',2.4)}
  // grade line: rises at the pump, falls with the square of the flow, drops at the valve
  if(p.hgl){const Hs=yP-46,Hp=Hs-26-p.pump*.92,f1=Q*Q*30,fv=(1-k)*(1-k)*46+4,a=[[-186,Hs],[-86,Hs+3],[-52,Hp],[22,Hp+f1*.5],[40,Hp+f1*.5+fv],[xt-42,Math.min(Hp+f1*1.2+fv+4,Hs)]];s+=ln(a,L.b,3.4,'stroke-dasharray="9 6"');a.slice(2).forEach(q=>s+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="${L.b}"/>`)}
  return s}});

def('bridge',{n:'پل',en:'Bridge',g:'eng',k:'سازه عمران پل معلق کابلی قوسی خرپا بار کشش فشار bridge suspension cable-stayed arch truss structure load tension compression',
 d:{kind:'suspension',load:45,tower:62,force:0,water:1},
 par:[['kind','نوع پل|Bridge type',['suspension:معلق|Suspension','cable:کابلی|Cable-stayed','arch:قوسی|Arch','truss:خرپایی|Truss']],['load','بار روی عرشه|Traffic load',0,100,1],['tower','بلندی برج یا قوس|Tower or arch height',25,100,1],['force','رنگ نیروها|Show forces',0,1,1],['water','رودخانه|River',0,1,1]],
 draw(p,g,L){const X=205,yd=30,yb=96,T=p.kind,H=40+p.tower*.95,Xt=108,dx=15,dy=-11,ten=p.force?L.d:null,com=p.force?L.b:null,sg=p.load*(T==='truss'||T==='arch'?.045:.11),half=T==='truss'?170:T==='arch'?150:Xt,tb='#c4683f';let s='';
  const Dk=x=>yd+sg*Math.pow(Math.max(0,cos(clamp(x/half,-1,1)*PI/2)),1.3),SH=o=>o?[dx,dy]:[0,0];
  if(p.water)s+=pth(`M${-X} ${yb-6}Q${-X+60} ${yb-24} ${-X+94} ${yb+4}H${X-94}Q${X-60} ${yb-24} ${X} ${yb-6}V${yb+34}H${-X}Z`,`fill="${g.lin('#4aa5dc','#2a6fa8')}"`)+pth(`M${-X} ${yd+8}Q${-X+44} ${yd+8} ${-X+58} ${yb-14}Q${-X+80} ${yb+6} ${-X+98} ${yb+12}L${-X+60} ${yb+34}H${-X}Z`,`fill="${g.lin('#86b45c','#6b4e34')}"`)+pth(`M${X+dx} ${yd+4}H${X-10}Q${X-44} ${yd+8} ${X-58} ${yb-14}Q${X-80} ${yb+6} ${X-98} ${yb+12}L${X-60} ${yb+34}H${X+dx}Z`,`fill="${g.lin('#7aa853','#5b4029')}"`)+[0,1,2,3,4].map(i=>st(`M${-86+i*38} ${yb+14+i%2*9}q8 -4 16 0t16 0`,'#bfe6f7',2,'opacity=".8"')).join('');
  const deck=()=>{const a=[],b=[];for(let x=-X;x<=X;x+=10){a.push([x,Dk(x)]);b.push([x+dx,Dk(x)+dy])}return poly([...a,...b.reverse()],'fill="#676c78"')+ln(a.map(q=>[q[0]+dx/2,q[1]+dy/2]),'#f4d27a',1.6,'stroke-dasharray="8 7"')+poly([...a,...a.map(q=>[q[0],q[1]+9]).reverse()],`fill="${g.lin('#c9d0d9','#7d8794')}"`)+ln(a,'#f1f4f7',2)};
  const cars=()=>{let o='';const n=Math.round(p.load*.085),cc=['#d9472f','#3a78c2','#f0b63a','#f4f4f4','#4f9a5a'];for(let i=0;i<n;i++){const x=(i-(n-1)/2)*300/Math.max(6,n)+4,y=Dk(x)-3,tr=i%3===1;o+=tr?rc(x-17,y-17,24,14,g.lin('#f3f5f8','#b9c3ce'),1.5)+rc(x+8,y-13,9,10,cc[i%5],2)+rc(x+11,y-11,5,4,'#bfe0f0'):rc(x-11,y-8,22,6,cc[i%5],2.5)+pth(`M${f(x-7)} ${f(y-8)}l3 -5h8l4 5z`,'fill="#bfe0f0"');[tr?-11:-6,tr?11:6].forEach(k=>o+=el(x+k,y-2,2.8,2.8,'#23242b'))}return o};
  const pier=(x,t)=>poly([[x-14,yb+18],[x-10,t],[x+10,t],[x+14,yb+18]],`fill="${g.lin('#d3cfc7','#8f8a82')}"`);
  if(T==='suspension'||T==='cable'){
   const tw=(x,o)=>{const q=SH(o),c=com||tb,c2=o?dk(c,.32):c;return pth(`M${x-7+q[0]} ${yb+16+q[1]}L${x-4.5+q[0]} ${f(yd-H+q[1])}h9L${x+7+q[0]} ${yb+16+q[1]}Z`,`fill="${g.lin(lt(c2,.28),dk(c2,.28),0)}"`)};
   const cab=o=>{const q=SH(o),c=ten||'#aab4c0',c2=o?dk(c,.22):c;let e='',d='';if(T==='suspension'){const top=yd-H+3,Y=x=>{const t=(x/Xt)**2;return Math.abs(x)<=Xt?top+(yd-13-top)*(1-t)+sg*(1-t):top+(yd-2-top)*(Math.abs(x)-Xt)/(X-6-Xt)};const P=[];for(let x=-X+6;x<=X-6;x+=6)P.push([x+q[0],Y(x)+q[1]]);for(let x=-X+22;x<X-14;x+=14)if(Math.abs(Math.abs(x)-Xt)>7&&Y(x)<Dk(x)-4)d+=`M${f(x+q[0])} ${f(Y(x)+q[1])}V${f(Dk(x)+q[1])}`;e=st(d,c2,1.5)+ln(P,ten?c2:dk(c2,.25),4.2)}else{[-1,1].forEach(k=>{for(let i=1;i<=7;i++){const y=yd-H+3+(7-i)*H*.05;[-1,1].forEach(m=>{const x=k*Xt+m*i*13.2;d+=`M${f(k*Xt+q[0])} ${f(y+q[1])}L${f(x+q[0])} ${f(Dk(x)+q[1])}`})}});e=st(d,c2,ten?2.4:1.9)}return e};
   s+=tw(-Xt,1)+tw(Xt,1)+cab(1)+deck()+cars();[-1,1].forEach(k=>{const x=k*Xt,c=com||tb;[.55,1].forEach(m=>s+=poly([[x-6+(m===1?1:0),yd-H*m],[x+5,yd-H*m],[x+5+dx,yd-H*m+dy],[x-6+dx,yd-H*m+dy]],`fill="${lt(c,.3)}"`));s+=tw(x,0)+rc(x-13,yb+4,26,16,g.lin('#d3cfc7','#8f8a82'),2)});s+=cab(0)}
  if(T==='arch'){const hA=H*.95+yb-yd-12,A=x=>yb-2-hA*(1-(x/150)**2)+sg*.5,ar=o=>{const q=SH(o),c=com||(o?dk(tb,.3):tb),P=[];for(let x=-150;x<=150;x+=6)P.push([x+q[0],A(x)+q[1]]);let d='',e='';for(let x=-135;x<=135;x+=15){if(A(x)<Dk(x)-6)d+=`M${x+q[0]} ${f(A(x)+q[1])}V${f(Dk(x)+q[1])}`;if(A(x)>Dk(x)+14)e+=`M${x+q[0]} ${f(A(x)+q[1])}V${f(Dk(x)+9+q[1])}`}return st(d,ten||'#9aa6b3',2.2)+st(e,com||(o?dk(tb,.35):dk(tb,.12)),4)+ln(P,dk(c,.25),12)+ln(P,c,8)+`<g transform="translate(-1 -2)">${ln(P,lt(c,.35),2.4)}</g>`};s+=pier(-150+dx,yb-14)+pier(150+dx,yb-14)+ar(1)+deck()+cars()+ar(0)+pier(-150,yb-6)+pier(150,yb-6)}
  if(T==='truss'){const n=10,x0=-170,w=34,h=22+p.tower*.42,B=i=>[x0+i*w,Dk(x0+i*w)+4],U=i=>[x0+i*w,Dk(x0+i*w)-h],tr=o=>{const q=SH(o),sh=a=>[a[0]+q[0],a[1]+q[1]],c0=o?dk('#4f86b8',.3):'#4f86b8',m=(a,b,k,wd)=>{const c=p.force?(k>0?L.d:L.b):c0;return ln([sh(a),sh(b)],dk(c,.28),wd+2)+ln([sh(a),sh(b)],lt(c,.1),wd)};let e='';
     // simply supported Pratt truss under gravity: bottom chord and diagonals in tension, top chord and posts in compression
     for(let i=0;i<n;i++)e+=m(B(i),B(i+1),1,5);for(let i=1;i<n-1;i++)e+=m(U(i),U(i+1),-1,5.5);e+=m(B(0),U(1),-1,5.5)+m(B(n),U(n-1),-1,5.5);for(let i=1;i<n;i++)e+=m(B(i),U(i),i===1||i===n-1?1:-1,3);for(let i=1;i<n-1;i++)e+=i<n/2?m(U(i),B(i+1),1,3.6):m(U(i+1),B(i),1,3.6);
     for(let i=0;i<=n;i++){const b=sh(B(i)),u=sh(U(i)),c=o?'#9aa6b3':'#eef1f4';e+=el(b[0],b[1],3.6,3.6,c);if(i&&i<n)e+=el(u[0],u[1],3.6,3.6,c)}return e};
   s+=pier(-170+dx,yd+8)+pier(170+dx,yd+8)+tr(1);for(let i=1;i<n;i++){const u=U(i);s+=ln([u,[u[0]+dx,u[1]+dy]],'#7f96ad',2.6)}s+=deck()+cars()+pier(-170,yd+14)+pier(170,yd+14)+tr(0)}
  return s}});

/* Involute spur gear outline, module m, z teeth, pressure angle 20° */
const gearD=(z,m)=>{const al=PI/9,inv=a=>Math.tan(a)-a,R=z*m/2,rb=R*cos(al),ra=R+.92*m,rf=R-1.15*m,h0=PI/(2*z)*.955,ha=q=>h0+inv(al)-inv(Math.acos(Math.min(1,rb/q))),rs=Math.max(rb,rf);let d='';for(let i=0;i<z;i++){const c=i*PI2/z,q=[[rf,-ha(rs)-.3*m/rf]];for(let k=0;k<=4;k++){const u=rs+(ra-rs)*k/4;q.push([u,-ha(u)])}for(let k=4;k>=0;k--){const u=rs+(ra-rs)*k/4;q.push([u,ha(u)])}q.push([rf,ha(rs)+.3*m/rf]);q.forEach(([u,a],k)=>d+=(i||k?'L':'M')+f(cos(c+a)*u)+' '+f(sin(c+a)*u))}return d+'Z'};
def('gears',{n:'چرخ‌دنده‌های درگیر',en:'Gear train',g:'eng',k:'مکانیک دنده گشتاور نسبت دور ماشین gear involute mesh ratio torque machine transmission',
 d:{z1:14,z2:28,z3:18,speed:45,ang:-24,lab:0},
 par:[['z1','دندانه‌ی محرک|Driver teeth',9,30,1],['z2','دندانه‌ی میانی|Middle teeth',9,40,1],['z3','دندانه‌ی خروجی|Output teeth',9,40,1],['speed','سرعت محرک|Driver speed',0,100,1],['ang','زاویه‌ی چیدمان|Layout angle',-60,60,1],['lab','نوشتن دور نسبی|Show speed ratio',0,1,1]],
 draw(p,g,L){const Z=[p.z1,p.z2,p.z3],m=Math.min(9,300/(Z[0]+Z[1]+Z[2]+2)),B=[p.ang*PI/180,-p.ang*PI/180*.8],C=[[0,0]],F=[.1];
  // place each gear at the pitch distance and phase it so a tooth meets a gap
  for(let i=1;i<3;i++){const b=B[i-1],d=m*(Z[i-1]+Z[i])/2,c=C[i-1],u=(b-F[i-1])/(PI2/Z[i-1]);C.push([c[0]+cos(b)*d,c[1]+sin(b)*d]);F.push(b+PI-(.5-u)*PI2/Z[i])}
  const E=(j,k)=>Math[k>0?'max':'min'](...C.map((c,i)=>c[j]+k*Z[i]*m/2)),ox=-(E(0,-1)+E(0,1))/2,oy=-(E(1,-1)+E(1,1))/2,yl=E(1,1)+oy,col=[L.b,'#a9b5c2',L.a],T0=p.speed?22-p.speed*.2:0,t=4+m*.9;let s='';
  C.forEach((c,i)=>{const z=Z[i],rf=z*m/2-1.25*m,k=col[i],d=gearD(z,m),x=c[0]+ox,y=c[1]+oy,a=((F[i]*180/PI)%360+360)%360,T=T0*z/Z[0],G=b=>`<g transform="rotate(${a.toFixed(2)})">${b}${T?`<animateTransform attributeName="transform" type="rotate" from="${a.toFixed(2)}" to="${(a+(i%2?-360:360)).toFixed(2)}" dur="${T.toFixed(3)}s" begin="-0s" repeatCount="indefinite"/>`:''}</g>`;
   const hr=Math.max(5,rf*.2),n=z>30?6:5,rim=rf*.8,hub=Math.max(hr*1.75,rf*.36);let hl='';if(rf>34)for(let j=0;j<n;j++){const a0=(j+.14)*PI2/n,a1=(j+.86)*PI2/n,e=.1,h=hub*1.15;hl+=`M${f(cos(a0)*rim)} ${f(sin(a0)*rim)}A${f(rim)} ${f(rim)} 0 0 1 ${f(cos(a1)*rim)} ${f(sin(a1)*rim)}L${f(cos(a1-e)*h)} ${f(sin(a1-e)*h)}A${f(h)} ${f(h)} 0 0 0 ${f(cos(a0+e)*h)} ${f(sin(a0+e)*h)}Z`}
   [[1,.52],[.5,.4]].forEach(([q,v])=>s+=`<g transform="translate(${f(x+t*q*.9)} ${f(y+t*q)})">${G(pth(d+hl,`fill="${dk(k,v)}" fill-rule="evenodd"`))}</g>`);
   s+=`<g transform="translate(${f(x)} ${f(y)})">${G(pth(d+hl,`fill="${k}" fill-rule="evenodd" stroke="${lt(k,.4)}" stroke-width="1.2" stroke-linejoin="round"`))}`;
   // the light does not turn with the gear
   s+=`<circle r="${f(rf*.93)}" fill="none" stroke="${g.lin(lt(k,.55),dk(k,.25))}" stroke-width="${f(rf*.07)}"/>`+(hl?`<circle r="${f(rim+1)}" fill="none" stroke="${g.lin(dk(k,.35),lt(k,.35))}" stroke-width="2.4"/>`:'')+`<circle r="${f(hub)}" fill="${g.lin(lt(k,.4),dk(k,.3))}"/><circle r="${f(hub*.82)}" fill="${g.lin(dk(k,.05),lt(k,.2))}"/><circle r="${f(hr)}" fill="${g.sph('#dfe4ea')}"/>`+G(`<path d="M${f(hr*.75)} ${f(-hr*.3)}H${f(hr*1.45)}V${f(hr*.3)}H${f(hr*.75)}Z" fill="#3a4250"/>`)+'</g>';
   if(p.lab)s+=tx(x,yl+m*2+28+(C.some((q,j)=>j<i&&Math.abs(q[0]-c[0])<66)?26:0),'×'+(Z[0]/z).toFixed(2),L.ink,20)});return s}});

def('frame',{n:'اسکلت ساختمان',en:'Building frame',g:'eng',k:'سازه زلزله مهاربند ستون تیر دال عمران structural frame earthquake bracing column beam slab sway storey',
 d:{floors:5,bays:3,sway:25,brace:1,mat:'steel'},
 par:[['floors','طبقه‌ها|Storeys',1,9,1],['bays','دهانه‌ها|Bays',1,5,1],['sway','جابه‌جایی جانبی|Lateral sway',0,100,1],['brace','مهاربند|Bracing',0,1,1],['mat','مصالح|Material',['steel:فولاد|Steel','concrete:بتن|Concrete']]],
 draw(p,g,L){const n=p.floors,bx=p.bays,by=2,h=Math.min(46,230/n),W=Math.min(58,210/(bx+by)),I0=iso(W),H=n*h,A=p.sway*.55*(p.brace?.42:1),S=k=>A*(1.35*Math.pow(k/n,1.35)-.35*Math.pow(k/n,3)),I=(x,y,k,z=0)=>{const q=I0(x,y,k*h+z),d=S(Math.max(0,k+z/h));return[q[0]+d,q[1]+d*.5]},oy=H/2-(bx+by)*W/4,sl=p.mat==='steel',c=sl?'#c4603c':'#b9b4ab',w=sl?6:10;let s='';
  s+=ibox(I0,-.5,-.5,-26,bx+1,by+1,26,['#94b86c','#8a6242','#5f422d'])+ibox(I0,-.25,-.25,0,bx+.5,by+.5,5,['#d9d6cf','#b3aea5','#8b867d']);
  const col=(a,b)=>ln([a,b],dk(c,.42),w)+`<g transform="translate(${f(-w*.17)} 0)">${ln([a,b],c,f(w*.62))}</g><g transform="translate(${f(-w*.3)} 0)">${ln([a,b],lt(c,.45),f(w*.2))}</g>`,bz=k=>k?0:5;
  const br=(a,b,e,d)=>[[a,b],[e,d]].map(q=>ln(q,dk(L.a,.25),4.6)+ln(q,lt(L.a,.25),2)).join('');
  for(let k=0;k<n;k++){for(let q=0;q<=bx+by;q++)for(let i=0;i<=bx;i++){const j=q-i;if(j>=0&&j<=by)s+=col(I(i,j,k,bz(k)),I(i,j,k+1))}
   if(p.brace){const m=Math.floor(bx/2);s+=br(I(m,by,k,bz(k)),I(m+1,by,k+1),I(m+1,by,k,bz(k)),I(m,by,k+1))+br(I(bx,0,k,bz(k)),I(bx,1,k+1),I(bx,1,k,bz(k)),I(bx,0,k+1))}
   const z=k+1,e=.12,t=sl?5:8,a=I(-e,-e,z),b=I(bx+e,-e,z),d=I(bx+e,by+e,z),v=I(-e,by+e,z),dn=o=>[o[0],o[1]+t];s+=poly([v,d,dn(d),dn(v)],`fill="${sl?'#a85032':'#a8a299'}"`)+poly([d,b,dn(b),dn(d)],`fill="${sl?'#7a3724':'#7f7a72'}"`)+poly([a,b,d,v],`fill="${k===n-1?'#e6e3dc':'#d0ccc3'}"`);if(k===n-1){let q='';for(let i=1;i<bx*2;i++)q+='M'+pt([I(i/2,0,z),I(i/2,by,z)]);s+=st(q,'#c5c0b6',1.2)}}
  if(p.sway>3){// undeformed outline, ground motion and roof displacement
   s+=st(['M',pt([I0(-.12,by+.12,5),I0(-.12,by+.12,H),I0(bx+.12,by+.12,H),I0(bx+.12,-.12,H),I0(bx+.12,-.12,5)])].join(''),L.ink,1.6,'stroke-dasharray="5 6" opacity=".6"');const a=I0(-.5,by+.5,-13);[0,1,2].forEach(i=>s+=st(`M${f(a[0]-14-i*9)} ${f(a[1]-16+i*2)}q-8 13 0 26`,L.b,3.6,`opacity="${1-i*.28}"`));const q=I(bx,0,n),l=20+A*.6;s+=arr([[q[0]+14,q[1]+4],[q[0]+14+l/2,q[1]+4+l/4],[q[0]+16+l,q[1]+5+l/2]],L.b,6)}
  return`<g transform="translate(0 ${f(oy)})">${s}</g>`}});

def('heatex',{n:'مبدل حرارتی',en:'Heat exchanger',g:'eng',k:'انتقال حرارت پوسته و لوله گرما سرد ترمودینامیک heat exchanger shell tube counterflow parallel temperature NTU',
 d:{mode:'counter',ntu:45,hot:90,tubes:6,baf:4,lab:1},
 par:[['mode','آرایش جریان|Flow arrangement',['counter:ناهم‌سو|Counterflow','parallel:هم‌سو|Parallel flow']],['ntu','سطح انتقال|Transfer area',5,100,1],['hot','دمای ورودی گرم|Hot inlet °C',50,150,1],['tubes','شمار لوله|Tubes',3,9,1],['baf','بافل|Baffles',0,7,1],['lab','نوشتن دما|Show temperatures',0,1,1]],
 draw(p,g,L){const l=122,R=64,N=.15+p.ntu*.034,Cr=.75,Tc=15,D=p.hot-Tc,cn=p.mode==='counter',e=Math.exp(-N*(1-Cr));
  // effectiveness-NTU temperature profiles: hot fluid in the tubes, cold in the shell
  const hot=x=>cn?p.hot-D*(1-Math.exp(-N*(1-Cr)*x))/(1-Cr*e):p.hot-D*(1-Math.exp(-N*(1+Cr)*x))/(1+Cr),cold=x=>cn?Tc+Cr*(hot(x)-hot(1)):Tc+Cr*(p.hot-hot(x)),tc=T=>{const t=clamp((T-Tc)/(D*.5+42),0,.999)*4,i=Math.floor(t),c=['#2f7fd6','#56bfc6','#f5c450','#ef7a2e','#d8301f'];return mix(c[i],c[i+1],t-i)};let s='';
  const cin=cn?l-34:34-l,cout=-cin,noz=(x,d)=>rc(x-12,d>0?R-4:-R-26,24,30,g.lin('#dbe2e9','#7b8896',0))+rc(x-17,d>0?R+20:-R-30,34,9,g.lin('#eef2f5','#8693a1',0),2);
  s+=[-60,60].map(x=>pth(`M${x-24} ${R+30}L${x-16} ${R-10}H${x+16}L${x+24} ${R+30}Z`,`fill="${g.lin('#76828f','#4d5766')}"`)).join('')+noz(cin,-1)+noz(cout,1);
  [-1,1].forEach(k=>{const c=mix('#c9d2db',tc(k<0?p.hot:hot(1)),.4);s+=pth(`M${k*l} ${-R-6}H${k*(l+18)}Q${k*(l+52)} ${-R} ${k*(l+52)} 0Q${k*(l+52)} ${R} ${k*(l+18)} ${R+6}H${k*l}Z`,`fill="${g.tube(c)}"`)+rc(k<0?-l-78:l+44,-13,34,26,g.tube('#b9c4cf'))+rc(k<0?-l-84:l+75,-18,9,36,g.tube('#dbe2e9'),2)});
  s+=rc(-l,-R,2*l,2*R,g.tube('#a9b6c3'));
  const m=16,yy=R-11,K=20,sg=2*l-2*m,dx=sg/K;let w='';for(let i=0;i<K;i++)w+=rc(-l+m+i*dx-.4,-yy,dx+.9,2*yy,mix(tc(cold((i+.5)/K)),'#ffffff',.25));
  for(let i=0;i<p.baf;i++)w+=rc(-l+m+(i+1)*sg/(p.baf+1)-3.5,i%2?-yy:-yy+26,7,2*yy-26,g.lin('#f3f5f7','#7b8896',0));
  const tr=Math.min(8.5,yy*.78/p.tubes);for(let i=0;i<p.tubes;i++){const y=-yy+13+i*(2*yy-26)/(p.tubes-1);for(let k=0;k<K;k++)w+=rc(-l+m+k*dx-.4,y-tr,dx+.9,2*tr,tc(hot((k+.5)/K)));w+=rc(-l,y-tr*.72,2*l,tr*.45,'#ffffff',0,'opacity=".5"')+rc(-l,y+tr*.55,2*l,tr*.45,'#3a1a1a',0,'opacity=".25"')+flow(`M${-l} ${f(y)}H${l}`,'#ffffff',2,1.3,'4 22','opacity=".85"')}
  // the shell stream weaves round the baffles
  const n=p.baf+1,P=[];for(let i=0;i<n;i++){const x=-l+m+(i+.5)*sg/n;if(!i)P.push([-l+m,cn?yy-10:-yy+10]);if(i){const xb=-l+m+i*sg/n,up=(i-1)%2===0;P.push([xb,up?-yy+13:yy-13])}P.push([x,0])}P.push([l-m,cn?-yy+10:yy-10]);if(cn)P.reverse();
  s+=rc(-l+m-3,-yy-3,sg+6,2*yy+6,'#5d6a78',12)+`<g clip-path="${g.clip('w',`<rect x="${-l+m}" y="${-yy}" width="${sg}" height="${2*yy}" rx="10"/>`)}">${w}${p.baf?st(sm(P),'#ffffff',7,'opacity=".3"')+flow(sm(P),'#ffffff',3,1.1,'8 10'):''}</g>`;
  [-l,l].forEach(x=>s+=rc(x-6,-R-13,12,2*R+26,g.tube('#dbe2e9'),2)+st([-1,-.5,0,.5,1].map(k=>`M${x-9} ${f(k*(R+4))}h18`).join(''),'#5d6a78',4));
  const T1=hot(1),T2=cold(cn?0:1);s+=arr([[-l-122,0],[-l-106,0],[-l-88,0]],tc(p.hot),11)+arr([[l+88,0],[l+104,0],[l+122,0]],tc(T1),11)+arr([[cin,-R-74],[cin,-R-56],[cin,-R-34]],tc(Tc),11)+arr([[cout,R+34],[cout,R+54],[cout,R+74]],tc(T2),11);
  if(p.lab)s+=tx(-l-112,-26,Math.round(p.hot)+'°C',L.ink,20)+tx(l+112,-26,Math.round(T1)+'°C',L.ink,20)+tx(cin+18,-R-50,Tc+'°C',L.ink,20,'start')+tx(cout+18,R+62,Math.round(T2)+'°C',L.ink,20,'start');
  return s}});

def('robotarm',{n:'بازوی رباتیک',en:'Robot arm',g:'eng',k:'ربات اتوماسیون مفصل سینماتیک صنعتی کنترل robot manipulator joint kinematics automation gripper',
 d:{j1:112,j2:84,j3:52,grip:45,col:'',move:1},
 par:[['j1','مفصل شانه|Shoulder angle',50,150,1],['j2','خم آرنج|Elbow bend',10,140,1],['j3','خم مچ|Wrist bend',-60,100,1],['grip','باز بودن پنجه|Gripper opening',0,100,1],['col','رنگ|Colour','color'],['move','حرکت آرام|Gentle motion',0,1,1]],
 draw(p,g,L){const C=p.col||'#f08a24',l1=112,l2=100,l3=34,go=p.grip*.15+5;let s='';
  s+=el(6,112,88,17,'#1a1230','opacity=".18"')+vcyl(g,0,108,66,17,14,'#7d8896','#b9c3ce')+vcyl(g,0,96,46,12,34,'#4d5766','#76818f')+vcyl(g,0,64,38,10,12,C)+pth('M-26 62L-24 18A24 24 0 0 1 24 18L27 62Q0 72 -26 62Z',`fill="${g.lin(lt(C,.3),dk(C,.3),0)}"`);for(let i=0;i<5;i++){const a=.35+i*.6;s+=el(cos(a)*56,95+sin(a)*13,3.4,1.8,'#3a4250')}
  const link=(l,a,b,c)=>pth(`M0 ${-a}L${l} ${-b}A${b} ${b} 0 0 1 ${l} ${b}L0 ${a}A${a} ${a} 0 0 1 0 ${-a}Z`,`fill="${dk(c,.34)}"`)+pth(`M0 ${-a}L${l} ${-b}A${b} ${b} 0 0 1 ${f(l+b*.95)} ${f(-b*.2)}L${f(-a*.97)} ${f(a*.12)}A${a} ${a} 0 0 1 0 ${-a}Z`,`fill="${c}"`)+pth(`M4 ${f(-a*.86)}L${l} ${f(-b*.86)}V${f(-b*.5)}L4 ${f(-a*.5)}Z`,`fill="${lt(c,.5)}" opacity=".75"`);
  const jt=R=>`<circle r="${R}" fill="${g.sph('#5d6877')}"/><circle r="${f(R*.62)}" fill="${g.sph('#cfd7df')}"/><circle r="${f(R*.2)}" fill="#3a4250"/>`,an=(a,v)=>p.move?`<animateTransform attributeName="transform" type="rotate" values="${a};${a+v};${a}" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="5s" begin="-0s" repeatCount="indefinite"/>`:'';
  const fin=k=>pth(`M8 ${k*7}L18 ${f(k*(go+9))}H42L48 ${f(k*(go+2))}V${f(k*go)}H26L14 ${k*2}Z`,`fill="${k<0?'#aab5c1':'#6c7886'}" stroke="#3a4250" stroke-width="1"`),hand=`<g transform="translate(${l3} 0)">${rc(-4,-13,14,26,g.lin('#dbe2e9','#7b8896'),3)}${p.grip>4?rc(37-go,-go,2*go,2*go,g.lin(lt(L.a,.35),dk(L.a,.2)),2):''}${fin(-1)}${fin(1)}</g>`;
  const w3=`<g transform="translate(${l2} 0)"><g transform="rotate(${p.j3})">${an(p.j3,8)}${link(l3,13,10,'#8d99a7')}${hand}</g>${jt(14)}</g>`,w2=`<g transform="translate(${l1} 0)"><g transform="rotate(${p.j2})">${an(p.j2,-9)}${st(`M8 -20Q${l2*.5} -34 ${l2-6} -14`,'#59636f',4.5)}${link(l2,19,13,C)}${w3}</g>${jt(21)}</g>`;
  return s+`<g transform="translate(0 18)"><g transform="rotate(${-p.j1})">${an(-p.j1,6)}${link(l1,25,19,C)}${w2}</g>${jt(27)}</g>`}});

/* ───────── ENERGY ───────── */
const sunny=(g,x,y,R)=>{let q='';for(let i=0;i<14;i++)q+=`<path d="M${f(-R*.14)} ${f(-R*1.18)}L0 ${f(-R*1.65)}L${f(R*.14)} ${f(-R*1.18)}Z" fill="#f4a62a" transform="rotate(${f(i*25.714)})"/>`;return`<g transform="translate(${f(x)} ${f(y)})">${q}${ball(g,0,0,R,'#f8b93a')}</g>`};
def('windturbine',{n:'توربین بادی',en:'Wind turbine',g:'energy',k:'باد انرژی تجدیدپذیر پره برج نیروگاه بادی wind power rotor blade renewable offshore',
 d:{wind:9,rotor:88,height:185,blades:3,site:'land'},
 par:[['wind','سرعت باد m/s|Wind speed m/s',0,28,1],['rotor','شعاع روتور|Rotor radius',50,115,1],['height','ارتفاع برج|Hub height',120,230,1],['blades','شمار پره|Blades',2,5,1],['site','محل|Site',['land:خشکی|Onshore','sea:فراساحل|Offshore']]],
 draw(p,g,L){const H=p.height,R=Math.min(p.rotor,H-22),y0=96,hy=y0-H,v=p.wind,land=p.site==='land',on=v>=3&&v<=25,T=on?Math.max(2.2,R/88*36/Math.min(v,12)):0,r=rng(5),dn=night(L),yt=y0+(land?4:-5);let s='';
  if(land){s+=pth(`M-150 ${y0+18}Q-80 ${y0-14} 0 ${y0-3}T150 ${y0+12}Q80 ${y0+38} 0 ${y0+36}T-150 ${y0+18}Z`,`fill="${g.lin('#9ac86f','#5f9148')}"`);[[-112,y0+12,30],[-94,y0+18,24],[104,y0+13,28],[122,y0+17,22]].forEach(q=>s+=tree(...q))}
  else{s+=poly([[-140,y0+6],[-104,y0-14],[140,y0-14],[104,y0+6]],`fill="${g.lin('#8fd2ee','#4ba6d8')}"`)+rc(-140,y0+6,244,44,g.lin('#3f97d0','#1b5587'))+poly([[104,y0+6],[140,y0-14],[140,y0+30],[104,y0+50]],'fill="#164a78"')+rc(-140,y0+44,244,12,'#b59a6d')+poly([[104,y0+44],[140,y0+24],[140,y0+36],[104,y0+56]],'fill="#7d6845"');for(let i=0;i<6;i++)s+=st(`M${-112+i*38} ${y0-2-i%2*5}q5 -3 10 0t10 0`,'#eaf8ff',1.6);s+=rc(-9,y0-6,18,52,g.lin('#f2c23a','#a87a14',0),2)+rc(-9,y0+6,18,40,'#1b5587',0,'opacity=".45"')}
  const Tw=clamp(16/Math.max(v,1),.9,9);if(v)for(let i=0;i<7;i++){const y=hy-R*.8+i*R*.27,x=-R-52+(i%3)*12,l=26+v*2.4,t=r()*Tw;s+=`<g>${drift(2*R+40,0,f(Tw),t)}<g>${fade(f(Tw),t)}${st(`M${f(x)} ${f(y)}q${f(l*.25)} -4 ${f(l*.5)} 0t${f(l*.5)} 0`,dn?'#a9c8f5':'#8fb4cf',2.4,'opacity=".8"')}</g></g>`}
  s+=pth(`M-7.5 ${yt}L-3.6 ${hy}H3.6L7.5 ${yt}Q0 ${yt+4} -7.5 ${yt}Z`,`fill="${g.lin('#ffffff','#93a1b1',0)}"`)+rc(-3,yt-14,5,11,'#5d6877',1)+pth(`M-9 ${hy-7}H20Q27 ${hy-6} 27 ${hy}Q27 ${hy+7} 20 ${hy+7}H-9Z`,`fill="${g.lin('#f7f9fb','#8b99a9')}"`)+`<circle cy="${hy}" r="${R}" fill="${dn?'#a9c8f5':'#7fb0d4'}" opacity=".09"/>`;
  let b='';for(let i=0;i<p.blades;i++)b+=`<g transform="rotate(${f(i*360/p.blades+18)})"><path d="M-3 -5C-9 ${f(-R*.16)} -8.5 ${f(-R*.26)} -5.5 ${f(-R*.42)}L-.8 ${-R}Q1.2 ${-R} 1.4 ${f(-R*.96)}L4.2 ${f(-R*.3)}Q4.6 ${f(-R*.12)} 3 -5Z" fill="${dn?'#f4f7fa':'#e6ecf2'}"/><path d="M.6 -5L.4 ${f(-R*.98)}L1.4 ${f(-R*.96)}L4.2 ${f(-R*.3)}Q4.6 ${f(-R*.12)} 3 -5Z" fill="#7f90a3"/><path d="M-2 ${f(-R*.84)}L-.9 ${f(-R*.97)}H1.4L2 ${f(-R*.84)}Z" fill="#d9472f"/></g>`;
  return s+`<g transform="translate(0 ${hy})"><g>${b}${T?spin(T,0,0):''}</g>${ball(g,0,0,8.5,'#dfe5ec')}</g>`}});

def('solarpv',{n:'آرایه‌ی خورشیدی',en:'Solar panel array',g:'energy',k:'فتوولتاییک پنل خورشیدی انرژی تجدیدپذیر photovoltaic PV module tilt sun renewable',
 d:{tilt:32,rows:3,cols:4,sun:48,dust:0},
 par:[['tilt','شیب پنل|Panel tilt',0,75,1],['rows','ردیف‌ها|Rows',1,4,1],['cols','پنل در ردیف|Panels per row',2,6,1],['sun','ارتفاع خورشید|Sun elevation',5,90,1],['dust','گردوغبار|Dust',0,100,1]],
 draw(p,g,L){const W=118,I0=iso(W),nx=p.cols,ny=p.rows,pw=.3,ph=.4,gap=.62,LX=nx*pw+.24,LY=ny*gap+.1,k=Math.min(1.25,2.65/(LX+LY)),I=(x,y,z)=>{const q=I0((x-LX/2)*k,(y-LY/2)*k,z*k);return[q[0],q[1]+34]},a=p.tilt*PI/180,e=p.sun*PI/180,r=rng(4);let s=ibox(I,0,0,-20,LX,LY,12,['#8a5f3a','#94683f','#65442b'])+ibox(I,0,0,-8,LX,LY,8,['#a9c779','#7d9a52','#5b743b']);
  // the sun faces the panels: beam on the plane = sin(elevation + tilt)
  const pq=Math.max(0,sin(e+a))*(1-p.dust*.006);let gt='';for(let i=0;i<70;i++){const q=I(.04+r()*(LX-.08),.04+r()*(LY-.08),0);gt+=`M${f(q[0])} ${f(q[1])}l-1.4 -3.6M${f(q[0])} ${f(q[1])}l1.8 -4`}s+=st(gt,'#7f9f50',1.2);
  const base=mix('#1c3a78','#3f78c8',pq*.8),x0=.12,x1=x0+nx*pw,z0=13,z1=z0+ph*W*sin(a);
  for(let j=0;j<ny;j++){const yl=.12+j*gap+ph*cos(a)+ph*(1-cos(a))*.5,yh=yl-ph*cos(a),sl=Math.min(yh-.01,z1/W/Math.tan(Math.max(e,.12)),gap*.9);s+=poly([I(x0,yl,0),I(x1,yl,0),I(x1,yh-sl,0),I(x0,yh-sl,0)],'fill="#33452a" opacity=".42"');
   for(let i=0;i<=nx;i++){const x=x0+clamp(i*pw,.03,nx*pw-.03),t=.05/(ph*cos(a)+.001),zz=(1-Math.min(.4,t))*(z1-z0)+z0-3;s+=ln([I(x,yh+.05,0),I(x,yh+.05,zz)],'#6c7886',3.4)+ln([I(x,yl-.05,0),I(x,yl-.05,z0)],'#8d99a7',3.4)+ln([I(x,yh+.05,2),I(x,yl-.05,z0)],'#8d99a7',2)}
   for(let i=0;i<nx;i++){const xa=x0+i*pw+.008,xb=xa+pw-.016,Q=(u,v)=>I(xa+(xb-xa)*u,yl+(yh-yl)*v,z0+(z1-z0)*v),dn=q=>[q[0],q[1]+3.5],G=[Q(.03,.025),Q(.97,.025),Q(.97,.975),Q(.03,.975)];s+=poly([Q(0,0),Q(1,0),dn(Q(1,0)),dn(Q(0,0))],'fill="#e9eef3"')+poly([Q(1,0),Q(1,1),dn(Q(1,1)),dn(Q(1,0))],'fill="#8b97a5"')+poly([Q(0,0),Q(1,0),Q(1,1),Q(0,1)],'fill="#dfe5eb"')+poly(G,`fill="${base}"`)+poly([Q(.03,.45),Q(.97,.72),G[2],G[3]],`fill="${lt(base,.12+pq*.2)}"`);
    let d='';for(let c=1;c<6;c++)d+='M'+pt([Q(.03+c*.94/6,.025),Q(.03+c*.94/6,.975)]);for(let c=1;c<8;c++)d+='M'+pt([Q(.03,.025+c*.95/8),Q(.97,.025+c*.95/8)]);s+=st(d,lt(base,.5),.9,'opacity=".8"')+poly([Q(.12,.03),Q(.3,.03),Q(.72,.97),Q(.54,.97)],`fill="#ffffff" opacity="${(.05+pq*.2).toFixed(2)}"`);if(p.dust)s+=poly(G,`fill="#c9a772" opacity="${(p.dust*.0062).toFixed(2)}"`)}}
  const sx=-150+p.sun*.75,sy=-40-sin(e)*128;s+=sunny(g,sx,sy,20);
  const c=I(LX*.45,LY*.5,20),dd=Math.hypot(c[0]-sx,c[1]-sy),ux=(c[0]-sx)/dd,uy=(c[1]-sy)/dd;[-1,0,1].forEach(k=>{const a=[sx+ux*42-uy*k*20,sy+uy*42+ux*k*20],l=Math.min(74,dd*.42);s+=arr([a,[a[0]+ux*l*.6,a[1]+uy*l*.6],[a[0]+ux*l,a[1]+uy*l]],'#f4a62a',2+pq*3)});
  return s}});

def('hydroturbine',{n:'توربین آبی و ژنراتور',en:'Hydro turbine unit',g:'energy',k:'برقابی کاپلان ژنراتور دریچه هادی حلزونی Kaplan turbine generator wicket gate draft tube spiral casing hydropower',
 d:{gate:65,head:55,blades:5,poles:10},
 par:[['gate','باز بودن دریچه|Gate opening',0,100,1],['head','بار آبی|Water head',10,100,1],['blades','پره‌های چرخ|Runner blades',3,7,1],['poles','قطب‌های ژنراتور|Generator poles',4,16,2]],
 draw(p,g,L){const Q=p.gate/100*Math.sqrt(p.head/100),T=Q>.02?2.2/Math.sqrt(p.head/100):0,X=138,K=24;let s='';
  s+=poly([[-X,-34],[-X+34,-56],[X+34,-56],[X,-34]],'fill="#e6e2da"')+poly([[X,-34],[X+34,-56],[X+34,142],[X,164]],'fill="#7f7a72"')+rc(-X,-34,2*X,198,g.lin('#cbc6bd','#a39d93'));const r=rng(8);let q='';for(let i=0;i<110;i++)q+=`M${f(-X+5+r()*(2*X-10))} ${f(-28+r()*186)}h${f(1+r()*2.6)}`;s+=st(q,'#857f76',2,'opacity=".55"');
  // water passage: spiral casing in section (large left, small right), runner chamber, elbow draft tube
  const w=g.lin('#4aa8e0','#1d639f'),so='#5d6877';s+=`<circle cx="-84" cy="33" r="37" fill="${w}" stroke="${so}" stroke-width="5"/><circle cx="76" cy="33" r="28" fill="${w}" stroke="${so}" stroke-width="5"/>`+pth('M-66 16H66V50H42L31 58V92Q31 110 50 114L138 116.8V147.4L30 152Q-38 152 -34 92V58L-42 50H-66Z',`fill="${w}"`)+st('M-54 16V14M-58 50H-42L-34 58V92Q-38 152 30 152L138 147.4M58 50H42L31 58V92Q31 110 50 114L138 116.8',so,5)+poly([[X,116.8],[X+34,98],[X+34,125],[X,147.4]],'fill="#1d639f"')+ln([[X,116.8],[X+34,96]],so,4);
  if(Q>.02)['M-104 33Q-60 33 -40 30Q-24 34 -22 70V100Q-20 134 40 132L136 130','M-90 18Q-60 24 -40 24Q-14 30 -14 64V100Q-6 124 46 124L136 124','M92 34Q50 30 38 30Q22 34 20 66V96Q22 118 56 119L136 120','M-98 48Q-60 42 -40 40Q-28 44 -28 74V104Q-24 145 40 142L136 137'].forEach(k=>s+=flow(k,'#d8f2ff',2.4,clamp(1.6-Q*1.2,.4,1.6),'8 12','opacity=".85"'));
  [-1,1].forEach(k=>{const x=k*46,o=3+p.gate*.09;s+=rc(x-6,8,12,10,so,1)+rc(x-6,48,12,8,so,1)+pth(`M${f(x-o)} 18Q${x} 15 ${f(x+o)} 18V48Q${x} 51 ${f(x-o)} 48Z`,`fill="${g.lin('#f0c25a','#a8761f',0)}" opacity="${(1-p.gate*.0045).toFixed(2)}"`)+rc(x-1.6,2,3.2,50,'#dfe5eb')});
  s+=pth('M-52 -4H52L40 17H-40Z',`fill="${g.lin('#8d99a7','#59636f')}"`)+rc(-8,-58,16,122,g.lin('#f3f6f8','#76828f',0));
  // blades swing round the hub: each is a flat projection scaled by cos(angle)
  let bl='';for(let i=0;i<p.blades;i++){const a0=i*PI2/p.blades+.5,V=j=>cos(a0+j/K*PI2).toFixed(2)+' 1';bl+=`<g transform="scale(${V(0)})"><path d="M4 66Q18 62 31 73Q31 81 27 84Q16 79 4 82Z" fill="${g.lin(i%2?'#ffe0a0':'#f6cf82',i%2?'#b98232':'#94631f',0)}" stroke="#7a4f16" stroke-width=".8"/>${T?`<animateTransform attributeName="transform" type="scale" values="${Array.from({length:K+1},(_,j)=>V(j)).join(';')}" dur="${f(T)}s" begin="-0s" repeatCount="indefinite"/>`:''}</g>`}
  s+=bl+pth('M-10 58H10Q13 74 9 88Q4 104 0 108Q-4 104 -9 88Q-13 74 -10 58Z',`fill="${g.lin('#fff0cc','#9c6a22',0)}"`);
  // generator: housing, copper windings, rotor poles passing behind the window
  s+=el(0,-34,96,18,'#8f8a82')+vcyl(g,0,-36,86,16,64,'#4f86b8','#86b4da')+rc(-72,-88,144,50,'#26364a',5);[-1,1].forEach(k=>{s+=rc(k*59-9,-84,18,42,g.lin('#8593a3','#5a6777'))+[0,1,2,3,4].map(i=>rc(k*59-11,-82+i*8.4,22,5.6,g.lin('#f2a566','#a9541f'),2.6)).join('')});
  let po='';for(let i=0;i<p.poles;i++){const a0=i*PI2/p.poles+.12,V=j=>f(sin(a0+j/K*PI2)*40)+' 0',O=j=>cos(a0+j/K*PI2)>0?1:0,al=n=>Array.from({length:K+1},(_,j)=>n(j)).join(';');po+=`<g transform="translate(${V(0)})" opacity="${O(0)}">${rc(-4.5,-82,9,38,i%2?g.lin('#ff8a6e','#c03a26'):g.lin('#8db8ff','#2f5fc0'),2)}${T?`<animateTransform attributeName="transform" type="translate" values="${al(V)}" dur="${f(T)}s" begin="-0s" repeatCount="indefinite"/><animate attributeName="opacity" values="${al(O)}" calcMode="discrete" dur="${f(T)}s" begin="-0s" repeatCount="indefinite"/>`:''}</g>`}
  s+=rc(-46,-86,92,46,g.lin('#9aa7b5','#4d5a69',0),3)+po+rc(-46,-86,92,5,'#c9d2dc')+rc(-46,-45,92,5,so)+vcyl(g,0,-102,20,5,16,'#e0a03c')+vcyl(g,0,-118,9,2.6,8,'#c9d2dc');
  return s+[[-74,120,-108],[-66,128,-98],[-58,136,-88]].map(([y,x,z],i)=>st(`M84 ${y}H${x}V${z}H${X+34}`,[L.b,L.a,L.c][i],4)).join('')}});

def('fuelcell',{n:'پیل سوختی / الکترولایزر',en:'Fuel cell / electrolyser',g:'energy',k:'هیدروژن غشای پروتونی الکترود کاتالیست آب الکترولیز hydrogen PEM fuel cell electrolyser proton membrane catalyst electrolysis',
 d:{mode:'cell',cur:60,mem:34,ions:8,lab:1},
 par:[['mode','کارکرد|Mode',['cell:پیل سوختی|Fuel cell','elec:الکترولایزر|Electrolyser']],['cur','جریان برق|Current',0,100,1],['mem','ضخامت غشا|Membrane thickness',18,60,1],['ions','پروتون در غشا|Protons in membrane',2,14,1],['lab','نوشته|Labels',0,1,1]],
 draw(p,g,L){const cell=p.mode==='cell',H=176,y0=-62,m=p.mem/2,E=[30,-22],r=rng(6),q=p.cur/100,T=q?5.5-q*3.6:0,gw=30,cw=9,pw=52,xa=-m-cw-gw-pw,xb=m+cw+gw;let s='';
  const slab=(x,w,c)=>poly([[x,y0],[x+w,y0],[x+w+E[0],y0+E[1]],[x+E[0],y0+E[1]]],`fill="${lt(c,.38)}"`)+rc(x,y0,w,H,g.lin(lt(c,.12),dk(c,.14)));
  s+=poly([[xb+pw,y0],[xb+pw+E[0],y0+E[1]],[xb+pw+E[0],y0+E[1]+H],[xb+pw,y0+H]],'fill="#5b6572"')+slab(xa,pw,'#a7b2be')+slab(-m-cw-gw,gw,'#4a4d58')+slab(-m-cw,cw,'#23242b')+slab(-m,2*m,mix(L.a,'#ffffff',.42))+slab(m,cw,'#23242b')+slab(m+cw,gw,'#4a4d58')+slab(xb,pw,'#a7b2be');
  const lft=cell?'#ffd9cf':'#bfe6f7',rgt=cell?'#cfe9f7':'#ffd9cf';for(let i=0;i<5;i++){const y=y0+12+i*33;[[xa+pw-28,lft],[xb,rgt]].forEach(([x,c])=>s+=rc(x,y,28,21,g.lin(c,mix(c,'#7f8b99',.35)))+rc(x,y,28,3,'#5b6572',0,'opacity=".5"'))}
  let fb='',po='';[-m-cw-gw,m+cw].forEach(x=>{for(let i=0;i<46;i++){const a=x+6+r()*(gw-12);fb+=`M${f(a)} ${f(y0+8+r()*(H-16))}l${f((r()-.5)*11)} ${f((r()-.5)*13)}`}});s+=st(fb,'#8b8f9c',1.5,'opacity=".75"');[-m-cw/2,m+cw/2].forEach(x=>{for(let i=0;i<26;i++)po+=ball(g,x+(r()-.5)*5,y0+4+i*(H-8)/25,2.5,i%3?'#e6c15a':'#f4f1e6')});s+=po;
  for(let i=0;i<6;i++)s+=st(`M${f(-m+3)} ${y0+16+i*29}q${f((m-3)*.5)} -9 ${f(m-3)} 0t${f(m-3)} 0`,mix(L.a,'#ffffff',.1),1.6,'opacity=".5"');
  const h2=(x,y)=>`<g transform="translate(${f(x)} ${f(y)})">${ball(g,-5,0,6.5,'#eef4fa')}${ball(g,5,0,6.5,'#eef4fa')}</g>`,o2=(x,y)=>mol(g,'O₂',x,y,.72),wa=(x,y)=>mol(g,'H₂O',x,y,.7),yy=i=>y0+22.5+i*33,cl=xa+pw-14,cr=xb+14;
  for(let i=0;i<5;i++)s+=(cell?h2:i%2?o2:wa)(cl,yy(i))+(cell?(i<3?o2:wa):h2)(cr,yy(i));
  for(let i=0;i<p.ions;i++){const y=y0+12+(i+.5)*(H-24)/p.ions,b=ball(g,0,0,6.6,L.b)+st('M-3.2 0h6.4M0 -3.2v6.4','#ffffff',1.7),t=(i*.37+.1)%1;s+=T?run(`M${-m-cw-4} ${f(y)}H${m+cw+4}`,T,t*T,b):`<g transform="translate(${f(-m+8+t*(2*m-16))} ${f(y)})">${b}</g>`}
  // external circuit: electrons always run from anode (left) to cathode (right)
  const x1=xa+pw/2+E[0]/2,x2=xb+pw/2+E[0]/2,ty=y0+E[1]/2,wy=-138,wr=`M${f(x1)} ${ty}V${wy}H${f(x2)}V${ty}`,mx=(x1+x2)/2;s+=`<path d="${wr}" fill="none" stroke="${mix(L.ink,L.paper,.15)}" stroke-width="5" stroke-linejoin="round"/>`+rc(x1-8,ty-5,16,8,'#d5dce4',2)+rc(x2-8,ty-5,16,8,'#d5dce4',2);
  if(T)for(let i=0;i<8;i++)s+=run(wr,T*2.2,(i+.2)*T*2.2/8,'<circle r="5.2" fill="#ffd24a"/><path d="M-2.6 0h5.2" stroke="#5a3d00" stroke-width="1.6"/>');
  if(cell)s+=(q?glow(mx,wy-14,16,24+q*26,'#ffd24a',(.03+q*.1).toFixed(2),6):'')+rc(mx-8,wy-4,16,13,g.lin('#d5dce4','#7b8896',0),2)+`<circle cx="${f(mx)}" cy="${wy-18}" r="17" fill="${g.sph(mix('#cfd6de','#ffd24a',q))}"/>`+st(`M${f(mx-5)} ${wy-4}l1 -14l4 5l4 -5l1 14`,q>.1?'#c8620a':'#5b6572',1.8);
  else s+=rc(mx-34,wy-20,68,38,g.lin('#5f7088','#2f3b4d'),5)+rc(mx-27,wy-13,28,24,'#16202b',2)+st(`M${f(mx-24)} ${wy+6}l6 ${f(-3-q*8)}l5 ${f(q*5)}l5 ${f(-2-q*7)}l5 3`,'#7fe0a0',2)+st(`M${f(mx+10)} ${wy-6}h10M${f(mx+15)} ${wy-11}v10M${f(mx+10)} ${wy+8}h10`,'#ffffff',2.4);
  // feeds and products
  const xl=xa-8,xr=xb+pw+E[0]+6,A=(x,y,d,c)=>arr([[x,y],[x+d*20,y],[x+d*42,y]],c,8),y1=yy(0),y4=yy(4);s+=A(xl-42,y1,1,cell?'#e8856a':'#3f8fe0')+(cell?A(xr+42,y1-8,-1,'#d8402f')+A(xr,y4-8,1,'#3f8fe0'):A(xl,y4,-1,'#d8402f')+A(xr,yy(2)-8,1,'#e8856a'));
  if(p.lab){const c=L.ink;s+=tx(xl-22,y1-16,cell?'H₂':'H₂O',c,20)+(cell?tx(xr+22,y1-24,'O₂',c,20)+tx(xr+22,y4-24,'H₂O',c,20):tx(xl-22,y4-16,'O₂',c,20)+tx(xr+22,yy(2)-24,'H₂',c,20))+tx(0,y0+H+24,'H⁺ →',c,20)+tx(xa+pw/2,y0+H+26,cell?'−':'+',c,26)+tx(xb+pw/2,y0+H+26,cell?'+':'−',c,26)}
  return s}});

def('powerplant',{n:'نیروگاه حرارتی و هسته‌ای',en:'Thermal / nuclear power plant',g:'energy',k:'راکتور بخار توربین برج خنک کننده کندانسور زغال گاز nuclear reactor steam turbine cooling tower condenser coal gas plant',
 d:{kind:'nuclear',power:65,stages:4,plume:60},
 par:[['kind','نوع|Type',['nuclear:هسته‌ای|Nuclear','coal:زغالی یا گازی|Coal or gas']],['power','توان|Power output',0,100,1],['stages','طبقه‌ی توربین|Turbine stages',2,6,1],['plume','بخار برج|Cooling-tower plume',0,100,1]],
 draw(p,g,L){const y0=88,q=p.power/100,r=rng(10),T=q?2.2-q*1.5:0,nk=p.kind==='nuclear',fl=(d,c,w=3)=>q?flow(d,c,w,1.5-q,'7 9'):'',cx=158,h=158;let s='';
  s+=poly([[-198,y0],[-170,y0-18],[222,y0-18],[196,y0]],'fill="#a9c07f"')+rc(-198,y0,394,22,g.lin('#b9b4ab','#8b867d'))+poly([[196,y0],[222,y0-18],[222,y0+4],[196,y0+22]],'fill="#67635c"');
  // hyperboloid cooling tower
  const ht=t=>{const z=(t-.72)/.72;return 25*Math.sqrt(1+z*z*1.75)},LL=[],RR=[];for(let i=0;i<=14;i++){const y=y0-10-i/14*h;LL.push([cx-ht(i/14),y]);RR.unshift([cx+ht(i/14),y])}
  if(p.plume&&q)s+=steam(cx,y0-h-14,5+Math.round(p.plume*.09),19+q*9,r,night(L)?'#dfe6ec':'#c3ced8',5+p.plume*.03,8);
  s+=pth(sm(LL)+sm(RR).replace('M','L')+'Z',`fill="${g.lin('#f1eee8','#8f8a83',0)}"`);let rb='';for(let i=1;i<7;i++){const t=i/7,y=y0-10-t*h;rb+=`M${f(cx-ht(t))} ${f(y)}Q${cx} ${f(y+8)} ${f(cx+ht(t))} ${f(y)}`}s+=st(rb,'#8f8a83',1,'opacity=".45"')+el(cx,y0-10-h,ht(1),5,'#6f6a64')+el(cx,y0-9-h,ht(1)-3,3.6,'#d9dfe5');for(let i=0;i<8;i++){const x=cx-ht(0)+3+i*(2*ht(0)-6)/7;s+=ln([[x,y0-12],[x+(i%2?4:-4),y0+2]],'#8f8a83',2.6)}s+=el(cx,y0+1,ht(0)+2,5,'#4aa5dc');
  const bx=-128;let sx,sy,fy,fx;
  if(nk){// containment, cut away: vessel, control rods, steam generator
   s+=pth(`M${bx-60} ${y0}V-30A60 60 0 0 1 ${bx+60} -30V${y0}Z`,`fill="${g.lin('#e9e5dd','#a39d93',0)}"`)+pth(`M${bx-50} ${y0-6}V-29A50 50 0 0 1 ${bx+50} -29V${y0-6}Z`,`fill="${g.lin('#4d6178','#26364a')}"`)+st(`M${bx-55} -34A56 56 0 0 1 ${bx-20} -82`,'#ffffff',4,'opacity=".6"');
   s+=(q?glow(bx-20,40,16,34,'#6fe0ff',(.04+q*.05).toFixed(2),6):'')+pth(`M${bx-38} 8A18 14 0 0 1 ${bx-2} 8V58A18 14 0 0 1 ${bx-38} 58Z`,`fill="${g.lin('#dfe5eb','#74808d',0)}"`)+pth(`M${bx-33} 10A13 10 0 0 1 ${bx-7} 10V56A13 10 0 0 1 ${bx-33} 56Z`,'fill="#2f9fd8"');for(let i=0;i<5;i++)s+=rc(bx-31+i*5,30,3,26,mix('#4d5b2f','#ff9a3c',q));for(let i=0;i<4;i++)s+=rc(bx-28.5+i*5,-22,2,26+(1-q)*52,'#20262f');
   s+=rc(bx+14,-34,26,86,g.lin('#dfe5eb','#74808d',0),12)+rc(bx+18,6,18,38,'#4a9ad0',5)+rc(bx+18,-28,18,36,'#f3f6f8',6)+st(`M${bx+21} 40V16q6 -8 12 0V40`,'#ff8a6e',3)+pipe([[bx-4,20],[bx+16,30]],7,'#d8604a')+pipe([[bx-4,48],[bx+16,42]],7,'#5f8fc0');sx=bx+27;sy=-34;fx=bx+38;fy=24}
  else{s+=rc(bx-50,-58,92,y0+58,g.lin('#d9c3ad','#9c7f66',0),3)+rc(bx-56,-66,104,10,'#6c7886',2)+rc(bx-40,-44,66,y0+36,'#3a2b2a',4);const fh=12+q*46;if(q){s+=glow(bx-7,y0-24,14,30+q*14,'#ff8a2a',.1,5);[[-22,.8],[-7,1.1],[8,.85]].forEach(([k,z])=>[[10,1,'#ff7a24'],[5,.6,'#ffd45a']].forEach(([w,v,c])=>s+=pth(`M${bx+k-w} ${y0-12}Q${bx+k-w*1.3} ${f(y0-12-fh*z*v*.5)} ${bx+k} ${f(y0-14-fh*z*v)}Q${bx+k+w*1.3} ${f(y0-12-fh*z*v*.5)} ${bx+k+w} ${y0-12}Z`,`fill="${c}"`)))}
   s+=st(`M${bx-34} -12h50q6 5 0 9h-50q-6 5 0 9h50`,'#c9d2dc',5)+rc(bx-40,y0-12,66,4,'#6c7886')+pth(`M${bx-66} ${y0}L${bx-62} -128H${bx-48}L${bx-46} ${y0}Z`,`fill="${g.lin('#e4ddd4','#8f867d',0)}"`)+rc(bx-62.6,-122,15,9,'#d9472f')+rc(bx-63,-98,16,9,'#d9472f');if(q)s+=steam(bx-54,-138,6,10,r,'#a5a3a8',7,7);sx=bx+26;sy=-60;fx=bx+42;fy=46}
  const xT=-46,yT=6,n=p.stages,tw=70,xg=xT+tw+16,top=-104,stm=[[sx,sy],[sx,top],[xT+4,top],[xT+4,yT-14]];s+=pipe(stm,9,'#dd7a5e')+fl('M'+pt(stm),'#fff0ea');
  s+=rc(xT-12,yT+38,156,y0-yT-38,g.lin('#cbc6bd','#a39d93'),2)+rc(-6,yT+44,66,y0-yT-52,g.lin('#8d99a7','#5d6877'),5)+pth(`M${xT} ${yT-14}L${xT+tw} ${yT-36}V${yT+36}L${xT} ${yT+14}Z`,`fill="${g.tube('#7fa3c4')}"`)+pth(`M${xT+6} ${yT-10}L${xT+tw-6} ${yT-28}V${yT+28}L${xT+6} ${yT+10}Z`,'fill="#22303f"')+rc(xT-10,yT-3.5,tw+92,7,g.tube('#c9d2dc'));
  for(let i=0;i<n;i++){const x=xT+11+i*(tw-20)/(n-1),hh=9+(x-xT)/tw*19;s+=rc(x-3,yT-hh,6,2*hh,g.tube('#dfe7ee'),1)+(T?`<path d="M${f(x-3)} ${f(yT-hh)}h6M${f(x-3)} ${f(yT-hh*.3)}h6M${f(x-3)} ${f(yT+hh*.4)}h6" stroke="#5d6877" stroke-width="1.6"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${f(hh*.62)}" dur="${(T*.3).toFixed(2)}s" begin="-0s" repeatCount="indefinite"/></path>`:'')}
  s+=hcyl(g,xg,yT,46,25,'#e0a03c',7,'#b8741f')+[0,1,2,3].map(i=>rc(xg+7+i*9,yT-25,4,50,'#a8661c',0,'opacity=".55"')).join('')+rc(xg-2,yT+24,52,14,'#5d6877',2);
  // condenser coil, cooling loop, feed water
  s+=st(`M10 ${yT+50}h40q8 5 0 10h-40q-8 5 0 10h40`,'#5fb6e8',4);const w1=[[56,yT+50],[104,yT+50],[104,y0-34],[cx-36,y0-34]],w2=[[cx-40,y0-6],[92,y0-6],[92,yT+70],[56,yT+70]];s+=pipe(w1,7,'#d99a7f')+fl('M'+pt(w1),'#fff0ea',2)+pipe(w2,7,'#4a86b8')+fl('M'+pt(w2),'#d8f2ff',2);
  const fw=[[-4,y0-14],[xT-20,y0-14],[xT-20,fy],[fx,fy]];s+=pipe(fw,7,'#4a86b8')+fl('M'+pt(fw),'#d8f2ff',2)+ball(g,xT-20,y0-14,8,'#4a9a6a');
  return s+st(`M${xg+24} ${yT-25}V-72H104`,L.ink,2.4)+pth('M94 -90l-8 15h7l-3 13l11 -17h-7l4 -11z',`fill="${q>.02?'#ffc93a':'#9aa2ad'}" stroke="#a87a14" stroke-width="1"`)}});

def('pylon',{n:'دکل و خط انتقال برق',en:'Power line pylons',g:'energy',k:'شبکه برق فشار قوی مقره هادی شکم سیم کتنری electricity grid transmission tower high voltage catenary sag insulator',
 d:{kv:'400',n:3,sag:45,flow:1,land:1},
 par:[['kv','ولتاژ kV|Voltage kV',['110','230','400','765']],['n','شمار دکل|Pylons',1,5,1],['sag','شکم سیم|Conductor sag',5,100,1],['flow','جریان انرژی|Energy flow',0,1,1],['land','زمین|Ground',0,1,1]],
 draw(p,g,L){const V=+p.kv,k=V/400,H=150+k*62,aw=30+k*27,ins=8+k*17,nD=Math.max(3,Math.round(V/70)),dn=night(L),C=dn?'#c3cede':'#76838f',cw=dn?'#dfe7f5':'#3f4a56',n=p.n;let s='';
  const T=Array.from({length:n},(_,i)=>{const z=1/(1+i*.42);return{x:-118+(1-z)*330,y:112-(1-z)*78,s:z}}),ar=[[H*.62,1],[H*.76,.84],[H*.9,.66]],B=(i,a,d)=>{const q=T[i];return[q.x+d*aw*ar[a][1]*q.s,q.y-(ar[a][0]-ins)*q.s]};
  if(p.land)s+=pth('M-190 124Q-140 88 -20 78Q80 68 150 44Q186 40 186 56Q160 92 60 116T-120 150Q-180 150 -190 124Z',`fill="${g.lin('#a9cf7c','#6d9a50')}"`)+[[162,58,12],[146,62,14],[-34,112,26],[-14,118,20],[44,108,20]].map(q=>tree(...q)).join('');
  // conductors hang as catenaries
  const wire=(a,b,sc)=>{const P=[],S=p.sag*.42*sc,c0=Math.cosh(1.2);for(let j=0;j<=16;j++){const t=j/16;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+S*(c0-Math.cosh((t-.5)*2.4))/(c0-1)])}return P};
  const tower=i=>{const q=T[i],z=q.s,P=(x,y)=>[q.x+x*z,q.y-y*z],h1=H*.56,hw=y=>y<h1?(19+k*7)*(1-y/h1)+5.5*(y/h1):5.5*(1-Math.max(0,(y-H*.92)/(H*.08))),lv=[0,.17,.31,.43,.53,.62,.69,.76,.83,.9].map(t=>t*H);let bk='';
   for(let j=0;j<9;j++){const a=lv[j],b=lv[j+1];bk+=`M${pt([P(-hw(a),a),P(hw(b),b)])}M${pt([P(hw(a),a),P(-hw(b),b),P(hw(b),b)])}`}
   let o=el(q.x+4,q.y+1,(26+k*8)*z,5*z,'#2f4527','opacity=".3"')+st(bk,dk(C,.12),f(1.5*z+.3));[-1,1].forEach(d=>o+=ln([P(d*hw(0),0),P(d*hw(h1),h1),P(d*5.5,H*.92),P(0,H)],d<0?lt(C,.25):dk(C,.3),f(3.2*z)));
   ar.forEach(([y,w])=>{const e=aw*w,t0=10+k*5;[-1,1].forEach(d=>{const c=d<0?lt(C,.2):dk(C,.2);o+=ln([P(d*5.5,y),P(d*e,y),P(d*5.5,y+t0)],c,f(2.5*z));let x='';for(let j=1;j<4;j++){const X=t=>d*(5.5+(e-5.5)*t),t=j/4;x+='M'+pt([P(X(t),y),P(X(t-.25),y+t0*(1.25-t)),P(X(t-.25),y)])}o+=st(x,c,f(1.2*z+.2));for(let j=0;j<nD;j++){const u=P(d*e,y-2-(j+.5)*(ins-2)/nD);o+=el(u[0],u[1],3.1*z+.4,Math.max(.7,ins/nD*.36*z),j%2?'#8f4a36':'#c9775a')}})});
   return o+rc(q.x-(hw(0)+4)*z,q.y-3*z,8*z,6*z,'#b9b4ab')+rc(q.x+(hw(0)-4)*z,q.y-3*z,8*z,6*z,'#8b867d')};
  for(let i=n-1;i>=0;i--){const z=T[i].s;if(i<n-1){for(let a=0;a<3;a++)[-1,1].forEach(d=>{const w=wire(B(i,a,d),B(i+1,a,d),(z+T[i+1].s)/2);s+=ln(w,cw,f(1.7*z+.3));if(p.flow&&a!==1)s+=run('M'+pt(w),3,(i*.8+a*.7+(d+1)*.6+.4)%3,`<circle r="${f(3.6*z)}" fill="${L.b}"/>`)});s+=ln(wire([T[i].x,T[i].y-H*z],[T[i+1].x,T[i+1].y-H*T[i+1].s],.6*z),cw,f(1.1*z+.2))}
   else for(let a=0;a<3;a++)[-1,1].forEach(d=>{const q=B(i,a,d);s+=st(`M${f(q[0])} ${f(q[1])}q${f(22*z)} ${f((6+p.sag*.14)*z)} ${f(46*z)} ${f((2+p.sag*.13)*z)}`,cw,f(1.5*z+.3),'opacity=".5"')});
   s+=tower(i)}
  for(let a=0;a<3;a++)[-1,1].forEach(d=>{const q=B(0,a,d);s+=st(`M${f(q[0])} ${f(q[1])}q-26 ${f(6+p.sag*.22)} -44 ${f(6+p.sag*.2)}`,cw,1.8,'opacity=".5"')});return s}});

/* ───────── PHYSICS ───────── */
def('interference',{n:'تداخل موج‌ها',en:'Wave interference',g:'phys',k:'موج تداخل سازنده ویرانگر فاز طول موج چشمه ripple tank interference superposition wavelength phase',
 d:{src:2,sep:46,lam:32,amp:50,ph:0},
 par:[['src','شمار چشمه|Sources',1,4,1],['sep','فاصله‌ی چشمه‌ها|Source spacing',10,90,1],['lam','طول موج|Wavelength',24,90,1],['amp','دامنه|Amplitude',10,100,1],['ph','اختلاف فاز|Phase difference',0,360,5]],
 draw(p,g,L){const I0=iso(155),I=(x,y,z=0)=>{const q=I0(x,y,z);return[q[0],q[1]-78]},n=p.src,S=Array.from({length:n},(_,i)=>[.3,.5+(i-(n-1)/2)*p.sep/100*(n>2?.55:.8)/(n>3?1.3:1)]),la=p.lam/200,A=p.amp*.11/Math.sqrt(n),h=(x,y)=>{let a=0;for(let i=0;i<n;i++){const d=Math.hypot(x-S[i][0],y-S[i][1]);a+=cos(PI2*d/la-.6-i*p.ph*PI/180)*Math.min(1,.46/Math.sqrt(d+.2))}return a*A},wc='#2f8fd0',lo=dk(wc,.5),hi=lt(wc,.8),Mx=A*n*1.25;let s='';
  [0,1].forEach(k=>{const T=Array.from({length:61},(_,i)=>k?[1,i/60]:[i/60,1]);s+=poly([...T.map(q=>I(...q,h(...q))),I(...T[60],-46),I(...T[0],-46)],`fill="${k?g.lin(dk(wc,.3),dk(wc,.6)):g.lin(wc,dk(wc,.42))}"`)});
  s+=mesh(46,46,I,h,(u,v,z)=>{const e=.012,l=clamp((h(u+e,v)-h(u-e,v)-h(u,v+e)+h(u,v-e))/A*.55,-.16,.16);return[mix(lo,hi,Math.round(clamp(.4+z/Mx*1.15+l*.5,0,1)*13)/13),1]},.01,3);
  S.forEach(q=>{const c=I(...q,h(...q));s+=st(`M${f(c[0])} ${f(c[1]-10)}V${f(c[1]-46)}`,L.b,3)+`<g>${ball(g,c[0],c[1]-6,9,L.b)}<animateTransform attributeName="transform" type="translate" values="0 0;0 ${f(-A*.7-3)};0 0;0 ${f(A*.35)};0 0" dur="1.6s" begin="-0s" repeatCount="indefinite"/></g>`});return s}});

def('doubleslit',{n:'آزمایش دو شکاف',en:'Double-slit experiment',g:'phys',k:'یانگ پراش تداخل نور کوانتوم فوتون نوار روشن Young diffraction fringe light photon quantum slit',
 d:{nm:560,d:42,a:9,dist:60,curve:1},box:p=>({x:-198,y:-138,width:f(198+40+p.dist*1.1+(p.curve?94:32)),height:252}),
 par:[['nm','طول موج nm|Wavelength nm',400,700,5],['d','فاصله‌ی شکاف‌ها|Slit spacing',24,80,1],['a','پهنای شکاف|Slit width',4,18,1],['dist','فاصله‌ی پرده|Screen distance',20,100,1],['curve','نمودار شدت|Intensity curve',0,1,1]],
 draw(p,g,L){const C=wl(p.nm),dn=night(L),xs=-62,X=40+p.dist*1.1,H=112,E=[30,-24],lam=6+(p.nm-400)/300*6,D=X-xs;let s='';
  // fringes: cos² of the path difference under the single-slit envelope
  const I=y=>{const sn=y/Math.hypot(y,D),b=PI*p.a*sn/lam,e=Math.abs(b)<1e-6?1:sin(b)/b;return e*e*cos(PI*p.d*sn/lam)**2};
  let w='';for(let i=-1;i<140/lam+1;i++)w+=`M${f(xs-i*lam)} -52V52`;s+=`<g clip-path="${g.clip('l',`<path d="M-196 -58H${xs}V58H-196Z"/>`)}"><g>${st(w,C,f(lam*.32),'opacity=".75"')}${drift(f(lam),0,1.1,0)}</g></g>`;
  let c1='';[-1,1].forEach(k=>{const y=k*p.d/2;for(let R=lam*.75;R<D+H*.6;R+=lam)c1+=`<path d="M${xs+3} ${f(y-R)}A${f(R)} ${f(R)} 0 0 1 ${xs+3} ${f(y+R)}" fill="none" stroke="${C}" stroke-width="${f(lam*.3)}" opacity="${f(Math.max(.2,.85-R/D*.6))}"/>`});s+=`<g clip-path="${g.clip('r',`<path d="M${xs+5} ${-H}H${X-3}V${H}H${xs+5}Z"/>`)}">${c1}</g>`;
  const hb=H-6,a2=p.a/2,ya=p.d/2;s+=poly([[xs-4,-hb],[xs+4,-hb],[xs+4+E[0],-hb+E[1]],[xs-4+E[0],-hb+E[1]]],'fill="#c9d2dc"');[[-hb,-ya-a2],[-ya+a2,ya-a2],[ya+a2,hb]].forEach(([a,b])=>s+=poly([[xs+4,a],[xs+4+E[0],a+E[1]],[xs+4+E[0],b+E[1]],[xs+4,b]],`fill="${g.lin('#5d6877','#3f4957')}"`)+rc(xs-4,a,8,b-a,g.lin('#cfd7df','#76828f',0)));
  const N=90,sh=2*H/N;s+=poly([[X,-H],[X+E[0],-H+E[1]],[X+E[0],H+E[1]],[X,H]],'fill="#12141c"');for(let i=0;i<N;i++){const y=-H+(i+.5)*sh,v=I(y),a=y-sh/2-.2,b=y+sh/2+.2;if(v>.02)s+=poly([[X,a],[X+E[0],a+E[1]],[X+E[0],b+E[1]],[X,b]],`fill="${lt(mix('#12141c',C,Math.pow(v,.75)),Math.max(0,v-.7))}"`)}
  s+=ln([[X,-H],[X+E[0],-H+E[1]],[X+E[0],H+E[1]],[X,H],[X,-H]],dn?'#8f8bc4':'#5d6877',2);
  if(p.curve){const P=[],x=X+E[0]+12;for(let y=-H;y<=H;y+=1.6)P.push([x+I(y)*48,y+E[1]]);s+=poly([[x,-H+E[1]],...P,[x,H+E[1]]],`fill="${C}" opacity=".28"`)+ln(P,dn?lt(C,.25):dk(C,.12),2.6)+ln([[x,-H+E[1]],[x,H+E[1]]],L.ink,1.6)}
  return s}});

def('prism',{n:'منشور و تجزیه‌ی نور',en:'Prism dispersion',g:'phys',k:'نور شکست طیف رنگین کمان اسنل اپتیک refraction spectrum dispersion Snell rainbow glass optics',
 d:{inc:50,apex:60,n:152,disp:45,bands:7},
 par:[['inc','زاویه‌ی تابش|Incidence angle',36,75,1],['apex','زاویه‌ی رأس|Apex angle',35,65,1],['n','ضریب شکست ×۱۰۰|Refractive index ×100',130,170,1],['disp','پاشندگی (اغراق‌شده)|Dispersion (exaggerated)',5,100,1],['bands','شمار رنگ‌ها|Colour bands',5,24,1]],
 draw(p,g,L){const A=p.apex*PI/180,S=176,hy=S*cos(A/2),hw=S*sin(A/2),T=[0,-hy*.62],Bl=[-hw,hy*.38],Br=[hw,hy*.38],dn=night(L),N=p.bands;let s='';
  // Snell refraction of unit vector d at unit normal N (pointing against d), k=n1/n2
  const refr=(d,N,k)=>{const c=-(d[0]*N[0]+d[1]*N[1]),t=1-k*k*(1-c*c);if(t<0)return null;const q=k*c-Math.sqrt(t);return[k*d[0]+q*N[0],k*d[1]+q*N[1]]};
  const hit=(o,d,a,b)=>{const e=[b[0]-a[0],b[1]-a[1]],D=d[0]*e[1]-d[1]*e[0],t=((a[0]-o[0])*e[1]-(a[1]-o[1])*e[0])/D,u=((a[0]-o[0])*d[1]-(a[1]-o[1])*d[0])/D;return[u,[o[0]+d[0]*t,o[1]+d[1]*t]]};
  const NL=[-cos(A/2),-sin(A/2)],NR=[cos(A/2),-sin(A/2)],P0=[T[0]+(Bl[0]-T[0])*.52,T[1]+(Bl[1]-T[1])*.52],th=-p.inc*PI/180,d0=[-NL[0]*cos(th)+NL[1]*sin(th),-NL[0]*sin(th)-NL[1]*cos(th)],out=[];
  // Cauchy dispersion about 580 nm, exaggerated; red bends least
  for(let i=0;i<=N;i++){const nm=700-300*i/N,n0=p.n/100+p.disp*4.2e2*(1/(nm*nm)-1/336400),d1=refr(d0,NL,1/n0),h=hit(P0,d1,T,Br);if(h[0]<0||h[0]>1){out.push([hit(P0,d1,Bl,Br)[1],null]);continue}const d2=refr(d1,[-NR[0],-NR[1]],n0);out.push([h[1],d2?[h[1][0]+d2[0]*205,h[1][1]+d2[1]*205]:null])}
  const q=(k,w)=>[P0[0]-d0[0]*k-d0[1]*w,P0[1]-d0[1]*k+d0[0]*w];s+=poly([q(165,3.6),q(0,3.6),q(0,-3.6),q(165,-3.6)],`fill="${dn?'#ffffff':'#fffbe8'}" ${dn?'':'stroke="#e0a92e" stroke-width="2"'}`)+`<path d="M11 0L-9 -10V10Z" fill="${dn?'#ffffff':'#e0a92e'}" transform="translate(${f(q(80,0)[0])} ${f(q(80,0)[1])}) rotate(${f(Math.atan2(d0[1],d0[0])*57.296)})"/>`;
  const cb=i=>wl(690-280*(i+.5)/N),E=[26,-16],o=q=>[q[0]+E[0],q[1]+E[1]];
  s+=poly([T,o(T),o(Br),Br],`fill="${g.lin('#a9d8ee','#5f9fc4')}" opacity=".55"`)+poly([T,Bl,Br],`fill="${g.lin('#e3f6fd','#8cc4de')}" opacity=".78"`);
  for(let i=0;i<N;i++){const a=out[i],b=out[i+1],c=cb(i);s+=poly([P0,a[0],b[0]],`fill="${mix(c,'#ffffff',.25)}" opacity=".9"`);if(a[1]&&b[1])s+=poly([a[0],a[1],b[1],b[0]],`fill="${c}" stroke="${c}" stroke-width=".8" opacity=".95"`)}
  const ed=dn?'#d8f0fb':'#5f9fc4';s+=poly([[T[0]-1,T[1]+14],[T[0]-7,T[1]+28],[Bl[0]+20,Bl[1]-9],[Bl[0]+34,Bl[1]-9]],'fill="#ffffff" opacity=".35"')+ln([T,Bl,Br,T],ed,2.6)+ln([T,o(T),o(Br),Br],ed,1.8);
  return s+ln([[P0[0]+NL[0]*46,P0[1]+NL[1]*46],[P0[0]-NL[0]*34,P0[1]-NL[1]*34]],L.ink,1.5,'stroke-dasharray="4 5" opacity=".65"')}});

const SYM='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' '),MASS=[1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40,45,48,51,52,55,56,59,58,63,64,69,74,75,80,79,84];
def('bohratom',{n:'اتم و لایه‌های الکترونی',en:'Atom, electron shells',g:'phys',k:'بور الکترون پروتون نوترون عنصر هسته عدد اتمی یون Bohr model electron shell nucleus element ion proton',
 d:{z:11,charge:0,spin:1,lab:1,tilt:0},
 par:[['z','عدد اتمی|Atomic number',1,36,1],['charge','بار یون|Ion charge',-2,3,1],['spin','گردش الکترون|Electron motion',0,1,1],['lab','نماد عنصر|Element symbol',0,1,1],['tilt','زاویه‌ی دید|Viewing tilt',0,70,1]],
 draw(p,g,L){const Z=p.z,ne=Z-Math.min(p.charge,Z);
  // aufbau order 1s 2s 2p 3s 3p 4s 3d 4p (Cr, Cu exceptions); cations lose the outermost electrons first
  const fill=e=>{const e0=e,q=[0,0,0,0];[[0,2],[1,2],[1,6],[2,2],[2,6],[3,2],[2,10],[3,99]].forEach(([n,m])=>{const t=Math.min(m,e);q[n]+=t;e-=t});if(e0===24||e0===29){q[3]--;q[2]++}return q},q=fill(Math.max(Z,ne));for(let i=ne;i<Z;i++){let n=3;while(n>0&&!q[n])n--;q[n]--}
  const ns=Math.max(1,q.filter(v=>v>0).length),A=MASS[Z-1],R0=Math.min(30,8+Math.cbrt(A)*5),gp=Math.min(30,(126-R0)/ns),ky=cos(p.tilt*PI/180),Rn=i=>R0+gp*(i+.95);let s=glow(0,0,R0*.8,R0*1.9,L.b,.05,6);
  const ring=(i,a)=>`<path d="M${f(a*Rn(i))} 0A${f(Rn(i))} ${f(Rn(i)*ky)} 0 0 1 ${f(-a*Rn(i))} 0" fill="none" stroke="${lt(L.a,.15)}" stroke-width="2.2" opacity=".75"/>`;for(let i=ns-1;i>=0;i--)s+=el(0,0,Rn(i),Rn(i)*ky,L.a,'opacity=".07"')+ring(i,-1);
  const N=[];for(let i=0;i<A;i++){const z=1-(2*i+1)/A,t=Math.sqrt(1-z*z),a=i*2.39996,d=A<2?0:A<5?6.5:R0-6;N.push([cos(a)*t*d,sin(a)*t*d,z*d,(i*Z)%A<Z])}const br=A<5?8.5:Math.max(6,R0*.32);s+=N.sort((a,b)=>a[2]-b[2]).map(c=>ball(g,c[0],c[1],br,c[3]?'#e2503d':'#8d9ab0')).join('');
  for(let i=0;i<ns;i++){s+=ring(i,1);const n=q[i],T=5+i*3.2,R=Rn(i);for(let k=0;k<n;k++){const a=(k/n*PI2+i*.6)%PI2,b=ball(g,0,0,n>12?5.6:6.6,L.d)+st('M-2.6 0h5.2','#ffffff',1.6);s+=p.spin?run(`M${f(R)} 0A${f(R)} ${f(R*ky)} 0 0 1 ${f(-R)} 0A${f(R)} ${f(R*ky)} 0 0 1 ${f(R)} 0`,T,a/PI2*T,b):`<g transform="translate(${f(cos(a)*R)} ${f(sin(a)*R*ky)})">${b}</g>`}}
  if(p.lab){const c=p.charge,y=Rn(ns-1)*ky,t=c?['','','²','³'][Math.abs(c)]+(c>0?'⁺':'⁻'):'';s+=tx(0,y+42,SYM[Z-1]+t,L.ink,30)+tx(0,y+66,q.slice(0,ns).join(' · '),L.ink,18,'middle',400)}
  return s}});

def('magnet',{n:'آهن‌ربا و خطوط میدان',en:'Magnet and field lines',g:'phys',k:'مغناطیس میدان دوقطبی قطب براده قطب‌نما magnetic dipole field lines bar magnet compass filings',
 d:{len:110,lines:8,fil:0,comp:1,flip:0},box:()=>({x:-192,y:-137,width:384,height:274}),
 par:[['len','طول آهن‌ربا|Magnet length',50,190,1],['lines','خطوط میدان|Field lines',3,14,1],['fil','براده‌ی آهن|Iron filings',0,100,1],['comp','قطب‌نما|Compasses',0,1,1],['flip','جابه‌جایی قطب‌ها|Swap poles',0,1,1]],
 draw(p,g,L){const l=p.len/2,h=20,a=l-9,sg=p.flip?1:-1,r=rng(20),X=188,Y=133;
  // two-pole model of a finite dipole: north at sg·a, south at −sg·a
  const B=(x,y)=>{const u=x-sg*a,v=x+sg*a,p1=Math.pow(u*u+y*y+1,1.5),p2=Math.pow(v*v+y*y+1,1.5);return[u/p1-v/p2,y/p1-y/p2]};let s='';
  if(p.fil){let d='',d2='';for(let i=0;i<p.fil*7;i++){const x=(r()-.5)*2*X,y=(r()-.5)*2*Y;if(Math.abs(x)<l+3&&Math.abs(y)<h+3)continue;const b=B(x,y),m=Math.hypot(...b);if(r()>.25+Math.min(1,m*4000))continue;const k=4.6/m,q=`M${f(x-b[0]*k)} ${f(y-b[1]*k)}L${f(x+b[0]*k)} ${f(y+b[1]*k)}`;i%2?d+=q:d2+=q}s+=st(d,mix(L.ink,L.paper,.3),1.6)+st(d2,mix(L.ink,L.paper,.5),1.3)}
  const hd=(q,v,w,fx)=>`<path d="M7 0L-5 -5.5V5.5Z" fill="${L.a}" transform="translate(${f(q[0])} ${f(q[1])}) rotate(${f(Math.atan2(w[1]-v[1],w[0]-v[0])*57.296+(fx?180:0))})"/>`,n=p.lines;let li='',hs='';
  // lines leave the north pole at equal steps of solid angle; those that leave the frame return by mirror symmetry
  [-1,1].forEach(k=>{for(let i=0;i<n;i++){const c=1-2*(i+.35)/(n+.2),t=Math.acos(clamp(c,-1,1));let x=sg*a+sg*cos(t)*7,y=k*sin(t)*7,ok=0;const P=[[x,y]];for(let j=0;j<900;j++){let b=B(x,y),m=Math.hypot(...b);b=B(x+b[0]/m*1.1,y+b[1]/m*1.1);m=Math.hypot(...b);x+=b[0]/m*2.2;y+=b[1]/m*2.2;if(Math.hypot(x+sg*a,y)<6){ok=1;P.push([x,y]);break}if(Math.abs(x)>X||Math.abs(y)>Y){P.push([x,y]);break}if(j%5===4)P.push([x,y])}
   li+=sm(P);const j=ok?Math.floor(P.length/2):Math.floor(P.length*.55);if(j>1&&j<P.length-1&&(Math.abs(P[j][0])>l+6||Math.abs(P[j][1])>h+6))hs+=hd(P[j],P[j-1],P[j+1]);if(!ok&&P.length>3){const M=P.map(e=>[-e[0],e[1]]);li+=sm(M);if(j>1&&j<M.length-1)hs+=hd(M[j],M[j-1],M[j+1],1)}}});
  s+=st(li,L.a,2.2)+hs;
  const E=[14,-11],N='#d8432f',S='#3a6fc4',lc=p.flip?S:N,rr=p.flip?N:S;s+=poly([[-l,-h],[0,-h],[E[0],-h+E[1]],[-l+E[0],-h+E[1]]],`fill="${lt(lc,.42)}"`)+poly([[0,-h],[l,-h],[l+E[0],-h+E[1]],[E[0],-h+E[1]]],`fill="${lt(rr,.42)}"`)+poly([[l,-h],[l+E[0],-h+E[1]],[l+E[0],h+E[1]],[l,h]],`fill="${dk(rr,.35)}"`)+rc(-l,-h,l+.5,2*h,g.lin(lt(lc,.14),dk(lc,.16)))+rc(0,-h,l,2*h,g.lin(lt(rr,.14),dk(rr,.16)))+tx(-l*.55,9,p.flip?'S':'N','#ffffff',26)+tx(l*.55,9,p.flip?'N':'S','#ffffff',26);
  if(p.comp)[[0,-92],[0,96],[-l-44,-44],[l+50,-40],[-l-46,48],[l+44,50]].forEach(([x,y])=>{if(Math.abs(x)>X-16)return;const b=B(x,y);s+=el(x+1.5,y+2,16,16,'#1a1230','opacity=".25"')+el(x,y,16,16,g.lin('#f3d98c','#9c7426'))+el(x,y,12.6,12.6,'#fdfbf4')+`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(Math.atan2(b[1],b[0])*57.296)})"><path d="M11 0L0 -3.6V3.6Z" fill="#d8432f"/><path d="M-11 0L0 -3.6V3.6Z" fill="#5d6877"/><circle r="1.8" fill="#2c3340"/></g>`});
  return s}});

def('pendulum',{n:'آونگ',en:'Pendulum',g:'phys',k:'نوسان دوره تناوب گرانش نیرو انرژی pendulum oscillation period gravity tension harmonic motion',
 d:{len:170,amp:28,world:'earth',forces:1,ghost:4},
 par:[['len','طول آونگ|Length',70,240,1],['amp','دامنه (درجه)|Amplitude (degrees)',5,60,1],['world','گرانش|Gravity',['earth:زمین|Earth','moon:ماه|Moon','mars:مریخ|Mars','jupiter:مشتری|Jupiter']],['forces','نیروها|Forces',0,1,1],['ghost','ردّ حرکت|Motion trace',0,8,1]],
 draw(p,g,L){const G={earth:9.81,moon:1.62,mars:3.71,jupiter:24.8}[p.world],l=p.len,th=p.amp*PI/180,T=(PI2*Math.sqrt(l/100/G)*(1+th*th/16)).toFixed(2),y0=-l/2-16,R=17,at=a=>[sin(a)*l,y0+cos(a)*l],hw=Math.max(70,sin(th)*l+34);let s=rc(-hw-18,y0-16,2*hw+36,14,g.lin('#c99a68','#83583a'),3)+rc(-hw-18,y0-16,2*hw+36,4,'#e3bb8b',2);
  s+=ln([[0,y0],[0,y0+l]],L.ink,1.4,'stroke-dasharray="4 6" opacity=".55"')+ln(Array.from({length:21},(_,i)=>at(-th+i/10*th)),L.a,2,'stroke-dasharray="6 6" opacity=".7"');
  for(let i=0;i<p.ghost;i++){const q=at(-th*cos((i+1)/(p.ghost+1)*PI));s+=`<g opacity="${(.34-.2*i/p.ghost).toFixed(2)}">${ln([[0,y0],q],L.ink,2)}${el(q[0],q[1],R,R,L.b)}</g>`}
  // forces at the turning point: T = mg·cosθ, so the net force points along the arc
  const e=at(-th),m=24+Math.sqrt(G)*11,t=m*cos(th)+R*.6;if(p.forces)s+=el(e[0],e[1],R,R,'none',`stroke="${L.b}" stroke-width="2" stroke-dasharray="4 4"`);
  s+=`<g transform="translate(0 ${f(y0)})"><g transform="rotate(${p.amp})">${ln([[0,0],[0,l-R]],mix(L.ink,'#8a8f9c',.35),2.6)}${rc(-4,l-R-7,8,9,g.lin('#e9eef3','#7b8896',0),1.5)}<animateTransform attributeName="transform" type="rotate" values="${Array.from({length:25},(_,i)=>f(p.amp*cos(i/24*PI2))).join(';')}" dur="${T}s" begin="-0s" repeatCount="indefinite"/></g><g transform="translate(${f(sin(-th)*l)} ${f(cos(th)*l)})">${ball(g,0,0,R,L.b)}<animateTransform attributeName="transform" type="translate" values="${Array.from({length:25},(_,i)=>{const a=-th*cos(i/24*PI2);return f(sin(a)*l)+' '+f(cos(a)*l)}).join(';')}" dur="${T}s" begin="-0s" repeatCount="indefinite"/></g></g>`;
  if(p.forces)s+=arr([e,[e[0],e[1]+m/2],[e[0],e[1]+m+R*.6]],L.d,4.5)+arr([e,[e[0]+sin(th)*t/2,e[1]-cos(th)*t/2],[e[0]+sin(th)*t,e[1]-cos(th)*t]],L.a,4.5)+tx(e[0]-11,e[1]+m+8,'mg',L.ink,18,'end')+tx(e[0]+sin(th)*t*.6-14,e[1]-cos(th)*t*.6-4,'T',L.ink,18,'end');
  return s+ball(g,0,y0,6,'#9aa6b3')}});

def('springmass',{n:'جرم و فنر',en:'Mass on a spring',g:'phys',k:'نوسانگر هوک میرایی ارتعاش فنر Hooke spring oscillator damping vibration harmonic',
 d:{k:50,m:45,amp:32,damp:15,plot:1},
 par:[['k','سختی فنر|Stiffness',10,100,1],['m','جرم|Mass',10,100,1],['amp','دامنه|Amplitude',0,55,1],['damp','میرایی|Damping',0,100,1],['plot','نمودار جابه‌جایی|Displacement plot',0,1,1]],
 draw(p,g,L){const y0=-120,rest=88+Math.min(70,p.m/p.k*17),w0=Math.sqrt((.3+p.k/40)/(.3+p.m/40)),z=p.damp*.0022,T=2.4/(w0*Math.sqrt(1-z*z)),en=t=>p.amp*Math.exp(-z*w0*t*PI2/2.4),x=t=>en(t)*cos(PI2*t/T),sz=16+p.m*.22,x0=p.plot?-104:0,N=p.damp?5:1,K=N*16,Q=Array.from({length:K+1},(_,i)=>x(i/K*N*T)),dur=(N*T).toFixed(2),ym=y0+rest+sz*.92;
  let s=rc(x0-62,y0-14,124,14,g.lin('#8d99a7','#59636f'),2);for(let i=0;i<9;i++)s+=st(`M${x0-56+i*14} ${y0-14}l8 -9`,mix(L.ink,L.paper,.35),2);
  // coil: back and front half turns; the group stretches with the mass
  const n=9,c=19,d2=v=>v.toFixed(2);let a='',b='';for(let i=0;i<n;i++){const u=i/n*100,v=(i+1)/n*100;a+=`M${-c} ${d2(u+2)}C${-c} ${d2(u+8)} ${c} ${d2(u+2)} ${c} ${d2(u+7)}`;b+=`M${c} ${d2(u+7)}C${c} ${d2(u+11)} ${-c} ${d2(v-3)} ${-c} ${d2(v+2)}`}
  const sc=v=>((v-18)/104).toFixed(3),V='vector-effect="non-scaling-stroke"';s+=ln([[x0,y0],[x0,y0+9]],'#7b8896',5)+`<g transform="translate(${x0} ${y0+9})"><g transform="scale(1 ${sc(rest+Q[0])})">${st(b,dk(L.a,.42),5,V)}${st(a,L.a,6,V)}${st(a,lt(L.a,.55),1.8,V)}<animateTransform attributeName="transform" type="scale" values="${Q.map(q=>'1 '+sc(rest+q)).join(';')}" dur="${dur}s" begin="-0s" repeatCount="indefinite"/></g></g>`;
  const hh=2*sz*.92;s+=ln([[x0-62,ym],[p.plot?-20:62,ym]],L.ink,1.4,'stroke-dasharray="4 6" opacity=".6"')+`<g transform="translate(${x0} ${f(y0+rest+Q[0])})">${ln([[0,-9],[0,2]],'#7b8896',5)+poly([[-sz,0],[-sz+9,-7],[sz+9,-7],[sz,0]],`fill="${lt(L.b,.4)}"`)+poly([[sz,0],[sz+9,-7],[sz+9,hh-7],[sz,hh]],`fill="${dk(L.b,.38)}"`)+rc(-sz,0,2*sz,hh,g.lin(lt(L.b,.14),dk(L.b,.16)))+tx(0,hh/2+7,'m','#ffffff',20)}<animateTransform attributeName="transform" type="translate" values="${Q.map(q=>x0+' '+f(y0+rest+q)).join(';')}" dur="${dur}s" begin="-0s" repeatCount="indefinite"/></g>`;
  if(p.plot){const X=-20,W=200,P=[],up=[],lo=[];for(let i=0;i<=120;i++){const t=i/10,q=X+i/120*W;P.push([q,ym+x(t)]);up.push([q,ym-en(t)]);lo.push([q,ym+en(t)])}s+=ln([[X,ym-72],[X,ym+72]],L.ink,2)+arr([[X,ym],[X+W*.5,ym],[X+W+16,ym]],L.ink,2)+(p.damp?ln(up,L.c,1.8,'stroke-dasharray="5 5"')+ln(lo,L.c,1.8,'stroke-dasharray="5 5"'):'')+ln(P,L.b,3.6)+tx(X+W+10,ym+26,'t',L.ink,20)+tx(X-12,ym-58,'x',L.ink,20)}
  return s}});

def('lensray',{n:'عدسی و پرتوها',en:'Lens ray diagram',g:'phys',k:'عدسی همگرا واگرا کانون تصویر اپتیک پرتو convex concave lens focal length image optics ray diagram',
 d:{kind:'convex',f:62,obj:120,h:42,lab:1},box:()=>({x:-212,y:-122,width:424,height:244}),
 par:[['kind','نوع عدسی|Lens type',['convex:همگرا|Converging','concave:واگرا|Diverging']],['f','فاصله‌ی کانونی|Focal length',35,100,1],['obj','فاصله‌ی جسم|Object distance',25,200,1],['h','بلندی جسم|Object height',15,60,1],['lab','نشانه‌ها|Marks',0,1,1]],
 draw(p,g,L){const cx=p.kind==='convex',F=cx?p.f:-p.f,u=p.obj,h=p.h,X=210,Y=120,df=u-F,v=Math.abs(df)<.01?1e5:u*F/df,hi=-h*v/u;let s=ln([[-X,0],[X,0]],L.ink,1.8,'opacity=".75"');
  [-2,-1,1,2].forEach(k=>{const x=k*p.f;if(Math.abs(x)<X-4)s+=el(x,0,4,4,L.ink)});
  // the three principal rays: [height at the lens, slope after the lens, colour]
  let ry='';[[-h,h/F,L.b],[0,h/u,L.d],[Math.abs(df)<.01?999:h*F/df,0,L.c]].forEach(([y,sl,c])=>{if(Math.abs(y)>110)return;const hd=(x,yy,an)=>`<path d="M8 0L-6 -6V6Z" fill="${c}" transform="translate(${f(x)} ${f(yy)}) rotate(${f(an*57.296)})"/>`;ry+=ln([[-u,-h],[0,y],[X,y+sl*X]],c,2.8)+hd(-u*.45,-h+(y+h)*.55,Math.atan2(y+h,u))+hd(X*.42,y+sl*X*.42,Math.atan(sl));if(v<0){const e=Math.max(v,-X*1.3);ry+=ln([[0,y],[e,y+sl*e]],c,1.8,'stroke-dasharray="5 5" opacity=".8"')}});
  s+=`<g clip-path="${g.clip('b',`<rect x="${-X}" y="${-Y}" width="${2*X}" height="${2*Y}"/>`)}">${ry}</g>`;
  // candle as object, its image to scale; a virtual image is dashed
  const cd=(x,y,o)=>{const H=Math.abs(y),w=Math.min(6,2+H*.08),c='#d9644a',fm=(a,b,t)=>`M0 ${f(H*.68)}C${f(-H*a)} ${f(H*.8)} ${f(-H*a*.2)} ${f(H*.9*t)} 0 ${f(H*t)}C${f(H*a*.2)} ${f(H*.9*t)} ${f(H*a)} ${f(H*.8)} 0 ${f(H*.68)}Z`;return`<g transform="translate(${f(x)} 0) scale(1 ${y<0?-1:1})" ${o?'opacity=".65"':''}>${rc(-w,0,2*w,H*.66,g.lin(lt(c,.5),dk(c,.12),0),0,o?`stroke="${c}" stroke-width="1.5" stroke-dasharray="4 3"`:'')}${pth(fm(.16,0,1),'fill="#ffa726"')}${pth(fm(.08,0,.9),'fill="#fff0b0"')}</g>`};
  s+=cd(-u,-h,0);if(Math.abs(v)<X-4&&Math.abs(hi)<Y-6)s+=cd(v,-hi,v<0);
  const R=112,b=clamp(1500/p.f,14,40),a=`fill="${g.lin('#d5f0fb','#6fb4d8',0)}" opacity=".62" stroke="#5a9fc4" stroke-width="2"`,e=f(b*.5+3),q=f(b*.5-7);
  if(p.lab)[-2,-1,1,2].forEach(k=>{const x=k*p.f,o=v>0&&Math.abs(x-v)<20;if(Math.abs(x)<X-16)s+=`<text x="${f(x)}" y="${o?-12:24}" font-size="18" font-weight="700" text-anchor="middle" fill="${L.ink}" stroke="${L.paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${Math.abs(k)>1?'2':''}F</text>`});
  return s+(cx?pth(`M0 ${-R}Q${f(b)} 0 0 ${R}Q${f(-b)} 0 0 ${-R}Z`,a)+st(`M-1 ${-R+20}Q${f(-b*.52)} -30 ${f(-b*.33)} 22`,'#ffffff',3,'opacity=".85"'):pth(`M${-e} ${-R}H${e}Q${-q} 0 ${e} ${R}H${-e}Q${q} 0 ${-e} ${-R}Z`,a)+st(`M${f(-e+6)} ${-R+10}Q${f(q*.4-2)} -40 ${f(-1)} -10`,'#ffffff',2.6,'opacity=".85"'))}});

const BAND=['#16161a','#7a4a26','#d3301f','#ef8420','#f4d22c','#3f9a46','#2f62c4','#8044b0','#8b8f96','#f7f7f7'];
def('circuit',{n:'مدار الکتریکی',en:'Electric circuit',g:'phys',k:'باتری لامپ مقاومت کلید اهم جریان ولتاژ battery bulb resistor switch Ohm current voltage circuit',
 d:{v:9,r:22,on:1,bulbs:1,lab:1},
 par:[['v','ولتاژ V|Voltage V',1,24,1],['r','مقاومت Ω|Resistance Ω',1,99,1],['on','کلید بسته|Switch closed',0,1,1],['bulbs','شمار لامپ (۱۰ اهم)|Bulbs (10 Ω each)',1,3,1],['lab','نوشتن مقدارها|Show values',0,1,1]],
 draw(p,g,L){const I=p.on?p.v/(p.r+10*p.bulbs):0,q=clamp(Math.sqrt(I*I*10/6),0,1),X=150,Y=88,cu=night(L)?'#d6976a':'#a5623a';let s='';const W=d=>st(d,dk(cu,.35),8)+st(d,cu,5.4)+`<g transform="translate(-1 -1.4)">${st(d,lt(cu,.5),1.6)}</g>`;
  s+=W(`M-64 ${Y}H${-X}V34`)+W(`M${-X} -34V${-Y}H${X}V-46`)+W(`M${X} 46V${Y}H64`);
  if(I>.004){const T=clamp(1.25/I,3,60);for(let i=0;i<16;i++)s+=run(`M64 ${Y}H${X}V${-Y}H${-X}V${Y}H-64`,T,(i+.4)*T/16,`<circle r="6" fill="${L.d}"/><path d="M-3 0h6" stroke="#ffffff" stroke-width="1.8"/>`)}
  s+=rc(-72,Y-9,12,18,g.tube('#dfe5eb'),2)+hcyl(g,-62,Y,34,25,'#d98a2e',8)+hcyl(g,-28,Y,86,25,'#4d5a70',8,'#8d99a7')+tx(-50,Y+9,'+','#ffffff',26)+tx(44,Y+8,'−','#ffffff',26)+(p.lab?tx(4,Y+7,p.v+' V','#ffffff',20):'');
  s+=rc(-X-15,-44,30,88,g.lin('#f3ead8','#c9b794',0),6)+ball(g,-X,32,7.5,'#d5a83c')+ball(g,-X,-32,7.5,'#d5a83c')+`<g transform="translate(${-X} 32) rotate(${p.on?0:38})">${rc(-4,-68,8,68,g.lin('#f0f3f6','#76828f',0),3)}${rc(-6,-88,12,24,g.lin('#e2503d','#9c2a1c',0),5)}</g>`+ball(g,-X,32,4.5,'#f3d98c');
  // resistor with its true colour code (two digits, multiplier, 5 % gold)
  const d1=p.r<10?p.r:Math.floor(p.r/10),d2=p.r<10?0:p.r%10,mu=p.r<10?'#d5a83c':BAND[0];s+=ln([[X,-50],[X,50]],'#b9c3ce',4)+`<g transform="translate(${X} 0) rotate(90)">${pth('M-42 0C-42 -20 -28 -19 -22 -13H22C28 -19 42 -20 42 0C42 20 28 19 22 13H-22C-28 19 -42 20 -42 0Z',`fill="${g.tube('#e6cf9e')}"`)}${[[-31,BAND[d1],16.6],[-14,BAND[d2],13],[1,mu,13],[30,'#c9972e',16.6]].map(([x,c,h])=>rc(x-3.5,-h+.5,7,2*h-1,c)+rc(x-3.5,-h*.62,7,h*.3,'#ffffff',0,'opacity=".35"')).join('')}</g>`+(p.lab?tx(X-28,7,p.r+' Ω',L.ink,20,'end'):'');
  for(let i=0;i<p.bulbs;i++){const x=(i-(p.bulbs-1)/2)*84,y=-Y,c=mix('#dfe8ef','#ffd23a',q);if(q>.03)s+=glow(x,y-40,26,38+q*42,'#ffce3a',(.03+q*.09).toFixed(2),7);s+=rc(x-20,y-6,40,14,g.lin('#5d6877','#2c3340'),4)+rc(x-10,y-20,20,16,g.lin('#e9eef3','#7b8896',0),2)+st(`M${x-10} ${y-15}h20M${x-10} ${y-10}h20`,'#5d6877',1.4)+pth(`M${x-9} ${y-20}C${x-10} ${y-31} ${x-25} ${y-35} ${x-25} ${y-52}A25 25 0 0 1 ${x+25} ${y-52}C${x+25} ${y-35} ${x+10} ${y-31} ${x+9} ${y-20}Z`,`fill="${g.lin(lt(c,.55),c)}" opacity=".9" stroke="${mix('#8fa3b5','#e0a92e',q)}" stroke-width="1.8"`)+st(`M${x-5} ${y-20}L${x-10} ${y-48}l5 6l5 -7l5 7l5 -6L${x+5} ${y-20}`,q>.05?'#e0660a':'#5d6877',2.2)+st(`M${x-16} ${y-55}q2 -11 12 -14`,'#ffffff',3.6,'opacity=".9"')}
  return s+(p.lab?tx(0,2,'I = '+(I<.1?(I*1000).toFixed(0)+' mA':I.toFixed(2)+' A'),L.ink,24):'')}});

def('laserbeam',{n:'لیزر، نمونه و آشکارساز',en:'Laser, sample and detector',g:'phys',k:'لیزر جذب بیر لامبرت طیف سنجی نور آشکارساز laser absorbance Beer Lambert spectroscopy detector transmittance cuvette',
 d:{nm:532,conc:40,path:46,power:70,lab:1},
 par:[['nm','طول موج nm|Wavelength nm',400,700,2],['conc','غلظت نمونه|Concentration',0,100,1],['path','طول مسیر|Path length',20,90,1],['power','توان لیزر|Laser power',10,100,1],['lab','نوشتن عبور|Show transmittance',0,1,1]],
 draw(p,g,L){const C=wl(p.nm),k=p.conc*p.path*.00055,tr=Math.pow(10,-k),y=-14,a=-p.path/2+10,b=p.path/2+10,w=2.4+p.power*.05,i0=.45+p.power*.0055,r=rng(7);let s='';
  s+=poly([[-196,64],[-168,46],[214,46],[188,64]],`fill="${g.lin('#76828f','#8d99a7')}"`)+rc(-196,64,384,10,g.lin('#59636f','#3a4250'))+poly([[188,64],[214,46],[214,56],[188,74]],'fill="#2c3340"');let h='';for(let i=0;i<14;i++)h+=`M${-172+i*27} 58h3M${-160+i*27} 51h3`;s+=st(h,'#3a4250',2.4);
  [-150,-104,168].forEach(x=>s+=rc(x-4,y,8,70,g.lin('#dfe5eb','#6c7886',0))+el(x,57,16,4.5,'#2c3340')+el(x,55,16,4.5,'#a7b2be'));
  const beam=(x0,x1,o)=>{const e=Math.max(.05,o);return[[2.2,.18,C],[1.2,.5,C],[.5,1,mix(C,'#ffffff',.6)]].map(([m,v,c])=>rc(x0,y-w*m,x1-x0,2*w*m,c,0,`opacity="${(e*v).toFixed(3)}"`)).join('')};s+=beam(-78,a,i0);
  // cell with solution of the complementary colour; the beam decays exponentially inside (Beer–Lambert)
  const top=-62,bot=44,E=[16,-11],sc=mix('#d8f0fa',p.nm<450?'#f2d23a':p.nm<500?'#f0963a':p.nm<570?'#e0447a':p.nm<610?'#5a5fd8':'#2fa0c8',.12+p.conc*.0078);
  s+=poly([[a,top],[b,top],[b+E[0],top+E[1]],[a+E[0],top+E[1]]],'fill="#ffffff" opacity=".6"')+poly([[b,top],[b+E[0],top+E[1]],[b+E[0],bot+E[1]],[b,bot]],'fill="#a9c8d8" opacity=".8"')+rc(a,top,b-a,bot-top,'#eaf6fb',0,'opacity=".75"')+poly([[b,-44],[b+E[0],-44+E[1]],[b+E[0],bot+E[1]],[b,bot]],`fill="${dk(sc,.25)}" opacity=".85"`)+poly([[a+3,-44],[b,-44],[b+E[0],-44+E[1]],[a+E[0],-44+E[1]]],`fill="${lt(sc,.45)}"`)+rc(a+3,-44,b-a-6,bot+41,g.lin(lt(sc,.2),sc));
  for(let i=0;i<p.conc*.34;i++)s+=ball(g,a+8+r()*(b-a-16),-36+r()*72,2.8,dk(sc,.12));for(let i=0;i<16;i++)s+=beam(a+(b-a)*i/16,a+(b-a)*(i+1)/16+.3,i0*Math.pow(10,-k*(i+.5)/16));
  s+=rc(a,top,b-a,bot-top,'none',3,'stroke="#ffffff" stroke-width="3" opacity=".95"')+rc(a-1.5,top-1.5,b-a+3,bot-top+3,'none',4,'stroke="#7fa6ba" stroke-width="1.3"')+st(`M${a+6} ${top+8}V${bot-14}`,'#ffffff',3,'opacity=".8"')+rc(a-8,bot,b-a+16,14,g.lin('#76828f','#3a4250'),2)+beam(b,146,i0*tr);
  s+=st(`M-184 ${y+6}Q-206 ${y+8} -204 50`,'#4d5766',5)+hcyl(g,-184,y,98,24,'#59657a',9,'#76828f')+hcyl(g,-86,y,10,12,'#b9c3ce',5)+el(-76,y,4,7.5,lt(C,.55))+rc(-172,y-24,5,48,L.b,0,'opacity=".9"')+rc(-160,y-24,5,48,L.b,0,'opacity=".9"')+el(-112,y-10,4,4,'#7fe08a');
  s+=poly([[196,y-26],[204,y-32],[204,y+22],[196,y+28]],'fill="#6c7886"')+rc(146,y-32,50,64,g.lin('#e9edf1','#9aa6b3'),6)+el(147,y,6,17,'#2c3340')+el(147,y,4,12,mix('#2c3340',C,Math.min(1,i0*tr*1.1)));
  if(p.lab)s+=ln([[171,y-32],[171,y-48]],'#76828f',4)+rc(130,y-84,82,37,g.lin('#59657a','#2f394a'),6)+rc(136,y-79,70,27,'#0f2418',3)+tx(171,y-59,(tr<.0995?(tr*100).toFixed(1):Math.round(tr*100))+'%','#8df0a8',20);
  return s}});

/* ───────── SPACE ───────── */
/* Night side of a ball: stacked crescents away from the top-left light */
const dusk=(R,c,o,n=11)=>{let b='';for(let i=0;i<n;i++){const t=i/n,d=R*(.62-t*.5),q=R*(1.22-t*.1),e=R+2;b+=`<path d="M${f(-e)} 0a${f(e)} ${f(e)} 0 1 1 ${f(2*e)} 0a${f(e)} ${f(e)} 0 1 1 ${f(-2*e)} 0ZM${f(-d-q)} ${f(-d)}a${f(q)} ${f(q)} 0 1 0 ${f(2*q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2*q)} 0Z" fill="${c}" opacity="${o}"/>`}return b};
const PT={saturn:['#e9cf97','#c9a066','#f4e3b8','#b98f5a','#dcbc84'],jupiter:['#e3c3a0','#b5764e','#f3e3cd','#a8603f','#d9ab82'],ice:['#8fd6e6','#6cbcd8','#b9eaf2','#5aa9cf','#a4e0ec'],rock:['#c97850','#a85a3a','#dd9870','#8f4a32','#c26c46']};
def('ringplanet',{n:'سیاره‌ی حلقه‌دار',en:'Ringed planet',g:'space',k:'زحل مشتری حلقه قمر نجوم سیاره Saturn planet rings moon astronomy gas giant',
 d:{tilt:24,ring:62,gap:35,kind:'saturn',moons:2},
 par:[['tilt','تمایل حلقه|Ring tilt',0,80,1],['ring','پهنای حلقه|Ring width',0,100,1],['gap','شکاف حلقه|Ring gap',0,100,1],['kind','نوع سیاره|Planet type',['saturn:غول گازی طلایی|Golden gas giant','jupiter:غول گازی نواری|Banded gas giant','ice:غول یخی|Ice giant','rock:سنگی|Rocky']],['moons','قمر|Moons',0,5,1]],
 draw(p,g,L){const R=74,C=PT[p.kind],k=Math.max(.02,sin(p.tilt*PI/180)),r=rng(44),i0=R*1.24,W=p.ring*.86,n=Math.round(W/2.4),O=i0+W;let bk='',fr='';
  for(let i=0;i<n;i++){const t=i/n,q=i0+t*W;if(Math.abs(t-.62)<p.gap*.0013)continue;const a=`fill="none" stroke="${mix(mix(C[2],C[1],.5+.5*sin(i*1.7)*cos(i*.6)),'#ffffff',.12)}" stroke-width="2.7" opacity="${t<.18?.5:.94}"`;bk+=`<path d="M${f(-q)} 0A${f(q)} ${f(q*k)} 0 0 1 ${f(q)} 0" ${a}/>`;fr+=`<path d="M${f(q)} 0A${f(q)} ${f(q*k)} 0 0 1 ${f(-q)} 0" ${a}/>`}
  // the planet's shadow falls on the far side of the rings, the rings' shadow on the globe
  if(n)bk+=`<g clip-path="${g.clip('sh',`<path d="M${f(-O)} 0A${f(O)} ${f(O*k)} 0 0 1 ${f(O)} 0H${f(i0)}A${f(i0)} ${f(i0*k)} 0 0 0 ${f(-i0)} 0Z"/>`)}">${poly([[R*.5,0],[R*1.02,0],[O*.92,-O*k-20],[R*.75,-O*k-20]],'fill="#120e24" opacity=".3"')}${poly([[R*.4,0],[R*1.1,0],[O*1.02,-O*k-20],[R*.62,-O*k-20]],'fill="#120e24" opacity=".22"')}</g>`;
  let b=`<circle r="${R}" fill="${C[0]}"/>`,y=-R,i=0;const sq=k*.34;while(y<R){const h=5+r()*13,w=Math.sqrt(Math.max(0,R*R-y*y))+6,y2=y+h,w2=Math.sqrt(Math.max(0,R*R-Math.min(R,y2)**2))+6;b+=`<path d="M${f(-w)} ${f(y)}Q0 ${f(y+w*sq*2)} ${f(w)} ${f(y)}L${f(w2)} ${f(y2)}Q0 ${f(y2+w2*sq*2)} ${f(-w2)} ${f(y2)}Z" fill="${C[i++%5]}" opacity=".85"/>`;y=y2}
  if(p.kind==='jupiter')b+=el(24,32,16,9,'#c04a2c')+el(23,31,10,5,'#e2846a')+st('M4 38q18 14 40 2','#f3e3cd',2);if(p.kind==='rock'){for(let i=0;i<16;i++){const a=r()*6.28,d=Math.sqrt(r())*R*.85,q=3+r()*8,x=cos(a)*d,yy=sin(a)*d;b+=el(x,yy,q,q*.8,C[3],'opacity=".7"')+el(x+q*.18,yy+q*.18,q*.8,q*.6,C[2],'opacity=".5"')}b+=el(0,-R*.98,26,11,'#f3f0ec')}
  if(n)b+=`<path d="M${-R-9} 0A${R+9} ${f((R+9)*k+7)} 0 0 0 ${R+9} 0V8A${R+9} ${f((R+9)*k+16)} 0 0 1 ${-R-9} 8Z" fill="#1c0f2e" opacity=".3"/>`;
  b+=dusk(R,'#1c0f2e',.085)+glow(-R*.36,-R*.42,R*.08,R*.5,'#ffffff',.04,7);
  let s=`<g transform="rotate(-14)">${bk}<g clip-path="${g.clip('p',`<circle r="${R}"/>`)}">${b}</g>${fr}`;for(let i=0;i<p.moons;i++){const a=2.5+i*1.35,q=i0+Math.max(W,20)+16+i*7;s+=ball(g,cos(a)*q,sin(a)*q*Math.max(k,.12),4.5+i*37%5,['#cfd3da','#d9b48a','#a9b8c8','#e3d9c0','#b0a4c4'][i])}
  return s+'</g>'}});

def('solarsystem',{n:'منظومه‌ی شمسی',en:'Solar system',g:'space',k:'مدار سیاره خورشید کپلر نجوم عطارد زهره مریخ مشتری planets orbits Sun Kepler astronomy',
 d:{n:8,tilt:62,size:55,belt:1,speed:40},
 par:[['n','شمار سیاره|Planets',1,8,1],['tilt','زاویه‌ی دید|Viewing tilt',0,72,1],['size','بزرگی سیاره‌ها|Planet size',20,100,1],['belt','کمربند سیارک‌ها|Asteroid belt',0,1,1],['speed','سرعت مدار|Orbital speed',0,100,1]],
 draw(p,g,L){const ky=cos(p.tilt*PI/180),r=rng(28),A=[.39,.72,1,1.52,5.2,9.58,19.2,30],sz=[2.4,3.9,4.1,3,11,9.4,6.6,6.4],C=['#a99d94','#e6bd76','#3f86d8','#cf5c36','#d9a877','#e3c88e','#8fd6e6','#4166d8'],R=i=>30+i*17.6+(i>3?16:0),ph=[.12,.42,.68,.93,.3,.62,.87,.18],oc=mix(L.a,L.paper,.25);let s=glow(0,0,20,52,'#ffc23a',.07,8);
  for(let i=0;i<p.n;i++)s+=el(0,0,R(i),R(i)*ky,'none',`stroke="${oc}" stroke-width="1.7" opacity=".8"`);
  if(p.belt&&p.n>3){let d='',e='';for(let i=0;i<230;i++){const a=r()*PI2,q=R(3)+10+r()*15,t=`M${f(cos(a)*q)} ${f(sin(a)*q*ky)}h.1`;i%3?d+=t:e+=t}s+=st(d,mix('#a08f7c',L.ink,.15),1.7)+st(e,mix('#a08f7c',L.ink,.1),2.8)}
  const pl=[];for(let i=0;i<p.n;i++){const q=sz[i]*(.55+p.size*.0085),x=R(i),y=x*ky;let b=ball(g,0,0,q,C[i]);if(i===5){const e=t=>`<path d="M${f(t*q*1.9)} 0A${f(q*1.9)} ${f(q*.62)} 0 0 1 ${f(-t*q*1.9)} 0" fill="none" stroke="#c9a566" stroke-width="${f(q*.38)}"/>`;b=`<g transform="rotate(-16)">${e(-1)}${b}${e(1)}</g>`}if(i===4)b+=st(`M${f(-q*.86)} ${f(-q*.2)}Q0 ${f(q*.05)} ${f(q*.86)} ${f(-q*.2)}M${f(-q*.8)} ${f(q*.32)}Q0 ${f(q*.58)} ${f(q*.8)} ${f(q*.32)}`,'#a8603f',f(q*.17),'opacity=".7"');if(i===2)b+=pth(`M${f(-q*.5)} ${f(-q*.35)}q${f(q*.4)} ${f(-q*.4)} ${f(q*.7)} 0q${f(-q*.3)} ${f(q*.3)} ${f(-q*.1)} ${f(q*.8)}q${f(-q*.4)} ${f(-q*.2)} ${f(-q*.6)} ${f(-q*.8)}Z`,'fill="#6db35a" opacity=".9"');
   // Kepler order: period ∝ a^1.5, square-rooted so the outer planets still visibly move
   const T=Math.pow(A[i],.75)*9*(1.5-p.speed*.01),a=-ph[i]*PI2;pl.push([sin(a)*y,p.speed?run(`M${f(x)} 0A${f(x)} ${f(y)} 0 0 0 ${f(-x)} 0A${f(x)} ${f(y)} 0 0 0 ${f(x)} 0`,T,ph[i]*T,b):`<g transform="translate(${f(cos(a)*x)} ${f(sin(a)*y)})">${b}</g>`])}
  return s+pl.filter(q=>q[0]<0).map(q=>q[1]).join('')+(()=>{let q='';for(let i=0;i<16;i++)q+=`<path d="M-2.4 -18L0 ${i%2?-27:-23}L2.4 -18Z" fill="#f4a62a" transform="rotate(${i*22.5})"/>`;return q+ball(g,0,0,18,'#fbb52c')})()+pl.filter(q=>q[0]>=0).map(q=>q[1]).join('')}});

def('satellite',{n:'ماهواره و نوار برداشت',en:'Satellite with swath',g:'space',k:'سنجش از دور ماهواره مدار تصویر برداری رادار remote sensing orbit swath footprint radar lidar Earth observation',
 d:{alt:62,fov:42,sensor:'optical',lon:48,track:1},box:p=>({x:-172,y:f(-100-p.alt*1.05),width:344,height:f(278+p.alt*1.05)}),
 par:[['alt','ارتفاع مدار|Orbit altitude',20,100,1],['fov','میدان دید|Field of view',10,75,1],['sensor','سنجنده|Sensor',['optical:نوری|Optical','radar:راداری|Radar','lidar:لیدار|Lidar']],['lon','طول جغرافیایی|Longitude',-180,180,1],['track','ردّ زمینی|Ground track',0,1,1]],
 draw(p,g,L){const R=250,cy=R-10,ys=-38-p.alt*1.05,gy=46,C={optical:'#ffd45a',radar:'#ff7ad0',lidar:'#5af0a0'}[p.sensor],w=clamp((gy-ys)*Math.tan(p.fov*PI/360),8,120);let s='';
  // Earth patch ends in a soft curved edge
  s+=`<g clip-path="${g.clip('u','<path d="M-172 -60H172V120Q0 236 -172 120Z"/>')}">`+[14,10,6].map((e,i)=>el(0,cy,R+e,R+e,'#6fc0f5',`opacity="${f(.13+i*.07)}"`)).join('')+`<g transform="translate(0 ${cy})">${globe(g,R,{rot:p.lon,tilt:-22,warm:0,ice:30,cloud:30,grid:0})}</g>`;
  if(p.track){const q=[];for(let i=0;i<=16;i++){const t=i/8-1,y=gy+(t<0?t*52:t*140);q.push([y,.62+(y+10)/140*.55])}const lf=q.map(([y,c])=>[-w*c-(y-gy)*.5,y]),rt=q.map(([y,c])=>[w*c-(y-gy)*.5,y]);s+=poly([...lf,...rt.slice().reverse()],`fill="${C}" opacity=".3"`)+ln(lf,C,1.8,'stroke-dasharray="7 5"')+ln(rt,C,1.8,'stroke-dasharray="7 5"')}
  s+='</g>'+poly([[0,ys+18],[-w,gy],[w,gy]],`fill="${C}" opacity=".3"`)+el(0,gy,w,w*.24,C,'opacity=".45"')+el(0,gy,w,w*.24,'none',`stroke="${lt(C,.35)}" stroke-width="2.6"`)+ln([[-w,gy],[0,ys+18],[w,gy]],night(L)?lt(C,.2):dk(C,.18),2);
  const lo=x=>gy+Math.sqrt(Math.max(0,1-(x/w)**2))*w*.12;
  if(p.sensor==='optical')s+=`<g>${el(0,gy,3,w*.23,'#ffffff','opacity=".9"')}<animateTransform attributeName="transform" type="translate" values="${f(-w*.9)} 0;${f(w*.9)} 0;${f(-w*.9)} 0" dur="3.4s" begin="-1.2s" repeatCount="indefinite"/></g>`;
  if(p.sensor==='radar')for(let i=0;i<6;i++){const t=(i+.6)/6.4,y=ys+18+(gy-ys-18)*t,u=w*t*.94;s+=st(`M${f(-u)} ${f(y)}Q0 ${f(y+u*.34)} ${f(u)} ${f(y)}`,C,2.6,`opacity="${f(.95-t*.45)}"`)}
  if(p.sensor==='lidar')for(let i=0;i<7;i++){const x=w*(i/3-1);s+=flow(`M0 ${f(ys+18)}L${f(x)} ${f(lo(x))}`,night(L)?'#ffffff':'#12a060',1.8,.7,'3 8')+el(x,lo(x),3.4,3.4,'#eafff2')}
  const pn=k=>{const P=(u,v)=>[k*30+k*u*92,-4*k-19+v*38-u*k*14],F=[P(0,0),P(1,0),P(1,1),P(0,1)];let d='';for(let i=1;i<6;i++)d+='M'+pt([P(i/6,0),P(i/6,1)]);d+='M'+pt([P(0,.5),P(1,.5)]);return ln([[k*17,0],[k*30,-4*k]],'#b9c3ce',4)+poly(F.map(q=>[q[0]+2,q[1]+3]),'fill="#6c7886"')+poly(F,`fill="${g.lin('#3f72c8','#1b3a78')}" stroke="#dfe5eb" stroke-width="2"`)+poly([P(0,0),P(.55,0),P(.25,1),P(0,1)],'fill="#8fb8f5" opacity=".35"')+st(d,'#a9c4f0',1.1)};
  let b=pn(-1)+pn(1)+poly([[-17,-20],[-7,-28],[27,-28],[17,-20]],'fill="#ffe6a3"')+poly([[17,-20],[27,-28],[27,10],[17,18]],'fill="#94631f"')+rc(-17,-20,34,38,g.lin('#f6cb62','#c08a2a'))+st('M-17 -8l9 5l8 -7l10 6l7 -4M-17 6l12 -4l9 6l13 -6M-6 -20l3 10l-4 12l5 16M8 -20l-2 14l5 10l-3 14','#fff0c0',1,'opacity=".75"');
  b+=pth('M-9 18H9L6 27H-6Z','fill="#59636f"')+el(0,27,6.4,2.4,p.sensor==='optical'?'#6fb0f0':'#c9d2dc')+ln([[4,-26],[10,-42]],'#b9c3ce',3)+`<g transform="translate(12 -46) rotate(28)"><path d="M-14 0Q0 14 14 0Z" fill="${g.lin('#f3f6f8','#8d99a7',0)}"/>${el(0,0,14,3.6,'#cfd7df')}${ln([[0,0],[0,-9]],'#6c7886',2)}${el(0,-10,2.4,2.4,L.b)}</g>`;
  return s+`<g transform="translate(0 ${f(ys-6)})">${b}</g>`}});

def('telescope',{n:'تلسکوپ نوری',en:'Optical telescope',g:'space',k:'تلسکوپ نیوتنی شکستی آینه عدسی چشمی نجوم رصد Newtonian reflector refractor mirror eyepiece astronomy ray path',
 d:{kind:'newton',elev:42,ap:62,rays:1},
 par:[['kind','نوع|Design',['newton:بازتابی نیوتنی|Newtonian reflector','refract:شکستی|Refractor']],['elev','ارتفاع نشانه‌روی|Pointing elevation',5,80,1],['ap','قطر دهانه|Aperture',35,100,1],['rays','مسیر نور|Light path',0,1,1]],
 draw(p,g,L){const Rr=16+p.ap*.26,R=Rr+5,nw=p.kind==='newton',xp=-104,xe=132,ik=night(L)?'#ffe08a':'#e0921f';let s='',t='';
  s+=el(4,144,92,12,'#1a1230','opacity=".18"');[[-66,0],[70,0],[8,1]].forEach(([x,k])=>s+=ln([[0,24],[x,k?146:138]],'#4d5766',9)+ln([[-1.5,24],[x-1.5,k?146:138]],'#9aa6b3',3)+el(x,k?147:139,8,3,'#2c3340'));s+=ln([[-34,86],[0,98],[36,86]],'#76828f',4)+vcyl(g,0,34,16,5,26,'#4d5766')+ball(g,0,2,19,'#76828f');
  // tube cut along its axis; starlight comes from the right
  t+=rc(xp-8,-R,xe-xp+8,2*R,g.tube(nw?'#e9edf2':'#4f86b8'),4)+el(xe,0,R*.2,R,'#cfd7df')+el(xe,0,R*.16,R-5,'#1f2836')+rc(xp+6,-R+5,xe-xp-6,2*R-10,'#1f2836',3)+rc(xp-8,-R-2,14,2*R+4,g.tube('#59636f'),3);
  const ry=[-.92,-.5,.5,.92].map(k=>k*(Rr-1)),ah=y=>`<path d="M-8 0L6 -6V6Z" fill="${ik}" transform="translate(${xe+38} ${f(y)})"/>`,ring=x=>rc(x,-R-3,12,7,'#76828f',2)+rc(x,R-4,12,7,'#4d5766',2);
  if(nw){const F=212,xm=xp+4,rem=R+13,xs=xm+F-rem;// the flat at 45° folds the last part of the focal length out of the tube
   t+=pth(`M${xm} ${-Rr}Q${xm-9} 0 ${xm} ${Rr}H${xm-10}V${-Rr}Z`,`fill="${g.lin('#f7fbfe','#8fb4cc')}"`)+st(`M${xm} ${-Rr}Q${xm-9} 0 ${xm} ${Rr}`,'#e6f6ff',3);
   if(p.rays)ry.forEach(y=>{const x1=xm-(1-(y/Rr)**2)*4.5,m=-y/(xm+F-x1),X=(xs-y+m*x1)/(1+m),Y=y+m*(X-x1),q=16/(Y+rem);t+=ln([[xe+80,y],[x1,y],[X,Y],[xs,-rem],[xs+(xs-X)*q,-rem-16]],ik,2.1)+ah(y)});
   const sw=8+Rr*.12;t+=ln([[xs+sw,-sw],[xs-sw,sw]],'#e6f6ff',4)+ln([[xs+sw+2.6,-sw+2.6],[xs-sw+2.6,sw+2.6]],'#8d99a7',3)+ln([[xs+3,3],[xs+3,R-4]],'#8d99a7',2)+rc(xs-14,-R-6,28,8,'#59636f',2)+st(`M${f(xs-9)} ${f(-R-6)}V${f(-R-22)}M${f(xs+9)} ${f(-R-6)}V${f(-R-22)}`,'#b9c3ce',4)+rc(xs-13,-R-38,26,17,g.lin('#76828f','#2c3340',0),3)+el(xs,-R-38,9,2.6,'#6fb0f0')+(p.rays?ln([[xs-3,-R-39],[xs-3,-R-58]],ik,2)+ln([[xs+3,-R-39],[xs+3,-R-58]],ik,2):'')}
  else{const xo=xe-12,Fx=xp-10,ex=Fx-34;t+=rc(xp-56,-12,50,24,g.tube('#b9c3ce'),2)+rc(xp-50,-8,48,16,'#1f2836')+rc(ex-24,-15,26,30,g.tube('#59657a'),4);if(p.rays)ry.forEach(y=>{const yy=-y*(Fx-ex)/(xo-Fx);t+=ln([[xe+80,y],[xo,y],[Fx,0],[ex,yy],[ex-52,yy]],ik,2.1)+ah(y)});t+=pth(`M${xo} ${-R+4}Q${xo+13} 0 ${xo} ${R-4}Q${xo-13} 0 ${xo} ${-R+4}Z`,'fill="#bfe6f7" opacity=".8" stroke="#e6f6ff" stroke-width="1.8"')+pth(`M${ex} -9Q${ex+7} 0 ${ex} 9Q${ex-7} 0 ${ex} -9Z`,'fill="#bfe6f7" opacity=".85" stroke="#e6f6ff" stroke-width="1.4"')}
  t+=ring(-34)+ring(22)+rc(-74,-R-17,56,10,g.tube('#59636f'),3)+rc(-66,-R-8,5,8,'#59636f')+rc(-30,-R-8,5,8,'#59636f');
  return s+`<g transform="rotate(${-p.elev})">${t}</g>`+el(0,R+7,1,1,'#76828f')}});

def('radiodish',{n:'رادیوتلسکوپ',en:'Radio telescope dish',g:'space',k:'آنتن بشقابی موج رادیویی سهموی کانون سیگنال radio antenna parabolic dish signal astronomy ground station',
 d:{elev:48,size:70,sig:60,depth:45},
 par:[['elev','ارتفاع نشانه‌روی|Pointing elevation',15,85,1],['size','قطر بشقاب|Dish diameter',35,100,1],['sig','شدت سیگنال|Signal strength',0,100,1],['depth','گودی سهمی|Dish depth',30,100,1]],
 draw(p,g,L){const R=50+p.size*.62,D=R*(.16+p.depth*.004),F=R*R/(4*D),kx=.3,X=y=>y*y/(4*F);let s='',t='';
  s+=el(4,140,84,13,'#1a1230','opacity=".18"')+vcyl(g,0,136,54,12,12,'#b9b4ab','#d9d5cc')+pth('M-34 126L-15 34H15L34 126Q0 136 -34 126Z',`fill="${g.lin('#f1f3f5','#8d99a7',0)}"`)+rc(-7,104,14,26,'#59636f',2)+st('M-27 96Q0 104 27 96M-22 68Q0 75 22 68','#8d99a7',1.6)+vcyl(g,0,38,25,7,12,'#76828f');
  // dish axis is +x, profile x = y²/4F
  const P=Array.from({length:21},(_,i)=>{const y=-R+i*R/10;return[X(y)-4,y]});t+=ln([[-34,-16],[-34,16]],'#4d5766',8);[-.85,-.5,.5,.85].forEach(k=>t+=ln([[-30,k*14],[X(k*R)-3,k*R]],'#76828f',4));[-.62,.62].forEach(k=>t+=ln([[-30,k*10],[X(k*R*.45)-4,k*R*.5]],'#9aa6b3',3));t+=rc(-58,-15,30,30,g.tube('#e0a03c'),4);
  t+=pth(sm(P)+`L${f(D)} ${f(R)}A${f(R*kx)} ${f(R)} 0 0 0 ${f(D)} ${f(-R)}Z`,`fill="${g.lin('#b9c3ce','#5d6877')}"`)+el(D,0,R*kx,R,g.lin('#a3b0be','#f3f6f9'));
  let m='',rb='';[.3,.55,.78].forEach(k=>m+=el(D*k*k,0,R*k*kx,R*k,'none','stroke="#8d99a7" stroke-width="1.4"'));for(let i=0;i<16;i++){const a=i*PI/8;rb+='M0 0L'+pt([.2,.4,.6,.8,1].map(k=>[D*k*k+cos(a)*R*k*kx,sin(a)*R*k]))}t+=`<g clip-path="${g.clip('d',`<ellipse cx="${f(D)}" cy="0" rx="${f(R*kx)}" ry="${f(R)}"/>`)}">${m}${st(rb,'#8d99a7',1.1)}</g>`+el(D,0,R*kx,R,'none','stroke="#ffffff" stroke-width="3"');
  if(p.sig){const w=1.4+p.sig*.022,x9=Math.max(F,D)+88;for(let i=0;i<4;i++)t+=ln([[x9-8-i*13,-R*.9],[x9-8-i*13,R*.9]],L.d,2.2,`opacity="${f(.25+p.sig*.006)}"`);[-.86,-.5,.5,.86].forEach(k=>{const y=k*R;t+=flow(`M${f(x9)} ${f(y)}H${f(X(y)+2)}L${f(F)} 0`,L.b,w,1,'9 7')})}
  t+=ln([[X(R*.6)+R*.16,-R*.6],[F,-4]],'#59636f',3)+ln([[X(R*.6)+R*.1,R*.62],[F,4]],'#59636f',3)+rc(F-2,-10,20,20,g.tube('#e2503d'),4)+pth(`M${f(F-2)} -6L${f(F-10)} -10V10L${f(F-2)} 6Z`,'fill="#cfd7df"');
  return s+`<g transform="rotate(${-p.elev})"><g transform="translate(26 0)">${t}</g></g>`+ball(g,0,12,17,'#76828f')}});

def('rocket',{n:'موشک فضاپیما',en:'Launch rocket',g:'space',k:'پرتاب فضا سوخت مایع بوستر محموله پیشران launch vehicle booster stage payload fuel oxidiser thrust',
 d:{stages:2,boost:2,thrust:70,cut:1,fuel:70},
 par:[['stages','مرحله‌ها|Stages',1,3,1],['boost','بوستر|Boosters',0,4,2],['thrust','پیشرانش|Thrust',0,100,1],['cut','نمای مخزن|Tank cut-away',0,1,1],['fuel','سوخت مانده|Propellant left',0,100,1]],
 draw(p,g,L){const n=p.stages,Rs=[23,18,14],Hs=[[176],[128,68],[110,58,40]][n-1],pay=48,tot=Hs.reduce((a,b)=>a+b,0)+pay+n*8,yb=58,r=rng(9),q=p.thrust/100;let s='';
  const plume=(x,y,w,l)=>{let o='';for(let i=0;i<9;i++){const t=i/9;o+=`<circle cx="${f(x+(r()-.5)*w*.9)}" cy="${f(y+l*.75+i*l*.055)}" r="${f(w*(.6+t*.75))}" fill="${mix('#f3efe9','#bdb7bd',t*.8)}" opacity="${f(.85-t*.4)}"/>`}return o+[[.55,1.15,1,g.lin('#ff9a2e','#e2482a')],[.4,.75,.74,'#ffd45a'],[.22,.36,.44,'#fffbe6']].map(([a,b,h,c])=>pth(`M${f(x-w*a)} ${f(y)}Q${f(x-w*b)} ${f(y+l*h*.4)} ${f(x)} ${f(y+l*h)}Q${f(x+w*b)} ${f(y+l*h*.4)} ${f(x+w*a)} ${f(y)}Z`,`fill="${c}"`)).join('')},bell=(x,y,w,h)=>pth(`M${f(x-w*.45)} ${y}Q${f(x-w*.6)} ${f(y+h*.5)} ${f(x-w)} ${y+h}H${f(x+w)}Q${f(x+w*.6)} ${f(y+h*.5)} ${f(x+w*.45)} ${y}Z`,`fill="${g.lin('#c9b9a6','#4d433c',0)}"`)+el(x,y+h,w,w*.22,'#2b2523');
  const B=p.boost>3?[-1,1,-.42,.42]:p.boost>1?[-1,1]:[],br=11,bst=k=>{const x=k*36,H=104;return bell(x,yb+4,9,14)+vcyl(g,x,yb+5,br,2.2,H,'#eceff3',0)+pth(`M${f(x-br)} ${yb+5-H}Q${f(x-br*.7)} ${yb-H-20} ${f(x-Math.sign(k)*3)} ${yb-H-28}Q${f(x+br*.8)} ${yb-H-16} ${f(x+br)} ${yb+5-H}Z`,`fill="${g.lin(lt(L.b,.25),dk(L.b,.25),0)}"`)+rc(x-br,yb-28,2*br,6,L.b)+rc(x-br,yb-70,2*br,4,'#59636f')};
  if(q){[-10,10].forEach(x=>s+=plume(x,yb+16,15,40+q*62));B.forEach(k=>s+=plume(k*36,yb+(Math.abs(k)<1?25:18),17,34+q*66))}
  B.filter(k=>Math.abs(k)===1).forEach(k=>s+=bst(k));[-10,10].forEach(x=>s+=bell(x,yb,9,17));if(!B.length)s+=poly([[-23,yb-30],[-42,yb+7],[-21,yb+2]],`fill="${lt(L.a,.1)}"`)+poly([[23,yb-30],[42,yb+7],[21,yb+2]],`fill="${dk(L.a,.3)}"`);
  let y=yb,c=0;for(let i=0;i<n;i++){const rr=Rs[i],H=Hs[i],cw=rr*.7;if(i){s+=pth(`M${-Rs[i-1]} ${y}L${-rr} ${y-10}H${rr}L${Rs[i-1]} ${y}Q0 ${y+Rs[i-1]*.4} ${-Rs[i-1]} ${y}Z`,`fill="${g.lin('#8d99a7','#3a4250',0)}"`);y-=8}s+=vcyl(g,0,y,rr,rr*.2,H,'#f2f4f7',0);const ty=y-H;
   if(p.cut){const U=Math.max(H-30,20),h1=U*.36,h2=U*.54,fr=i?1:p.fuel/100,tank=(yy,h,k)=>rc(-cw,yy,2*cw,h,'#2c3645',f(cw*.45))+`<g clip-path="${g.clip('t'+c++,`<rect x="${f(-cw+2)}" y="${f(yy+2)}" width="${f(2*cw-4)}" height="${f(h-4)}" rx="${f(cw*.4)}"/>`)}">${rc(-cw,yy+h-h*fr,2*cw,h*fr,g.lin(lt(k,.4),dk(k,.25),0))}${fr>.02?el(0,yy+h-h*fr,cw,cw*.2,lt(k,.6)):''}</g>`;s+=tank(ty+12,h1,'#5ab4ee')+rc(-1.6,ty+12+h1,3.2,H-20-h1,'#c9d2dc')+tank(ty+18+h1,h2,'#e8743c')}
   else s+=rc(-rr,y-H*.3,2*rr,5,'#3a4250')+(i?'':poly([[-rr,ty+16],[0,ty+16],[0,ty+42],[-rr,ty+42]],'fill="#3a4250"')+poly([[0,ty+42],[rr,ty+42],[rr,ty+68],[0,ty+68]],'fill="#3a4250"'));
   s+=rc(-rr,ty+1,2*rr,6,L.a)+rc(-rr,ty+1,rr*.5,6,'#ffffff',0,'opacity=".3"');y=ty}
  const rr=Rs[n-1],w=rr+3,fg=(m,b,t)=>`M${f(-w*m)} ${y-b}V${f(y-pay*.5)}Q${f(-w*m)} ${f(y-pay*.95+t*.4)} 0 ${f(y-pay-16+t)}Q${f(w*m)} ${f(y-pay*.95+t*.4)} ${f(w*m)} ${f(y-pay*.5)}V${y-b}`;s+=pth(fg(1,7,0)+`L${rr} ${y}H${-rr}Z`,`fill="${g.lin('#ffffff','#a3afbc',0)}"`);
  s+=p.cut?pth(fg(.64,8,12)+'Z','fill="#2c3645"')+rc(-6,y-30,12,18,g.lin('#f6cb62','#b9822a',0),2)+rc(-6,y-46,12,13,g.lin('#6f9ae0','#24468a',0),1)+ln([[0,y-33],[0,y-30]],'#dfe5eb',3):st(`M0 ${y-pay-14}V${y-2}`,'#9aa6b3',1.2);
  B.filter(k=>Math.abs(k)<1).forEach(k=>s+=`<g transform="translate(0 7)">${bst(k)}</g>`);return`<g transform="translate(0 ${f(tot/2-60)})">${s}</g>`}});

const bb=T=>T<3500?mix('#ff4a1c','#ff8a2c',clamp((T-2400)/1100,0,1)):T<6000?mix('#ff8a2c','#ffd23f',(T-3500)/2500):T<8000?mix('#ffd23f','#e9ebff',(T-6000)/2000):T<14000?mix('#e9ebff','#9dbcff',(T-8000)/6000):mix('#9dbcff','#5f86ff',clamp((T-14000)/16000,0,1));
def('star',{n:'ستاره',en:'Star',g:'space',k:'خورشید دما رده طیفی لکه زبانه تاج هسته همجوشی star temperature spectral class sunspot prominence corona fusion core',
 d:{temp:5800,size:62,spots:5,flare:3,core:0},
 par:[['temp','دمای سطح K|Surface temperature K',2500,30000,100],['size','اندازه|Size',25,100,1],['spots','لکه‌ها|Star spots',0,12,1],['flare','زبانه‌ها|Prominences',0,7,1],['core','برش تا هسته|Cut to the core',0,1,1]],
 draw(p,g){const C=bb(p.temp),R=30+p.size*.68,r=rng(13),hot=p.temp>9000,ov=f(R*.055);let s='';for(let i=0;i<9;i++)s+=el(0,0,R*(1.5-i*.055),R*(1.5-i*.055),C,'opacity=".06"');for(let i=0;i<28;i++)s+=`<path d="M${f(-R*.05)} ${f(-R*.9)}L0 ${f(-R*(1.14+r()*.3))}L${f(R*.05)} ${f(-R*.9)}Z" fill="${lt(C,.2)}" opacity=".55" transform="rotate(${f(i/28*360+r()*7)})"/>`;
  for(let i=0;i<p.flare;i++){const w=R*(.12+r()*.1),h=R*(.28+r()*.22),d=`M${f(-w)} ${f(-R*.97)}C${f(-w*1.6)} ${f(-R-h*1.25)} ${f(w*1.6)} ${f(-R-h*1.25)} ${f(w)} ${f(-R*.97)}`;s+=`<g transform="rotate(${f((i*137.5+r()*16)%360)})">${st(d,mix(C,hot?'#5a5fff':'#ff3a1c',.45),ov)}${st(d,lt(C,.45),f(R*.02))}</g>`}
  let q=el(0,0,R,R,C);for(let i=0;i<7;i++)q+=el(-R*.028*i,-R*.032*i,R*(.96-i*.11),R*(.96-i*.11),'#ffffff','opacity=".07"');
  // granulation, foreshortened toward the limb
  let a1='',a2='';for(let i=0;i<150;i++){const a=i*2.4,d=Math.sqrt((i+.5)/150)*.98,k=.5+.45*Math.sqrt(1-d*d),e=R*.055*(.7+r()*.6),t=`M${f(cos(a)*d*R-e)} ${f(sin(a)*d*R)}a${f(e)} ${f(e*k)} ${f(a*57.3%360)} 1 0 ${f(2*e)} 0a${f(e)} ${f(e*k)} ${f(a*57.3%360)} 1 0 ${f(-2*e)} 0`;i%2?a1+=t:a2+=t}q+=pth(a1,`fill="${lt(C,.5)}" opacity=".35"`)+pth(a2,`fill="${mix(C,hot?'#4a5fe0':'#d8301f',.5)}" opacity=".22"`);
  for(let i=0;i<p.spots;i++){const la=(i%2?1:-1)*(.2+r()*.32),lo=-1.05+i/Math.max(1,p.spots-1)*2.1,x=R*sin(lo)*cos(la),y=-R*sin(la),k=Math.max(.35,cos(lo)),e=R*(.05+r()*.055);q+=el(x,y,e*1.6*k,e*1.25,mix(C,hot?'#2a3a9a':'#8a2a12',.45),'opacity=".75"')+el(x,y,e*k,e*.75,mix(C,hot?'#141a4a':'#3a0f0a',.72))}
  q+=dusk(R,mix(C,hot?'#2a2f9c':'#b81c0c',.75),.085,8);
  if(p.core){const a0=-1.15,a1=.32,w=k=>`M0 0L${f(cos(a0)*R*k)} ${f(sin(a0)*R*k)}A${f(R*k)} ${f(R*k)} 0 0 1 ${f(cos(a1)*R*k)} ${f(sin(a1)*R*k)}Z`;q+=pth(w(.985),`fill="${mix(C,hot?'#4a5fd0':'#c23a12',.55)}"`);for(let i=0;i<5;i++){const a=a0+.16+i*.29;q+=st(`M${f(cos(a)*R*.84-R*.05)} ${f(sin(a)*R*.84+R*.04)}a${f(R*.06)} ${f(R*.06)} 0 1 1 ${f(R*.07)} ${f(R*.03)}`,'#ffe9b0',f(R*.022))}q+=pth(w(.7),`fill="${mix(C,hot?'#a9c4ff':'#ff9a2e',.5)}"`);for(let i=0;i<5;i++){const a=a0+.2+i*.27;q+=ln([[cos(a)*R*.3,sin(a)*R*.3],[cos(a)*R*.66,sin(a)*R*.66]],'#fff3c4',f(R*.018),'stroke-dasharray="4 4"')}q+=pth(w(.27),'fill="#fffbe6"')+ln([[cos(a0)*R,sin(a0)*R],[0,0],[cos(a1)*R,sin(a1)*R]],'#fff3d6',2)}
  return s+`<g clip-path="${g.clip('s',`<circle r="${f(R)}"/>`)}">${q}</g>`}});

def('blackhole',{n:'سیاه‌چاله و قرص برافزایشی',en:'Black hole with accretion disc',g:'space',k:'سیاهچاله همگرایی گرانشی افق رویداد نسبیت قرص black hole accretion disk gravitational lensing event horizon relativity jet',
 d:{incl:80,disc:62,temp:45,beam:55,jet:0,sky:1},
 par:[['incl','زاویه‌ی دید|Inclination',10,88,1],['disc','بزرگی قرص|Disc size',20,100,1],['temp','دمای قرص|Disc temperature',0,100,1],['beam','پرتوافکنی دوپلری|Doppler beaming',0,100,1],['jet','فوران|Jets',0,1,1],['sky','زمینه‌ی آسمان|Sky backdrop',0,1,1]],
 draw(p,g,L){const rs=30,r=rng(77),ci=cos(p.incl*PI/180),a0=rs*1.32,a1=rs*(2.2+p.disc*.022),n=24,B=a1+28,d=p.beam/100,hot=clamp((p.temp/100-.45)*1.6,0,.85);let s='';
  if(p.sky){s+=el(0,0,B,B,'#0c0a1c')+el(0,0,B*.8,B*.8,'#141030','opacity=".7"');for(let i=0;i<110;i++){const a=r()*PI2,q=Math.sqrt(r())*(B-5);if(q<rs*1.7)continue;/* stars smear into arcs near the hole */const k=Math.min(10,rs*rs/(q-rs*.9)*.32)/q;s+=k*q>2?`<path d="M${f(cos(a-k)*q)} ${f(sin(a-k)*q)}A${f(q)} ${f(q)} 0 0 1 ${f(cos(a+k)*q)} ${f(sin(a+k)*q)}" fill="none" stroke="#dfe3ff" stroke-width="1.1" opacity=".8"/>`:el(cos(a)*q,sin(a)*q,.6+r()*1.1,.6+r()*1.1,'#ffffff','opacity=".8"')}}
  const col=t=>mix(t<.3?mix('#fff8e6','#ffd27a',t/.3):t<.7?mix('#ffd27a','#ff8a2c',(t-.3)/.4):mix('#ff8a2c','#8f2410',(t-.7)/.3),mix('#ffffff','#4f7dff',Math.min(1,t*1.2)),hot),gr=t=>g.lin(lt(col(t),.35*d+.05),dk(col(t),.72*d),0);
  if(p.jet)[-1,1].forEach(k=>{for(let i=0;i<4;i++)s+=pth(`M${f(-3+i*.6)} ${k*rs}L${-17+i*4} ${f(k*(B-4))}Q0 ${f(k*(B+3))} ${17-i*4} ${f(k*(B-4))}L${f(3-i*.6)} ${k*rs}Z`,`fill="${['#5f7dff','#8fb0ff','#c9dcff','#ffffff'][i]}" opacity="${f(.28+i*.14)}"`)});
  // far half of the disc: its light is bent over the hole, so the arch never drops below the photon ring
  const w=(a1-a0)/n+1;let far='',near='',low='';for(let i=n;i>=0;i--){const t=i/n,a=a0+(a1-a0)*t,fl=a*ci,h=Math.max(fl,fl*.55+rs*1.24+(a-a0)*.34*(1-ci)),o=f(t>.85?(1-t)/.15*.75+.1:.95);far+=`<path d="M${f(-a)} 0C${f(-a)} ${f(-h*1.33)} ${f(a)} ${f(-h*1.33)} ${f(a)} 0" fill="none" stroke="${gr(t)}" stroke-width="${f(w)}" opacity="${o}"/>`;near+=`<path d="M${f(-a)} 0A${f(a)} ${f(Math.max(1.2,fl))} 0 0 0 ${f(a)} 0" fill="none" stroke="${gr(t)}" stroke-width="${f(w*Math.min(1,ci*3+.35))}" opacity="${o}"/>`}
  if(ci<.75)for(let i=5;i>=0;i--){const a=rs*(1.2+i*.05),h=rs*(1.17+i*.05);low+=`<path d="M${f(-a)} 0C${f(-a)} ${f(h*1.33)} ${f(a)} ${f(h*1.33)} ${f(a)} 0" fill="none" stroke="${gr(.15+i*.12)}" stroke-width="2.2" opacity="${f(.9-i*.1)}"/>`}
  s+=glow(0,0,rs*1.2,a1*.9,col(.55),.035,7)+far+low+el(0,0,rs*1.13,rs*1.13,'#050409')+el(0,0,rs*1.13,rs*1.13,'none',`stroke="${g.lin(lt(col(.1),.3),dk(col(.3),.4*d),0)}" stroke-width="2.4"`)+near;
  for(let i=0;i<9;i++){const a=a0+(a1-a0)*(.12+r()*.75),T=2+a/28;s+=run(`M${f(-a)} 0A${f(a)} ${f(Math.max(1.2,a*ci))} 0 0 0 ${f(a)} 0`,T,r()*T,el(0,0,4,.7,'#fff6df','opacity=".45"'))}
  return s}});
}
