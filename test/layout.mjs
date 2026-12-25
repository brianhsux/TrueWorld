/* 排版掃描：在各種手機尺寸打開每個畫面，找出按不到、太小、超出螢幕、互相重疊的東西 */
export const SIZES=[[673,711],[673,841],[317,700],[841,540],[916,330],[1024,700],[375,812],[320,568],[390,664],[430,932],[812,375],[667,375],[568,320],[812,320],[768,1024],[1024,768],
  // iPhone 的瀏海與底部橫條：[寬, 高, [上, 右, 下, 左]]。Safari 橫拿、加入主畫面後直拿與橫拿
  [852,310,[0,59,21,59]],[393,852,[59,0,34,0]],[852,393,[0,59,21,59]]];
/* 每個畫面怎麼打開。在頁面裡執行 */
export const SCREENS={
  play:()=>{},
  playFull:()=>{inv[0]={id:+Object.keys(SPELLS)[0],n:1};slot=0;refreshHUD();$('#bossbar').hidden=false;P.lvl=128;drawXP()},
  big:()=>{tcSet({size:1.4});inv[0]={id:+Object.keys(SPELLS)[0],n:1};slot=0;refreshHUD()},
  lefty:()=>{tcSet({lefty:true});inv[0]={id:+Object.keys(SPELLS)[0],n:1};slot=0;refreshHUD()},
  ...Object.fromEntries([0,2,4].map(i=>['coach'+i,`coachStart(true);coachShow(${i})`])),
  creative:()=>{mode='creative';P.fly=true;touchUI();refreshHUD()},
  wheel:()=>{Object.keys(SPELLS).map(Number).slice(0,9).forEach((id,i)=>inv[i]={id,n:1});refreshHUD();swOpenWheel();swEl.classList.add('tap')},
  bag:()=>{openInv(2);if(bookOn)$('#bookbtn').click()},bench:()=>{openInv(3);if(bookOn)$('#bookbtn').click()},bagBook:()=>{openInv(2);if(!bookOn)$('#bookbtn').click()},
  book:()=>{openInv(3);if(!bookOn)$('#bookbtn').click()},
  bookSel:()=>{inv[0]={id:LOG,n:20};openInv(3);if(!bookOn)$('#bookbtn').click();useRecipe(RECIPES.findIndex(r=>iname(r.out)==='木板'))},
  bookMany:()=>{openInv(3);if(!bookOn)$('#bookbtn').click();useRecipe(RECIPES.reduce((b,r,i)=>needOf(r).size>needOf(RECIPES[b]).size?i:b,0))},
  bagCreative:()=>{mode='creative';openInv(2)},
  chest:()=>openInv(2,null,'1,1,1'),furnace:()=>openInv(2,'2,2,2'),furnaceFull:()=>{[COBBLE,SAND,LOG,COALI,PLANKS,STICK,PORK,FISH,IRON,GOLD,CACTUS].forEach((id,i)=>inv[i]={id,n:20});openInv(2,'2,2,2')},
  enchant:()=>{P.lvl=30;curEnch=true;enchPos=[P.p.x|0,P.p.y|0,P.p.z|0];openInv(2)},
  enchantFull:()=>{P.lvl=8;[257,260,263,266].forEach((id,i)=>inv[i]={id,n:1,d:30});curEnch=true;enchPos=[P.p.x|0,P.p.y|0,P.p.z|0];openInv(2);$('#invtitle').textContent='附魔台';eqPut(0)},
  tradeCan:()=>{inv[0]={id:EMERALD,n:9};const m=spawnMob('villager',P.p.x+2,P.p.y,P.p.z);m.prof=Object.keys(PROF)[1];openTrade(m)},
  tradeFrn:()=>{ST.repGift=(ST.days||0)+1;ST.frd={t9:{p:64,l:(ST.days||0)+1}};const m=spawnMob('villager',P.p.x+2,P.p.y,P.p.z);m.prof='smith';m.tk=9;openTrade(m)},
  tradeRep:()=>{ST.rep=70;ST.repGift=(ST.days||0)+1;const m=spawnMob('villager',P.p.x+2,P.p.y,P.p.z);m.prof='scholar';openTrade(m);$('#trows').scrollTop=1e4},
  trade:()=>{const m=spawnMob('villager',P.p.x+2,P.p.y,P.p.z);m.prof=Object.keys(PROF)[0];openTrade(m)},
  raid:()=>{$('#bossname').textContent='村莊保衛戰・第 1/3 波 6 秒後來襲';$('#bossbar').hidden=false},
  tower:()=>{tower={f:7,b:{luck:1},list:[],st:'pick',max:1,got:7,from:[0,80,0],opts:['bolt','guard','revive']};renderTower();setUI('tower');setTimeout(()=>tower=null,0)},
  menuUpd:()=>{showUpd();setUI('menu')},
  paint:()=>{ST.art=[pntStr(Array.from({length:256},(_,i)=>i%32)),'a'.repeat(256)];openPaint(addDecor({type:'painting',x:0,y:80,z:0,nx:0,nz:1,w:1,seed:4,ax:0,ay:80,az:-1}))},
  paintW:()=>{ST.art=[pntStr(Array.from({length:512},(_,i)=>i%32))];openPaint(addDecor({type:'painting',x:0,y:80,z:0,nx:0,nz:1,w:2,seed:5,ax:0,ay:80,az:-1}))},
  ac:()=>{inv[0]={id:LOG,n:9};inv[1]={id:IINGOT,n:20};const k=MK(3,80,3);acSet(k,RECIPES.find(r=>r.out===AUTOC));getChest(k).s[0]={id:IINGOT,n:9};useAutoc({x:3,y:80,z:3})},
  drg:()=>{ST.drake={lv:1,xp:50,out:0,n:'小火焰'};inv[0]={id:PORK,n:5};inv[1]={id:DYE,n:2};setUI('drg')},
  dia:()=>{ST.dia={n:9,seen:9};diaOpen(8)},
  dep:()=>{const[x,y,z]=T.pad();for(let j=0;j<3;j++){setBlock(x+j,y,z+2,CHEST);const c=getChest(MK(x+j,y,z+2));for(let i=0;i<27;i++){const id=PAL[(j*27+i)*3%PAL.length];c.s[i]=mkStack(id,Math.min(maxStack(id),64))}}setBlock(x,y,z,DEPOT);useDepot({x,y,z});dpSel='1';const L=dpList(dpK);dpSel=(L.find(e=>e.n>=64)||L[0]).key;renderDep()},
  townExp:()=>{ST.town={x:0,y:70,z:0,l:3,f:42,r:[['farmer',1],['smith',2],['scholar',3]],s:{},d:0,n:4,exp:['ruin',[1,2,3],(ST.play||0)+500,(ST.play||0)-220,.5]};vlBeds=[1,2,3,4];setUI('town');$('#townlist').scrollTop=9999},
  townVx:()=>{ST.town={x:0,y:70,z:0,l:2,f:42,r:[['farmer',1],['smith',2],['scholar',3]],s:{},d:0,n:4};vlBeds=[1,2,3,4];setUI('town');$('#townlist').scrollTop=9999},
  wl:async()=>{wlList=[wlNow(true),{id:'a',name:'空島世界名字十四個字長度測試',wt:2,days:128,play:9e4,mode:'survival',lvl:30,ach:80,t:Date.now()-9e8,img:''},{id:'b',name:'平坦世界 1',wt:1,days:3,play:900,mode:'creative',lvl:0,ach:0,t:Date.now(),img:''}];wlReady=true;await openWorlds();wlArm='a';wlDraw()},
  wiki:()=>openWiki(),wikiItem:()=>openWiki(IINGOT),wikiDish:()=>openWiki(+Object.keys(DISH)[2]),
  ed:()=>{mode='creative';const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);edA=[x-4,y-3,z-4];edB=[x+4,y+3,z+4];edClip={w:1,d:1,h:1,L:[[0,0,0,1]]};edPaste=true;edMore=true;setUI('ed')},
  bpMine:()=>{if(!mbpAll.length)for(const n of['湖邊小屋','十二個字的超長設計名稱唷'])mbpAll.push({n,w:3,d:3,h:2,base:0,L:Array.from({length:18},(_,i)=>[i%3,i/9|0,(i/3|0)%3,BRICK])});mbpUsed=mbpAll.map(mbpUse);setUI('bp');$('#bplist').scrollTop=9999},bpName:()=>{mbpScan=true;mbpNew={D:{n:'湖邊小屋',w:3,d:3,h:1,base:0,L:Array.from({length:9},(_,i)=>[i%3,0,i/3|0,BRICK])},skip:3,n:9};mbpForm='name';setUI('bp')},
  mateHire:()=>{cpnCur=cpnMake('t',k=>k*.13%1);setUI('mate')},mateOwn:()=>{const d=cpnMake('t',k=>k*.13%1);ST.mates=[d];cpnCur=d;d.ar[1]=mkStack(DARMOR+1,1);d.bg[0]=mkStack(COBBLE,64);d.bg[1]=mkStack(TORCH,3);inv[3]=mkStack(BOW,1);inv[4]=mkStack(ISWORD,1);cpnSlot='w';setUI('mate')},
  coop:()=>{setUI('coop')},
  coopcode:()=>{copStep='host';copRole='host';copCode='TWA-'+'aB3_'.repeat(120);copMsg='複製好了，用聊天軟體傳給對方';setUI('coop')},
  coopon:()=>{copRole='host';copP={n:'最長的朋友名字十個字',g:'guest00000',lk:[0,0,0,0],p:P.p.clone(),to:P.p.clone(),yaw:0,pit:0,hp:14,h:0,ar:[0,0,0,0],R:null,ok:true};copStep='on';copMsg='';copLogs=[['小美','我找到一座很大的地牢，快點過來一起看看裡面有什麼東西'],['我','好']];setUI('coop')},
  td:()=>{const p=[P.p.x,P.p.y,P.p.z+3];ST.td={p,hp:64,w:12,en:85,sl:[[0,3],[1,2],0,[3,1],0,[2,1],[4,1],0]};ST.tdBest=14;twSel=2;twMsg='這個位置放不下';setUI('td')},
  tdup:()=>{ST.td={p:[P.p.x,P.p.y,P.p.z+3],hp:64,w:12,en:585,sl:[[0,2],0,0,0,0,0,0,0]};twSel=0;twMsg='';setUI('td')},
  copcard:()=>{copRole='host';copP={n:'最長的朋友名字十個字',g:'guest00000',lk:[0,0,0,0],p:P.p.clone(),to:P.p.clone(),yaw:0,pit:0,hp:14,h:0,ar:[0,0,0,0],R:null,ok:true};copP.p.x+=140;copStep='on';copLive=true;setUI(null);cpqCard();copLive=false},
  sns:()=>{const n=Date.now();idbDB=idbDB||{};snsL=[0,1,2,3,30,55,900].map((h,i)=>({t:n-h*36e5,day:123-i,w:'amb'[i%3],k:1234,img:''}));snsW=snsKey();snsArm=snsL[1].t;snsMsg='會回到 '+snsWhen(snsArm)+' 的樣子。確定的話再按一次。';setUI('sns')},
  trn:()=>{const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z),T={x,y,z,from:'n',t:.5,d:1,g:1,f:260,w:Array.from({length:5},()=>Array(27).fill(null)),s:[[x,y,z,0],[x+9,y,z,1],[x,y,z+9,2]]};ST.trains=[T];trnCur=T;trnMsg='後面的鐵軌太短，往前開一點再設';setUI('trn');ST.trains=0;ST.trains=[T]},
  aqu:()=>{const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z),A=[0,1,2].map(i=>addDecor({type:'furn',x:x+i,y,z:z-2,floor:1,rot:0,ax:x+i,ay:y-1,az:z-2,seed:6,text:[[F_CLOWN,F_CLOWN,F_SQUIRE],[F_KOI,F_BLIND],[F_TUNA,F_GOLD]][i].join()}));inv[5]={id:F_SALMON,n:3};inv[6]={id:F_EEL,n:1};aquCur=A[0];setUI('aqu');aquMsg='大家都來吃了，明天說不定會有小魚';renderAqua()},
  lift:()=>{const x=Math.floor(P.p.x),y=Math.floor(P.p.y-.1),z=Math.floor(P.p.z);setBlock(x,y,z,LIFT);setUI(null);P.onLift=true;toast('升降台：按跳躍往上，按蹲下往下')},
  bgna:()=>{globalThis.cL0=copLive;copLive=true;bgmNew('r',2);bgnI={g:'c',f:1};setUI('bgm')},bgnb:()=>{copLive=true;bgnI=null;bgmNew('c',1,true);bgm.net=1;bgm.me=1;setUI('bgm');copLive=cL0},
  bgmr:()=>{bgmNew('r',2);bgm.msg='對手沒地方下，輪空一次';setUI('bgm')},bgmc:()=>{bgmNew('c',1);setUI('bgm')},
  golf:()=>{setUI(null);const[x,y,z]=T.pad();setBlock(x,y-1,z,GTEE);setBlock(x,y-1,z-6,GHOLE);inv[0]={id:GCLUB,n:1};slot=0;P.p.set(x+1.2,y,z+1.5);P.yaw=0;P.pitch=-.3;glfStart({x,y:y-1,z,b:GTEE});glfUse(null);tickGolf(.3)},
  ecov:async()=>{const[x,y,z]=T.pad();clearMobs();trySpawn=()=>{};P.p.set(x+.5,y,z+3.5);P.yaw=0;P.pitch=-.2;inv[0]={id:ECAM,n:1};slot=0;setUI(null);const m=spawnMob('hedgehog',x+.5,y,z-.5);m.D={...m.D,speed:0};T.step(2);ecoUse();ecoCD=0;T.step(2);ecoSnap();ecoCT=99;ecoT=0;tickEco(.01)},
  ecob:()=>{const S=ecoSt();bestTypes().slice(0,30).forEach((t,i)=>{seenMobs.add(t);if(i%3)S.s[t]=20+i*2});setUI('eco')},
  rdo:()=>{const S=rdSt();S.c=2;S.m=36;S.t['0,0,0']=0;setUI('rdo')},
  paintP:()=>{const c=document.createElement('canvas');c.width=112;c.height=84;const g=c.getContext('2d');g.fillStyle='#7ac';g.fillRect(0,0,112,84);const S=ecoSt(),u=c.toDataURL('image/jpeg',.6);bestTypes().slice(0,14).forEach((t,i)=>{S.s[t]=40+i;S.p[t]=u});openPaint(addDecor({type:'painting',x:0,y:80,z:0,nx:0,nz:1,w:1,seed:4,ax:0,ay:80,az:-1}))},
  cnn:()=>{const[x,y,z]=T.pad();setBlock(x,y,z-2,CANNON);meta.set(MK(x,y,z-2),8);inv[0]={id:CBALL,n:20};inv[1]={id:POWDER,n:5};cnK=[x,y,z-2];cnLoad(x,y,z-2,CBALL,true);setUI('cnn')},
  cst:()=>{ST.cst=0b101101100111;cstP=null;setUI('cst')},
  csj:()=>{const[x,y,z]=T.pad();setBlock(x,y,z-2,STARPJ);ST.cst=0b111100011111;csjUse({x,y,z:z-2,b:STARPJ})},
  kyp:()=>{const[x,y,z]=T.pad();setBlock(x,y+1,z-2,KEYPAD);kypUse({x,y:y+1,z:z-2,b:KEYPAD});for(const v of'1234')kypKey(v)},
  kyc:()=>{const[x,y,z]=T.pad();setBlock(x,y,z-2,COUNTR);meta.set(MK(x,y,z-2),42<<5);kycSt()[MK(x,y,z-2)]=60;kypUse({x,y,z:z-2,b:COUNTR})},
  blv:()=>{ST.blv=[2,2,2,2,2,2,2];setUI('blv');blvP[7]='(3 (2 (2 F ) R ) (2 (2 F ) L ) )'.split(' ');blvGo(7);botSel=0;renderBlv()},
  blvwin:()=>{ST.blv=[2,2,1];setUI('blv');blvP[2]=['(6','F',')'];blvGo(2);blvMsg='過關！得到 1 個綠寶石　用 2 個以內可以拿星星';renderBlv()},
  gfs:()=>{ST.gfs={b:12,n:30,d:1,c:1};setUI('gfs');gfsG.got=[0,0,1,2,0];renderGfs()},
  gfsend:()=>{ST.gfs=0;setUI('gfs');gfsG.got=[0,0,1,2,0,2,1];gfsG.nets=0;gfsEnd(gfsG)},
  nsk:()=>{inv.fill(null);inv[0]={id:POTATO,n:9};inv[1]={id:SUGAR,n:9};inv[2]={id:MILK,n:1};ST.nsk={m:320,d:0,t:0,n:128,e:{[BOBA]:1}};setUI('nsk')},
  gbh:()=>{gbhP='0,0,0';gbhU=[GBHZ];gbhS=GBHZ;const r=Math.random;Math.random=()=>.4;gbhRand();Math.random=r;setUI('gbh')},
  pss:()=>{ST.pss={w:2,n:4,d:0};const mk=(t,f)=>{const m=spawnMob(t,P.p.x,P.p.y,P.p.z+1);f(m,true);return m};const L=[mk('wolf',tameWolf),mk('cat',tameCat),mk('parrot',tameParrot)];L[0].label='我家的大黃狗';pssUse();},
  pssact:()=>{ST.pss={w:2,n:4,d:0};const mk=(t,f)=>{const m=spawnMob(t,P.p.x,P.p.y,P.p.z+1);f(m,true);return m};const L=[mk('wolf',tameWolf),mk('cat',tameCat),mk('parrot',tameParrot)];L[0].label='我家的大黃狗';pssUse();pssPick(0);pssG.r=2;pssBegin();pssG.ask=true;renderPss()},
  pssend:()=>{ST.pss={w:2,n:4,d:0};const mk=(t,f)=>{const m=spawnMob(t,P.p.x,P.p.y,P.p.z+1);f(m,true);return m};const L=[mk('wolf',tameWolf),mk('cat',tameCat),mk('parrot',tameParrot)];L[0].label='我家的大黃狗';pssUse();pssPick(0);pssG.sc=[8,9,10];pssEnd()},
  clw:()=>{inv.fill(null);inv[0]={id:DIRT,n:9};inv[1]={id:SAND,n:9};ST.clw=0;clwR=[2,5,6,5,4,2,3,5];clwMode=0;setUI('clw')},
  clwshelf:()=>{ST.clw={v:CLWO.map((o,i)=>clwEnc([...o[1]].map(Number),i,7-i)),l:0,d:0,n:9};clwMode=1;setUI('clw')},
  tcp:()=>{for(let i=0;i<30;i++)inv[i]={id:i%2?DIRT:COBBLE,n:64};ST.tcp={'-1200,64,-1300':{t:'嗨',i:[],d:9,r:0,w:0,a:[1,2,3,4]},'1234,70,-2345':{t:'嗨',i:[],d:Date.now()+3e8,r:1,w:4,a:[1,2,3,4]}};tcpAt=[1,2,3];tcpO=null;tcpP=[0];setUI('tcp')},
  wvn:()=>{inv.fill(null);inv[0]={id:WOOL,n:9};ST.wvn=0;wvnD=[1,3,0,8,4];setUI('wvn')},
  tcpopen:()=>{tcpAt=[1,2,3];tcpO={g:{t:'一二三四五六七八九十'.repeat(20),i:[],a:[5,20,12345,6789],w:5,r:1},n:4,e:64,b:[365,120,1234567,98765]};setUI('tcp')},
  bot:()=>{ST.bots=[{x:0,y:70,z:0,f:0,p:'(3 U (5 q F ) q L L ) ? m F (20 m F n ) c p'.split(' '),s:new Array(27).fill(null),r:0,i:0,k:[],d:0}];botCur=ST.bots[0];botSel=2;botEx=false;setUI('bot')},
  botex:()=>{ST.bots=[{x:0,y:70,z:0,f:0,p:[],s:new Array(27).fill(null),r:0,i:0,k:[],d:0}];botCur=ST.bots[0];botSel=-1;botEx=true;setUI('bot')},
  botrun:()=>{ST.bots=[{x:0,y:70,z:9999,f:0,p:'(3 U (5 q F ) q L L )'.split(' '),s:new Array(27).fill(null),r:1,i:3,k:[],d:0}];botCur=ST.bots[0];setUI('bot')},
  det:()=>{const p=[Math.floor(P.p.x),70,Math.floor(P.p.z)];ST.det={n:12,d:0,c:{s:77,f:[1,1,1,0],p:[p,p,p,p],x:[1,4],w:1}};detSel=2;setUI('det')},
  detend:()=>{ST.det={n:13,d:1,c:null};detMsg={ok:1,s:77,t:'破案！阿土紅著臉承認了',e:4};setUI('det')},
  auc:()=>{ST.auc=0;inv.fill(null);inv[0]={id:STEAK,n:40};inv[1]={id:DIAMOND,n:5};inv[2]={id:EMERALD,n:30};setUI('auc')},
  auc2:()=>{ST.auc=0;inv.fill(null);inv[2]={id:EMERALD,n:64};setUI('auc');aucStart({id:DIAMOND,n:2,val:16},false,0);aucBid(1,9);aucG.npc[0].say='超過預算了';aucG.npc[0].st=99;aucG.npc[0].out=true;aucG.npc[1].st=99;aucG.t=1e9;for(const o of aucG.npc)o.w=1e9;renderAuc()},
  jig:()=>{inv.fill(null);jigUse()},
  din:()=>{ST.din={o:1,u:[BREAD,STEAK,PIZA+5],r:30,n:22,m:1240,l:1};setUI('din')},
  pza:()=>{pzaT=[0,2,4,7];pzaB=-1;pzaR=null;setUI('pza')},
  pzabake:()=>{pzaT=[0,6,4,7];pzaR=null;setUI('pza');pzaB=4.4;pzaV=0;renderPza()},
  gsh:()=>{ST.gsh={g:{0:1,1:2,9:1,14:1},s:{1:1},n:9,d:0,t:5,p:0};gshS=0;setUI('gsh');gshGot=[1,true,false,true];renderGsh()},
  arc:()=>{arcK=3;setUI('arc');arcNew()},
  arcpin:()=>{arcK=4;setUI('arc');arcNew()},
  arcover:()=>{arcK=1;setUI('arc');arcNew();arcG.s=12;arcOver()},
  fwk:()=>{const x=Math.floor(P.p.x)+2,y=Math.floor(P.p.y),z=Math.floor(P.p.z);setBlock(x,y,z,FWBOX);meta.set(MK(x,y,z),2|6<<3|128);fwkUse({x,y,z,b:FWBOX})},
  bnt:()=>{ST.bntN=9;ST.bntK={bak:2};ST.bnt=['moya',900,900,3,0,-1];ST.bntD=[ST.days||0,2];setUI('bnt')},
  stl:()=>{ST.stallN=70;const k='0,90,0';getChest(k).s.splice(0,5,{id:PEACH,n:40},{id:D_FEAST,n:3},{id:F_TUNA,n:2},{id:BREAD,n:64},{id:COBBLE,n:4});stlK=k;stl(k).m=1234;setUI('stl')},
  thm:()=>{ST.thm={europe:{eiffel:1,arc:1}};setUI('thm')},thmIn:()=>{P.p.set(THX+.5,60,THM[0].Z+.5);ST.thm={europe:{eiffel:1,arc:1,venice:1}};setUI('thm')},
  arn:()=>{for(const k of['boss','lich','yeti','pharaoh'])achieved.add(k);ST.arn={golem:{s:2,t:{1:62.5,2:128},d:0},lich:{s:3,t:{1:80,2:150,3:240},d:0}};setUI('arn')},
  mus:()=>{ST.mus={n:9};for(const i of[COALI,IINGOT,CINGOT,GINGOT,DIAMOND,EMERALD,SHARD,FISH,INK])ST.mus[i]=1;inv[0]={id:BONE,n:2};inv[1]={id:STRING,n:3};setUI('mus')},
  look:()=>{setUI('look')},
  town:()=>{ST.town={x:0,y:70,z:0,l:3,f:42,r:[['farmer',1],['smith',2],['scholar',3]],s:{[WHEATI]:18,[IINGOT]:9,[COALI]:15,[BOOKI]:3,[PAPER]:12},d:0,n:4};ST.town.e={k:'mkt',d:0,o:[[DIAMOND,1,9],[OBSIDIAN,4,5,1],[PO_HEAL,2,6]]};vlBeds=[1,2,3,4,5,6];inv[0]={id:EMERALD,n:9};setUI('town')},
  townWish:()=>{ST.town={x:0,y:70,z:0,l:3,f:42,r:[['farmer',1],['smith',2],['scholar',3]],s:{[WHEATI]:18,[IINGOT]:9,[COALI]:15,[BOOKI]:3,[PAPER]:12},d:0,n:4};ST.town.e={k:'wish',d:0,q:[BREAD,4,1]};vlBeds=[1,2,3,4,5,6];inv[0]={id:EMERALD,n:9};setUI('town')},
  xp:()=>{ST.xk={village:2};ST.xt=[9,9,'igloo','q'];setUI('xp')},
  bp:()=>{inv[2]={id:PLANKS,n:64};setUI('bp')},
  piano:()=>setUI('piano'),
  pianop:()=>{setUI('piano');pno.k='korob';pnoStart('play');pno.t0=performance.now()-300},
  cook:()=>{[[TOMATO,5],[EGG,2],[CORN,9],[MILK,1],[BEEF,3]].forEach(([id,n],i)=>inv[i]={id,n});ST.cooked={[D_EGG]:2};openCook()},
  map:()=>openWorldMap(),mapw:()=>{const st='ui='+ui+' dead='+dead;dead=false;P.hp=20;if(ui!==null)setUI(null);ST.wmHint=1;openWorldMap();wmHide();wmTap(wmc.clientWidth-30,60);if(wmPop.hidden)throw new Error('地圖卡片沒出現 '+st+' → ui='+ui+' 寬 '+wmc.clientWidth);$('#wmpop button').click()},photo:()=>openPhoto(),
  sign:()=>setUI('sign'),name:()=>setUI('name'),letter:()=>{$('#lettertext').textContent='你好，陌生人。\n如果你撿到這封信，代表海流還記得我。';setUI('letter')},
  death:()=>{$('#deathwhy').textContent='你摔死了。\n東西掉在原地，已插上灰色路標。\n5 分鐘內回去撿，不然會消失。';setUI('death')},win:()=>setUI('win'),
  menu_backup:()=>{ST.play=1e5;localStorage.removeItem('kssnooze');localStorage.removeItem('ksbackup');setUI('menu');ST.play=0},
  ...Object.fromEntries(['guide','achv','codex','way','stat','set'].map(k=>['menu_'+k,`setUI('menu');$('#mtabs [data-t=${k}]').click()`]))};
/* 掃描目前畫面。min：按鈕最小尺寸 */
export function scan(min){const out=[],W=innerWidth,H=innerHeight,name=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&e.className.split?'.'+e.className.trim().split(/\s+/).join('.'):'')+(e.textContent?'「'+e.textContent.trim().slice(0,8)+'」':'');
  // 視窗裡的內容超出外框，外框又不給捲：下面的東西永遠看不到
  for(const b of document.querySelectorAll('.ov:not([hidden]) .board')){const c=getComputedStyle(b);if(b.clientHeight&&c.overflowY==='hidden'&&b.scrollHeight>b.clientHeight+6)out.push('捲不動 '+b.parentElement.id+' 內容 '+b.scrollHeight+'，只看得到 '+b.clientHeight)}
  const vis=e=>{if(!e.getClientRects().length)return false;for(let p=e;p&&p.nodeType===1;p=p.parentElement){const c=getComputedStyle(p);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.05)return false}return true};
  // 捲動容器裡看不到的部分不算
  const clip=e=>{const r=e.getBoundingClientRect();let b={l:r.left,t:r.top,r:r.right,b:r.bottom,scroll:false};for(let p=e.parentElement;p;p=p.parentElement){const c=getComputedStyle(p);if(/auto|scroll|hidden/.test(c.overflowY+c.overflowX)){const q=p.getBoundingClientRect();if(b.l<q.left-1||b.t<q.top-1||b.r>q.right+1||b.b>q.bottom+1)b.scroll=true;b={...b,l:Math.max(b.l,q.left),t:Math.max(b.t,q.top),r:Math.min(b.r,q.right),b:Math.min(b.b,q.bottom)}}}return b};
  const tap=[...document.querySelectorAll('button,input:not([type=file]),select,textarea,a[href],summary,.cell,.slot,#map,#stick,.swi,.trow,.enop')].filter(e=>vis(e)&&(ui===null||ui==='photo'||!e.closest('#hud,#tc,#hudcards')||e.closest('#wmap,#win')));
  for(const e of tap){const b=clip(e),w=b.r-b.l,h=b.b-b.t;if(b.scroll&&(w<8||h<8))continue;const r=e.getBoundingClientRect();
    if(!b.scroll&&(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1))out.push(name(e)+' 超出螢幕 '+[r.left,r.top,r.right,r.bottom].map(Math.round));
    if(b.scroll)continue;
    const t=document.elementFromPoint((b.l+b.r)/2,(b.t+b.b)/2);if(t&&t!==e&&!e.contains(t)&&!t.contains(e)&&!(e.closest('label')||{contains(){}}).contains(t))out.push(name(e)+' 被 '+name(t)+' 蓋住');
    const box=e.type==='checkbox'||e.type==='range'?(e.closest('label')||e).getBoundingClientRect():r;
    if(e.matches('.cell')&&box.width<24)out.push(name(e)+' 格子太小 '+Math.round(box.width));
    if(!e.matches('.cell,.slot,.swi')&&(box.width<min||box.height<min))out.push(name(e)+' 太小 '+Math.round(box.width)+'×'+Math.round(box.height))}
  for(const e of tap)if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+1&&!clip(e).scroll&&parseFloat(getComputedStyle(e).fontSize))out.push(name(e)+' 的字超出按鈕 '+(e.scrollWidth-e.clientWidth));
  const hud=['#map','#mapxy','#hearts','#food','#mana','#armor','#air','#xp','#xplvl','#spellhud','#bossbar','#cbar','#quest','#starter','#daily','#bar','#stick','#bjump','#bmode','#bfly','#bdown','#bsneak','#bdrop','#binv','#bmenu','#bwand','#boc','#fx','#phtip','#coach','#invtitle','#invinfo'].map(s=>document.querySelector(s)).filter(e=>e&&vis(e)&&e.getBoundingClientRect().width>2);
  if(ui===null||ui==='photo')for(let i=0;i<hud.length;i++)for(let j=i+1;j<hud.length;j++){const A=hud[i],B=hud[j];if(A.contains(B)||B.contains(A))continue;const a=A.getBoundingClientRect(),b=B.getBoundingClientRect(),x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>3&&y>3)out.push(name(A)+' 和 '+name(B)+' 重疊 '+Math.round(x)+'×'+Math.round(y))}
  if(ui===null){const c=document.elementsFromPoint(W/2,H/2).find(e=>e.closest('#coach,#hudcards,#tc button,#bossbar,#bar'));if(c)out.push('準星被 '+name(c)+' 蓋住');const k=document.querySelector('#coach');if(k&&vis(k)){const r=k.getBoundingClientRect();if(r.top<H/2+14&&r.bottom>H/2-14&&r.left<W/2&&r.right>W/2)out.push('準星被教學卡片蓋住')}}
  if(ui==='inv'){const r=$('#inhot').getBoundingClientRect(),b=$('#inv .board').getBoundingClientRect();if(!r.height||r.bottom>b.bottom+2)out.push('背包的快捷欄要捲動才看得到 '+Math.round(r.bottom-b.bottom))}
  if(window.__inset){const[it,ir,ib,il]=__inset,bad=e=>{const r=e.getBoundingClientRect(),d=[it-r.top,r.right-(W-ir),r.bottom-(H-ib)-8,il-r.left].map(Math.round),i=d.findIndex(v=>v>2);return i<0?'':['上','右','下','左'][i]+' '+d[i]};
    for(const e of new Set([...tap.filter(e=>!clip(e).scroll),...(ui===null||ui==='photo'?hud:hud.filter(e=>e.closest('#inv')))])){const b=bad(e);if(b)out.push(name(e)+' 伸進瀏海或底部橫條 '+b)}}
  const seen=new Set();const tw=document.createTreeWalker(document.body,4);for(let n;n=tw.nextNode();){const e=n.parentElement;if(!n.data.trim()||seen.has(e)||!vis(e))continue;seen.add(e);const f=parseFloat(getComputedStyle(e).fontSize);if(f>0&&f<11)out.push(name(e)+' 字太小 '+f);
    if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).overflowX==='hidden'&&getComputedStyle(e).textOverflow!=='ellipsis')out.push(name(e)+' 文字被切掉')}
  const de=document.documentElement;if(de.scrollWidth>W+1)out.push('整頁可以左右捲動');
  return[...new Set(out)]}
