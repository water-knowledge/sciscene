/* More figures for single fields */
{
const G=n=>SF.TPL.find(t=>t.g.endsWith('|'+n)).g,E=G('Environment and agriculture'),M=G('Medicine and health'),B=G('Biology'),C=G('Chemistry and materials'),N=G('Engineering and energy'),P=G('Physics and space'),A=G('Computing and AI'),S=G('Social science and economics'),R=G('Reviews and methods');
const add=(g,n,pal,title,layout,bg,panels,key='')=>SF.TPL.push({g,n,pal,s:{title,layout,bg,takeaway:key,panels:panels.map(([o,cap,sub,p,q])=>{const z={...(o[0]==='?'?{q:o.slice(1)}:{o,q:q||cap}),cap,sub:sub||'',p:p||{}};if(SF.O[o]?.g==='chart'&&z.p.data)for(const[k,,a]of SF.O[o].par)if(a==='text'&&z.p[k]==null)z.p[k]='';return z})}});
const bar=(title,data)=>({title:title+' (sample)',data,w:240,h:205});
add(E,'زمین‌لغزش|Landslide risk',5,'Heavy rain weakens the slope until it slips','flow','waves',[['cloud','Long rain','',{rain:40}],['soil','Soil fills with water','',{wet:95}],['landslide','The slope slips']]);
add(E,'تالاب|Wetland services',4,'A wetland cleans water and stores carbon','hub','plain',[['wetland','Wetland'],['rivercut','Cleaner river'],['carbonblock','Stored carbon'],['?duck bird','Wildlife'],['floodplain','Smaller floods']]);
add(E,'جزیره‌ی گرمایی|Urban heat',5,'Trees cool the city','compare','plain',[['heatisland','Dense city','Warmer nights'],['forest','Green cover','Shade and evaporation']]);
add(E,'تله‌متری رطوبت|Smart irrigation',0,'Sensors in the soil decide when to water','cycle','plain',[['soilprobe','Measure'],['x_dtree','Decide'],['irrigfield','Irrigate'],['plant','Grow']]);
add(E,'آلودگی هوا|Air pollution',7,'Smoke spreads with the wind','flow','plain',[['airplume','Source and spread'],['household','Homes downwind'],['lungs','Exposure','',{health:45}]]);
add(E,'سیلاب|Flood warning',4,'From rain forecast to a warning in time','flow','waves',[['satellite','Forecast'],['catchment','Runoff model'],['floodplain','Flood map'],['?megaphone','Warning']]);
add(M,'آزمایش خون تا تشخیص|Blood test to diagnosis',1,'A drop of blood finds the disease early','flow','plain',[['syringe','Sample'],['bloodsmear','Smear'],['flowcyto','Count cells'],['c_box','Compare','',{title:'Marker (sample)',data:'Healthy,Ill\n12,31\n15,36\n17,40\n18,44\n20,47\n22,52\n25,60',w:250,h:205}]]);
add(M,'ایمنی‌درمانی|Immunotherapy',2,'Trained T cells find and destroy the tumour','cycle','plain',[['syringe','Take cells'],['incubator','Grow and train'],['tcell','Attack'],['tumor','Tumour shrinks','',{n:20,live:35}]]);
add(M,'مقاومت آنتی‌بیوتیکی|Antibiotic resistance',5,'Overuse lets resistant bacteria win','flow','grad',[['bacterium','Mixed bacteria'],['pill','Antibiotic'],['petri','Resistant ones survive'],['biofilm','They spread']]);
add(M,'ریه و دود|Lungs and smoke',3,'Clean air lets the lungs recover','compare','plain',[['lungs','Exposed','',{health:25}],['lungs','Recovered','',{health:95}]]);
add(B,'چرخه‌ی سلول|Cell division',1,'One cell becomes two','flow','plain',[['cellcycle','Cycle'],['chromosome','Copied chromosomes'],['mitosis','Division']]);
add(B,'از ژن تا پروتئین|From gene to protein',4,'From gene to protein','flow','waves',[['dna','DNA'],['genestruct','Gene'],['ribosome','Translation'],['protein','Protein']]);
add(B,'آنزیم|Enzyme inhibition',3,'The inhibitor takes the place of the substrate','compare','plain',[['enzyme','Active enzyme','',{inh:'none',st:'es',plot:0}],['enzyme','Blocked enzyme','',{inh:'comp',plot:0}]]);
add(B,'فتوسنتز|Photosynthesis',0,'Leaves turn light into sugar','hub','plain',[['chloroplast','Chloroplast'],['sun','Light'],['stoma','CO_2 enters'],['thylakoid','Light reactions'],['leafcut','Leaf']]);
add(B,'متاژنوم|Microbiome sequencing',6,'Who lives in the soil?','flow','plain',[['soil','Sample'],['tubes','Extract DNA'],['sanger','Sequence'],['c_pie','Community','',{title:'Groups (sample)',data:'Group,Share\nBacteria,64\nFungi,24\nArchaea,12',w:270,h:200}]]);
add(C,'سنتز و شناسایی|Synthesis and analysis',4,'A new compound in three steps','flow','plain',[['flask','Synthesis'],['column','Purification'],['massspec','Mass'],['xrd','Structure']]);
add(C,'خورشیدی پروسکایت|Perovskite solar cell',2,'A thin crystal layer turns light into power','flow','plain',[['unitcell','Crystal','',{kind:'perov'}],['filmstack','Layers'],['solarpv','Panel']]);
add(C,'جذب آلاینده|Pollutant capture',4,'Pores trap the pollutant and let clean water pass','compare','plain',[['mof','Porous cage'],['sandfilter','In a filter']]);
add(N,'سازه و زلزله|Earthquake engineering',5,'Bracing keeps the building standing','flow','plain',[['faultblock','Ground moves'],['frame','Frame sways'],['c_line','Response','',{title:'Drift (sample)',data:'Time,Plain,Braced\n0,0,0\n1,14,6\n2,-19,-7\n3,17,6\n4,-12,-4\n5,8,2',w:260,h:205}]]);
add(N,'تصفیه‌ی آب|Water treatment',4,'From river to tap','flow','waves',[['rivercut','River'],['wwtp','Settling'],['sandfilter','Filter'],['?water tap faucet','Tap']]);
add(N,'هیدروژن سبز|Green hydrogen',0,'Wind power stored as hydrogen','flow','plain',[['windturbine','Wind power'],['fuelcell','Electrolyser','',{mode:'elec'}],['h2tank','Storage'],['cityblock','Clean use']]);
add(P,'گرما و اقلیم زمین|Energy balance',5,'More greenhouse gas keeps more heat in','flow','plain',[['sun','Sunlight in'],['atmosphere','Heat trapped'],['globeEarth','Warmer planet','',{}]]);
add(P,'سیاه‌چاله|Black hole imaging',2,'Many dishes act as one giant telescope','flow','plain',[['radiodish','Dishes'],['globeEarth','Earth-size array'],['x_server','Combine'],['blackhole','Image']]);
add(A,'اینترنت اشیا|Sensor network',3,'Thousands of sensors, one live picture','flow','dots',[['weatherstation','Sensors'],['x_cloud','Cloud'],['x_nn','Model'],['c_heat','Live map','',{title:'Load (sample)',data:'Area,6 h,12 h,18 h\nNorth,2,6,8\nCentre,4,9,7\nSouth,1,3,5',w:260,h:205}]]);
add(A,'مدل زبانی|Language model',2,'How a language model picks the next word','flow','plain',[['?book','Text'],['x_trans','Model'],['c_bar','Next word','',bar('Chance, %','Word,Chance\nrain,62\nsnow,25\nwind,13')]]);
add(S,'فقر و سلامت|Income and health',4,'Health rises with income, then levels off','flow','plain',[['x_people','Households'],['c_bubble','Pattern','',{title:'Income and health (sample)',w:270,h:215}],['?hospital building','Policy']]);
add(S,'مهاجرت|Migration flows',5,'Where people move, and why','compare','plain',[['c_sankey','Flows','',{title:'Flows (sample)',data:'From,To,People\nVillages,Capital,42\nVillages,Coast,23\nAbroad,Capital,18\nAbroad,Coast,9'}],['x_poppyr','Who moves']]);
add(R,'چارچوب مفهومی|Conceptual framework',6,'How the parts of the study fit together','compare','plain',[['x_hub','Concepts'],['x_flow','Process']]);
add(R,'مقایسه‌ی روش‌ها|Method comparison',3,'Which method fits your question?','grid','plain',[['x_matrix','Effort and value'],['c_radar','Strengths','',{title:'Strengths (sample)',w:270,h:230}],['x_venn','What they share']]);
}
