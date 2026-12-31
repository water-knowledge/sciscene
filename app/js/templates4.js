/* Humanities, social science, maths, and corrections to earlier templates */
{
const T=n=>SF.TPL.find(t=>t.n.endsWith('|'+n)),G=n=>SF.TPL.find(t=>t.g.endsWith('|'+n)).g,HU='علوم انسانی و هنر|Humanities and arts',MA='ریاضی و آمار|Maths and statistics',S=G('Social science and economics'),B=G('Biology'),M=G('Medicine and health');
const add=(g,n,pal,title,layout,bg,panels,key='')=>SF.TPL.push({g,n,pal,s:{title,layout,bg,takeaway:key,panels:panels.map(([o,cap,sub,p,dir])=>({...(o[0]==='?'?{q:o.slice(1)}:{o,q:cap}),cap,sub:sub||'',p:p||{},...(dir?{dir}:{})}))}});
const fix=(n,i,o)=>{const t=T(n);if(t)Object.assign(t.s.panels[i],o)};
/* Energy flows in and out of the grid */
[,'in','in','both','out'].forEach((d,i)=>d&&fix('Clean energy grid',i,{dir:d}));
[,'in','in'].forEach((d,i)=>d&&fix('Photosynthesis',i,{dir:d}));
fix('Gene editing',1,{o:'dna',p:{cut:1},cap:'DNA is cut'});
fix('Microbiome sequencing',2,{o:'x_server',p:{},cap:'Sequence and match'});
fix('Water treatment',1,{o:'sandfilter',p:{},cap:'Sand filter'});fix('Water treatment',2,{o:'romembrane',p:{},cap:'Membrane'});
fix('Market policy',1,{o:'x_supply',q:undefined,p:{cap:.7,title:'Price cap (sample)'},cap:'With a price cap'});fix('Market policy',0,{p:{title:'Free market (sample)'}});
fix('History of a discovery',1,{p:{eq:'c^2 = 1 / (mu_0 epsilon_0)'}});
fix('Clinical poster',1,{o:'x_flow',p:{text:'Assessed // n = 310 ~> Excluded // n = 70\nAssessed // n = 310 -> Randomised // n = 240 -> (Drug // n = 120 | Placebo // n = 120) -> Analysed // n = 224'}});
fix('Clinical poster',4,{p:{title:'Subgroups (sample)',data:'Study,RR,Low,High\nAge\nUnder 65,0.72,0.55,0.94\n65 and over,0.84,0.66,1.07\nSex\nWomen,0.75,0.57,0.99\nMen,0.81,0.63,1.04'}});
fix('Engineering poster, landscape',3,{p:{title:'Measured and predicted (sample)',xt:'Measured',yt:'Predicted',data:'Measured,Predicted\n2,2.4\n3,2.8\n4,4.3\n5,4.8\n6,6.4\n7,6.7\n8,8.5\n9,8.8\n10,10.3'}});
fix('Engineering poster, landscape',4,{p:{title:'Efficiency, % (sample)',data:'Load,20 °C,40 °C,60 °C\nLow,91,88,80\nMedium,94,90,78\nFull,89,82,64'}});

add(HU,'کاوش تا موزه|From dig to museum',5,'What one trench tells about a lost town','flow','plain',[['archdig','Excavation'],['amphora','Find'],['tablet','Reading'],['gallery','On display']]);
add(HU,'زبان‌ها|Language families',1,'Related languages keep traces of a shared past','flow','plain',[['speechwave','Recordings'],['syntaxtree','Structure'],['langtree','Family tree']]);
add(HU,'متن‌کاوی|Digital humanities',2,'Reading ten thousand pages at once','flow','plain',[['manuscript','Digitise'],['x_nn','Recognise text'],['wordcloud','Themes'],['oldmap','Places']]);
add(HU,'استدلال|Philosophical argument',3,'Does the conclusion follow?','compare','plain',[['argumentmap','The argument'],['x_venn','Where the terms overlap']]);
add(HU,'موسیقی و مغز|Music and the brain',2,'What the brain does with a melody','flow','grad',[['musicstaff','Melody'],['ear','Hearing'],['brain','Response']]);
add(HU,'حقوق و پیمان|Law and treaty',6,'From dispute to agreement','flow','plain',[['courtroom','Dispute'],['argumentmap','Arguments'],['treaty','Agreement']]);
add(S,'آزمایش آموزشی|Education trial',4,'Does the new lesson plan work?','flow','plain',[['classtrial','Two groups (sample)','',{lab:'Usual plan\nNew plan'}],['x_flow','Allocation','',{text:'Class // n = 60 -> (New plan // n = 30 | Usual plan // n = 30)'}],['c_box','Scores','',{title:'Test score (sample)',yt:'Points',data:'New plan,Usual plan\n61,52\n66,57\n70,60\n73,63\n75,66\n80,70\n86,75',w:250,h:205}]]);
add(S,'مشارکت شهری|Citizen participation',7,'Plans improve when residents speak','cycle','plain',[['cityvoice','Listen'],['x_mind','Sort ideas'],['cityblock','Build'],['x_people','Review']]);
add(B,'رشد باکتری|Bacterial growth',4,'Four phases of a bacterial culture','flow','plain',[['petri','Culture'],['spectro','Measure'],['c_line','Growth','',{title:'Cell density (sample)',yt:'',xt:'Hours',data:'Hours,Density\n0,1\n2,1.2\n4,3\n6,7\n8,9.4\n10,9.8\n12,9.7\n14,8.4',w:260,h:205}]]);
add(MA,'بیز|Bayesian updating',2,'New data moves our belief','flow','plain',[['bayesupdate','Before the data','',{n:0,k:0}],['bayesupdate','A little data','',{n:5,k:4}],['bayesupdate','More data','',{n:60,k:42}]]);
add(MA,'رگرسیون|Regression idea',3,'The best line keeps the errors small','flow','plain',[['residualplot','A line and its errors','',{show:'ln'}],['residualplot','Squares to make small','',{show:'sq'}]]);
add(MA,'اطمینان|What a confidence interval means',4,'Most intervals catch the true value, a few miss it','compare','plain',[['c_hist','One sample','',{title:'Measured values (sample)',xt:'Value',yt:'Count',w:300,h:230}],['intervalcover','Many repeats, one interval each']]);
add(MA,'آزمون تشخیصی|Test results explained',1,'Why a positive test is not yet a diagnosis','compare','plain',[['probtree','Out of 1000 people'],['x_people','Who is ill among the positives','',{k:90,n:162,cols:27,text:'90 of 162 positives are ill (sample)'}]]);
add(MA,'سامانه‌ی پویا|From equation to motion',2,'Three ways to see an equation','flow','plain',[['functionplot','Function'],['surfaceplot','Surface'],['vectorfield','Flow']]);
add(M,'سفر بیمار|Patient journey',1,'Shorter waits lead to faster recovery','flow','plain',[['ambulanceroute','Reach care'],['hospitalbed','Treatment'],['patientpath','Whole path'],['healthwatch','Follow-up at home']]);
add(M,'زنجیره‌ی سرد|Vaccine cold chain',4,'Every step must stay cold','flow','waves',[['vaccinecold','Store cold'],['ambulanceroute','Transport'],['syringe','Vaccinate']]);
add(M,'جراحی رباتیک|Robotic surgery',7,'Small cuts, steady hands','flow','plain',[['ultrasoundscan','Scan'],['surgicalrobot','Operate'],['hospitalbed','Recover']]);
add(S,'روش کیفی|Qualitative study',5,'Listening before counting','flow','plain',[['interview','Interviews'],['focusgroup','Group talks'],['wordcloud','Themes'],['argumentmap','Interpretation']]);
add(MA,'علیت|Cause or coincidence',0,'Draw the causes before you fit the model','compare','plain',[['causaldag','Causal diagram'],['samplingplan','Who was sampled']]);
add(MA,'آشوب|Order and chaos',2,'Simple rules, surprising results','compare','plain',[['galtonboard','Random steps, regular shape'],['lorenzattractor','Fixed rules, no long forecast']]);
}
