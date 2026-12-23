/* 測試題目。修好一個問題就在這裡加一題，避免同樣的問題再發生。
   run(pg)：pg.load() 開遊戲、pg.play() 進入、pg.eval(函式, 參數…) 在遊戲裡執行、pg.touch() 送出真的觸控事件。
   函式會在瀏覽器裡執行，不能用外面的變數。任何未處理的錯誤或 console.error 都會自動算失敗 */
import assert from'node:assert/strict';
const eq=(a,b,m)=>assert.deepEqual(a,b,`${m}：應該是 ${JSON.stringify(b)}，實際是 ${JSON.stringify(a)}`),ok=(v,m)=>assert.ok(v,m);
/* 收集一批項目各自的錯誤，一次列出來 */
const none=(bad,what)=>ok(!bad.length,`${what}有 ${bad.length} 個出錯：\n`+bad.slice(0,process.env.ALL?999:8).join('\n'));
import{SIZES,SCREENS,scan}from'./layout.mjs';
export const cases=[
{name:'啟動並進入遊戲',quick:true,async run(pg){await pg.load(true);await pg.play();const r=await pg.eval(()=>{T.step(30);return{hp:P.hp,chunks:chunks.size,calls:renderer.info.render.calls}});ok(r.hp>0&&r.chunks>0&&r.calls>0,'沒有畫出世界 '+JSON.stringify(r))}},
{name:'只開過首頁的人仍看到「開始遊玩」，玩過才是「繼續遊玩」',async run(pg){
  const look=()=>pg.eval(()=>[hasSave(),$('#play').textContent,document.querySelector('#menu .sub').hidden]);
  await pg.load();eq((await look())[1],'開始遊玩','第一次開');await pg.load();eq(await look(),[true,'開始遊玩',false],'沒玩過就重新整理');
  await pg.play();await pg.load();eq((await look()).slice(1),['繼續遊玩',true],'玩過之後重新整理')}},
{name:'存檔後重開，背包、箱子和建築都還在',async run(pg){await pg.load();await pg.play();
  const at=await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();inv.fill(null);inv[3]={id:PLANKS,n:17};setBlock(x+2,y,z,BRICK);setBlock(x-2,y,z,CHEST);openInv(2,null,MK(x-2,y,z));curChest.s[5]={id:STICK,n:9};setUI(null);dirtySave=true;return[x,y,z]});
  await pg.load();const r=await pg.eval((x,y,z)=>{const c=chests.get(MK(x-2,y,z));return{inv:inv[3]&&[inv[3].id===PLANKS,inv[3].n],brick:getBlock(x+2,y,z)===BRICK,chest:c&&c.s[5]&&[c.s[5].id===STICK,c.s[5].n]}},...at);
  eq(r,{inv:[true,17],brick:true,chest:[true,9]},'重開後的世界')}},
{name:'從水裡上岸：高一格上得去，高兩格或有牆擋住上不去',async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{T.calm();const[X,S,Z]=T.pad();const go=(bank,jump,wall)=>{
      batch(()=>{for(let a=-4;a<=4;a++)for(let b=-6;b<=5;b++){const land=b<=-2;for(let y=S-4;y<S;y++)setBlock(X+a,y,Z+b,land?STONE:WATER);for(let y=S;y<S+7;y++)setBlock(X+a,y,Z+b,land&&(y<S+bank||wall&&b===-2&&y<S+bank+3)?STONE:AIR)}});
      P.p.set(X+.5,S-1.4,Z+2.5);P.v.set(0,0,0);P.yaw=0;P.pitch=0;P.wexit=0;keys.KeyW=true;keys.Space=!!jump;let up=false;
      for(let i=0;i<480&&!up;i++){physics(1/60);up=P.p.z<Z-1.6&&!P.water}keys.KeyW=keys.Space=false;return up};
    return{flat:go(0),one:go(1),oneJump:go(1,1),two:go(2),twoJump:go(2,1),wall:go(1,1,1)}});
  eq(r,{flat:true,one:true,oneJump:true,two:false,twoJump:false,wall:false},'各種岸邊')}},
{name:'手機：點一下放置，長按挖掘，滑動只轉視角',mobile:true,solo:true,async run(pg){await pg.load();await pg.play();
  const at=await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();time=.4;P.yaw=0;P.pitch=-.7;inv.fill(null);inv[0]={id:DIRT,n:20};pick(0);return[touchMode,x,y,z]});ok(at[0],'沒有進入觸控模式');await pg.sleep(500);
  const st=()=>pg.eval(()=>{const h=ray(reach());return{n:inv[0].n,b:h&&h.b,dirt:h&&h.b===DIRT,yaw:P.yaw}});
  await pg.tap([250,300]);await pg.sleep(150);let s=await st();eq([s.n,s.dirt],[19,true],'點一下（剩餘數量、準星前是泥土）');
  await Promise.all([pg.touch('Start',[250,300]),pg.touch('Move',[290,300])]);await pg.sleep(600);eq(await pg.eval('breaking'),false,'滑動時在挖掘');await pg.touch('End');const t=await st();eq(t.n,19,'滑動後的數量');ok(Math.abs(t.yaw-s.yaw)>.02,'滑動沒有轉視角');
  await pg.eval(()=>{P.yaw=0;P.pitch=-.7});await pg.sleep(100);await pg.touch('Start',[250,300]);await pg.sleep(400);eq(await pg.eval('breaking'),true,'長按時在挖掘');await pg.until('(()=>{const h=ray(reach());return h&&h.b!==DIRT})()','長按把泥土挖掉',15000);await pg.touch('End');await pg.sleep(100);eq(await pg.eval('breaking'),false,'放開後在挖掘')}},
{name:'手機：有法杖才顯示法杖按鈕',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{const see=()=>{T.step(2);return!!$('#bwand').offsetParent};inv.fill(null);const a=see();inv[20]={id:+Object.keys(SPELLS)[0],n:1};const b=see();inv[20]=null;return[a,b,see()]});eq(r,[false,true,false],'沒有／拿到／丟掉法杖')}},
{name:'手機：法杖輪盤可以點選，也可以按住滑選',mobile:true,async run(pg){await pg.load();await pg.play();
  const ids=await pg.eval(()=>{T.calm();const w=Object.keys(SPELLS).map(Number).slice(0,4);inv.fill(null);w.forEach((id,i)=>inv[i]={id,n:1});slot=0;refreshHUD();return w});await pg.until("$('#bwand').offsetParent",'法杖按鈕出現');
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),b=await mid('#bwand'),now=()=>pg.eval('[swOpen,inv[slot].id]');
  await pg.tap(b);eq((await now())[0],true,'點按鈕打開輪盤');
  await pg.touch('Start',await mid('#swheel .swi:nth-of-type(4)'));await pg.touch('End');eq(await now(),[false,ids[2]],'點選第 3 支');
  await pg.touch('Start',b);await pg.touch('Move',[b[0]+45,b[1]]);await pg.touch('End');eq(await now(),[false,ids[1]],'按住往右滑，選到第 2 支');
  await pg.tap(b);await pg.tap([180,600]);eq(await now(),[false,ids[1]],'點空白處關閉，不換法杖')}},
{name:'手機：地圖兩指縮放、按鈕長按丟整組',mobile:true,solo:true,async run(pg){await pg.load();await pg.play();
  await pg.eval(()=>{T.calm();T.pad();openWorldMap()});const v=()=>pg.eval('({x:wm.x,z:wm.z,zoom:wm.zoom})');const a=await v();
  await pg.touch('Start',[150,300],[230,300]);await pg.touch('Move',[110,300],[270,300]);const c=await v();ok(Math.abs(c.zoom/a.zoom-2)<.05,'兩指拉開兩倍，縮放從 '+a.zoom+' 變成 '+c.zoom);
  await pg.touch('End',[110,300]);const d=await v();await pg.touch('Move',[111,300]);const e=await v();ok(Math.abs(e.x-d.x)<3,'放開一指時地圖跳動了 '+Math.abs(e.x-d.x));await pg.touch('End');
  await pg.eval(()=>{setUI(null);clearEnts();inv.fill(null);inv[0]={id:DIRT,n:20};slot=0;P.pitch=.3});const b=await pg.eval(()=>{const r=$('#bdrop').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  // 丟出去的可能馬上被撿回來，所以在事件當下記錄丟了幾次
  await pg.eval(()=>{globalThis.D=[];const o=dropSelected;dropSelected=a=>{D.push(!!a);inv[0]={id:DIRT,n:20};o(a)}});
  await pg.tap(b);await pg.sleep(100);eq(await pg.eval('D'),[false],'點一下丟一個');
  await pg.touch('Start',b);await pg.sleep(800);await pg.touch('End');await pg.sleep(100);eq(await pg.eval('D'),[false,true],'長按丟整組')}},
{name:'手機：拍照先取景，離開後介面恢復',mobile:true,async run(pg){await pg.load();await pg.play();
  await pg.eval(()=>{T.calm();T.pad();bloomOn=false;pFilt=0;inv.fill(null);inv[0]={id:DIRT,n:20};slot=0;P.pitch=-.7;setUI('menu');$('#photobtn').hidden=false;$('#photobtn').click();globalThis.N0=ST.photos||0;HTMLAnchorElement.prototype.click=()=>{}});
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),tap=async p=>{await pg.tap(p);await pg.sleep(150)};
  const st=()=>pg.eval(()=>({ui,yaw:P.yaw,n:inv[0].n,hud:!!$('#bmode').offsetParent,photos:(ST.photos||0)-N0,zoom:phZoom}));
  const a=await st();eq([a.ui,a.hud],['photo',false],'進入取景');await pg.touch('Start',[200,300]);await pg.touch('Move',[260,300]);await pg.touch('End');const b=await st();ok(Math.abs(b.yaw-a.yaw)>.05,'滑動沒有轉方向');
  await tap([200,300]);eq((await st()).n,20,'取景時點畫面不會放方塊');
  await pg.touch('Start',[150,300],[230,300]);await pg.touch('Move',[110,300],[270,300]);await pg.touch('End');ok((await st()).zoom>1.5,'兩指拉開沒有拉近');
  await tap(await mid('#phfilt'));eq(await pg.eval('[pFilt,bloomOn]'),[1,true],'換到第一個濾鏡');
  await tap(await mid('#phsnap'));eq((await st()).photos,1,'按快門拍一張');await tap(await mid('#phclose'));const c=await st();eq([c.ui,c.hud,await pg.eval("/photo|shooting/.test(document.body.className)"),await pg.eval('bloomOn')],[null,true,false,false],'離開後恢復')}},
{name:'箱子整批搬運：放同類、全部放入、全部拿出，數量不變',async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{T.calm();T.pad();inv.fill(null);const SW=+Object.keys(IT).find(k=>IT[k].dur||IT[k].tool);openInv(2,null,'1,1,1');const c=curChest;c.s.fill(null);
    c.s[0]={id:DIRT,n:60};inv[0]={id:DIRT,n:5};inv[9]={id:DIRT,n:30};inv[10]={id:STONE,n:20};inv[11]={id:SW,n:1,d:7,e:{x:1}};
    const n=(a,id)=>a.reduce((t,s)=>t+(s&&s.id===id?s.n:0),0),st=()=>[n(inv,DIRT),n(c.s,DIRT),n(inv,STONE),n(c.s,STONE),n(inv,SW),n(c.s,SW)],hit=m=>$('#chmove [data-m='+m+']').click(),o={};
    hit('same');o.same=st();hit('all');o.all=st();const t=c.s.find(s=>s&&s.id===SW);o.tool=[t.d,JSON.stringify(t.e)];hit('take');o.take=st();
    // 背包滿了：拿不下的要留在箱子裡
    inv.fill(null);for(let i=0;i<36;i++)inv[i]={id:STONE,n:64};inv[5]={id:DIRT,n:60};c.s.fill(null);c.s[3]={id:DIRT,n:10};hit('take');o.full=[n(inv,DIRT),n(c.s,DIRT)];return o});
  eq(r,{same:[5,90,20,0,1,0],all:[5,90,0,20,0,1],tool:[7,'{"x":1}'],take:[95,0,20,0,1,0],full:[64,6]},'箱子與背包的數量')}},
{name:'手機：左手模式與按鈕放大後，搖桿和按鈕都按得到',mobile:true,async run(pg){await pg.load();await pg.play();
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]},sel);await pg.eval(()=>{T.calm();T.pad()});
  const j0=await mid('#bjump'),s0=await mid('#stick');ok(j0[0]>187&&s0[0]<187,'平常按鈕在右、搖桿在左');
  await pg.eval('tcSet({size:1.2,lefty:true})');const j=await mid('#bjump'),s=await mid('#stick');ok(j[0]<187&&s[0]>187,'左手模式沒有對調');ok(Math.abs(j[2]/j0[2]-1.2)<.02&&Math.abs(s[2]/s0[2]-1.2)<.02,'按鈕沒有放大 '+j[2]/j0[2]);
  await pg.touch('Start',[j[0],j[1]]);eq(await pg.eval('!!keys.Space'),true,'按跳躍鍵');await pg.touch('End');
  await pg.touch('Start',[s[0],s[1]]);await pg.touch('Move',[s[0],s[1]-70]);const v=await pg.eval(()=>{const k=$('#knob').getBoundingClientRect(),r=$('#stick').getBoundingClientRect();return[joy.x,joy.y,Math.round(k.top+k.height/2-r.top-r.height/2)]});eq([v[0]===0||Object.is(v[0],-0),Math.round(v[1]*100)/100,v[2]],[true,-1,-58],'往前推到底（搖桿方向、圓鈕位移）');await pg.touch('End');
  // 按在搖桿外面：搖桿要移到手指底下
  await pg.touch('Start',[s[0]-70,s[1]-60]);const f=await mid('#stick');await pg.touch('End');ok(Math.hypot(f[0]-s[0]+70,f[1]-s[1]+60)<2,'搖桿沒有移到手指底下 '+[f[0]-s[0],f[1]-s[1]])}},
{name:'手機：新手教學每一步做到才前進，做完不再出現',mobile:true,async run(pg){await pg.load(false,true);await pg.eval('T.calm();T.pad();globalThis.home=P.p.toArray();damage=()=>{}');await pg.play();
  const at=()=>pg.eval('coachI'),mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),go=n=>pg.until('coachI==='+n,'教學第 '+(n+1)+' 步',20000);
  eq(await at(),0,'第一次玩要開始教學');const s=await mid('#stick');await pg.touch('Start',s);await pg.touch('Move',[s[0],s[1]-60]);await go(1);await pg.touch('End');await pg.eval('P.v.set(0,0,0);P.fallY=null;P.hp=20;P.p.set(...home)');
  await pg.touch('Start',[200,400]);for(let i=1;i<12;i++)await pg.touch('Move',[200+i*14,400+i*4]);await pg.touch('End');await go(2);
  await pg.eval(()=>{inv.fill(null);const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)setBlock(x+a,y-1,z+b,DIRT);P.yaw=0;P.pitch=-1});await pg.touch('Start',[200,420]);await go(3);await pg.touch('End');
  await pg.eval(()=>{const x=Math.floor(P.p.x),y=Math.floor(P.p.y),z=Math.floor(P.p.z);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)setBlock(x+a,y-1,z+b,DIRT);ents.length&&T.calm();P.yaw=0;P.pitch=-.7;inv[0]={id:DIRT,n:5};slot=0;refreshHUD()});await pg.sleep(250);await pg.tap([200,420]);await go(4);
  await pg.tap(await mid('#binv'));await go(-1);eq(await pg.eval("[ui,localStorage.getItem('coach'),coachStart()]"),['inv','1',false],'教學結束')}},
{name:'手機文字：指南、提示、任務沒有滑鼠鍵盤用語',mobile:true,async run(pg){await pg.load();await pg.play();await pg.eval("setUI('menu')");
  none(await pg.eval(()=>{const re=/右鍵|左鍵|Shift|空白鍵|滑鼠|滾輪|按 [A-Z]\b|Enter/,bad=[];for(const el of document.querySelectorAll('.guide,.set,#achv,#touchnote,#wplist')){const w=document.createTreeWalker(el,4);for(let n;n=w.nextNode();){const m=re.exec(n.data);if(m&&(n.parentElement.getClientRects().length||n.parentElement.closest('details,[data-tab]'))&&!n.parentElement.closest('.keys'))bad.push(n.data.slice(Math.max(0,m.index-12),m.index+12))}}
    for(const s of [...STARTER.map(s=>s[2]),...QUESTS.map(q=>q[2])])if(re.test(s))bad.push(s);toast('拿水瓶右鍵放進去');if(re.test($('#toast').textContent))bad.push($('#toast').textContent);return bad}),'文字')}},
{name:'手機：切到別的 App 會存檔並暫停，顯示卡資源被收回也能恢復畫面',mobile:true,async run(pg){await pg.load();await pg.eval('T.calm();T.pad()');await pg.play();
  const lum=()=>pg.eval(()=>{renderFrame(0);const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(4),s=new Set();for(let i=1;i<9;i++)for(let j=1;j<9;j++){g.readPixels(w*i/9|0,h*j/9|0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);s.add(b.join())}return s.size});
  const before=await lum();ok(before>3,'原本就沒有畫面：'+before);
  await pg.eval(()=>{window.__lx=renderer.getContext().getExtension('WEBGL_lose_context');__lx.loseContext()});await pg.sleep(300);await pg.eval('__lx.restoreContext()');await pg.sleep(800);
  const after=await lum();ok(after>3,'恢復後畫面是空的：'+after);
  await pg.eval(()=>{keys.KeyW=true;P.lvl=7;dirtySave=true;Object.defineProperty(document,'hidden',{value:true,configurable:true});Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  eq(await pg.eval('[ui,!!keys.KeyW,dirtySave]'),['menu',false,false],'切走要暫停、放開按鍵、當下存檔');await pg.sleep(400);await pg.load(true);eq(await pg.eval('P.lvl'),7,'切走前的進度')}},
{name:'手機：開著選單時少畫幾次，回到遊戲馬上恢復',mobile:true,async run(pg){await pg.load();await pg.play();
  const rate=()=>pg.eval(async()=>{const r=renderFrame;let n=0,f=0;renderFrame=function(){n++;return r.apply(this,arguments)};await new Promise(d=>{const g=()=>++f<60?requestAnimationFrame(g):d();requestAnimationFrame(g)});renderFrame=r;return n/60});
  const a=await rate();await pg.eval("setUI('menu')");const b=await rate();await pg.eval('setUI(null)');const c=await rate();ok(a>.9&&c>.9&&b<.35&&b>.15,'每幀繪製次數 '+[a,b,c])}},
{name:'創造模式物品圖示：看得到的才畫，捲到底也都有圖',mobile:true,async run(pg){await pg.load();await pg.play();
  const n=()=>pg.eval("[document.querySelectorAll('#cpal img').length,PAL.length]");eq((await n())[0],0,'還沒打開背包就畫了');
  await pg.eval(()=>{document.querySelector('.mode[data-m=creative]')?.click();mode='creative';openInv(2)});await pg.sleep(400);const a=await n();ok(a[0]>10&&a[0]<a[1],'打開後畫了 '+a);
  const miss=await pg.eval(async()=>{const c=[...document.querySelectorAll('#cpal .cell[data-k=pal]')],bad=[];for(let i=0;i<c.length;i+=12)c[i].scrollIntoView(),await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20)));c.at(-1).scrollIntoView();await new Promise(r=>setTimeout(r,200));for(const x of c)if(!x.firstChild)bad.push(x.dataset.i);return bad});none(miss,'物品圖示')}},
{name:'創造模式物品可以搜尋和分類，每樣東西至少屬於一類',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{mode='creative';openInv(2);const n=()=>cellsPal.filter(c=>!c.hidden).length,q=$('#palq'),k=[...document.querySelectorAll('#palkinds button')],o={all:n()===PAL.length};const seen=new Set();
    for(const b of k.slice(1)){b.click();const v=cellsPal.map((c,i)=>c.hidden?-1:i).filter(i=>i>=0);if(!v.length)o.empty=b.textContent;v.forEach(i=>seen.add(i))}o.cover=seen.size===PAL.length;
    k[0].click();q.value='火把';q.dispatchEvent(new Event('input'));o.torch=n()>0&&cellsPal.every((c,i)=>c.hidden||iname(PAL[i]).includes('火把'));q.value='沒這東西';q.dispatchEvent(new Event('input'));o.none=n()===0&&!$('#palnone').hidden;q.value='';q.dispatchEvent(new Event('input'));o.back=n()===PAL.length;o.craft=!!$('#craftbox').offsetParent;return o});
  eq(r,{all:true,cover:true,torch:true,none:true,back:true,craft:false},'搜尋與分類')}},
{name:'手機快速合成：從原木做到木鎬，材料扣得剛好，缺料和要工作台的都做不了',mobile:true,async run(pg){await pg.load();await pg.play();
  const mid=sel=>pg.eval(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),tap=async sel=>{await pg.tap(await mid(sel));await pg.sleep(120)};
  await pg.eval(()=>{T.calm();inv.fill(null);inv[0]={id:LOG,n:6};refreshHUD();openInv(2);window.__first=[bookOn,!!$('#qc').offsetParent];$('#bookbtn').click();cgrid[0]={id:LOG,n:1};renderInv();$('#bookbtn').click()});eq(await pg.eval('__first'),[true,true],'手機打開背包就看到配方');
  const has=()=>pg.eval(()=>{const o={};for(const s of inv)if(s)o[iname(s.id)]=(o[iname(s.id)]||0)+s.n;return o}),pick=id=>pg.eval(n=>{const i=[...document.querySelectorAll('#blist .rcell')].find(c=>c.title===n);i.click()},id);
  eq(await has(),{'原木':7},'合成格裡的東西收回背包');ok(!await pg.eval("$('#craftbox').offsetParent"),'合成格要收起來');
  await pick('木板');await tap('#qc .qgo:last-child');eq(await has(),{'木板':28},'全部做木板');
  await pick('木鎬');eq(await pg.eval("[$('#qc .qgo'),$('#qc .qb').textContent]"),[null,'要在工作台上做'],'小合成格做木鎬');
  await tap('#qc .qm button.lack');await tap('#qc .qgo');eq(await has(),{'木板':26,'木棍':4},'點缺的材料跳到木棍配方，再做一次');
  await pg.eval('openInv(3)');await pick('木鎬');await tap('#qc .qgo');eq(await has(),{'木板':23,'木棍':2,'木鎬':1},'工作台做木鎬');ok(await pg.eval("inv.some(s=>s&&iname(s.id)==='木鎬'&&s.d>0)"),'木鎬沒有耐久');
  eq(await pg.eval(()=>{inv.fill(null);const b=RECIPES.map(r=>qcMake(r,1)).reduce((a,x)=>a+x,0);return[b,inv.every(s=>!s)]}),[0,true],'沒有材料時什麼都做不出來')}},
{name:'手機快速合成：每個配方做出來的東西和數量都和合成格一樣',mobile:true,async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{T.calm();craftSize=3;const bad=[];for(const rc of RECIPES){const give=()=>{inv.fill(null);cgrid.fill(null)};give();for(const[id,n]of needOf(rc))addItem(id,n);const t=qcMake(rc,1);const a=inv.filter(Boolean).map(s=>[s.id,s.n,s.d??null]);
      give();rc.pat.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch!==' ')cgrid[r*3+c]={id:rc.key[ch],n:1}}));const m=matchRecipe();if(!m||m.out!==rc.out)continue;const o=outStack(m),b=[[o.id,o.n,o.d??null]];cgrid.fill(null);if(!t||JSON.stringify(a)!==JSON.stringify(b))bad.push(iname(rc.out)+' '+JSON.stringify([a,b]))}inv.fill(null);return bad}),'配方')}},
{name:'手機：直接點怪物、箱子就有反應，隔著牆打不到，拿方塊時照準星放',mobile:true,async run(pg){await pg.load();await pg.play();
  const set=f=>pg.eval(`(()=>{T.calm();const[x,y,z]=T.pad();time=.4;P.yaw=0;P.pitch=0;inv.fill(null);slot=0;tickMobs=()=>{};attackCool=0;globalThis.M=null;globalThis.B=[x,y,z];(${f})(x,y,z);refreshHUD()})()`);
  const at=(x,y,z)=>pg.eval((x,y,z)=>{camera.updateMatrixWorld();const v=new THREE.Vector3(x,y,z).project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},x,y,z),tap=async p=>{await pg.tap(p);await pg.sleep(200)};
  const zombie="M=spawnMob('zombie',x+1.3,y,z-2.2);M.hp=20";
  await set(`(x,y,z)=>{${zombie}}`);await pg.sleep(200);let[x,y,z]=await pg.eval('B');const m=await at(x+1.3,y+1.2,z-2.2);ok(Math.abs(m[0]-187)>30,'測試要點在準星以外 '+m);await tap(m);ok(await pg.eval('M.hp<20'),'點殭屍沒有打到');
  // 畫面卡住 400 毫秒時，快速的一點仍然算點一下
  await set(`(x,y,z)=>{${zombie}}`);await pg.sleep(200);await pg.eval("addEventListener('pointerdown',()=>{const t=performance.now();while(performance.now()-t<400);},{once:true})");await pg.tap(m);await pg.sleep(300);ok(await pg.eval('M.hp<20'),'畫面卡頓時快速點殭屍沒有打到');
  await set(`(x,y,z)=>{${zombie};for(let a=-2;a<=4;a++)for(let c=0;c<4;c++)setBlock(x+a,y+c,z-1,STONE)}`);await pg.sleep(300);await tap(m);eq(await pg.eval('M.hp'),20,'隔著牆');
  await set(`(x,y,z)=>{setBlock(x+1,y+1,z-4,CHEST)}`);await pg.sleep(300);const c=await at(x+1.5,y+1.6,z-3.4);await tap(c);eq(await pg.eval('[ui,!!curChest]'),['inv',true],'點箱子');
  await pg.eval('setUI(null)');await set(`(x,y,z)=>{inv[0]={id:DIRT,n:5};setBlock(x+1,y+1,z-4,CHEST);P.pitch=-.5}`);await pg.sleep(300);await tap(await at(x+1.5,y+1.6,z-3.4));eq(await pg.eval('[ui,inv[0].n]'),[null,4],'拿著泥土點箱子的位置');
  await set("(x,y,z)=>{M=spawnMob('zombie',x+.95,y,z-2.6);M.hp=20;P.pitch=-.1}");await pg.sleep(200);const cam=await pg.eval('camera.quaternion.toArray()');eq(await pg.eval(()=>[!!tapTarget(),mobRay(3.6)===null]),[true,true],'準星旁邊的怪物');
  eq(await pg.eval("(()=>{M.tame=true;const r=tapTarget();M.tame=false;return r})()"),null,'馴服的不打');const c2=await pg.eval('camera.quaternion.toArray()');ok(cam.every((v,i)=>Math.abs(v-c2[i])<1e-3),'判定後鏡頭要轉回來')}},
{name:'手機動態解析度：變慢才降，降了沒用就還原，順暢後調回來',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{const run=(f,n)=>{const o=[];for(let k=0;k<n;k++){dresStep(typeof f==='function'?f():f);o.push(dres.i)}return o},reset=()=>Object.assign(dres,{i:0,bad:0,good:0,trial:0,base:0,ups:0,stop:false});
    reset();const ok=run(50,60).at(-1);reset();const capped=run(30,60);reset();const slow=run(()=>[20,27,34][dres.i],40).at(-1);const back=run(60,200).at(-1);reset();const spike=[...run(20,3),...run(60,2),...run(20,3)].at(-1);reset();return{ok,cappedMax:Math.max(...capped),capped:capped.at(-1),slow,back,spike}});
  eq(r,{ok:0,cappedMax:1,capped:0,slow:2,back:0,spike:0},'各種狀況的等級');
  const w=await pg.eval(()=>{const a=canvas.clientWidth;dres.i=2;applyGfx();const b=canvas.clientWidth;dres.i=0;applyGfx();return a===b});ok(w,'降解析度後畫面大小變了')}},
{name:'手機存檔提醒：該出現的時候才出現，按了備份或關掉就收起',mobile:true,async run(pg){await pg.load();
  eq(await pg.eval(()=>{const D=864e5,n=1e12,b={ios:true,home:false,played:true,min:30,backup:0,snooze:0,now:n},k=o=>ksKind({...b,...o});return[k({}),k({played:false}),k({home:true}),k({min:5}),k({backup:n-D}),k({backup:n-8*D}),k({snooze:n+1}),k({ios:false}),k({ios:false,min:61}),k({ios:false,played:false})]}),['backup','home',null,null,null,'backup',null,null,'backup',null],'各種情況');
  eq(await pg.eval("$('#keepsafe').hidden"),true,'Android 新玩家不顯示');await pg.play();
  const r=await pg.eval(()=>{const see=()=>!$('#keepsafe').hidden;ST.play=70*60;setUI('menu');const a=see();$('#keepsafe [data-k=later]').click();const b=see();localStorage.removeItem('kssnooze');setUI(null);setUI('menu');const c=see();let n=0;$('#bkexp').addEventListener('click',()=>n++);navigator.canShare=()=>false;$('#keepsafe .yes').click();return[a,b,c,n]});eq(r,[true,false,true,1],'顯示、關掉、再顯示、按備份');
  await pg.sleep(100);eq(await pg.eval("$('#keepsafe').hidden"),true,'備份之後')}},
{name:'手機熔爐：點一下放材料和燃料，燒好點一下收進背包，東西不會變多或變少',mobile:true,async run(pg){await pg.load();await pg.play();
  await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();setBlock(x+1,y,z,FURNACE);inv.fill(null);inv[0]={id:COBBLE,n:3};inv[12]={id:COBBLE,n:5};inv[2]={id:COALI,n:2};inv[3]={id:SAND,n:4};inv[4]={id:PLANKS,n:6};openInv(2,MK(x+1,y,z))});
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),tap=async sel=>{await pg.tap(await mid(sel));await pg.sleep(100)},all=()=>pg.eval(()=>{const o={};for(const s of [...inv,...curFurn.s])if(s)o[s.id]=(o[s.id]||0)+s.n;return JSON.stringify(o)});
  const id=await pg.eval('({c:COBBLE,k:COALI,s:SAND,st:STONE})'),t0=await all();
  await tap(`#fquick [data-to="0"][data-id="${id.c}"]`);eq(await pg.eval('curFurn.s[0].n'),8,'鵝卵石整組放入');
  await tap(`#fquick [data-to="0"][data-id="${id.s}"]`);eq(await pg.eval('[curFurn.s[0].id===SAND,curFurn.s[0].n,invCount(COBBLE)]'),[true,4,8],'換成沙子，鵝卵石回背包');
  await tap(`#fquick [data-to="1"][data-id="${id.k}"]`);eq(await pg.eval('curFurn.s[1].id===COALI'),true,'煤炭當燃料');ok((await pg.eval('curFurn.burn'))>0||await all()===t0,'東西數量變了');
  await pg.eval(()=>{for(let i=0;i<900;i++)tickFurnaces(1/30)});ok(await pg.eval('curFurn.s[2]&&curFurn.s[2].id===GLASS&&curFurn.s[2].n===4'),'應該燒出 4 塊玻璃');await pg.eval('renderInv()');
  await tap('#fout .cell');eq(await pg.eval('[curFurn.s[2],invCount(GLASS),held]'),[null,4,null],'點成品收進背包');
  eq(await pg.eval(()=>{inv.fill({id:DIRT,n:64});inv[0]={id:COBBLE,n:9};curFurn.s[0]={id:SAND,n:3};const r=fqPut(COBBLE,0);return[r,curFurn.s[0].id===SAND,curFurn.s[0].n]}),[0,true,3],'背包滿的時候不能換')}},
{name:'手機附魔台：點一下放上去、附魔、再點一下收回，附魔和耐久都留著',mobile:true,async run(pg){await pg.load();await pg.play();
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),tap=async sel=>{await pg.tap(await mid(sel));await pg.sleep(100)};
  await pg.eval(()=>{T.calm();T.pad();inv.fill(null);inv[0]={id:257,n:1,d:31};inv[5]={id:266,n:1,d:22};inv[6]={id:DIRT,n:9};P.lvl=30;curEnch=true;enchPos=[P.p.x|0,P.p.y|0,P.p.z|0];openInv(2)});
  eq(await pg.eval("document.querySelectorAll('#equick button').length"),2,'只列出能附魔的');await tap('#equick [data-i="0"]');eq(await pg.eval('[enchSlot.id,enchSlot.d,inv[0]]'),[257,31,null],'放上木鎬');
  await tap('#equick [data-i="5"]');eq(await pg.eval('[enchSlot.id,inv.filter(s=>s&&s.id===257&&s.d===31).length]'),[266,1],'換成木劍，木鎬回背包');
  await tap('#enops .enop');ok(await pg.eval('Object.keys(enchSlot.e||{}).length>0'),'沒有附魔');await tap('#enin .cell');eq(await pg.eval('[enchSlot,held,inv.filter(s=>s&&s.id===266&&s.d===22&&s.e).length]'),[null,null,1],'收回背包')}},
{name:'iPhone：瀏覽器不送 click 也能操作選單，點一下只算一下，滑動不算',mobile:true,async run(pg){await pg.load();
  await pg.eval("tapFixOn=true;window.__n=0;document.addEventListener('click',()=>__n++,true);1");
  const mid=sel=>pg.eval(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel),tap=async sel=>{await pg.tap(await mid(sel));await pg.sleep(450)};
  await tap('.mode[data-mode=creative]');eq(await pg.eval('[mode,__n]'),['creative',1],'切換模式只算一下');await tap('.mode[data-mode=survival]');eq(await pg.eval('[mode,__n]'),['survival',2],'切回生存');
  const p=await mid('.mode[data-mode=creative]');await pg.touch('Start',p);await pg.touch('Move',[p[0],p[1]-40]);await pg.touch('End');await pg.sleep(450);eq(await pg.eval('[mode,__n]'),['survival',2],'滑動不該觸發按鈕');
  await pg.eval("$('#menu .board').scrollTop=0;1");await pg.sleep(500);await tap('#play');eq(await pg.eval('[ui,started]'),[null,true],'點開始遊玩沒有進入遊戲')}},
{name:'配方圖示分批畫：打開背包時不用等全部畫完，之後每張都補上',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{T.calm();T.pad();iconCache.clear();iwQ.length=0;let n=0;const o=iconURL;iconURL=function(i,s){if(!iconCache.has(i+'@'+(s||48)))n++;return o(i,s)};openInv(2);return[n,document.querySelectorAll('#blist .rcell').length,document.querySelectorAll('#blist img[data-ico]').length]});
  ok(r[1]>100&&r[0]<80&&r[2]>50,'一開始畫了 '+r[0]+' 張，留到之後 '+r[2]+' 張，共 '+r[1]);await pg.until("!document.querySelector('#blist img[data-ico]')",'圖示沒有補完');
  eq(await pg.eval("[...document.querySelectorAll('#blist img')].filter(i=>!i.src.startsWith('data:image')).length"),0,'有圖示是空的')}},
{name:'存檔：資料庫連線被系統關掉會自動重連；離開頁面時背景寫入中斷不誤報',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(async()=>{idbDB.close();inv[3]={id:DIRT,n:37};dirtySave=true;save(true);await new Promise(r=>setTimeout(r,1200));const db=await idbReopen(),rec=await new Promise(r=>{const q=db.transaction('save').objectStore('save').get('main');q.onsuccess=()=>r(q.result)});db.close();return[JSON.stringify(idbDecode(rec)).includes('37'),!!$('#savewarn')]});eq(r,[true,false],'重新連線後存進資料庫');
  eq(await pg.eval(async()=>{const o=writeAll;writeAll=()=>Promise.reject(new Error('中斷'));const w=console.warn;console.warn=()=>{};dirtySave=true;save(true);for(let i=0;i<60&&!dirtySave;i++)await new Promise(r=>setTimeout(r,50));const a=[!!$('#savewarn'),dirtySave];writeAll=o;console.warn=w;return a}),[false,true],'有保險檔就不警告，之後重存')}},
{name:'手機橫拿開鍵盤只剩一小條時，告示牌輸入框和完成鈕都看得到',mobile:true,async run(pg){await pg.load();await pg.play();await pg.size(852,310);
  const r=await pg.eval(()=>{openSign({text:'一\n二\n三'});const h=document.documentElement;h.style.setProperty('--vvh','47px');h.classList.add('kbtiny');const o=['#signtext','#signdone'].map(s=>{const r=$(s).getBoundingClientRect();return r.top>=0&&r.bottom<=47&&r.height>=36});h.classList.remove('kbtiny');return o});eq(r,[true,true],'都在鍵盤上方')}},
{name:'背包內容改變時，合成書和交易列表沿用原本的格子，亮暗照樣更新',mobile:true,async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{T.calm();T.pad();inv.fill(null);bookOn=true;openInv(2);renderInv();const l=$('#blist'),a=[...l.children],id=RECIPES.findIndex(r=>r.out===PLANKS),c=l.querySelector(`[data-r="${id}"]`),d0=c.classList.contains('dim');
    inv[4]={id:LOG,n:9};renderInv();const b=[...l.children],o=[a.length>50,b.length===a.length&&b.every((x,i)=>x===a[i]),d0,c.classList.contains('dim')];
    $('#bookq').value='木板';renderBook();const n=l.childElementCount;$('#bookq').value='';renderBook();return[...o,n>0&&n<a.length,l.childElementCount===a.length,[...l.children].every(x=>x.classList.contains('rcell'))]});
  eq(r,[true,true,true,false,true,true,true],'格子')}},
{name:'手機背包：長按拿一半，接著拖到別格放開就放下；原地放開則留在手上',mobile:true,async run(pg){await pg.load();await pg.play();
  await pg.eval(()=>{T.calm();T.pad();inv.fill(null);inv[0]={id:SAND,n:20};openInv(2)});
  const mid=i=>pg.eval(i=>{const r=document.querySelector(`#inv .cell[data-k="inv"][data-i="${i}"]`).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},i),st=()=>pg.eval('[inv[0]&&inv[0].n,inv[4]&&inv[4].n,held&&held.n]'),a=await mid(0),b=await mid(4);
  await pg.touch('Start',a);await pg.until('held','長按拿一半');for(let k=1;k<=6;k++)await pg.touch('Move',[a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6]);await pg.touch('End');eq(await st(),[10,10,null],'拖過去放下');
  await pg.sleep(400);await pg.touch('Start',a);await pg.until('held','再長按');await pg.touch('End');eq(await st(),[5,10,5],'原地放開留在手上')}},
{name:'Android 返回鍵：先關背包、告示牌，遊玩中變成暫停，不會直接離開',mobile:true,async run(pg){await pg.load();await pg.play();
  const back=async want=>{await pg.eval('history.back()');await pg.until('ui==='+JSON.stringify(want),'返回後 '+want,3000);await pg.sleep(150)};
  await pg.eval('openInv(2)');await back(null);await pg.eval('openWorldMap()');await back(null);
  await pg.eval("window.SG={text:''};openSign(SG);$('#signtext').value='家'");await back(null);eq(await pg.eval('SG.text'),'家','告示牌文字有存');
  const n=await pg.eval('history.length');await back('menu');eq(await pg.eval('[started,backArmed]'),[true,false],'暫停後下一次返回可以離開');
  await pg.eval('setUI(null)');eq(await pg.eval('[ui,backArmed,history.length]'),[null,true,n],'繼續玩會再擋一次，紀錄不會越疊越多')}},
{name:'某個功能出錯時畫面照常更新',async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(()=>{const a=tickCrows,b=renderFrame;let bad=0,drawn=0;tickCrows=()=>{bad++;throw new Error('故意的')};renderFrame=()=>{drawn++;b()};try{for(let i=0;i<60;i++)T.step(1)}finally{tickCrows=a;renderFrame=b;const t=[...tickTold];tickTold.clear();tickErr.clear();return[bad,drawn,t]}});
  eq(r,[30,60,['tickCrows']],'出錯次數、畫出的幀數、回報的功能');eq(pg.errors.length,1,'主控台錯誤數');pg.errors.length=0}},
{name:'所有生物：生成、行動、受傷、死亡',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{T.calm();T.pad();const bad=[];for(const t of Object.keys(MOBDEF)){try{P.yaw=0;P.pitch=-.1;const m=spawnMob(t,P.p.x,P.p.y,P.p.z-3);T.step(40,()=>{P.hp=20});if(mobs.includes(m)){attackMob(m);T.step(5);hurtMob(m,9999,P.p);T.step(15,()=>{P.hp=20})}if(dead)respawn();if(ui!==null)setUI(null)}catch(e){bad.push(t+'：'+e.message)}clearMobs();T.pad()}return bad}),'生物')}},
{name:'所有物品和方塊：使用、放置、挖掘',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{T.calm();T.pad();const bad=[],ids=[...Object.keys(BL),...Object.keys(IT)].map(Number).filter(i=>i>0);if(ids.length<300)return['只找到 '+ids.length+' 種物品'];
    ids.forEach((id,k)=>{try{if(P.riding)dismount();if(k%10===0){clearMobs();T.pad()}inv.fill(null);inv[0]={id,n:8};slot=0;for(const p of[-.8,.2]){P.pitch=p;P.yaw=k*.7;useAction();T.step(3,()=>{P.hp=20});if(ui!==null)setUI(null)}P.pitch=-.8;breaking=true;T.step(3);breaking=false;if(dead)respawn()}catch(e){bad.push(iname(id)+'：'+e.message);breaking=false;ui!==null&&setUI(null)}});return bad}),'物品')}},
{name:'所有介面：打開、關閉、死亡重生',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{T.calm();const bad=[],go=(n,f,want)=>{try{f();if(want&&ui!==want)bad.push(n+'：沒有打開');T.step(3);setUI(null)}catch(e){bad.push(n+'：'+e.message);try{setUI(null)}catch{}}};
    go('背包',()=>openInv(2),'inv');go('工作台',()=>openInv(3),'inv');go('箱子',()=>openInv(2,null,'1,1,1'),'inv');go('熔爐',()=>openInv(2,'2,2,2'),'inv');go('世界地圖',()=>setUI('wmap'),'wmap');
    for(const k of Object.keys(PROF))go('交易 '+k,()=>{const m=spawnMob('villager',P.p.x+2,P.p.y,P.p.z);m.prof=k;openTrade(m)},'inv');
    go('選單分頁',()=>{setUI('menu');for(const b of document.querySelectorAll('#mtabs button'))b.click()},'menu');
    try{P.hurtT=0;damage(999,'測試');if(!dead)bad.push('死亡：沒有死');T.step(3);respawn();setUI(null);if(dead||P.hp<=0)bad.push('重生：沒有活過來')}catch(e){bad.push('死亡重生：'+e.message)}return bad}),'介面')}},
  {name:'介面圖示：畫面上不再出現表情符號，路標鈕不壓到小地圖，經驗條對齊，地名和提示不重疊',mobile:true,async run(pg){await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],tick=()=>new Promise(r=>setTimeout(r,30)),emo=/\p{Emoji_Presentation}|\p{Extended_Pictographic}\ufe0f/u,B=s=>$(s).getBoundingClientRect(),hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;T.calm();T.pad();setUI(null);
      const look=w=>{const t=document.createTreeWalker(document.body,4);for(let n;n=t.nextNode();)if(!/SCRIPT|STYLE/.test(n.parentNode.nodeName)&&emo.test(n.data))bad.push(w+' 還有表情符號：'+n.data.trim().slice(0,20))};
      Object.keys(SPELLS).map(Number).slice(0,9).forEach((id,i)=>inv[i]={id,n:1});slot=0;refreshHUD();T.step(5);toast('🌋 火山噴發了！');await tick();look('遊玩');
      if(!$('#toast u-i svg')||!$('#toast').textContent.includes('火山噴發了'))bad.push('提示沒有換成線條圖示');
      const row=[B('#spellhud'),B('#mana')];if(hit(...row)||Math.abs(row[0].top+row[0].bottom-row[1].top-row[1].bottom)>8)bad.push('法術名稱和法力沒有並排');
      swOpenWheel();await tick();look('輪盤');if(swEl.querySelectorAll('.swi u-i').length<9)bad.push('輪盤圖示不夠');swClose(false);
      const m=B('#mapc'),w=B('#wpbtn'),d=Math.hypot((w.left+w.right-m.left-m.right)/2,(w.top+w.bottom-m.top-m.bottom)/2);if(d<(m.width+w.width)/2-1)bad.push('路標鈕壓到小地圖 '+Math.round(d));
      if($('#mapxy').offsetWidth)bad.push('座標預設應該收起來');$('#xychk').click();if(!$('#mapxy').offsetWidth)bad.push('打開設定後沒有座標');else if(hit(B('#mapxy'),w))bad.push('座標和路標鈕重疊');$('#xychk').click();
      for(const l of[0,7,128]){P.lvl=l;drawXP();const x=B('#xp'),n=B('#xplvl'),L=l?n.left:x.left;if(Math.abs(L-B('#hearts').left)>8||Math.abs(x.right-B('#bar').right)>8)bad.push('等級 '+l+' 經驗條沒對齊 '+[L,B('#hearts').left,x.right,B('#bar').right].map(Math.round));if(l&&n.right>x.left)bad.push('等級數字壓到經驗條')}
      toastEnd=toastBEnd=0;atCur='';atSeen.clear();atT=0;for(let i=0;i<8&&atShow<=0;i++)tickAreaTitle(.6);if(!document.body.classList.contains('attl'))bad.push('地名沒有出現');showLabel();toast('點一下放置或使用，長按挖掘');toast('撿到了三個蘋果');if(hit(B('#areatitle'),B('#toastb'))||hit(B('#toastb'),B('#toast')))bad.push('第二行提示重疊');
      if(hit(B('#areatitle'),B('#toast')))bad.push('地名和提示重疊');if(hit(B('#areatitle'),B('#label')))bad.push('地名和物品名稱重疊');if(hit(B('#label'),B('#toast')))bad.push('物品名稱和提示重疊');
      for(let i=0;i<9;i++)tickAreaTitle(.5);if(document.body.classList.contains('attl'))bad.push('地名消失後沒有復原');
      setUI('menu');for(const b of document.querySelectorAll('#mtabs button')){b.click();await tick();look('選單 '+b.textContent)}
      const g=document.createElement('canvas').getContext('2d');g.font='12px sans-serif';uiText(g,'🏠 村莊',80,40,12,'#fff');if(!g.getImageData(0,0,160,80).data.some(v=>v))bad.push('地圖文字沒有畫出來');
      return bad}),'介面圖示')}},
  {name:'手機背包：直拿格子加大、空格用輪廓圖示、說明看過幾次就收起來',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],B=s=>$(s).getBoundingClientRect(),W=()=>Math.round(cellsInv[9].getBoundingClientRect().width);T.calm();T.pad();localStorage.removeItem('bagtips');localStorage.setItem('qc2',0);inv.fill(null);armor.fill(null);
      for(let n=1;n<=6;n++){openInv(2);const on=$('#invhint').offsetHeight>0;if(on!==(n<=5))bad.push('第 '+n+' 次打開，說明'+(on?'還在':'不見了'));if(n<6)closeInv(),setUI(null)}
      if(W()<46)bad.push('背包格子太小 '+W());if(cellsInv[0].getBoundingClientRect().height<44)bad.push('快捷欄格子太矮');if(new Set(cellsInv.slice(9,36).map(c=>Math.round(c.getBoundingClientRect().top))).size!==4)bad.push('背包不是 4 排');
      for(const c of cellsArm){const s=getComputedStyle(c,'::after');if(s.content!=='""'||!/svg/.test(s.maskImage||s.webkitMaskImage))bad.push(c.dataset.hint+' 沒有輪廓圖示');if(!c.getAttribute('aria-label'))bad.push('裝備格沒有名稱')}
      armor[0]={id:ARMOR,n:1};renderInv();if(getComputedStyle(cellsArm[0],'::after').content==='""')bad.push('穿上裝備後輪廓還在');armor[0]=null;
      inv[20]={id:DIRT,n:3};inv[30]={id:DIRT,n:4};renderInv();$('#gridsort').click();if(!inv[9]||inv[9].n!==7||inv[20]||inv[30])bad.push('整理鈕沒有作用');
      $('#bookbtn').click();if(W()>42||cellsInv[9].getBoundingClientRect().height<44)bad.push('合成書打開時格子大小不對');{const b=$('#inv .board');if(b.scrollHeight>b.clientHeight+2)bad.push('合成書打開時面板要捲動 '+(b.scrollHeight-b.clientHeight))}$('#bookbtn').click();closeInv();setUI(null);
      return bad}),'背包')}},
  {name:'手機選單：點分頁收起上半部並出現繼續鈕，重新打開恢復；大地圖沒走過的地方是羊皮紙色',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),B=s=>$(s).getBoundingClientRect(),board=$('#menu .board');T.calm();T.pad();setUI('menu');await wait(60);
      if($('#mtabs').classList.contains('stuck')||B('#play').top<0)bad.push('剛打開就收起來了');
      for(const k of['set','way','guide']){board.scrollTop=0;await wait(60);$('#mtabs [data-t='+k+']').click();await wait(260);if(B('#play').bottom>B('#menu .board').top+4)bad.push(k+' 沒有收起上半部');
        const p=B('#mplay'),t=B('#mtabs'),e=document.elementFromPoint((p.left+p.right)/2,(p.top+p.bottom)/2);if(!e||!e.closest('#mplay'))bad.push(k+' 的繼續鈕點不到');if(p.right>B('#mtabs button').left)bad.push('繼續鈕壓到分頁');{const o=t.top-B('#menu .board').top;if(o<-2||o>8)bad.push(k+' 分頁列沒有貼齊頂端 '+Math.round(o))}}
      board.scrollTop=0;await wait(60);if($('#mtabs').classList.contains('stuck'))bad.push('捲回去沒有恢復');
      $('#mtabs [data-t=set]').click();$('#mplay').click();await wait(60);if(ui!==null)bad.push('繼續鈕沒有回到遊戲');
      setUI('menu');await wait(60);if(board.scrollTop||$('#mtabs').classList.contains('stuck'))bad.push('重新打開沒有回到最上面');setUI(null);
      openWorldMap();const c=$('#wmapc'),d=c.getContext('2d').getImageData(8,8,1,1).data;if(!(d[0]>180&&d[0]>d[1]&&d[1]>d[2]))bad.push('沒走過的地方不是羊皮紙色 '+[...d]);
      const t0=performance.now();for(let i=0;i<20;i++)drawWorldMap();const ms=(performance.now()-t0)/20;if(ms>40)bad.push('大地圖畫太慢 '+ms.toFixed(1));setUI(null);
      return bad}),'選單與地圖')}},
  {name:'橫拿手機：背包、箱子、熔爐格子夠大而且不用捲動；路標要按兩次才刪',mobile:true,async run(pg){await pg.load();await pg.play();
    for(const[w,h,min]of[[852,393,42],[667,375,36],[812,320,38],[568,320,36]]){await pg.size(w,h);await pg.sleep(150);
      none(await pg.eval(min=>{const bad=[];T.calm();T.pad();setUI(null);const chk=k=>{const b=$('#inv .board'),r=b.getBoundingClientRect(),c=cellsInv[9].getBoundingClientRect();if(c.width<min)bad.push(k+' 格子太小 '+c.width.toFixed(1));if(b.scrollHeight>b.clientHeight+2)bad.push(k+' 要捲動 '+(b.scrollHeight-b.clientHeight));
          for(const i of[0,8,9,35]){const q=cellsInv[i].getBoundingClientRect();if(q.right>r.right||q.left<r.left||q.bottom>r.bottom)bad.push(k+' 第 '+i+' 格超出面板')}};
        localStorage.setItem('qc2',0);openInv(2);if($('#inv').classList.contains('bookopen'))$('#bookbtn').click();chk('背包');closeInv();setUI(null);openInv(3);if($('#inv').classList.contains('bookopen'))$('#bookbtn').click();chk('工作台');closeInv();setUI(null);return bad},min),w+'×'+h)}
    none(await pg.eval(()=>{const bad=[],n=wps.length;addWaypoint('甲',0,60,0);addWaypoint('乙',9,60,0);setUI('menu');const D=()=>[...document.querySelectorAll('#wplist [data-del]')];
      D()[n].click();if(wps.length!==n+2)bad.push('按一次就刪掉了');D()[n+1].click();if(D()[n].textContent!=='刪除'||wps.length!==n+2)bad.push('換按別的沒有取消');D()[n+1].click();if(wps.length!==n+1||wps[n].n!=='甲')bad.push('按兩次刪錯或沒刪');D()[n].click();D()[n].click();if(wps.length!==n)bad.push('沒有刪掉');setUI(null);return bad}),'路標')}},
  {name:'沒有 WebGL 時：停止啟動並說明原因，不再冒出一串錯誤',quick:true,async run(pg){
    await pg.raw(`{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){return /webgl/.test(t)?null:g.apply(this,arguments)}}`);
    await pg.until("document.querySelector('#bootfail')",'說明出現');await pg.sleep(1500);
    const r=await pg.eval(()=>{const b=document.querySelector('#bootfail'),k=b.querySelector('button').getBoundingClientRect(),v=s=>{const e=document.querySelector(s);return!!e&&e.offsetHeight>0};return{webgl:b.innerText.includes('WebGL'),btn:k.height>=40&&k.bottom<=innerHeight,play:v('#play'),status:v('#status'),tabs:v('#mtabs'),toast:document.querySelector('#toast').textContent,frame:typeof frame}});
    eq(r,{webgl:true,btn:true,play:false,status:false,tabs:false,toast:'',frame:'undefined'},'說明畫面');
    pg.errors=pg.errors.filter(e=>!e.includes('THREE.WebGLRenderer'));eq(pg.errors,[],'連帶錯誤')}},
  {name:'摺疊手機展開：真的點一下背包鈕會打開並保持打開；羅盤不壓到按鈕；四顆快捷鈕的字不貼邊',mobile:true,async run(pg){
    for(const[w,h]of[[673,711],[673,841],[392,820]]){await pg.size(w,h);await pg.load();await pg.play();await pg.eval(()=>{T.calm();T.pad();localStorage.setItem('qc2',1)});await pg.sleep(300);const S=w+'×'+h+' ';
      const c=s=>pg.eval(s=>{const r=$(s).getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2]},s);
      await pg.tap(await c('#binv'));await pg.sleep(500);eq(await pg.eval('ui'),'inv',S+'點背包鈕之後');
      await pg.tap(await c('#invclose'));await pg.sleep(500);eq(await pg.eval('ui'),null,S+'點關閉鈕之後');
      await pg.tap(await c('#bmenu'));await pg.sleep(500);eq(await pg.eval('ui'),'menu',S+'點選單鈕之後');
      none(await pg.eval(()=>{const bad=[],R=e=>e.getBoundingClientRect(),q=$('#quickrow');while([...q.children].filter(b=>!b.hidden).length<4){const b=document.createElement('button');b.className='btn2 alt';b.textContent='安裝';q.append(b)}
        for(const b of q.children){if(b.hidden)continue;const g=document.createRange();g.selectNodeContents(b);const t=g.getBoundingClientRect(),r=R(b);if(t.left-r.left<5||r.right-t.right<5)bad.push(b.textContent+' 的字貼邊')}
        setUI(null);const a=R($('#cbar')),d=R($('#bdrop'));if(a.width&&a.right>d.left-2)bad.push('羅盤壓到丟東西鈕 '+Math.round(a.right-d.left));return bad}),S)}}},
  {name:'摺疊手機展開後橫拿：背包和選單左右兩欄、不用捲動',mobile:true,async run(pg){await pg.load();await pg.play();
    for(const[w,h]of[[841,540],[841,673],[1024,700]]){await pg.size(w,h);await pg.sleep(200);none(await pg.eval(()=>{const bad=[],B=s=>$(s).getBoundingClientRect();T.calm();T.pad();setUI(null);localStorage.setItem('qc2',0);
      const chk=k=>{const b=$('#inv .board'),c=cellsInv[9].getBoundingClientRect(),h=cellsInv[8].getBoundingClientRect(),r=b.getBoundingClientRect();if(b.scrollHeight>b.clientHeight+2)bad.push(k+' 要捲動 '+(b.scrollHeight-b.clientHeight));if(c.width<38)bad.push(k+' 格子太小 '+c.width.toFixed(1));if(h.right>r.right||h.bottom>r.bottom)bad.push(k+' 快捷欄超出面板');if(c.left<r.left+r.width*.38)bad.push(k+' 不是左右兩欄')};
      openInv(2);if($('#inv').classList.contains('bookopen'))$('#bookbtn').click();chk('背包');$('#bookbtn').click();chk('合成書');$('#bookbtn').click();closeInv();setUI(null);
      setUI('menu');if(B('#mtabs').left<B('#play').right)bad.push('選單不是左右兩欄');setUI(null);return bad}),w+'×'+h)}}},
  {name:'料理：種番茄和玉米、用料理鍋煮菜、吃了有增益，中途關掉不扣材料',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],wait=ms=>new Promise(r=>setTimeout(r,ms));T.calm();T.pad();inv.fill(null);armor.fill(null);ST.cooked={};
      const x=Math.floor(P.p.x)+2,y=Math.floor(P.p.y),z=Math.floor(P.p.z);
      for(const[it,base]of[[TOMATO,TOMATO0],[CORN,CORN0]]){setBlock(x,y-1,z,FARMLAND);setBlock(x,y,z,AIR);if(PLANTS_AS[it]!==base)bad.push('種下去的不是對應作物');setBlock(x,y,z,base);if(!isCrop(base)||cropRipe(base)||!cropRipe(base+3)||cropBase(base+2)!==base)bad.push(iname(it)+' 作物判斷錯誤');
        for(let i=0;i<9&&!cropRipe(getBlock(x,y,z));i++)boneMeal({x,y,z,b:getBlock(x,y,z)});if(getBlock(x,y,z)!==base+3)bad.push(iname(it)+' 骨粉催不熟');const d=drops(base+3);if(d[0][0]!==it||d[0][1]<2)bad.push(iname(it)+' 收成不對')}
      if(cropBase(WHEAT3)!==WHEAT0||isCrop(DOOR)||isCrop(COOKPOT))bad.push('作物範圍錯誤');
      if(!RECIPES.some(r=>r.out===COOKPOT))bad.push('沒有料理鍋配方');
      setBlock(x,y,z,COOKPOT);if(!TAPBLOCK.has(COOKPOT))bad.push('手機點不開');inv[0]={id:TOMATO,n:4};inv[1]={id:EGG,n:2};openCook({x,y,z});if(ui!=='cook'||$('#cookbox').hidden)bad.push('菜單沒有打開');
      const B=()=>$(`#cooklist [data-id="${D_EGG}"]`);if(B().disabled)bad.push('材料夠卻不能煮');if(!$(`#cooklist [data-id="${D_FEAST}"]`).disabled)bad.push('材料不夠也能煮');
      B().click();await wait(300);setUI(null);await wait(1600);if(countItem(TOMATO)!==4||countItem(D_EGG))bad.push('中途關掉還是煮了');
      openCook({x,y,z});B().click();await wait(2100);if(countItem(D_EGG)!==1||countItem(TOMATO)!==2||countItem(EGG)!==1)bad.push('煮完數量不對 '+[countItem(D_EGG),countItem(TOMATO),countItem(EGG)]);if(!ST.cooked[D_EGG]||!achieved.has('cook'))bad.push('沒有記錄煮過');setUI(null);
      inv[0]={id:PICKN(),n:1};function PICKN(){return WPICK}slot=0;const t0=breakTime(STONE);P.food=20;if(!eat({id:D_EGG,n:1})||!fxOn('haste'))bad.push('吃飽時吃不了料理或沒有增益');if(!(breakTime(STONE)<t0*.8))bad.push('俐落沒有變快');
      P.fx={};P.hp=20;P.hurtT=0;damage(6,'測試');const a=20-P.hp;P.hp=20;P.hurtT=0;P.fx.guard=9;damage(6,'測試');if(!(20-P.hp<a))bad.push('堅韌沒有減傷');P.fx={};P.hp=20;
      for(const id of DISHES){if(!IT[id]||!iconURL(id,48))bad.push('缺少料理 '+id);for(const k in DISH[id].fx)if(!DISH_FX[k])bad.push('缺少增益說明 '+k);for(const[i]of DISH[id].need)if(iname(i)==='未知物品')bad.push('缺少材料 '+i)}
      setBlock(x,y,z,AIR);return bad}),'料理')}},
  {name:'釣魚：依地形、時間和天氣出現不同的魚，記錄尺寸與圖鑑，任何魚都能煮海鮮鍋',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();T.pad();inv.fill(null);ST.fishes=0;const base={bio:'desert',cold:false,night:false,rain:false,storm:false,deep:false};
      const got=c=>{const s=new Set();for(let i=0;i<6000;i++)s.add(pickFish({...base,...c}));return s};
      const day=got({bio:'beach'});if(!day.has(F_CLOWN)||day.has(F_SQUIRE)||day.has(F_MOON)||day.has(F_CAT))bad.push('白天海邊的魚不對');
      if(!got({bio:'beach',rain:true}).has(F_SQUIRE))bad.push('雨天沒有鬼頭刀');if(!got({night:true}).has(F_MOON))bad.push('夜晚沒有月光魚');if(!got({storm:true}).has(F_EEL))bad.push('雷雨沒有電鰻');if(!got({deep:true}).has(F_BLIND))bad.push('地底沒有盲魚');
      const every=got({bio:'beach',cold:true,night:true,rain:true,storm:true,deep:true});for(const b of['beach','swamp','jungle','cherry','plains'])for(const id of got({bio:b,cold:true}))every.add(id);for(const s of SPECIES)if(!every.has(s[0]))bad.push('釣不到 '+iname(s[0]));
      const x=Math.floor(P.p.x)+3,y=Math.floor(P.p.y),z=Math.floor(P.p.z);inv[0]=mkStack(FROD,1);slot=0;const n0=ents.length;let n=0;for(let i=0;i<40&&!ST.fishes;i++){castRod();bob.p.set(x,y,z);bob.bite=1;reelIn();n++}
      if(!ST.fishes)bad.push('收了 '+n+' 次都沒有記錄');if(ents.length<=n0)bad.push('魚沒有飛出來');if(bob)bad.push('浮標沒收回');
      for(let i=0;i<30;i++)fishCaught(F_TUNA);const t=ST.fishes[F_TUNA];if(!(t[0]>=30&&t[1]>=80&&t[1]<=260))bad.push('尺寸不對 '+t);renderFishes();if(!$('#fishes').textContent.includes('鮪魚')||!/^\d+\/14$/.test($('#fishesn').textContent))bad.push('圖鑑沒有更新');
      setUI('menu');$('#mtabs [data-t=codex]').click();if(!$('#fishes').offsetHeight)bad.push('圖鑑分頁看不到魚');setUI(null);
      inv.fill(null);inv[0]={id:F_GOLD,n:1};inv[1]={id:F_CARP,n:2};inv[2]={id:KELP,n:1};inv[3]={id:TOMATO,n:1};if(!canCook(D_SEA))bad.push('別種魚不能煮海鮮鍋');cookDone(D_SEA);if(countItem(F_GOLD)!==1||countItem(F_CARP))bad.push('扣魚的順序不對');
      if(!SMELT[F_KOI]||PROF.fisher.trades.some(t=>iname(t[0][0])==='未知物品'||iname(t[1][0])==='未知物品'))bad.push('烤魚或漁夫交易不對');return bad}),'釣魚')}},
  {name:'村莊保衛戰：三波都打退會有謝禮和折扣，離開或中斷不會卡住',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();T.pad();diff=1;clearMobs();trySpawn=()=>{};tickVillages=()=>{};ready=true;inv.fill(null);inv[0]={id:RAIDS,n:4};slot=0;
      villages.clear();if(useRaidScroll())bad.push('不在村莊也能用');
      const gx=Math.floor(P.p.x),gy=Math.floor(P.p.y),gz=Math.floor(P.p.z);batch(()=>{for(let i=-17;i<18;i++)for(let j=-17;j<18;j++){setBlock(gx+i,gy-1,gz+j,GRASS);for(let k=0;k<4;k++)setBlock(gx+i,gy+k,gz+j,AIR)}});
      const c=[P.p.x,P.p.y,P.p.z];villages.set('t',c);if(useRaidScroll())bad.push('沒有村民也能開始');
      const V=()=>{for(let i=0;i<4;i++){const m=spawnMob('villager',c[0]+i-2,c[1]+.1,c[2]+2);m.prof='fletcher'}};V();
      const kill=()=>{for(const m of raid.list.slice())hurtMob(m,999,P.p)};
      if(!useRaidScroll()||!raid||countItem(RAIDS)!==3||!ST.raidOn)bad.push('保衛戰沒有開始');
      const before=ents.length;let types=[];for(let w=0;w<3;w++){if(!raid){bad.push('第 '+(w+1)+' 波前就結束了');break}raid.wait=.01;tickRaid(.02);if(!raid.list.length){bad.push('第 '+(w+1)+' 波沒有敵人');break}types.push(...raid.list.map(m=>m.type));
        const m=raid.list[0];for(let i=0;i<40;i++)tickMobs(.05);if(!$('#bossname').textContent.includes('保衛戰'))bad.push('沒有顯示進度');if($('#bossbar').hidden)bad.push('進度條沒有出現');kill();tickRaid(.02)}
      if(raid)bad.push('打完三波沒有結束');if(!types.includes('chief'))bad.push('沒有頭目');if(!heroOn()||!achieved.has('raid'))bad.push('沒有成為英雄');if(ents.length<=before)bad.push('沒有謝禮');if(ST.raidOn)bad.push('結束後還記著進行中');
      const t=PROF.fletcher.trades.find(t=>t[1][0]===RAIDS);if(tradeCost(t)!==3)bad.push('沒有折扣 '+tradeCost(t));ST.heroT=0;if(tradeCost(t)!==5)bad.push('折扣沒有結束');
      clearMobs();V();useRaidScroll();const x=P.p.x;P.p.x+=80;tickRaid(.02);P.p.x=x;if(raid)bad.push('離開後沒有結束');
      const n=countItem(RAIDS);clearMobs();V();useRaidScroll();clearRaid();tickRaid(.02);if(countItem(RAIDS)!==n)bad.push('中斷後戰書沒有退回');
      const vv=spawnMob('villager',c[0]+1,c[1]+.1,c[2]);raid={c,wave:0,wait:0,list:[],max:1,t:0};const b=spawnMob('bandit',c[0]+2,c[1]+.1,c[2]);b.raid=1;const h=vv.hp;raidSteer(b,20);if(!(vv.hp<h))bad.push('強盜不會攻擊村民');clearRaid();ST.raidOn=0;clearMobs();return bad}),'保衛戰')}},
  {name:'背包袋：內容跟著袋子走，不能巢狀，背包滿了自動收，存讀檔不遺失',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();T.pad();clearEnts();inv.fill(null);ST.bags=0;ST.bagN=0;held=null;single=false;
      inv[0]={id:POUCH,n:1};inv[1]={id:POUCH,n:1};inv[10]={id:DIRT,n:40};inv[11]={id:ISWORD,n:1,d:77,e:{sharp:2}};
      openBag(inv[0]);if($('#invtitle').textContent!=='背包袋'||$('#chestbox').hidden)bad.push('袋子沒有打開');
      slotClick('inv',10,0,true);slotClick('inv',11,0,true);const b=ST.bags[inv[0].d];if(!b||b[0]?.n!==40||b[1]?.d!==77||b[1]?.e?.sharp!==2)bad.push('東西沒有放進去或屬性不見');
      slotClick('inv',1,0,true);if(b.some(s=>s&&s.id===POUCH)||countItem(POUCH)!==2)bad.push('快速放入可以巢狀');
      slotClick('inv',0,0,false);slotClick('ch',5,0,false);if(b.some(s=>s&&s.id===POUCH)||countItem(POUCH)+(held?1:0)!==2)bad.push('拖放可以巢狀或袋子不見');
      inv[20]={id:STICK,n:3};chestMove('all');if(b.some(s=>s&&s.id===POUCH)||countItem(POUCH)!==2)bad.push('全部放入會放進袋子');chestMove('take');if(b.some(Boolean)||countItem(DIRT)!==40||countItem(STICK)!==3)bad.push('全部拿出不對');
      setUI(null);const A=inv.find(s=>s&&s.id===POUCH&&s.d===1),B=inv.find(s=>s&&s.id===POUCH&&s!==A);openBag(B);if(B.d===1||curChest.s.some(Boolean))bad.push('兩個袋子共用內容');setUI(null);
      inv.fill(null);inv[0]=A;for(let i=1;i<36;i++)inv[i]={id:COBBLE,n:64};if(addItem(DIRT,70)!==0||ST.bags[1].reduce((n,s)=>n+(s?s.n:0),0)!==70)bad.push('背包滿了沒有自動放進袋子');
      const n0=ents.length;spawnItem(A.id,1,P.p.x+5,P.p.y+1,P.p.z,0,0,0,A.d,A.e);const e=ents[ents.length-1];if(ents.length!==n0+1||e.d!==1)bad.push('掉在地上會忘記是哪個袋子');
      inv.fill(null);inv[4]={id:POUCH,n:1,d:1};dirtySave=true;return bad}),'背包袋');
    await pg.eval(()=>{dirtySave=true;save(true)});await pg.load();await pg.play();
    none(await pg.eval(()=>{const s=inv[4];return s&&s.id===POUCH&&ST.bags&&ST.bags[s.d]&&ST.bags[s.d][0].n===64?[]:['讀檔後內容不見 '+JSON.stringify([s,ST.bags])]}),'背包袋存檔')}},
  {name:'試煉密室：三波打完有獎勵和冷卻，離開會重來；重鎚落下加成、風彈彈跳不摔傷',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();diff=1;clearMobs();clearEnts();trySpawn=()=>{};inv.fill(null);
      let c=null,n=0;for(let i=-60;i<60;i++)for(let j=-60;j<60;j++)if(trialChunk(i,j)){n++;if(!c||Math.hypot(i,j)<Math.hypot(...c))c=[i,j]}if(n<40)bad.push('密室太少 '+n);
      const ch={cx:c[0],cz:c[1],data:new Uint8Array(CS*CS*H)},k=K(...c);ST.trials=0;edits.set(k,new Map([[0,1]]));trialRoom(ch);if(trials.has(k))bad.push('蓋過東西的舊區塊也冒出密室');edits.delete(k);trialRoom(ch);const o=trials.get(k);if(!o)return[...bad,'沒有產生密室'];
      if(ch.data[7+7*CS+(TRY+1)*CSCS]!==TRIAL)bad.push('沒有試煉籠');const h=column(c[0]*16+12,c[1]*16+3).h;for(let y=TRY+1;y<=h;y++)if(ch.data[12+3*CS+y*CSCS]!==LADDER){bad.push('梯子斷在 '+y);break}
      edits.set(k,new Map([[0,1]]));trials.clear();trialRoom(ch);if(!trials.has(k))bad.push('之後蓋東西密室就不見了');edits.delete(k);trials.clear();
      // 在平台上模擬一間密室
      const[x,y,z]=T.pad(),R={k:'t',x:x+.5,y,z:z+.5,kind:[['zombie',2],['slime',2]]};trials.set('t',R);ST.trialCD=0;ST.trialN=0;ready=true;const step=()=>{trialT=0;tickTrial(.05)};
      step();if(!trial)return[...bad,'走進去沒有開始'];P.p.x+=30;step();if(trial)bad.push('離開沒有結束');P.p.x-=30;step();const n0=ents.length;
      for(let w=0;w<3&&trial;w++){trial.wait=.01;step();if(!trial.list.length)bad.push('第 '+(w+1)+' 波沒有怪物');for(let q=0;q<4&&trial&&trial.list.length;q++){for(const m of trial.list.slice())hurtMob(m,999,P.p);step()}}
      if(trial)bad.push('三波後沒有結束');if(!achieved.has('trial')||ST.trialN!==1)bad.push('沒有完成紀錄');step();if(trial)bad.push('冷卻中又開始了');trials.clear();
      // 重鎚與風彈
      clearMobs();const Z=(hp)=>{const m=spawnMob('zombie',x+1.5,y,z+.5);m.hp=hp;return m};inv[0]=mkStack(MACE,1);slot=0;P.ground=true;let m=Z(500);attackMob(m);const a=500-m.hp;P.ground=false;P.v.y=-9;P.fallY=P.p.y+10;m.hp=500;attackMob(m);const b=500-m.hp;if(!(a<10&&b>=35))bad.push('重鎚加成不對 '+a+' '+b);if(P.fallY!==P.p.y||P.v.y<7)bad.push('打中後沒有抵銷墜落');
      clearMobs();inv[1]={id:WINDB,n:2};slot=1;P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.ground=true;P.pitch=-1.5;camera.position.set(P.p.x,P.p.y+1.62,P.p.z);camera.rotation.set(-1.5,0,0,'YXZ');camera.updateMatrixWorld(true);useWind();if(P.v.y<13||countItem(WINDB)!==1)bad.push('風彈沒有彈起來 '+P.v.y);
      P.hp=20;let hi=0;T.step(75,()=>hi=Math.max(hi,P.p.y-y));if(hi<3)bad.push("彈得不夠高 "+hi);if(P.p.y>y+.1||P.hp<19)bad.push('風彈落地會摔傷 '+P.hp+' '+P.p.y);return bad}),'試煉');
    await pg.sleep(1800);const got=await pg.eval(()=>ents.map(e=>e.id).concat(inv.filter(Boolean).map(s=>s.id)).includes(TCORE));if(!got)throw new Error('第一次通過沒有試煉核心')}},
  {name:'冒險之路：起步後接著提示，完成有獎勵，舊世界跳過做過的步驟',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    await pg.eval(()=>{T.calm();T.pad();inv.fill(null);achieved.clear();ST.adv=0;for(const s of STARTER)achieved.add(s[0])});await pg.until("(document.querySelector('#starter')||{textContent:''}).textContent.includes('冒險之路')&&$('#starter').textContent.includes('1/'+ADV.length)",'起步後換成冒險之路');
    await pg.eval(()=>{achieved.add('bread')});await pg.until("$('#starter').textContent.includes('2/'+ADV.length)",'完成後換下一步');
    none(await pg.eval(()=>{const bad=[];if(countItem(CARROT)!==4)bad.push('沒有給獎勵');const ids=new Set(ACHV.map(a=>a[0]));for(const a of ADV){if(!ids.has(a[0]))bad.push('沒有成就 '+a[0]);for(const[id]of a[3])if(!iname(id)||iname(id)==='未知物品')bad.push('獎勵不存在 '+id)}
      inv.fill(null);delete ST.adv;for(const a of ADV.slice(0,6))achieved.add(a[0]);tickAdv();if(ST.adv!==6||inv.some(Boolean))bad.push('舊世界沒有正確跳過 '+ST.adv);for(const a of ADV)achieved.add(a[0]);tickAdv();if(ADV.length!==39||ST.adv!==39||!achieved.has('advall'))bad.push('沒有完成整條');const n=new Set(),d=[];for(const a of ACHV){if(n.has(a[0]))d.push(a[0]);n.add(a[0])}if(d.length)bad.push('成就代號重複 '+d);return bad}),'冒險之路')}},
  {name:'馬具：鞍袋、馬鎧、馬哨，存讀檔保留，倒下時東西掉在原地',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();const[x,y,z]=T.pad();clearMobs();clearEnts();trySpawn=()=>{};inv.fill(null);const m=spawnMob('horse',x+2.5,y,z+.5);inv[0]={id:SBAG,n:1};inv[1]={id:BARD,n:1};slot=0;
      useTack(m,inv[0]);if(m.bagD||!inv[0])bad.push('野馬也能裝');m.owned=true;useTack(m,inv[0]);slot=1;useTack(m,inv[1]);if(!m.bagD||!m.bard||inv[0]||inv[1])bad.push('馬具沒有裝上');
      const h=m.hp;hurtMob(m,4,null);if(m.hp!==h-2)bad.push('馬鎧沒有減傷 '+(h-m.hp));mountHorse(m);if(!ridingHorse())bad.push('騎不上去');inv[10]={id:DIAMOND,n:5};openInv(2);if($('#invtitle').textContent!=='鞍袋')bad.push('騎著打開的不是鞍袋');slotClick('inv',10,0,true);if(!curChest||curChest.s[0]?.n!==5)bad.push('鞍袋放不進東西');setUI(null);dismount();openInv(2);if(curChest)bad.push('下馬後還是鞍袋');setUI(null);
      const far=spawnMob('horse',x+3.5,y,z+3.5);far.owned=true;m.p.set(x+200,y,z);useWhistle();if(m.p.distanceTo(P.p)>7)bad.push('馬哨沒有叫到騎過的那匹');const b=getBlock(Math.floor(m.p.x),Math.floor(m.p.y+.5),Math.floor(m.p.z));if(SOLID[b])bad.push('坐騎卡在牆裡');removeMob(far);m.p.x=30100;useWhistle();if(m.p.x<30000)bad.push('隔著世界也叫得到');m.p.set(x+2.5,y,z+.5);dirtySave=true;save(true);return bad}),'馬具');
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[],m=mobs.find(m=>m.type==='horse'&&m.owned);if(!m||!m.bagD||!m.bard||ST.bags[m.bagD][0].n!==5)return['讀檔後馬具不見'];const n0=ents.length;hurtMob(m,999,null);const L=ents.slice(n0).map(e=>e.id);for(const id of[DIAMOND,SBAG,BARD])if(!L.includes(id))bad.push('倒下沒有掉 '+iname(id));return bad}),'馬具存檔')}},
  {name:'異界地形：四種都會出現、舊區塊不變、怪物與灰燼住民交易',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();const n={},at={};for(let i=-60;i<60;i++)for(let j=-60;j<60;j++){const x=NX+i*16+8,z=j*16+8,b=nbio(x,z);n[b]=(n[b]||0)+1;if(!at[b])at[b]=[x>>4,z>>4]}for(const k in NBN)if(!(n[k]>14400*.06))bad.push(NBN[k]+'太少 '+n[k]);
      const cnt=(cx,cz)=>{const d=gen(cx,cz).data,c={};for(const b of d)c[b]=(c[b]||0)+1;return c},want={crim:[NYLIUM,RSTEM,RWART,RFUNG],soul:[SOULS,BFIRE],bas:[BASALT]};ST.nbk=0;
      for(const k in want){const c={};for(let a=0;a<4;a++)for(let b=0;b<4;b++){const q=cnt(at[k][0]+a,at[k][1]+b);for(const i in q)c[i]=(c[i]||0)+q[i]}for(const b of want[k])if(!c[b])bad.push(NBN[k]+'沒有'+iname(b))}
      const[cx,cz]=[at.crim[0]+1,at.crim[1]],ck=K(cx,cz);delete ST.nbk[ck];edits.set(ck,new Map([[0,1]]));if(cnt(cx,cz)[NYLIUM])bad.push('蓋過東西的舊區塊變了');edits.delete(ck);cnt(cx,cz);edits.set(ck,new Map([[0,1]]));const q=cnt(cx,cz);edits.delete(ck);if(nbio(cx*16+8,cz*16+8)==='crim'&&!q[NYLIUM])bad.push('新區塊蓋東西後地形不見');
      const[x,y,z]=T.pad();clearMobs();clearEnts();for(const t of['redboar','mslime','ashkin']){const m=spawnMob(t,x+2.5,y,z+.5);for(let i=0;i<10;i++)tickMobs(.03);hurtMob(m,999,P.p)}clearMobs();
      const m=spawnMob('ashkin',x+1.5,y,z+.5);inv.fill(null);inv[0]={id:GINGOT,n:3};slot=0;barter(m,inv[0]);barter(m,inv[0]);if(countItem(GINGOT)!==2)bad.push('金錠數量不對 '+countItem(GINGOT));for(const b of BARTER)if(iname(b[0])==='未知物品')bad.push('交易物不存在');globalThis.E0=ents.length;return bad}),'異界');
    await pg.sleep(1500);if(!await pg.eval(()=>achieved.has('barter')&&(ents.length>E0||inv.some(s=>s&&s.id!==GINGOT))))throw new Error('灰燼住民沒有給東西')}},
  {name:'家具：擺放、坐下起身、換色、開關燈、水族箱、鋼琴，存讀檔保留',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const p0=await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();clearMobs();clearEnts();inv.fill(null);slot=0;P.yaw=0;for(let k=0;k<7;k++)inv[k]={id:FURN0+k,n:2};return[x,y,z]});
    none(await pg.eval(([x,y,z])=>{const bad=[],put=k=>{slot=k;const n=decor.length;if(placeDecor({x:x-3+k,y:y-1,z:z-3,n:[0,1,0]},FURN0+k))useSelected(1);if(decor.length!==n+1)bad.push(FURN[k][0]+'放不下去');return decor[decor.length-1]};const D=[0,1,2,3,4,5,6].map(put);if(countItem(FURN0)!==1)bad.push('沒有扣數量');if(!achieved.has('furnall'))bad.push('沒有居家達人');
      slot=8;mountCart(D[0]);if(!P.riding)bad.push('坐不下去');T.step(3);if(Math.abs(P.p.y-(y-.5))>.01)bad.push('坐的高度不對');P.hp=10;P.food=20;for(let i=0;i<50;i++)tickFurn(.1);if(P.hp<=10)bad.push('坐著沒有回血');keys.Space=true;T.step(1);keys.Space=false;T.step(20);if(P.riding)bad.push('站不起來');if(P.p.y<y-.05)bad.push('起身後卡進地板 '+P.p.y);
      inv[8]={id:DYE+2,n:1};mountCart(D[1]);if(D[1].text!=='2'||inv[8])bad.push('沙發沒有換色');mountCart(D[3]);if(D[3].text!=='0')bad.push('燈關不掉');dlCand.length=0;aquL=[];furnLights();if(dlCand.length)bad.push('關燈還會亮');mountCart(D[3]);furnLights();if(!dlCand.length)bad.push('開燈不會亮');
      inv[8]={id:F_KOI,n:1};mountCart(D[6]);if(+D[6].text!==F_KOI||!D[6].fish||inv[8])bad.push('魚沒有放進水族箱');mountCart(D[5]);if(ui!=='piano')bad.push('鋼琴沒有打開');setUI(null);dirtySave=true;save(true);return bad},p0),'家具');
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const F=decor.filter(d=>d.type==='furn'),bad=[];if(F.length!==7)return['讀檔後剩 '+F.length+' 件'];const q=F.find(d=>d.seed===6);if(+q.text!==F_KOI)bad.push('魚不見了');if(F.find(d=>d.seed===1).text!=='2')bad.push('沙發顏色不見');const n=ents.length;mountCart(F.find(d=>d.seed===0));removeDecor(q,true,true);const L=ents.slice(n).map(e=>e.id);if(!L.includes(F_KOI)||!L.includes(FURN0+6))bad.push('拆水族箱沒有掉東西');removeDecor(F.find(d=>d.seed===0),true,true);tickFurn(.1);if(P.riding)bad.push('椅子拆了還坐著');return bad}),'家具存檔')}},
  {name:'附魔擴充：連鎖採集、絲綢之觸、弓、劍、靴子和頭盔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();inv.fill(null);slot=0;P.hp=20;
      const pick=Object.keys(IT).map(Number).find(i=>IT[i]&&IT[i].tool&&IT[i].tool.type==='pick'&&IT[i].tool.tier>=3),axe=Object.keys(IT).map(Number).find(i=>IT[i]&&IT[i].tool&&IT[i].tool.type==='axe'&&IT[i].tool.tier>=2);
      const got=id=>ents.filter(e=>e.id===id).reduce((a,e)=>a+e.n,0)+countItem(id),run=()=>{for(let i=0;i<60;i++)tickVein(.07)},hit=(X,Y,Z)=>breakBlock({x:X,y:Y,z:Z,b:getBlock(X,Y,Z)});
      inv[0]={id:pick,n:1,d:300,e:{vein:2}};for(let i=0;i<6;i++)setBlock(x+3+i,y+3,z,DIAORE);hit(x+3,y+3,z);run();if(got(DIAMOND)!==6)bad.push('連鎖採礦得到 '+got(DIAMOND));
      inv[0]={id:axe,n:1,d:300,e:{vein:3}};for(let i=0;i<5;i++)setBlock(x+3,y+3+i,z,LOG);hit(x+3,y+3,z);run();if(getBlock(x+3,y+5,z)!==LOG)bad.push('沒有樹葉的木柱也被連鎖');setBlock(x+4,y+7,z,LEAVES);hit(x+3,y+4,z);run();if(getBlock(x+3,y+7,z)===LOG)bad.push('整棵樹沒有倒');
      inv[0]={id:pick,n:1,d:300,e:{silk:1}};setBlock(x+3,y+3,z,DIAORE);hit(x+3,y+3,z);setBlock(x+3,y+3,z,ICE);hit(x+3,y+3,z);if(got(DIAORE)!==1||got(ICE)!==1||getBlock(x+3,y+3,z)!==AIR)bad.push('絲綢之觸不對');
      setBlock(x+3,y+3,z,STONE);inv[0].e={};hit(x+3,y+3,z);if(got(COBBLE)!==1)bad.push('沒附魔的石頭應該掉鵝卵石');
      clearEnts();inv[0]={id:BOW,n:1,d:300,e:{multi:1,flame:1,inf:1}};inv[1]={id:ARROW,n:1};bowCool=0;clearArrows();fireBow();if(arrows.length!==3||!arrows.every(a=>a.flame&&a.lost))bad.push('多重箭不對');if(countItem(ARROW)!==1)bad.push('無限還是扣了箭');clearArrows();
      const sw={id:ISWORD,n:1,d:300,e:{leech:2,loot:3,knock:2}};inv[0]=sw;P.hp=5;let k=0;for(;k<200&&P.hp<=5;k++){const m=spawnMob('zombie',x+1.5,y,z+.5);if(!m)break;m.hp=400;attackMob(m);if(Math.hypot(m.v.x,m.v.z)<9)bad.push('擊退沒有變遠');removeMob(m);if(bad.length>3)break}if(P.hp<=5)bad.push('吸血沒有回血');
      P.hp=20;armor.fill(null);const boot=ARMOR+3,fall=e=>{armor[3]={id:boot,n:1,d:200,e};P.hp=20;P.hurtT=0;P.p.set(x+.5,y+9,z+.5);P.v.set(0,0,0);P.fallY=y+9;T.step(80);return 20-P.hp};const a=fall({}),b=fall({feather:4});if(!(a>=4&&b<=a/2))bad.push('輕落沒有減傷 '+a+' '+b);
      armor[1]={id:ARMOR+1,n:1,d:200,e:{thorns:3}};const m=spawnMob('zombie',x+1.5,y,z+.5),h0=m.hp;for(let i=0;i<40&&m.hp===h0;i++)thornsHit(m);if(m.hp===h0)bad.push('荊棘沒有反擊');removeMob(m);armor.fill(null);
      const sl=id=>{enchSlot={id,n:1,d:100};const S=new Set();for(let i=0;i<400;i++){enchSeed=i*7919;for(const o of enchOptions()){S.add(o.k);if(!ENCH[o.k].desc)bad.push('沒有說明 '+o.k)}}enchSlot=null;return S};const A=sl(ARMOR),B=sl(ARMOR+3);if(!A.has('breath')||A.has('feather')||!B.has('feather')||!B.has('swift')||B.has('breath'))bad.push('盔甲部位對錯附魔');
      return bad}),'附魔擴充')}},
  {name:'無盡之塔：進塔、清層、選祝福、守層者、倒下不掉東西、離開領獎',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const home=await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();clearMobs();clearEnts();diff=2;inv.fill(null);slot=0;inv[0]={id:TKEY,n:2};inv[1]={id:DIAMOND,n:5};P.hp=20;P.food=20;useTowerKey();return[x,y,z,P.p.x]});
    await pg.until(()=>ready&&!towerPend&&inTower()&&tower.st!=='move',20000);
    none(await pg.eval(()=>{const bad=[];if(countItem(TKEY)!==1)bad.push('沒有用掉鑰匙');T.step(5);if(Math.abs(P.p.y-(TWY+1))>.1)bad.push('沒有站在地板上 '+P.p.y);tower.wait=.01;T.step(3);if(tower.st!=='fight'||tower.list.length<2)bad.push('第一層沒有敵人 '+tower.list.length);
      const b0=getBlock(...[VX+8,TWY,TWZ+8]);breakBlock({x:VX+8,y:TWY,z:TWZ+8,b:b0});if(getBlock(VX+8,TWY,TWZ+8)!==b0)bad.push('塔的地板可以被挖');for(const m of[...tower.list])hurtMob(m,899,P.p);T.step(30);if(ui!=='tower'||document.querySelectorAll('.twcard').length!==3)bad.push('沒有跳出祝福 '+ui);tower.opts[0]='edge';tower.b.revive=1;tower.f=4;towerPick('edge');return bad}),'第一層');
    await pg.until(()=>ready&&!towerPend&&tower.st==='wait',20000);
    none(await pg.eval(()=>{const bad=[];if(tower.f!==5||tb('edge')!==1)bad.push('層數或祝福不對');tower.wait=.01;T.step(3);if(!tower.list.some(m=>m.boss5))bad.push('第五層沒有守層者');P.hurtT=0;damage(500,'測試');if(dead||tb('revive')||P.hp!==10)bad.push('重生沒有作用');for(let q=0;q<6&&tower.st==='fight';q++){for(const m of[...tower.list])hurtMob(m,899,P.p);T.step(30)}if(ui!=='tower')bad.push('第五層清不掉');if(ST.towerBest!==5)bad.push('最高層數 '+ST.towerBest);towerEnd(false);return bad}),'第五層');
    await pg.until(()=>ready&&!towerPend&&!inTower(),20000);
    none(await pg.eval(([x,y,z])=>{const bad=[];if(tower||Math.hypot(P.p.x-x,P.p.z-z)>2)bad.push('沒有回到原地');if(countItem(EMERALD)<5)bad.push('獎勵太少');if(!inv.some(s=>s&&s.e&&Object.keys(s.e).length))bad.push('沒有附魔裝備');P.hp=20;slot=0;useTowerKey();return bad},home),'離開');
    await pg.until(()=>ready&&!towerPend&&inTower()&&tower.st==='wait',20000);
    await pg.eval(()=>{P.hurtT=0;damage(999,'測試')});await pg.until(()=>ready&&!towerPend&&!inTower(),20000);
    none(await pg.eval(()=>{const bad=[];if(dead)bad.push('在塔裡死了');if(countItem(DIAMOND)<5)bad.push('倒下掉了東西');return bad}),'倒下')}},
  {name:'寵物養成：餵食、升級、項圈、技能、清單，存讀檔保留',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();diff=2;inv.fill(null);slot=0;const w=spawnMob('wolf',x+1.5,y,z+.5),c=spawnMob('cat',x-1.5,y,z+.5),b=spawnMob('parrot',x+.5,y+2,z-1.5);tameWolf(w,true);tameCat(c,true);tameParrot(b,true);
      inv[0]={id:DYE+2,n:1};if(!petUse(w,inv[0])||w.pet.c!==2||w.collarM.color.getHex()!==FCOL[2]||inv[0])bad.push('項圈沒有換色');
      inv[0]={id:STEAK,n:3};w.hp=10;petUse(w,inv[0]);if(w.hp!==15||w.pet.x!==4||inv[0].n!==2)bad.push('餵食不對 '+[w.hp,w.pet.x]);inv[0]=null;if(petUse(w,null))bad.push('空手應該是坐下');
      const z1=spawnMob('zombie',x+3,y,z+3);const x0=w.pet.x;hurtMob(z1,99,P.p);if(w.pet.x!==x0+4||c.pet.x!==2)bad.push('打倒敵人沒有經驗');removeMob(z1);
      petXP(w,2000);petXP(c,2000);petXP(b,2000);if(petLv(w)!==10||petHp(w)!==47||petBite(w)<10)bad.push('滿級數值 '+[petLv(w),petHp(w),petBite(w)]);if(!achieved.has('pet10'))bad.push('沒有成就');
      hurtMob(w,500,null);if(w.dead||w.hp!==8)bad.push('不屈沒有作用');
      c.pet.t=ST.play-1;c.p.set(P.p.x+1,P.p.y,P.p.z);petT=0;const n0=ents.length;tickPets(.6);if(ents.length<=n0)bad.push('貓沒有帶禮物');
      const z2=spawnMob('zombie',x+4,y,z+4);b.p.set(P.p.x,P.p.y+2,P.p.z);petT=0;petCry=0;tickPets(.6);if(!marked.has(z2))bad.push('鸚鵡沒有警戒');z2.bleed=3;const h0=z2.hp;tickPets(.6);if(z2.hp>=h0)bad.push('撕裂沒有流血');removeMob(z2);
      b.p.set(P.p.x,P.p.y+2,P.p.z);P.v.y=-20;petT=0;tickPets(.6);if(!fxOn('slowfall'))bad.push('鸚鵡沒有緩降');P.v.y=0;setMobName(w,'<i>小黑</i>');setUI('menu');const q=document.querySelectorAll('#pets>div');if(q.length!==3||q[0].querySelector('b').textContent!=='<i>小黑</i>')bad.push('寵物清單不對');setUI(null);dirtySave=true;save(true);return bad}),'寵物養成');
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const L=mobs.filter(m=>m.tame),w=L.find(m=>m.type==='wolf');if(L.length!==3)return['讀檔後剩 '+L.length];const bad=[];if(petLv(w)!==10||w.pet.c!==2||w.collarM.color.getHex()!==FCOL[2])bad.push('狼的等級或項圈不見');if(L.some(m=>petLv(m)!==10))bad.push('等級不見');petCall(0);return bad}),'寵物存檔')}},
  {name:'建築藍圖：六種設計都蓋得出來、扣材料、不會蓋掉自己的東西',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();
      const ground=()=>batch(()=>{for(let dz=-17;dz<=2;dz++)for(let dx=-7;dx<=7;dx++)for(let q=-2;q<=12;q++)setBlock(x+dx,y+q,z+dz,q===-1?GRASS:q===-2?DIRT:AIR)});
      const see=()=>{P.p.set(x+.5,y+.01,z+.5);P.v.set(0,0,0);P.yaw=0;P.pitch=-.55;T.step(1)};
      BPD.forEach((D,i)=>{ground();see();inv.fill(null);slot=0;inv[0]={id:BPRINT,n:1};for(const[id,n]of D.need){let k=n;while(k>0){const t=Math.min(k,maxStack(id));addItem(id,t);k-=t}}
        useBlueprint();if(ui!=='bp')bad.push(D.n+'：清單沒開');bpPick(i);bpT=0;tickBlueprint(.2);if(!bpGhost)bad.push(D.n+'：沒有預覽');const o=bpSpot(),w=bpWhy(o,D);if(w){bad.push(D.n+'：'+w);return}
        useBlueprint();bpPut(1e9);for(const c of D.c){const q=bpAt(o,c),b=getBlock(...q);if(b!==c[3]&&!(c[3]===AIR&&b===WATER)){bad.push(D.n+'：'+c+' 變成 '+b);break}}
        for(const[id]of D.need)if(countItem(id))bad.push(D.n+'：'+iname(id)+'沒扣完');if(countItem(BPRINT)!==1)bad.push('藍圖被用掉')});
      see();bpSel=0;const o={x,y,z:z-3,f:[0,-1],r:[1,0]};ground();setBlock(x,y,z-5,CHEST);if(!bpWhy(o,BPD[0]).includes('別的建築'))bad.push('沒有保護箱子');setBlock(x,y,z-5,AIR);if(bpWhy(o,BPD[0]))bad.push('空地不能蓋：'+bpWhy(o,BPD[0]));o.z=z;if(!bpWhy(o,BPD[0]).includes('退後'))bad.push('會把人蓋進牆裡');
      inv.fill(null);inv[0]={id:BPRINT,n:1};see();bpSel=1;useBlueprint();if(bpQ.length||ui!=='bp')bad.push('沒材料也能蓋');setUI(null);return bad}),'藍圖')}},
  {name:'村莊聲望：交易、委託、升級解鎖、折扣、禮物、打村民會扣',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();inv.fill(null);ST.rep=0;ST.heroT=0;
      for(const[k,p]of Object.entries(PROF))for(const t of p.trades)for(const q of[t[0],t[1]])if(iname(q[0])==='未知物品'||!(q[1]>0))bad.push(k+' 交易不對 '+t);
      const m=spawnMob('villager',x+1.5,y,z+.5);m.prof='fletcher';openTrade(m);const T0=PROF.fletcher.trades,i=T0.findIndex(t=>t[1][0]===TKEY),lock=()=>document.querySelectorAll('#trows .lock').length;const need=r=>T0.filter(t=>(t[2]||0)>r).length;if(need(0)<4||lock()!==need(0))bad.push('一開始鎖的數量不對：'+lock()+'／'+need(0));
      inv[0]={id:EMERALD,n:64};doTrade(i);if(countItem(TKEY))bad.push('沒解鎖也買得到');const j=T0.findIndex(t=>t[1][0]===ARROW);doTrade(j);if(ST.rep!==1)bad.push('交易沒加聲望 '+ST.rep);
      m.quest={id:STICK,n:1,r:1};inv[5]={id:STICK,n:1};doQuest();if(ST.rep!==6)bad.push('委託沒加聲望 '+ST.rep);addRep(60);if(repRank()!==2||!achieved.has('rep1'))bad.push('沒有升級 '+ST.rep);renderInv();if(need(2)<1||lock()!==need(2))bad.push('好友鎖的數量不對 '+lock()+'／'+need(2));
      doTrade(i);if(countItem(TKEY)!==1)bad.push('解鎖後買不到塔之鑰');addRep(100);if(tradeCost(T0[i])!==10)bad.push('貴賓沒有折扣 '+tradeCost(T0[i]));setUI(null);if(tradeCost(T0[i])!==12&&!curTrade)bad.push('沒在交易時不該打折');
      ST.repGift=0;const n0=inv.filter(Boolean).reduce((a,s)=>a+s.n,0);openTrade(m);const n1=inv.filter(Boolean).reduce((a,s)=>a+s.n,0);if(n1<=n0)bad.push('沒有禮物');setUI(null);openTrade(m);if(inv.filter(Boolean).reduce((a,s)=>a+s.n,0)!==n1)bad.push('同一天送了兩次');setUI(null);
      const r=ST.rep;hurtMob(m,1,P.p);if(ST.rep!==r-6)bad.push('打村民沒有扣');return bad}),'聲望')}},
  {name:'天賦：經驗換點數、加點、上限、效果、重新分配，存讀檔保留',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);ST.txp=0;ST.tal={};P.lvl=0;P.xp=0;if(talAdd('dig'))bad.push('沒有點數也能加');addXP(30);if(talPoints()!==1)bad.push('30 經驗應該有 1 點：'+talPoints());
      const t0=breakTime(STONE),m0=maxMana();setUI('menu');const btn=document.querySelector('[data-tal=dig]');if(!btn.classList.contains('can'))bad.push('按鈕沒有亮');btn.click();if(tal('dig')!==1||!(breakTime(STONE)<t0))bad.push('快手沒有作用');if(talAdd('might'))bad.push('點數可以透支');
      addXP(5000);for(let i=0;i<5;i++)talAdd('dig');if(tal('dig')!==3)bad.push('超過上限 '+tal('dig'));for(const k of['might','mana','aim','ore','crop'])for(let i=0;i<3;i++)talAdd(k);if(maxMana()!==m0+6)bad.push('法力上限 '+maxMana());
      const m=spawnMob('zombie',x+2,y,z+2);m.hp=100;hurtMob(m,10,P.p);if(Math.abs(m.hp-87.9)>.01)bad.push('力道沒有加傷 '+m.hp);mode='creative';if(tal('might'))bad.push('創造模式不該有作用');mode='survival';setUI(null);dirtySave=true;save(true);return bad}),'天賦');
    await pg.load();await pg.play();none(await pg.eval(()=>{const bad=[];if(tal('dig')!==3||talSpent()!==18)bad.push('讀檔後天賦不見 '+talSpent());setUI('menu');document.querySelector('#talreset').click();if(talSpent()!==0||talPoints()<18)bad.push('重新分配不對');return bad}),'天賦存檔')}},
  {name:'探險羅盤：每種地點都找得到、指向最近、抵達、換下一座、存讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const bad=[];clearMobs();inv.fill(null);slot=0;ST.xt=0;ST.xf={};ST.xk={};inv[0]={id:XCOMP,n:1};useAction();if(ui!=='xp')bad.push('按使用沒有打開羅盤 '+ui);
      const miss=[];for(const S of XPS){if(S[0]==='fort'||S[0]==='vtow')continue;const t=performance.now(),b=xpFind(S[0]),ms=performance.now()-t;if(!b)miss.push(S[1]);if(ms>1500)bad.push(S[1]+' 找太久 '+ms.toFixed(0))}if(miss.length>4)bad.push('太多種找不到：'+miss);
      if(xpPick('fort'))bad.push('主世界不該找得到異界堡壘');
      // 用暴力法核對最近的村莊
      const v=xpFind('village');if(v){let d=1e9;const a=Math.floor(P.p.x)>>4,c=Math.floor(P.p.z)>>4;for(let i=-70;i<=70;i++)for(let j=-70;j<=70;j++){const q=villageAt(a+i,c+j);if(q)d=Math.min(d,Math.hypot(q[0]*16+8-P.p.x,q[1]*16+8-P.p.z))}if(d<1e9&&Math.abs(d-v.d)>1)bad.push('不是最近的村莊 '+v.d+' / '+d)}
      const k='strong';document.querySelector('[data-xp='+k+']').click();if(ui!==null||!ST.xt)bad.push('選了沒有目標');tickCompass();if(!$('#compass').textContent.includes('地底要塞'))bad.push('上方沒有顯示方向：'+$('#compass').textContent);
      for(const q of['#starter','#daily','#quest']){const e=$(q);if(!e||e.hidden)continue;const A=e.getBoundingClientRect(),B=$('#compass').getBoundingClientRect();if(A.width&&A.left<B.right&&A.right>B.left&&A.top<B.bottom&&A.bottom>B.top)bad.push('方向提示被'+q+'蓋住')}
      const a=[...ST.xt];P.p.x=a[0]+3;P.p.z=a[1];P.p.y=90;P.fly=true;xpT=0;tickExplorer(1);if(ST.xt||ST.xk[k]!==1||!achieved.has('xp1'))bad.push('抵達沒有記錄');const n=xpFind(k);if(!n||n.x===a[0]&&n.z===a[1])bad.push('下一座還是同一座');xpPick(k);dirtySave=true;save(true);return bad}),'羅盤');
    await pg.load();await pg.play();none(await pg.eval(()=>ST.xt&&ST.xt[2]==='strong'&&ST.xk.strong===1?[]:['讀檔後目標不見']),'羅盤存檔')}},
  {name:'菁英怪物：八種能力、掉寶、爆炸、召喚、不影響同類、數量上限',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();inv.fill(null);slot=0;ST.elite=0;ST.elk={};ST.tal={};const D0=JSON.stringify(MOBDEF.zombie);
      for(const k in ELITE){P.hp=20;clearMobs();clearEnts();const m=spawnMob('zombie',x+3.5,y,z+.5);if(!makeElite(m,k))bad.push(k+' 沒變成菁英');if(!(m.hp>30)||!m.D.name.startsWith(ELITE[k][0]))bad.push(k+' 數值不對');
        T.step(3);if(k==='thorns'){P.hurtT=0;const h=P.hp;hurtMob(m,1,P.p);if(!(P.hp<h))bad.push('荊棘沒有刺回來')}
        if(k==='summon'){m.hp=m.D.hp/2-1;T.step(2);if(mobs.length<2)bad.push('沒有召喚同伴')}
        if(k==='regen'){m.hp=10;m.hurtT=0;m.p.set(x+4.5,y,z+4.5);for(let i=0;i<150;i++)tickElite(.033);if(!(m.hp>12))bad.push('沒有回血 '+m.hp)}
        hurtMob(m,999,P.p);if(!ents.some(e=>e.id===EMERALD))bad.push(k+' 沒掉綠寶石');
        if(k==='blast'){if(elBlasts.length!==1)bad.push('沒有引爆');P.p.set(m.p.x+1.5,y,m.p.z);P.hurtT=0;const h=P.hp;for(let i=0;i<50;i++)tickElite(.033);if(elBlasts.length||!(P.hp<h))bad.push('爆炸沒有傷害');P.p.set(x+.5,y,z+.5);P.v.set(0,0,0)}}
      if(ST.elite!==8||!achieved.has('eliteall'))bad.push('擊倒數不對 '+ST.elite);if(JSON.stringify(MOBDEF.zombie)!==D0)bad.push('改到了普通殭屍的數值');
      clearMobs();clearEnts();ST.days=3;for(let i=0;i<200;i++){const n=mobs.length,m=spawnMob('zombie',x+.5,y+30,z+.5);eliteRoll(n);if(!m.elite)removeMob(m)}const e=elites().length;if(e<1||e>2)bad.push('同時的菁英數量 '+e);clearMobs();ST.days=0;const n=mobs.length;for(let i=0;i<60;i++)spawnMob('zombie',x+.5,y+30,z+.5);eliteRoll(n);if(elites().length)bad.push('第一天不該有菁英');clearMobs();return bad}),'菁英')}},
  {name:'每日委託：一天三件、不出做不到的、完成給獎勵、連續天數、舊存檔轉換',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();T.pad();const bad=[];clearMobs();clearEnts();inv.fill(null);ST.days=0;achieved.clear();const lock=new Set(DAILY.filter(q=>q[4]).map(q=>q[0]));
      for(let i=0;i<200;i++){const D=dailyNew(0);if(D.L.length!==3||new Set(D.L.map(l=>l[0])).size!==3)bad.push('不是三件不同的委託');for(const l of D.L)if(lock.has(l[0]))bad.push('出了還做不到的：'+l[0])}
      ST.daily={day:0,k:5,base:0,done:0};let D=dailyCheck();if(!D.L||D.L.length!==3)bad.push('舊存檔沒有轉換');
      ST.dailyN=0;ST.dstreak=0;ST.dlast=undefined;for(let d=0;d<7;d++){ST.days=d;D=dailyCheck();if(D.day!==d)bad.push('換日沒有換委託');const l=D.L[0];ST[l[0]]=(ST[l[0]]||0)+dailyOf(l[0])[1];dailyCheck();if(!l[2]||D.all)bad.push('第一件沒有完成 '+l[0]);for(const q of D.L.slice(1))ST[q[0]]=(ST[q[0]]||0)+dailyOf(q[0])[1];dailyCheck();if(!D.all||ST.dstreak!==d+1)bad.push('連續天數不對 '+ST.dstreak+' / '+(d+1))}
      if(ST.dailyN!==21||!achieved.has('streak7')||countItem(TKEY)!==1)bad.push('七天大獎沒給 '+ST.dailyN);ST.days=9;if(dailyStreak()!==0)bad.push('斷了一天還算連續');setUI('menu');if(document.querySelectorAll('#dailybox .dtask').length!==3)bad.push('選單沒有列出三件');return[...new Set(bad)]}),'每日委託')}},
  {name:'農牧自動化：水邊長得快、灑水器、收割機進箱子、鐮刀、飼料槽',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();clearEnts();inv.fill(null);slot=0;season=0;rainAmt=0;P.p.set(x+.5,y,z+5.5);trySpawn=()=>{};const field=b=>batch(()=>{for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){setBlock(x+a,y-1,z+c,FARMLAND);setBlock(x+a,y,z+c,b)}});
      const rate=()=>{let n=0;for(let i=0;i<8000;i++)if(cropGrows(x,y,z))n++;return n/8000};field(WHEAT0);wetMemo.clear();rcScanNow();const r0=rate();setBlock(x+4,y-1,z,WATER);wetMemo.clear();const r1=rate();setBlock(x+4,y,z+1,SPRINK);rcScanNow();const r2=rate();if(!(r1>r0*1.25&&r2>r1*1.2))bad.push('生長速度不對 '+[r0,r1,r2]);
      season=3;const w=rate();if(!(w>r0*1.5))bad.push('冬天灑水器沒有用 '+w);season=0;
      field(WHEAT3);inv[0]={id:SCYTHE,n:1,d:300};useScythe({x,y,z,b:WHEAT3});let left=0;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(getBlock(x+a,y,z+c)===WHEAT3)left++;if(left!==24||getBlock(x,y,z)!==WHEAT0||!plants.has(MK(x,y,z)))bad.push('鐮刀範圍或重新種下不對 '+left);if(!ents.some(e=>e.id===WHEATI)||inv[0].d!==299)bad.push('鐮刀沒有收成或沒磨損');if(!achieved.has('scythe20'))bad.push('一刀 25 株沒有成就');
      clearEnts();setBlock(x,y,z,HARV);setBlock(x+1,y,z,CHEST);rcScanNow();const c=getChest(MK(x+1,y,z));c.s.fill(null);let ripe=0;for(let a=-4;a<=4;a++)for(let q=-4;q<=4;q++)if(getBlock(x+a,y,z+q)===WHEAT3)ripe++;for(let i=0;i<60;i++)harvestOne(x,y,z);const got=c.s.filter(q=>q&&q.id===WHEATI).reduce((a,q)=>a+q.n,0);if(got!==ripe||ripe<20)bad.push('收割機收了 '+got+' 個小麥，應該是 '+ripe);if(ents.length)bad.push('有箱子還掉在地上');
      field(AIR);setBlock(x,y,z,TROUGH);rcScanNow();const t=getChest(MK(x,y,z));t.s[0]={id:WHEATI,n:5};for(let i=0;i<3;i++)spawnMob('cow',x+1.5+i*.7,y,z+1.5);troughFeed(x,y,z);if(mobs.filter(m=>m.love>0).length!==2||t.s[0].n!==3)bad.push('飼料槽沒有餵 '+t.s[0].n);for(let i=0;i<8;i++)spawnMob('sheep',x-2,y,z+2);t.s[0].n=9;mobs.forEach(m=>{if(m.type==='cow')m.loveCD=99});if(troughFeed(x,y,z))bad.push('八隻以上還在餵');
      openInv(2,null,MK(x,y,z));if(ui!=='inv')bad.push('打不開飼料槽');setUI(null);return bad}),'農牧')}},
  {name:'虛空外島：龍倒下開門、來回傳送、群島和遺塔、星界裝備、幽光果',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    await pg.eval(()=>{T.calm();clearMobs();trySpawn=voidSpawn=()=>{};P.p.set(VX+.5,VTOP+2,VZ+30.5);ready=false;tkey=''});await pg.until('ready&&pending===0','虛空主島載入');
    none(await pg.eval(()=>{const bad=[];if(getBlock(OGX,VTOP+1,OGZ)===VPORTAL)bad.push('龍還沒倒就有門');dragonDone=true;dragonWin();if(getBlock(OGX,VTOP+1,OGZ)!==VPORTAL)bad.push('龍倒下沒有開門');P.p.set(OGX+.5,VTOP+1.02,OGZ+.5);P.portalCD=0;tickVoidPortal(.03);if(Math.abs(P.p.z-OAZ)>6)bad.push('沒有傳到外島');return bad}),'去程');
    await pg.until('ready&&pending===0&&!pendingVoid','外島載入',30000);
    none(await pg.eval(()=>{const bad=[];if(!inOuter()||Math.abs(P.p.y-VTOP-1)>2||!achieved.has('outer'))bad.push('落點不對 '+P.p.y);if(getBlock(OAX,VTOP+1,OAZ)!==VPORTAL)bad.push('外島沒有回程門');
      let isl=0,n=0,ore=0;for(let a=-400;a<=400;a+=8)for(let b=0;b<=800;b+=8){n++;if(outerAt(OAX+a,OAZ+b)>0)isl++}const f=isl/n;if(f<.08||f>.6)bad.push('島的比例怪怪的 '+f.toFixed(2));for(const c of chunks.values())for(let i=0;i<c.data.length;i++)if(c.data[i]===VORE)ore++;if(ore<20)bad.push('星界礦太少 '+ore);
      const b=xpFind('vtow');if(!b)return bad.concat('找不到遺塔');if(b.d>1500)bad.push('遺塔太遠 '+b.d);const cx=Math.floor(b.x)>>4,cz=Math.floor(b.z)>>4,g=vtChunk(cx,cz),ch=chunks.get(K(cx,cz))||gen(cx,cz),at=(x,y,z)=>ch.data[x+z*CS+y*CSCS];if(at(7,g+15,9)!==CHEST||at(7,g+5,4)!==LADDER||at(7,g+1,11)!==AIR)bad.push('遺塔缺東西');
      for(let h=1;h<=14;h++)if(at(7,g+h,4)!==LADDER)bad.push('梯子斷在 '+h);const c=getChest(MK(cx*CS+7,g+15,cz*CS+9));if(!c.s.some(s=>s&&s.id===VSHD))bad.push('寶箱沒有星界碎片');
      if(!drops(VORE).some(d=>d[0]===VSHD)||!drops(VBLOOM).some(d=>d[0]===VFRI))bad.push('掉落物不對');armor[1]={id:VWING,n:1,d:900};P.ground=false;P.water=false;P.fly=false;P.gliding=false;P.v.y=-2;if(!startGlide()||!P.gliding)bad.push('星之翼不能滑翔');wingCD=0;if(!startGlide()||!(P.boost>0)||startGlide())bad.push('衝刺或冷卻不對');P.gliding=false;P.boost=0;armor[1]=null;
      P.p.set(OAX+.5,VTOP+1.02,OAZ+4.5);const x0=P.p.x,z0=P.p.z;if(!fruitBlink()||P.p.x===x0&&P.p.z===z0)bad.push('幽光果沒有移動');clearMobs();spawnMob('vslime',OAX+2,VTOP+2,OAZ+5);P.p.set(OAX+.5,VTOP+1.02,OAZ+.5);P.portalCD=0;tickVoidPortal(.03);if(Math.abs(P.p.z-OGZ)>6)bad.push('沒有傳回主島');return bad}),'外島')}},
  {name:'套裝效果：五套能力、二段跳、不摔傷、升級保留附魔、手機快速合成能用工具當材料',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);ST.tal={};const wear=b=>{for(let i=0;i<4;i++)armor[i]=b==null?null:{id:b+i,n:1,d:300};asetT=0;tickArmorSet(1)};
      wear(null);const bare=armorHit(10);if(aset)bad.push('沒穿也有套裝');for(const[k,b]of ASETS){wear(b);if(aset!==k)bad.push(k+' 沒有生效')}if(!achieved.has('asetall'))bad.push('收藏成就沒給');
      wear(DARMOR);asetCD=0;if(armorHit(10)!==0||armorHit(10)===0)bad.push('鑽石套裝格擋不對');wear(ARMOR);const f=armorHit(20);aset='';const g=armorHit(20);if(!(f<g))bad.push('鐵套裝沒有減傷 '+f+' / '+g);wear(ARMOR+4);P.xp=0;P.lvl=0;const q=ST.txp||0;addXP(5);if(Math.abs(P.xp-6.5)>.01)bad.push('金套裝經驗不對 '+P.xp);
      wear(SARM);P.p.set(x+.5,y+3,z+.5);P.ground=false;P.v.y=-3;P.spaceHeld=false;P.dj=0;keys.Space=true;physics(.016);if(!(P.v.y>7))bad.push('沒有二段跳 '+P.v.y);P.v.y=-3;P.spaceHeld=false;physics(.016);if(P.v.y>0)bad.push('可以一直跳');keys.Space=false;P.hp=20;P.hurtT=0;damage(9,'從高處摔落');if(P.hp!==20)bad.push('星界套裝還是會摔傷');armor[1]={id:VWING,n:1,d:900};asetT=0;tickArmorSet(1);if(aset!=='star')bad.push('星之翼不算胸甲');wear(null);damage(5,'從高處摔落');if(P.hp!==15)bad.push('沒穿時沒有摔傷');
      craftSize=3;const rc=RECIPES.find(r=>r.out===VBLADE);inv[0]={id:DTOOL+3,n:1,d:200,e:{sharp:3}};inv[1]={id:VSHD,n:2};if(qcMake(rc,1)!==1)bad.push('手機做不出星界劍');const s=inv.find(i=>i&&i.id===VBLADE);if(!s||!enchOf(s,'sharp'))bad.push('升級後附魔不見');
      inv.fill(null);const h=RECIPES.find(r=>r.out===HARV);inv[0]={id:HOE+2,n:1,d:50,e:{unb:1}};inv[1]={id:IINGOT,n:20};inv[2]={id:WIRE,n:5};if(qcMake(h,1))bad.push('把附魔的鋤頭吃掉了');inv[3]={id:HOE+2,n:1,d:50};if(qcMake(h,1)!==1||!inv[0])bad.push('用過的鋤頭不能當材料');
      craftSize=3;cgrid.fill(null);cgrid[1]={id:VSHD,n:1};cgrid[3]={id:VSHD,n:1};cgrid[4]={id:DARMOR,n:1,d:9,e:{prot:2}};cgrid[5]={id:VSHD,n:1};const r=matchRecipe();if(!r||r.out!==SARM||enchOf(outStack(r),'prot')!==2)bad.push('工作台升級不對');cgrid.fill(null);return bad}),'套裝')}},
  {name:'洞穴生態：四種洞穴、深淵大廳、噪音引出回聲獸、安靜會離開、回聲號角',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const at=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();ST.xf={};const b=xpFind('echo');if(!b)return null;P.p.set(b.x-1.5,14,b.z+2.5);P.v.set(0,0,0);P.fallY=null;P.spawn=[P.p.x,14,P.p.z];ready=false;tkey='';return[b.x,b.z]});if(!at)throw new Error('找不到回響深淵');await pg.until('ready&&pending===0','深淵載入',30000);
    none(await pg.eval(([bx,bz])=>{const bad=[],n={};for(let a=0;a<80;a++)for(let b=0;b<80;b++){const k=caveBio(a*4,b*4)||'無';n[k]=(n[k]||0)+1}for(const k in CBN)if(!(n[k]>300))bad.push(CBN[k]+' 太少 '+n[k]);
      const cx=Math.floor(bx)>>4,cz=Math.floor(bz)>>4,X=cx*16,Z=cz*16;if(getBlock(X+7,13,Z+7)!==CHEST)bad.push('大廳沒有寶箱');const c=getChest(MK(X+7,13,Z+7));if(!c.s.some(s=>s&&s.id===ESHARD))bad.push('寶箱沒有回聲碎片');
      P.p.set(X+6.5,13.02,Z+10.5);P.ground=true;P.hp=20;diff=2;if(caveHere()!=='echo')bad.push('不在深淵 '+caveHere());nzM=ST.mined;nzP=ST.placed;noise=0;tickNoise(.1);
      P.v.set(3,0,0);P.sprint=false;keys.ShiftLeft=true;for(let i=0;i<40;i++)tickNoise(.1);if(noise>0)bad.push('蹲著也有噪音 '+noise);keys.ShiftLeft=false;for(let i=0;i<30;i++)tickNoise(.1);if(!(noise>10&&noise<20))bad.push('走路噪音不對 '+noise);const el=$('#noise');if(!el||el.hidden)bad.push('沒有顯示噪音');
      P.v.set(0,0,0);for(let i=0;i<11;i++){ST.mined++;tickNoise(.02)}if(!ebeast)bad.push('噪音滿了沒有出現回聲獸 '+noise);else{const m=ebeast;P.p.set(m.p.x+9,13,m.p.z);for(let i=0;i<120&&ebeast;i++)tickNoise(.1);if(ebeast||mobs.includes(m))bad.push('安靜之後牠沒有離開')}
      P.p.set(X+6.5,13.02,Z+10.5);if(!spawnEcho())bad.push('叫不出回聲獸');else{hurtMob(ebeast,999,P.p);tickNoise(.1);if(ebeast||!achieved.has('ebeast'))bad.push('打倒沒有記錄')}clearMobs();
      const[x,y,z]=T.pad();inv.fill(null);slot=0;inv[0]={id:EHORN,n:1,d:160};P.yaw=0;P.pitch=0;camera.position.set(x+.5,y+1.6,z+.5);camera.rotation.set(0,0,0);camera.updateMatrixWorld();for(let i=0;i<3;i++)spawnMob('zombie',x+.5,y,z-2-i*1.5);ehCD=0;useEchoHorn();if(mobs.filter(m=>m.hp<20).length!==3||inv[0].d!==159||!achieved.has('ehorn'))bad.push('號角沒有打中三隻');const h=mobs[0].hp;useEchoHorn();if(mobs[0].hp!==h)bad.push('號角沒有冷卻');return bad},at),'洞穴')}},
  {name:'海溝、潛水艇、海怪：海床夠深、舊建築不動、下潛上浮、魚雷、打倒海怪、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const at=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();ST.xf={};diff=2;const b=xpFind('krak');if(!b)return null;P.p.set(b.x,SEA+2,b.z+26);P.v.set(0,0,0);P.fly=true;P.fallY=null;ready=false;tkey='';return[b.x,b.z]});if(!at)throw new Error('找不到海怪巢穴');await pg.until('ready&&pending===0','海溝載入',30000);
    none(await pg.eval(([bx,bz])=>{const bad=[],cx=bx>>4,cz=bz>>4,h=column(bx,bz).h;if(SEA-h<16)bad.push('巢穴不夠深 '+(SEA-h));if(getBlock(cx*16+7,h+1,cz*16+8)!==CHEST)bad.push('沒有寶箱');
      seaMark([cx+','+cz]);const o=column(bx,bz).h;if(!(o>h+4))bad.push('舊建築附近的海床還是陷下去 '+o);seaMark(0);if(column(bx,bz).h!==h)bad.push('名單清掉後沒有恢復');const q=ST.sea0;seaLoad({walk:1},['0,0']);if(!ST.sea0||!seaKeep.size)bad.push('舊存檔沒有建立名單');ST.sea0=0;seaLoad({sea0:0},['0,0']);if(seaKeep.size)bad.push('新存檔不該有名單');ST.sea0=q;
      P.fly=false;const c=spawnSub(bx,SEA-.2,bz+12,0);mountCart(c);if(!inSub())return bad.concat('坐不進去');P.yaw=0;P.pitch=0;keys.KeyC=true;for(let i=0;i<150;i++)tickSub(c,.03);keys.KeyC=false;const y1=c.pos.y;if(y1>SEA-6)bad.push('潛不下去 '+y1);for(let i=0;i<60;i++)tickSub(c,.03);if(Math.abs(c.pos.y-y1)>1.5)bad.push('沒有懸停 '+(c.pos.y-y1));
      P.air=3;P.eyeWater=true;P.hp=20;if(armorHit(10)>=10)bad.push('艇內沒有減傷');sonarScan();if(!sonar||sonar.n!=='海怪巢穴')bad.push('聲納沒找到巢穴');tickSubHud(3);if($('#subhud').hidden)bad.push('沒有儀表');
      if(!kraken)wakeKraken(cx,cz);const m=kraken;c.pos.set(bx,m.p.y,bz+7);tickSub(c,.01);P.yaw=0;P.pitch=0;camera.position.set(P.p.x,m.p.y+1.4,P.p.z);camera.rotation.set(0,0,0);camera.updateMatrixWorld();torpT=0;const hp=m.hp;useAction();if(torps.length!==1)bad.push('魚雷沒有發射');for(let i=0;i<60;i++)tickTorps(.03);if(!(m.hp<hp))bad.push('魚雷沒打中');
      P.hurtT=0;P.hp=20;c.pos.set(m.p.x,m.p.y,m.p.z+3);tickSub(c,.01);krAtk=0;krDash=0;for(let i=0;i<40;i++){P.hurtT=0;tickKraken(.03)}if(!(P.hp<20))bad.push('觸手沒有打中');
      P.hp=20;hurtMob(m,9999,P.p);tickKraken(.1);if(kraken||!achieved.has('kraken')||(ST.kr||{})[cx+','+cz]==null)bad.push('打倒沒有記錄');if(!$('#bossbar').hidden)bad.push('血條沒收起來');
      keys.Space=true;for(let i=0;i<400&&inSub();i++)tickSub(c,.03);if(!inSub())bad.push('按住上浮會直接被趕出去');keys.Space=false;tickSub(c,.03);keys.Space=true;tickSub(c,.03);keys.Space=false;if(inSub())bad.push('浮到水面離不開 '+c.pos.y);
      inv.fill(null);inv[0]={id:KHEART,n:1};slot=0;useHeart();if(!ST.kheart||inv[0])bad.push('海怪之心沒作用');P.hp=20;P.p.set(P.spawn[0],P.spawn[1],P.spawn[2]);dirtySave=true;save(true);return bad},at),'海溝');
    await pg.load();await pg.play();none(await pg.eval(()=>{const bad=[];if(!boats.some(b=>b.sub))bad.push('潛水艇沒存到');if(!ST.kheart||seaKeep.size)bad.push('讀檔後狀態不對');return bad}),'海溝讀檔')}},
  {name:'自己的村莊：成立、床位、邀請、糧食、每日生產、升級、搬家、居民遇害、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn;const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);ST.town=0;ST.days=4;const X=x+2,Z=z;setBlock(X,y,Z,TOWNB);useTown({x:X,y,z:Z,b:TOWNB});const t=town();if(!t||ui!=='town')return['村莊沒有成立 '+ui];
      if($('#townlist').querySelector('[data-ti]'))bad.push('沒有床也能邀請');setBlock(x-1,y,z,BED);setBlock(x-2,y,z,BED);vlBeds=townBeds(t);if(vlBeds.length)bad.push('沒屋頂的床也算');setBlock(x-1,y+3,z,PLANKS);setBlock(x-2,y+3,z,PLANKS);vlBeds=townBeds(t);if(vlBeds.length!==2)bad.push('床數不對 '+vlBeds.length);
      inv[0]={id:EMERALD,n:64};inv[1]={id:BREAD,n:4};renderTown();$('#townlist [data-ti=farmer]').click();$('#townlist [data-ti=smith]').click();if(t.r.length!==2||countItem(EMERALD)!==58)bad.push('邀請不對 '+t.r.length);if(mobs.filter(m=>m.tk).length!==2)bad.push('村民沒出現');townInvite('fisher');if(t.r.length!==2)bad.push('超過床位也能邀請');
      $('#townlist [data-tf]').click();if(t.f!==20||countItem(BREAD))bad.push('糧食不對 '+t.f);ST.days=5;vlT=0;tickTown(1);if(t.s[IINGOT]!==3||t.s[WHEATI]!==6||t.f!==20)bad.push('每日生產不對 '+JSON.stringify([t.s,t.f]));
      renderTown();$('#townlist [data-tk]').click();if(countItem(IINGOT)!==3||Object.keys(t.s).length)bad.push('領取不對');t.f=0;ST.days=6;vlT=0;tickTown(1);if(Object.keys(t.s).length)bad.push('沒糧食也工作');
      townUp();if(t.l!==1)bad.push('沒材料也升級');for(let l=1;l<4;l++){inv.fill(null);VLLV[l+1].need.forEach(([i,n],j)=>inv[j]={id:i,n});townUp()}if(t.l!==4||!achieved.has('town4')||!mobs.some(m=>m.type==='irong'))bad.push('升級不對 '+t.l);
      const zb=spawnMob;let made=0;const m0=mobs.length;P.p.set(X+.5,y,Z+2.5);time=.75;for(let i=0;i<60;i++)trySpawn();if(mobs.slice(m0).some(m=>m.D.hostile&&Math.hypot(m.p.x-t.x,m.p.z-t.z)<30))bad.push('升級後怪物還是出現');time=.25;
      const v=mobs.find(m=>m.tk);hurtMob(v,999,null);if(t.r.length!==1)bad.push('居民遇害沒有移除');setBlock(X,y,Z,AIR);vlT=0;tickTown(1);if(!t.off||mobs.some(m=>m.tk))bad.push('挖走後居民還在');setBlock(X,y,Z-1,TOWNB);useTown({x:X,y,z:Z-1,b:TOWNB});if(t.off||t.z!==Z-1||t.r.length!==1||t.l!==4)bad.push('搬家不對');
      const b=$('#townlist .bye');b.click();if(t.r.length!==1)bad.push('按一次就送走');b.click();if(t.r.length)bad.push('送不走');setUI(null);t.r.push(['scholar',99]);dirtySave=true;save(true);return bad}),'村莊');
    await pg.load();await pg.play();none(await pg.eval(()=>ST.town&&ST.town.l===4&&ST.town.r.length===1?[]:['讀檔後村莊不見 '+JSON.stringify(ST.town)]),'村莊讀檔')}},
  {name:'新版提醒：有新版才出現，只出現一次，沒有版本號的頁面不檢查',mobile:true,async run(pg){await pg.size(390,664);await pg.load();
    none(await pg.eval(async()=>{const bad=[],f=fetch;document.querySelectorAll('meta[name=ver]').forEach(m=>m.remove());let n=0,v=700;fetch=async()=>{n++;return{ok:true,json:async()=>({v})}};if(await checkVer()||n)bad.push('沒有版本號也去檢查');
      const m=document.createElement('meta');m.name='ver';m.content='700';document.head.appendChild(m);if(await checkVer()||$('#updbar'))bad.push('版本一樣卻提醒');v=701;if(!await checkVer()||!$('#updbar'))bad.push('有新版沒提醒');await checkVer();if(document.querySelectorAll('#updbar').length!==1)bad.push('重複出現');
      fetch=async()=>{throw new Error('離線')};if(await checkVer())bad.push('離線時誤判');fetch=f;return bad}),'新版提醒')}},
  {name:'新武器：長槍距離與穿刺、匕首背刺與速度、戰鎚範圍、十字弩穿透、合成不衝突',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();const[x,y,z]=T.pad(),bad=[];ST.tal={};diff=2;const face=()=>{P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.ground=true;P.yaw=0;P.pitch=0;camera.position.set(x+.5,y+1.3,z+.5);camera.rotation.set(0,0,0);camera.updateMatrixWorld()},hold=(id,d=200)=>{inv.fill(null);slot=0;inv[0]={id,n:1,d}},Z=(dx,dz,yaw=0)=>{const m=spawnMob('zombie',x+.5+dx,y,z+.5+dz);m.hp=100;m.yaw=yaw;return m};
      const seen=new Map();for(const r of RECIPES){const k=r.pat.join('/')+JSON.stringify(Object.entries(r.key).sort());const g=r.pat.map(w=>[...w].map(c=>c===' '?0:r.key[c]).join(',')).join('/');if(seen.has(g)&&seen.get(g)!==r.out)bad.push('配方相同 '+iname(seen.get(g))+' 和 '+iname(r.out));seen.set(g,r.out)}
      clearMobs();face();hold(SPEAR);let a=Z(0,-5),b=Z(0,-6.4);if(!mobRay(hitReach()))bad.push('長槍打不到五格');hold(ISWORD);if(mobRay(hitReach()))bad.push('劍也打得到五格');hold(SPEAR);attackMob(a);if(!(a.hp<100&&b.hp<100))bad.push('長槍沒有刺穿 '+a.hp+' '+b.hp);if(inv[0].d>=200)bad.push('長槍沒有耗損');
      clearMobs();hold(DAGGER);a=Z(0,-2,0);attackMob(a);const f=100-a.hp;if(attackCool>.25)bad.push('匕首太慢');clearMobs();b=Z(0,-2,Math.PI);attackMob(b);const k=100-b.hp;if(!(k>f*2.6&&k<f*3.4))bad.push('背刺倍率不對 '+f+' '+k);
      clearMobs();hold(HAMMER);const L=[Z(0,-2),Z(1.4,-2),Z(-1.4,-2),Z(0,-3.6),Z(6,-2)];const cow=spawnMob('cow',x+1.5,y,z-1);const ch=cow.hp;attackMob(L[0]);if(L.slice(0,4).some(m=>m.hp>=100)||L[4].hp<100||cow.hp!==ch)bad.push('戰鎚範圍不對 '+L.map(m=>m.hp));if(attackCool<1)bad.push('戰鎚太快');
      clearMobs();hold(XBOW,320);inv[1]={id:ARROW,n:5};face();const Q=[Z(0,-4),Z(0,-7),Z(0,-10),Z(0,-13)];bowCool=0;fireXbow();fireXbow();if(inv[1].n!==4)bad.push('上弦前可以連射 '+inv[1].n);for(let i=0;i<60;i++)tickArrows(.016);if(Q.map(m=>m.hp<100?1:0).join('')!=='1110')bad.push('穿透數不對 '+Q.map(m=>m.hp));
      if(enchKind(XBOW)!=='bow'||enchKind(DAGGER)!=='sword'||repairMat(SPEAR+1)!==DIAMOND||repairMat(HAMMER)!==IINGOT)bad.push('附魔或修理類別不對');for(const q of['backstab','skewer','hammer3','pierce'])if(!achieved.has(q))bad.push('成就沒給 '+q);return bad}),'新武器')}},
  {name:'村莊事件：市集、心願、慶典、旅人、強盜來襲與損失、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const[x,y,z]=T.pad(),bad=[],b=q=>$('#townlist '+q);clearMobs();inv.fill(null);ST.days=4;diff=2;const X=x+2,Z=z;setBlock(X,y,Z,TOWNB);ST.town=0;useTown({x:X,y,z:Z,b:TOWNB});const t=town();for(const i of[1,2,3]){setBlock(x-i,y,z,BED);setBlock(x-i,y+3,z,PLANKS)}vlBeds=townBeds(t);vlBedT=99;t.l=2;t.r=[['farmer',1],['smith',2]];t.n=3;t.f=100;townSpawn(t,'farmer',1);townSpawn(t,'smith',2);
      for(const g of TEVGOODS)if(!IT[g[0]]&&!(g[0]<256)||iname(g[0])==='未知物品')bad.push('市集貨品不對 '+g);for(const g of TEVWISH)if(iname(g[0])==='未知物品')bad.push('心願物品不對 '+g);
      tevMake(t,'mkt');inv[0]={id:EMERALD,n:30};setUI('town');const g=t.e.o[0],c0=countItem(g[0]);b('[data-tb="0"]').click();if(countItem(g[0])!==c0+g[1]||countItem(EMERALD)!==30-g[2]||b('[data-tb="0"]'))bad.push('市集買賣不對');if(ST.tev!==1)bad.push('事件沒計數');
      tevMake(t,'wish');inv.fill(null);renderTown();if(!b('[data-te]').disabled)bad.push('沒東西也能交');inv[0]={id:t.e.q[0],n:t.e.q[1]};renderTown();b('[data-te]').click();if(countItem(EMERALD)!==5||countItem(t.e.q[0])||!t.e.ok||b('[data-te]'))bad.push('心願不對');
      tevMake(t,'guest');renderTown();b('[data-te]').click();if(t.r.length!==3||t.r[2][0]==='farmer'||t.r[2][0]==='smith')bad.push('旅人沒住下來 '+JSON.stringify(t.r));tevMake(t,'guest');renderTown();if(!b('[data-te]').disabled)bad.push('沒床也能收旅人');
      t.f=39;tevMake(t,'fest');renderTown();if(!b('[data-te]').disabled)bad.push('糧食不夠也能辦');t.f=60;renderTown();b('[data-te]').click();if(t.f!==20||!(P.fx.strong>200)||ui||!(tevFest>0))bad.push('慶典不對 '+t.f);
      t.s={[IINGOT]:10,[PAPER]:1};tevMake(t,'raid');ST.days=5;t.f=0;vlT=0;tickTown(1);if(t.s[IINGOT]!==7||t.s[PAPER]!==1)bad.push('強盜偷的數量不對 '+JSON.stringify(t.s));if(t.e.d!==5)bad.push('新的一天沒換事件');
      tevMake(t,'raid');setUI('town');b('[data-te]').click();if(!raid||!raid.c.own||ui)return[...bad,'保衛戰沒開始'];const m=mobs.find(m=>m.tk===2);hurtMob(m,999);if(t.r.length!==3)bad.push('守村時居民會永久消失');
      raid.wave=2;raid.wait=0;raid.list=[];tickRaid(.1);if(raid||!t.e.ok||!achieved.has('tevraid'))bad.push('守村沒算完成');
      ST.town.e.d=t.d;setUI(null);const R=[0,0];for(let i=0;i<400;i++){t.d=100+i;t.e={k:'',d:0};tevDay(t);t.e.k?R[0]++:R[1]++}if(R[0]<250||R[0]>345)bad.push('事件機率不對 '+R);t.d=ST.days;tevMake(t,'mkt');P.hp=20;P.p.set(P.spawn[0],P.spawn[1],P.spawn[2]);dirtySave=true;save(true);return bad}),'村莊事件');
    await pg.load();await pg.play();none(await pg.eval(()=>{const e=tevNow();return e&&e.k==='mkt'&&e.o.length===3?[]:['讀檔後事件不見 '+JSON.stringify(ST.town.e)]}),'村莊事件讀檔')}},
  {name:'競速挑戰：步行、划船、滑翔、騎馬各開得出賽道，計時、獎牌、取消、換移動方式',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);inv[0]={id:RFLAG,n:1};slot=0;ST.race=0;ST.days=3;const flat=(b,yy)=>{batch(()=>{for(let a=-60;a<=60;a+=1)for(let c=-60;c<=60;c++)if(loadedAt(x+a,z+c))setBlock(x+a,yy,z+c,b)})};
      const run=(k,sp)=>{let g=0;while(race&&g++<4000){const c=race.L[race.i],o=P.riding&&P.riding.pos?P.riding.pos:P.riding?P.riding.p:P.p,dx=c[0]-o.x,dz=c[2]-o.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,sp*.05);o.x+=dx/l*s;o.z+=dz/l*s;P.p.x=o.x;P.p.z=o.z;P.p.y=c[1]+(k==='glide'?-.9:0);if(k==='glide'){P.gliding=true;P.ground=false}tickRace(.05)}if(race){bad.push(k+' 跑不完');rcStop()}P.gliding=false};
      flat(STONE,y-1);P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.ground=true;P.yaw=0;useAction();if(!race||race.k!=='foot')return['步行賽沒開始 '+(race&&race.k)];tickCompass();if($('#compass').hidden||!/起點/.test($('#compass').textContent))bad.push('沒有方向提示');if(!RCH[0].visible)bad.push('看不到圈');
      const L0=race;run('foot',6);const f=ST.race.foot;if(!f||f.m!==3||countItem(DIAMOND)!==1||countItem(EMERALD)!==13||!achieved.has('racegold'))bad.push('步行金牌不對 '+JSON.stringify([f,countItem(EMERALD)]));if(L0.i<5)bad.push('賽道太短 '+L0.i);if(RCH.some(h=>h.visible))bad.push('結束後圈還在');
      P.p.set(x+.5,y,z+.5);useAction();run('foot',3);if(ST.race.foot.m!==3||ST.race.foot.b<4.7||countItem(EMERALD)!==13)bad.push('慢的成績蓋掉紀錄或重複給獎');P.p.set(x+.5,y,z+.5);useAction();useAction();if(race)bad.push('不能取消');
      const h=spawnMob('horse',x+.5,y,z+.5);h.owned=true;mountHorse(h);useAction();if(!race||race.k!=='horse')bad.push('騎馬賽沒開始');else{dismount();for(let i=0;i<60;i++)tickRace(.05);if(race)bad.push('下馬後沒有結束')}clearMobs();
      armor[1]={id:GLIDER,n:1,d:100};batch(()=>{for(let a=-60;a<=60;a++)for(let c=-60;c<=60;c++)if(loadedAt(x+a,z+c))setBlock(x+a,y-1,z+c,AIR)});setBlock(x,y-1,z,STONE);P.p.set(x+.5,y,z+.5);P.ground=true;const dr=rcDrop();if(dr>26){useAction();if(!race||race.k!=='glide')bad.push('滑翔賽沒開始 '+dr);else{run('glide',12);if(!ST.race.glide||ST.race.glide.m!==3)bad.push('滑翔成績不對 '+JSON.stringify(ST.race))}}else bad.push('落差不夠 '+dr);armor[1]=null;
      flat(STONE,y-3);flat(WATER,y-2);flat(AIR,y-1);const b=spawnBoat(x+.5,y-1.1,z+.5);P.riding=b;P.p.set(x+.5,y-1.3,z+.5);useAction();if(!race||race.k!=='boat')bad.push('划船賽沒開始 '+rcKind());else{run('boat',5);if(!ST.race.boat||ST.race.boat.m!==2)bad.push('划船成績不對 '+JSON.stringify(ST.race.boat))}removeBoat(b);return bad}),'競速')}},
  {name:'第三人稱與外觀：準心不偏、不影響判定、牆邊收近、盔甲與手持、外觀存得住',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);slot=0;P.p.set(x+.5,y,z+.5);P.yaw=.3;P.pitch=-.2;P.v.set(0,0,0);const eye=()=>{camera.position.set(P.p.x,P.p.y+1.62,P.p.z);camera.rotation.set(P.pitch,P.yaw,0);camera.updateMatrixWorld()};eye();
      setCam(1);const p0=camera.position.clone(),q0=camera.quaternion.clone();let d=0,off=9;const m=spawnMob('zombie',x+.5-Math.sin(.3)*4,y,z+.5-Math.cos(.3)*4);P.pitch=-.15;eye();p0.copy(camera.position);q0.copy(camera.quaternion);const hit=ray(9);
      withCam(on=>{if(!on)bad.push('沒有切到背後');d=camera.position.distanceTo(p0);const t=hit?hit.t:12,v=new THREE.Vector3();v.copy(p0).addScaledVector(new THREE.Vector3(0,0,-1).applyQuaternion(q0),Math.max(1.5,t)).project(camera);off=Math.hypot(v.x,v.y)});if(!(d>2.5&&d<5.6))bad.push('距離不對 '+d);if(off>.01)bad.push('準心偏了 '+off);if(!camera.position.equals(p0)||!camera.quaternion.equals(q0))bad.push('鏡頭沒有還原');
      renderFrame();if(!av||!av.root.visible||!camera.position.equals(p0))bad.push('角色沒畫出來');removeMob(m);
      armor[0]={id:DARMOR,n:1,d:9};armor[1]={id:GLIDER,n:1,d:9};inv[0]={id:ISWORD,n:1};renderFrame();if(!av.A[0][0].visible||av.A[1][0].visible||!av.wing[0].visible||!av.obj)bad.push('盔甲、滑翔翼或手持物沒顯示');armor.fill(null);inv.fill(null);renderFrame();if(av.A[0][0].visible||av.wing[0].visible||av.obj)bad.push('脫掉後還在');
      for(let k=0;k<3;k++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(Math.max(Math.abs(a),Math.abs(c))===1)setBlock(x+a,y+k,z+c,STONE);eye();withCam(on=>{if(on)bad.push('貼牆時鏡頭會穿牆')});for(let k=0;k<3;k++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)setBlock(x+a,y+k,z+c,AIR);
      setCam(2);renderFrame();if(!document.body.classList.contains('camfront'))bad.push('正面視角沒藏準心');setUI('look');$('#lklist [data-lk=t4]').click();if(look.t!==4||$('#lklist [data-lk=t4]').getAttribute('aria-pressed')!=='true')bad.push('外觀沒換');setUI(null);return bad}),'第三人稱');
    await pg.load();await pg.play();none(await pg.eval(()=>{const bad=[];if(camV!==2||look.t!==4||$('#camv').value!=='2')bad.push('設定沒存 '+camV+' '+look.t);setCam(0);renderFrame();if(av&&av.root.visible)bad.push('第一人稱還看得到自己');return bad}),'第三人稱讀檔')}},
  {name:'展示台：每樣都存在、捐出扣一個、湊滿有能力和獎勵、不重複捐、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);slot=0;ST.mus=0;ST.tal={};const seen=new Set();for(const[k,n,t,L]of MUSET)for(const i of L){if(!iname(i)||iname(i)==='未知物品'||seen.has(i))bad.push(n+' 展品不對 '+i);seen.add(i)}
      setBlock(x+1,y,z,MUSEB);const b0=breakTime(STONE),m0=maxMana(),r0=reach();inv[0]={id:COALI,n:5};useMuseum();if(ui!=='mus')return['沒打開面板 '+ui];const B=q=>$('#muslist '+q);B('[data-mu=mine]').click();if(countItem(COALI)!==4||!ST.mus[COALI]||ST.mus.n!==1)bad.push('捐出不對 '+JSON.stringify(ST.mus));if(!B('[data-mu=mine]').disabled)bad.push('同一樣可以重複捐');if(mus('mine'))bad.push('沒湊滿就有能力');
      const fill=k=>{inv.fill(null);MUSET.find(s=>s[0]===k)[3].forEach((i,j)=>inv[j]={id:i,n:1});musGive(k);if(!mus(k))bad.push(k+' 沒湊滿')};fill('mine');if(countItem(EMERALD)!==6)bad.push('獎勵不對 '+countItem(EMERALD));if(!(breakTime(STONE)<b0*.97))bad.push('挖掘沒變快');for(const[k]of MUSET)if(k!=='mine')fill(k);
      if(maxMana()!==m0+2||reach()!==r0+.5)bad.push('魔力或距離不對');P.food=5;P.sat=0;inv.fill(null);inv[0]={id:BREAD,n:1};eat(inv[0]);if(P.food!==5+IT[BREAD].food+1)bad.push('吃東西沒加成 '+P.food);const z1=spawnMob('zombie',x,y,z);z1.hp=100;hurtMob(z1,20,P.p);if(Math.abs(z1.hp-79)>.01)bad.push('傷害加成不對 '+z1.hp);clearMobs();
      if(!achieved.has('musall'))bad.push('全滿沒有成就');if($('#muslist').querySelector('button')&&(renderMus(),$('#muslist').querySelector('button')))bad.push('捐完還有按鈕');setUI(null);P.hp=20;P.p.set(P.spawn[0],P.spawn[1],P.spawn[2]);dirtySave=true;save(true);return bad}),'展示台');
    await pg.load();await pg.play();none(await pg.eval(()=>MUSET.every(s=>mus(s[0]))?[]:['讀檔後能力不見 '+JSON.stringify(ST.mus)]),'展示台讀檔')}},
  {name:'沙漠地宮：找得到、每座都走得通、寶箱、飛箭機關、法老王預警與召喚、面具、離開與讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const at=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();const L=[];for(let r=0;r<60&&L.length<12;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r){const m=mazeAt(a,b);if(m)L.push(m)}if(L.length<6)return'只找到 '+L.length+' 座';
      for(const m of L){const seen=new Set(['22,2']),q=[[22,2]];while(q.length){const[u,w]=q.pop();for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(u+i)+','+(w+j);if(!seen.has(k)&&!mzWall(m,u+i,w+j)){seen.add(k);q.push([u+i,w+j])}}}for(let a=0;a<MZN;a++)for(let b=0;b<MZN;b++)if(!seen.has((a*4+2)+','+(b*4+2)))return'走不到 '+m.key+' '+a+','+b}
      const m=L[0];P.p.set(m.X+22.5,MZY+1.05,m.Z+6.5);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';return[m.X,m.Z]});if(typeof at==='string')throw new Error(at);await pg.until('ready&&pending===0','地宮載入',40000);
    none(await pg.eval(([X,Z])=>{const bad=[],m=mazeIn();if(!m||m.X!==X)return['不在地宮裡 '+P.p.toArray()];inv.fill(null);diff=2;P.hp=20;const g=column(X+22,Z+2).h;for(let y=MZY+1;y<=g;y++)if(getBlock(X+22,y,Z+2)!==LADDER){bad.push('梯子斷在 '+y);break}if(getBlock(X+22,g+1,Z+2)!==AIR||getBlock(X+22,g+2,Z+2)!==AIR)bad.push('亭子被擋住');
      let ch=0,pl=null;for(let u=1;u<MZW;u++)for(let w=1;w<MZW;w++){const b=getBlock(X+u,MZY+1,Z+w);if(b===CHEST)ch++;if(b===PLATE)pl=[X+u,Z+w];if(b===WATER||b===LAVA)bad.push('地宮進水')}if(ch<5)bad.push('寶箱太少 '+ch);const ck=[...mzKeys][0];if(ck===undefined||!getChest(ck).s)bad.push('寶箱沒有內容');
      if(!pl)bad.push('沒有機關');else{P.p.set(pl[0]+.5,MZY+1.02,pl[1]+.5);clearArrows();mzTrap();if(arrows.length!==3)bad.push('機關沒射箭 '+arrows.length);mzTrap();if(arrows.length!==3)bad.push('機關連發');P.hp=20;P.hurtT=0;for(let i=0;i<60&&P.hp===20;i++)tickArrows(.03);if(P.hp===20)bad.push('飛箭打不到人')}clearArrows();
      P.hp=20;P.p.set(X+6.5,MZY+1.05,Z+6.5);mzT=0;for(let i=0;i<12;i++){mzT=0;tickMaze(.1)}if(!mobs.some(q=>q.type==='mummy'))bad.push('沒有木乃伊');const z=spawnMob('zombie',X+6.5,MZY+1.05,Z+9);mzT=0;tickMaze(.1);if(mobs.includes(z))bad.push('一般怪物沒被換掉');clearMobs();
      P.p.set(X+22.5,MZY+1.05,Z+27);mzT=0;tickMaze(.1);if(!pharaoh)return[...bad,'法老王沒醒'];mzSkill=0;tickMaze(.05);if(!mzCast)bad.push('沒有預警');P.hurtT=0;P.hp=20;for(let i=0;i<40&&mzCast;i++)tickMaze(.05);const h1=P.hp;if(h1>=20)bad.push('站在圈裡沒受傷');P.hp=20;P.hurtT=0;mzSkill=0;tickMaze(.05);P.p.x+=4;for(let i=0;i<40&&mzCast;i++)tickMaze(.05);if(P.hp<20)bad.push('躲開還是受傷');
      pharaoh.hp=pharaoh.D.hp*.5;tickMaze(.05);const c1=mobs.filter(q=>q.type==='mummy').length;if(c1<1)bad.push('沒有召喚');P.p.set(X+22.5,60,Z+22.5);for(let i=0;i<40;i++)tickMaze(.1);if(pharaoh||!$('#bossbar').hidden)bad.push('離開後法老王還在');
      P.p.set(X+22.5,MZY+1.05,Z+27);mzT=0;tickMaze(.1);if(!pharaoh)return[...bad,'第二次沒醒'];hurtMob(pharaoh,9999,P.p);tickMaze(.05);if(!achieved.has('pharaoh')||ST.mz[m.key]==null||!ents.some(e=>e.id===PMASK))bad.push('打倒後沒記錄或沒掉面具');mzT=0;tickMaze(.1);if(pharaoh)bad.push('馬上又醒來');ST.days+=3;mzT=0;tickMaze(.1);if(!pharaoh)bad.push('三天後沒回來');clearMobs();pharaoh=null;$('#bossbar').hidden=true;
      armor[0]={id:PMASK,n:1,d:300};P.fx.night=0;tickMaze(.1);if(!(P.fx.night>10))bad.push('面具沒有夜視');P.ground=true;P.p.y=MZY+1.001;if(!mzSand())bad.push('面具在砂岩上沒加速');armor[0]=null;ST.maz0=[(m.cx)+','+m.cz];mazeMark(ST.maz0);if(mazeAt(...m.key.split(',').map(Number)))bad.push('動過的地方還是長出地宮');mazeMark(0);ST.maz0=0;return bad},at),'地宮')}},
  {name:'手機第三人稱：點畫面上的箱子和怪物會準，村莊之心和展示台可以直接點',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};smartTouch=true;const[x,y,z]=T.pad(),bad=[];clearMobs();inv.fill(null);slot=0;diff=2;P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.yaw=0;P.pitch=-.25;const eye=()=>{camera.position.set(P.p.x,P.p.y+1.62,P.p.z);camera.rotation.set(P.pitch,P.yaw,0);camera.updateMatrixWorld()};
      const at=(a,b,c)=>withCam(()=>{const v=new THREE.Vector3(a,b,c).project(camera),r=canvas.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height,v.z]});
      for(const v of[0,1]){setCam(v,true);for(const[b,want]of[[CHEST,'inv'],[MUSEB,'mus']]){setBlock(x+1,y,z-2,b);eye();const q=at(x+1.5,y+.5,z-1.5);tapAt(q[0],q[1]);if(ui!==want)bad.push('視角 '+v+' 點'+iname(b)+'沒反應 '+ui);setUI(null)}setBlock(x+1,y,z-2,AIR);
        const m=spawnMob('zombie',x-.6,y,z-1.8);m.hp=20;attackCool=0;eye();const q=at(m.p.x,m.p.y+1.1,m.p.z);tapAt(q[0],q[1]);if(m.hp>=20)bad.push('視角 '+v+' 點怪物沒打到');clearMobs()}
      setCam(0,true);inv[0]={id:SPEAR,n:1,d:99};const m=spawnMob('zombie',x+.9,y,z-4.6);m.hp=50;attackCool=0;eye();const q=at(m.p.x,m.p.y+1.1,m.p.z);tapAt(q[0],q[1]);if(m.hp>=50)bad.push('長槍點遠處的怪物沒打到');clearMobs();return bad}),'第三人稱點選')}},
  {name:'自己畫掛畫：畫線、填滿、取色、復原、作品集、拆掉重掛、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();inv.fill(null);slot=0;ST.art=0;for(let a=0;a<2;a++)setBlock(x+a,y+1,z-2,STONE);globalThis.D=addDecor({type:'painting',x,y:y+1,z:z-1,nx:0,nz:1,w:1,seed:4,ax:x,ay:y+1,az:z-2});mountCart(D)});await pg.until("ui==='paint'",'打開畫畫');await pg.sleep(150);
    const r=await pg.eval(()=>{const r=$('#pntcv').getBoundingClientRect(),b=6;return[r.left+b,r.top+b,r.width-2*b]}),at=(X,Y)=>[r[0]+r[2]*(X+.5)/16,r[1]+r[2]*(Y+.5)/16];
    await pg.eval(()=>{pntC=0;pntPush();pntFill(0,0);pntA.fill(0);pntC=10;renderPaint()});await pg.touch('Start',at(2,3));await pg.touch('Move',at(12,3));await pg.touch('End');
    none(await pg.eval(()=>{const bad=[],n=pntA.filter(v=>v===10).length;if(n<9||n>13||pntA[7+3*16]!==10)bad.push('線畫得不對 '+n);const ev=(X,Y)=>{const q=$('#pntcv').getBoundingClientRect();$('#pntcv').dispatchEvent(new PointerEvent('pointerdown',{clientX:q.left+(X+.5)*q.width/16,clientY:q.top+(Y+.5)*q.height/16,pointerId:9,bubbles:true}))};
      $('[data-pc="22"]').click();$('[data-pt=fill]').click();ev(8,12);if(pntA[8+12*16]!==22||pntA[7+3*16]!==10)bad.push('填滿不對');$('[data-pt=pick]').click();ev(7,3);if(pntC!==10||pntT!=='pen')bad.push('取色不對 '+pntC);$('#pntundo').click();if(pntA[8+12*16]!==0)bad.push('復原不對');
      const t=pntStr(pntA);$('#pntclose').click();if(ui||D.text!==t||ST.art.length!==1||!achieved.has('artist'))bad.push('沒存好 '+[ui,ST.art&&ST.art.length]);removeDecor(D,true);const x=D.x,y=D.y,z=D.z,E=addDecor({type:'painting',x,y,z,nx:0,nz:1,w:1,seed:7,ax:x,ay:y,az:z-1});openPaint(E);const b=$('#pntart button');if(!b)return[...bad,'作品集是空的'];b.click();setUI(null);if(E.text!==t||ST.art.length!==1)bad.push('作品集拿不出來');openPaint(E);setUI(null);if(ST.art.length!==1)bad.push('沒改也存');dirtySave=true;save(true);globalThis.t0=t;return bad}),'畫畫');
    await pg.load();await pg.play();none(await pg.eval(()=>{const d=decor.find(d=>d.type==='painting');return d&&pntOk(d.text,1)&&d.text===ST.art[0]?[]:['讀檔後圖不見']}),'畫畫讀檔')}},
  {name:'自動合成機：選配方、漏斗只送需要的、放進旁邊箱子、箱子滿了停下、拆掉退材料、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();globalThis.Q=[x+1,y,z];inv.fill(null);slot=0;ST.ac={};ST.acN=0;const k=MK(x+1,y,z);
      setBlock(x+1,y,z,AUTOC);setBlock(x+1,y+1,z,HOPPER);setBlock(x+1,y+2,z,CHEST);setBlock(x+2,y,z,CHEST);const src=getChest(MK(x+1,y+2,z)),out=getChest(MK(x+2,y,z)),c=getChest(k);
      useAutoc({x:x+1,y,z});if(ui!=='ac')return['沒打開 '+ui];$('#acq').value='火把';$('#acq').dispatchEvent(new Event('input'));const b=$('#aclist button');if(!b)return['搜尋不到火把'];b.click();if(!acRecipe(k)||acRecipe(k).out!==TORCH)bad.push('沒選到火把');$('[data-acbox]').click();if(ui!=='inv'||curChest!==c)bad.push('放材料沒打開');setUI(null);
      const ids=[...needOf(acRecipe(k)).keys()];src.s[0]={id:DIRT,n:5};src.s[1]={id:ids[0],n:20};src.s[2]={id:ids[1],n:20};for(let i=0;i<400;i++){hopScanT=0;tickHoppers(.5);if(i%2)acMake(x+1,y,z)}
      const n=out.s.reduce((a,s)=>a+(s&&s.id===TORCH?s.n:0),0),per=acRecipe(k).n;if(n!==20*per)bad.push('做出 '+n);if(!src.s[0]||src.s[0].n!==5||src.s[1]||src.s[2])bad.push('漏斗送錯東西 '+JSON.stringify(src.s.slice(0,3)));if(!achieved.has('autoc'))bad.push('沒有成就');
      out.s=out.s.map(()=>({id:DIRT,n:64}));c.s[0]={id:ids[0],n:3};c.s[1]={id:ids[1],n:3};if(acMake(x+1,y,z)||c.s[0].n!==3)bad.push('箱子滿了還在做');setBlock(x+2,y,z,AIR);setBlock(x+1,y+1,z,AIR);setBlock(x+1,y+2,z,AIR);clearEnts();c.s[0]={id:ids[0],n:3};c.s[1]={id:ids[1],n:3};if(!acMake(x+1,y,z)||!ents.some(e=>e.id===TORCH))bad.push('沒箱子時沒有丟出來');
      dirtySave=true;save(true);return bad}),'自動合成機');const q=await pg.eval(()=>Q);await pg.load();await pg.play();
    none(await pg.eval(([x,y,z])=>{const bad=[],k=MK(x,y,z);if(getBlock(x,y,z)!==AUTOC||!acRecipe(k)||acRecipe(k).out!==TORCH||!chests.get(k))bad.push('讀檔後不對');clearEnts();const c=chests.get(k)||getChest(k);c.s.fill(null);c.s[0]={id:DIRT,n:3};c.s[1]={id:STICK,n:7};breakBlock({x,y,z,b:AUTOC});if(ST.ac[k]||chests.get(k)||ents.length<3)bad.push('拆掉沒退材料 '+ents.length);for(const b of[BARREL,TROUGH,DISP,AUTOC]){setBlock(x,y,z,b);explode(x+.5,y+.5,z+.5,3);if(getBlock(x,y,z)!==b)bad.push(iname(b)+'被炸掉，東西會不見')}return bad},q),'合成機讀檔')}},
  {name:'騎龍：餵養長大、換色、起飛、噴火、體力用完緩降、下來、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();inv.fill(null);slot=0;achieved.delete('drake2');ST.drake={lv:1,xp:117,out:1};drgOpen();if(ui!=='drg')return['面板沒開 '+ui];const B=q=>$('#drgbox '+q);if(!B('[data-dg=ride]').disabled)bad.push('少年龍也能騎');if(!B('[data-dg=feed]').disabled)bad.push('沒有肉也能餵');
      inv[0]={id:PORK,n:3};renderDrg();B('[data-dg=feed]').click();if(ST.drake.lv!==2||inv[0].n!==2||!achieved.has('drake2'))bad.push('沒有長大 '+JSON.stringify(ST.drake));B('[data-dc="1"]').click();if(ST.drake.c)bad.push('沒有染料也換色');inv[1]={id:DYE,n:1};B('[data-dc="1"]').click();if(ST.drake.c!==1||inv[1])bad.push('換色不對');
      if(!drake)spawnDrake();const has=[];drake.g.traverse(o=>{if(o.material)has.push(o.material.color.getHex())});if(!has.includes(DRGC[1][1])||has.includes(DRGB[0]))bad.push('顏色沒換上');$('#drgname').value='小火';$('#drgname').dispatchEvent(new Event('input'));B('[data-dg=ride]').click();if(ui||!P.drg||!P.fly)return[...bad,'沒騎上 '+ui];
      P.yaw=0;P.pitch=.5;joy.y=-1;const y0=P.p.y,z0=P.p.z;T.step(60);joy.y=0;if(P.p.y<y0+3||P.p.z>z0-6)bad.push('沒往看的方向飛 '+[P.p.y-y0,P.p.z-z0]);if(ST.drake.st>=100)bad.push('體力沒減少');const n=bolts.length,b0=getBlock(x,y-1,z);breaking=true;T.step(30);breaking=false;if(bolts.length<=n&&ST.drake.st>97.5)bad.push('沒噴火');if(getBlock(x,y-1,z)!==b0)bad.push('噴火時還在挖');
      ST.drake.st=.01;T.step(6);if(P.drg||P.fly||!(P.fx.slowfall>0))bad.push('累了沒緩降 '+[P.drg,P.fly,P.fx.slowfall]);drgMount();if(P.drg)bad.push('沒體力也能騎');ST.drake.st=80;drgMount();if(!P.drg)bad.push('恢復後騎不上去');$('#bsneak').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));if(P.drg||keys.ShiftLeft)bad.push('點蹲下沒下來 '+[P.drg,keys.ShiftLeft]);dirtySave=true;save(true);return bad}),'騎龍');
    await pg.load();await pg.play();none(await pg.eval(()=>{const D=ST.drake,bad=[];if(!D||D.n!=='小火'||D.c!==1||D.lv!==2)bad.push('讀檔 '+JSON.stringify(D));setUI('menu');if(!$('#pets [data-drg]')||!$('#pets').textContent.includes('小火'))bad.push('選單沒有龍');return bad}),'騎龍讀檔')}},
  {name:'首領再戰：解鎖、八個首領都會出招、打贏給獎勵、倒下送回、不會用掉鑰匙',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const home=await pg.eval(()=>{T.calm();const[x,y,z]=T.pad();clearMobs();clearEnts();diff=2;ST.arn=0;inv.fill(null);slot=0;inv[0]={id:TKEY,n:1};P.hp=20;P.food=20;for(const k in ARNB)achieved.delete(ARNB[k][3]);for(const k in ARNB)achieved.add(ARNB[k][3]);useAction();if(ui!=='arn')throw new Error('沒跳出選單 '+ui);globalThis.B=q=>$('#arnlist '+q);if(!B('[data-ak=golem][data-al="2"]').disabled)throw new Error('沒打贏一星就能挑戰二星');B('[data-ak=golem][data-al="1"]').click();return[x,y,z]});
    await pg.until("arn&&arn.st==='wait'&&ready&&!towerPend",'進競技場');
    none(await pg.eval(()=>{const bad=[];T.step(3);if(Math.abs(P.p.y-(TWY+1))>.1)bad.push('沒站在地板上 '+P.p.y);arn.wait=0;T.step(2);const m0=arn.mob;if(!m0||m0.type!=='golem'||m0.hp<190)return[...bad,'首領沒出來'];
      // 每個首領輪流上場，看牠會不會出招、會不會出錯
      const keep=arn.k;for(const k in ARNB){arnClean();arn.k=k;arnSpawn();for(const half of[false,true]){for(let i=0;i<6;i++){P.hp=20;P.hurtT=0;try{ARNA[k](arn.mob,half)}catch(e){bad.push(k+' 出錯 '+e.message);break}T.step(8,()=>{P.hp=20})}}if(arn.st!=='fight'||!mobs.includes(arn.mob))bad.push(k+' 不見了 '+arn.st);const r=Math.hypot(arn.mob.p.x-ARNX,arn.mob.p.z-ARNZ);if(r>ARNR)bad.push(k+' 跑出場外 '+r)}
      arnClean();arn.k=keep;arnSpawn();P.hp=20;P.hurtT=0;P.p.set(ARNX+.5,TWY+1.02,ARNZ+13);arnMark(P.p.x,P.p.z,2,.05,0xffffff,7,'測試');T.step(6);if(P.hp>=20)bad.push('地面炸開沒受傷');P.hp=20;for(let i=0;i<9&&arn.st==='fight';i++){hurtMob(arn.mob,899,P.p);T.step(6)}if(arn.st!=='won')bad.push('打倒了沒贏 '+arn.st);arn.wait=0;T.step(3);return bad}),'競技場');
    await pg.until(()=>ready&&!towerPend&&!inTower()&&!arn,20000);
    none(await pg.eval(([x,y,z])=>{const bad=[];if(Math.hypot(P.p.x-x,P.p.z-z)>2)bad.push('沒回到原地');if(countItem(TKEY)!==1)bad.push('用掉鑰匙了');if(countItem(DIAMOND)!==3||countItem(EMERALD)!==4||ST.arn.golem.s!==1)bad.push('獎勵不對 '+countItem(DIAMOND)+' '+countItem(EMERALD));if(colo||lich||warden)bad.push('變數沒清');setUI('arn');const b=$('#arnlist [data-ak=golem][data-al="2"]');if(b.disabled)bad.push('二星沒解鎖');b.click();return bad},home),'領獎');
    await pg.until("arn&&arn.st==='wait'&&ready&&!towerPend",'二星');
    await pg.eval(()=>{arn.wait=0;T.step(2);P.hurtT=0;damage(500,'測試')});await pg.until(()=>ready&&!towerPend&&!inTower()&&!arn,20000);
    none(await pg.eval(()=>{const bad=[];if(dead||P.hp!==10)bad.push('倒下應該送回 '+P.hp);if(countItem(DIAMOND)!==3||ST.arn.golem.s!==1)bad.push('輸了也有獎勵');return bad}),'倒下')}},
  {name:'果園：種苗、長大、結果、摘水果、砍樹葉掉果子、收割機、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const q=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();inv.fill(null);slot=0;ST.orch=0;ST.fruitN=0;return[x,y,z]});
    none(await pg.eval(([x,y,z])=>{const bad=[];for(let k=0;k<4;k++){if(iname(FSAP+k)==='未知物品'||!iconURL(FSAP+k,48))bad.push('缺苗 '+k)}
      setBlock(x+3,y-1,z,GRASS);inv[0]={id:FSAP+1,n:2};plantFruit({x:x+3,y:y-1,z,b:GRASS,n:[0,1,0]},1);const key=MK(x+3,y,z);if(getBlock(x+3,y,z)!==SAPLING||orc().s[key]!==1||inv[0].n!==1)bad.push('沒種下去');breakBlock({x:x+3,y,z,b:SAPLING});if(!ents.some(e=>e.id===FSAP+1)||orc().s[key]!=null)bad.push('挖掉沒還桃樹苗');clearEnts();
      plantFruit({x:x+3,y:y-1,z,b:GRASS,n:[0,1,0]},1);if(!growTree(x+3,y,z))return[...bad,'長不大'];const t=orc().t[0];if(!t||t[3]!==1)bad.push('沒登記成果樹');for(let i=0;i<20;i++)growOne(t);const F=[];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const fy=y+t[4]-2,b=getBlock(x+3+a,fy,z+c);if(b===FRU+1)F.push({x:x+3+a,y:fy,z:z+c,b,n:[0,-1,0]})}if(F.length!==6)bad.push('果子數量 '+F.length);
      const r0=ray;ray=()=>F[0];useAction();ray=r0;if(countItem(PEACH)<1||getBlock(F[0].x,F[0].y,F[0].z)!==AIR||ST.fruitN!==1)bad.push('摘不到');const up=F[1];breakBlock({x:up.x,y:up.y+1,z:up.z,b:LEAVES});if(getBlock(up.x,up.y,up.z)!==AIR||!ents.some(e=>e.id===PEACH))bad.push('打掉樹葉果子還浮著');clearEnts();
      setBlock(x+1,y,z,HARV);setBlock(x,y,z,CHEST);const c=getChest(MK(x,y,z));for(let i=0;i<9;i++)harvestOne(x+1,y,z);if(c.s.reduce((a,s)=>a+(s&&s.id===PEACH?s.n:0),0)<4)bad.push('收割機沒摘');breakBlock({x:x+3,y,z,b:LOG});const keep=orc().t.length;orcT=0;tickOrchard(1);if(keep!==1||orc().t.length)bad.push('樹砍掉還留著');
      setBlock(x+3,y,z,AIR);plantFruit({x:x+3,y:y-1,z,b:GRASS,n:[0,1,0]},2);dirtySave=true;save(true);return bad},q),'果園');
    await pg.load();await pg.play();none(await pg.eval(([x,y,z])=>orc().s[MK(x+3,y,z)]===2&&getBlock(x+3,y,z)===SAPLING?[]:['讀檔後苗不見'],q),'果園讀檔')}},
  {name:'全面掃描：每種生物、物品、方塊都實際用一遍，不能丟出任何例外',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(async()=>{const errs=new Map(),ce=console.error;let cur='';const note=(w,e)=>{const st=e&&e.stack?e.stack.split('\n').slice(0,3).map(l=>l.trim()).join(' < '):String(e);if(!errs.has(st))errs.set(st,w+'：'+st)};console.error=(...a)=>note(cur+' '+a[0],a[1]);
      T.calm();diff=2;const[x,y,z]=T.pad(),d0=die;die=()=>{P.hp=20};const full=()=>{P.hp=20;P.food=20;P.hurtT=0};
      const reset=()=>{tickTold.clear();tickErr.clear();full();P.fire=0;P.fx={};P.v.set(0,0,0);if(P.riding)dismount();if(P.drg)drgDismount();P.p.set(x+.5,y,z+.5);P.fallY=null;P.fly=false;if(ui!==null)setUI(null);clearMobs();clearEnts();clearDecor();for(const c of[...boats,...carts])removeCart(c,false);inv.fill(null);slot=0};
      const clr=()=>{for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){for(let q=0;q<4;q++)if(getBlock(x+a,y+q,z+c)!==AIR)setBlock(x+a,y+q,z+c,AIR);if(getBlock(x+a,y-1,z+c)!==STONE)setBlock(x+a,y-1,z+c,STONE)}};
      for(const t in MOBDEF){cur='生物 '+t;reset();try{const m=spawnMob(t,x+3.5,y+.1,z+.5);if(!m)continue;m.angry=1;T.step(24,full);hurtMob(m,1,P.p);T.step(6,full);for(let i=0;i<8&&mobs.includes(m)&&!m.dead;i++)hurtMob(m,900,P.p);T.step(44,full)}catch(e){note(cur,e)}}
      for(const id of Object.keys(IT).map(Number)){if(id===TKEY||id===RKEY)continue;cur='物品 '+iname(id);reset();inv[0]={id,n:Math.min(3,maxStack(id)),...(IT[id].dur?{d:IT[id].dur}:{})};P.yaw=.3;P.pitch=-1.1;P.mana=20;try{refreshHUD();T.step(1,full);useAction();T.step(3,full);if(ui!==null)setUI(null);P.pitch=-.1;T.step(1,full);useAction();T.step(4,full)}catch(e){note(cur,e)}if(Math.abs(P.p.x-x)>60){note(cur,'把人傳走了');break}if(id%4===0)clr()}clr();
      for(let b=1;b<256;b++){if(!BL[b]||b===BEDROCK)continue;cur='方塊 '+BL[b].name;reset();const h={x:x+2,y,z,b,n:[0,1,0],t:1.5},r0=ray;try{setBlock(x+2,y,z,b);ray=()=>h;inv[0]={id:STICK,n:2};T.step(2);useAction();T.step(2);if(ui!==null)setUI(null);inv[0]=null;useAction();if(ui!==null)setUI(null);ray=r0;h.b=getBlock(x+2,y,z);if(h.b!==AIR)breakBlock(h);T.step(3)}catch(e){note(cur,e)}ray=r0;clr()}
      reset();console.error=ce;die=d0;return[...errs.values()].slice(0,8)}),'掃描')}},
  {name:'舒適的家：要有門有燈有屋頂、種類越多星越多、回血、出門精神飽滿',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();trySpawn=()=>{};clearMobs();const[x0,y,z0]=T.pad(),x=x0,z=z0;clearDecor();mode='survival';P.hp=20;P.food=10;P.fx={};ST.cozy=0;
      const wall=()=>{for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){setBlock(x+a,y-1,z+c,STONE);setBlock(x+a,y+3,z+c,PLANKS);for(let q=0;q<3;q++)setBlock(x+a,y+q,z+c,Math.max(Math.abs(a),Math.abs(c))===3?PLANKS:AIR)}};wall();P.p.set(x+.5,y,z+.5);
      if(cozyScan())bad.push('沒門沒燈也算');setBlock(x,y,z+3,DOOR);setBlock(x,y+1,z+3,DOOR_TOP);if(cozyScan())bad.push('沒燈也算');setBlock(x+2,y,z+2,TORCH);let c=cozyScan();if(!c||c.lv!==0)bad.push('空房間應該零星 '+(c&&c.lv));
      for(const[a,b,d,i]of[[-2,0,-2,BED],[-1,0,-2,CHEST],[0,0,-2,CRAFT],[3,1,0,GLASS]])setBlock(x+a,y+b,z+d,i);c=cozyScan();if(!c||c.lv!==1||c.n!==4)bad.push('四種應該一顆星 '+(c&&c.n));
      for(const[a,b,d,i]of[[1,0,-2,FURNACE],[2,0,-2,BOOKSH],[-2,0,0,CARPET+1],[-2,0,1,COOKPOT],[2,0,0,FPOT]])setBlock(x+a,y+b,z+d,i);if(cozyScan().lv!==2)bad.push('九種應該兩顆星');for(const[a,s]of[[-2,0],[-1,2],[1,1]])addDecor({type:'furn',x:x+a,y,z:z+2,floor:1,rot:0,ax:x+a,ay:y-1,az:z+2,seed:s,text:''});c=cozyScan();if(c.lv!==3)bad.push('十二種應該三顆星 '+[...c.have]);
      cozT=0;P.hp=10;P.regenT=0;T.step(20);if(!cozy||cozy.lv!==3||!achieved.has('cozy3'))bad.push('沒認出家');for(let i=0;i<70;i++)tickCozy(.1);if(P.hp<12)bad.push('沒有回血 '+P.hp);cozIn=25;setBlock(x+1,y+3,z,AIR);if(cozyScan())bad.push('破洞的屋頂也算');cozT=0;tickCozy(.1);if(!fxOn('rested'))bad.push('出門沒有精神飽滿');const l0=P.xp+P.lvl*1000;fxKey='';tickEffects(.01);if(!$('#fx').textContent.includes('精神飽滿'))bad.push('狀態沒顯示');
      const t=performance.now();for(let i=0;i<50;i++)cozyScan();const ms=(performance.now()-t)/50;if(ms>6)bad.push('掃描太慢 '+ms.toFixed(1));return bad}),'舒適的家')}},
  {name:'攤位：客人走來買、訂價、搶手貨、領錢、漏斗補貨、打掉不掉東西、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    const q=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();clearEnts();time=.3;const[x,y,z]=T.pad();for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++){setBlock(x+a,y-1,z+c,STONE);for(let u=0;u<4;u++)setBlock(x+a,y+u,z+c,AIR)}inv.fill(null);slot=0;ST.stall=0;ST.stallN=0;ST.stallE=0;setBlock(x+2,y,z,STALL);P.p.set(x+.5,y,z+4.5);return[x,y,z]});
    none(await pg.eval(([x,y,z])=>{const bad=[],k=MK(x+2,y,z),c=getChest(k);rcScanNow();if([...STLV].some(([i,v])=>!(v>0)||iname(i)==='未知物品'||iname(i)==null))bad.push('價目表有怪東西');
      c.s[0]={id:PEACH,n:30};c.s[1]={id:COBBLE,n:5};stlT=0;tickStall(.1);if(!stlM.has(k)||stlM.get(k).key!==String(PEACH))bad.push('檯面沒有擺貨');const g=stlGuest(x+2,y,z);if(!g)return[...bad,'沒有客人'];const r0=Math.random;let sold=0;for(let i=0;i<60*18&&mobs.includes(g);i++){if(g.shop.s===1)Math.random=()=>.1;T.step(1,()=>{P.hp=20});Math.random=r0}if(mobs.includes(g))bad.push('客人沒有離開 s'+g.shop.s);if(!(ST.stallN>0)||c.s[0].n>=30||!(stl(k).m>0))bad.push('客人沒買 '+ST.stallN);clearMobs();
      const d0=ST.days;const N=t=>{stl(k).p[PEACH]=t;c.s[0]={id:PEACH,n:64};let n=0;for(let i=0;i<400;i++){if(stlSell(k))n++;c.s[0]={id:PEACH,n:64}}return n};const a=N(0),b=N(2);if(!(a>b+60))bad.push('便宜沒有賣得比較快 '+a+' '+b);stl(k).p[PEACH]=0;const lo=stlPrice(k,PEACH);stl(k).p[PEACH]=2;if(!(stlPrice(k,PEACH)>lo))bad.push('價位沒差');const H=stlHot();if(H[0]===H[1]||!H.every(stlVal))bad.push('搶手貨不對');if(c.s[1].n!==5)bad.push('賣掉了鵝卵石');
      stl(k).m=350;useStall({x:x+2,y,z});if(ui!=='stl'||!$('#stllist').textContent.includes('收入 3 顆'))bad.push('面板不對');$('[data-stk]').click();if(countItem(EMERALD)!==3||stl(k).m!==50||ST.stallE!==3)bad.push('沒領到錢');$('[data-stp="'+PEACH+'|0"]').click();if(stl(k).p[PEACH]!==0)bad.push('價位按鈕沒用');setUI(null);
      setBlock(x+2,y+1,z,HOPPER);setBlock(x+2,y+2,z,CHEST);const u=getChest(MK(x+2,y+2,z));u.s[0]={id:COBBLE,n:3};u.s[1]={id:BREAD,n:4};hopScanT=0;for(let i=0;i<14;i++)tickHoppers(.5);if(!c.s.some(s=>s&&s.id===BREAD&&s.n===4)||u.s[0]?.n!==3)bad.push('漏斗補貨不對');setBlock(x+2,y+1,z,AIR);setBlock(x+2,y+2,z,AIR);
      setBlock(x-2,y,z,STALL);const k2=MK(x-2,y,z);getChest(k2).s[0]={id:CORN,n:7};stl(k2).m=210;clearEnts();breakBlock({x:x-2,y,z,b:STALL});const got=i=>ents.filter(e=>e.id===i).reduce((a,e)=>a+(e.n||1),0);if(got(CORN)!==7||got(EMERALD)!==2||ST.stall[k2])bad.push('打掉後東西不見 '+got(CORN)+' '+got(EMERALD));clearEnts();clearMobs();stl(k).m=40;dirtySave=true;save(true);return bad},q),'攤位');
    await pg.load();await pg.play();none(await pg.eval(([x,y,z])=>{const k=MK(x+2,y,z);return ST.stall&&ST.stall[k]&&ST.stall[k].m>=40&&ST.stall[k].p[PEACH]===0?[]:['讀檔後攤位資料不見']},q),'攤位讀檔')}},
  {name:'旅人的日記：到對的地方出現紙頁、撿起來、翻頁、最後的祝福、讀檔',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();inv.fill(null);slot=0;ST.dia=0;ST.days=0;time=.3;diaT=0;tickDiary(.1);if(diaPg)bad.push('第一天就出現');ST.days=1;diaT=0;tickDiary(.1);if(!diaPg)return[...bad,'紙沒有出現'];
      const g=diaPg.g.position;if(getBlock(Math.floor(g.x),Math.floor(g.y),Math.floor(g.z))!==AIR)bad.push('紙卡在方塊裡');P.p.set(g.x,y,g.z);T.step(2);if(ui!=='dia'||dia().n!==1||!countItem(DIARY)||countItem(BREAD)!==3||diaPg)bad.push('沒撿到 '+ui+dia().n);if(!$('#diax').textContent.includes('離開家'))bad.push('沒有內文');
      if($('#diaq').disabled)bad.push('不能翻到提示');$('#diaq').click();if(!$('#diax').textContent.includes('村莊'))bad.push('沒有下一頁提示');if(!$('#diaq').disabled)bad.push('可以翻過頭');$('#diap').click();setUI(null);diaRest=0;P.p.set(x+.5,y,z+.5);diaT=0;tickDiary(.1);if(diaPg)bad.push('不在村莊也出現');
      villages.set('t',[x+4,y,z+4]);diaT=0;tickDiary(.1);if(!diaPg)bad.push('村莊裡沒出現');else{diaTake();setUI(null)}villages.delete('t');for(let i=2;i<DIAP.length;i++)diaTake();if(!diaDone()||!achieved.has('diaall'))bad.push('沒有完成');if($('#diaq').disabled!==true)bad.push('最後一頁還能往後');setUI(null);diaRest=0;diaT=0;tickDiary(.1);if(diaPg)bad.push('讀完還會出現');
      P.hp=20;P.hurtT=0;const a=damage;P.armor=0;const h0=P.hp;damage(10,'從高處摔下來');if(h0-P.hp>7.5)bad.push('祝福沒有減少摔傷 '+(h0-P.hp));inv[0]={id:DIARY,n:1};slot=0;useAction();if(ui!=='dia')bad.push('日記本打不開');setUI(null);
      const wants=DIAC.map((f,i)=>{try{f();return''}catch(e){return i+' '+e.message}}).filter(Boolean);if(wants.length)bad.push('條件出錯 '+wants);ST.dia={n:4,seen:4};dirtySave=true;save(true);return bad}),'日記');
    await pg.load();await pg.play();none(await pg.eval(()=>dia().n===4?[]:['讀檔後進度不見']),'日記讀檔')}},
  {name:'四季節慶：日期換算、村民送禮、應景食物、燈籠、煙火、大月亮',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();inv.fill(null);slot=0;const R=(a,b,c)=>festReal(new Date(a,b-1,c,12));
      if(R(2026,12,31)!==3||R(2027,1,1)!==3||R(2027,3,20)!==-1)bad.push('跨年日期不對');if(R(2028,1,28)!==0||R(2028,1,29)!==-1||R(2030,2,3)!==0||R(2031,10,1)!==2)bad.push('日期表不對');if(!FESTFMT)bad.push('瀏覽器沒有農曆');else if(R(2034,2,19)!==0)bad.push('農曆換算不對 '+R(2034,2,19));if(R(2027,2,6)!==0||R(2027,2,8)!==0||R(2027,2,5)!==-1||R(2027,6,9)!==1||R(2027,9,15)!==2)bad.push('農曆節日不對 '+[R(2027,2,6),R(2027,6,9),R(2027,9,15)]);
      festR=-1;festRT=9999;ST.fest=0;ST.days=1;season=0;if(festNow()!==0)bad.push('春節不對');ST.days=2;if(festNow()!==-1)bad.push('不是節日也過節');ST.days=1;const v=spawnVillager(x+2.5,y+.1,z+.5,[x,y,z]);openTrade(v);if(countItem(REDENV)!==1)bad.push('沒收到紅包');setUI(null);openTrade(v);if(countItem(REDENV)!==1)bad.push('同一個人給兩次');setUI(null);
      slot=inv.findIndex(s=>s&&s.id===REDENV);openRedEnv();if(countItem(REDENV)||countItem(EMERALD)+countItem(DIAMOND)<1)bad.push('紅包打不開');inv.fill(null);slot=0;P.fx={};dishEaten(MOONCAKE);if(fxOn('rested'))bad.push('春節吃月餅也算');dishEaten(NIANGAO);if(!fxOn('rested')||!achieved.has('festeat'))bad.push('應景食物沒效果');
      villages.set('t',[x+.5,y,z+.5]);festT=0;tickFest(.1);const g=festDeco.get('t');if(!g||g.lamps.length<20)bad.push('沒有燈籠');ST.days=2;festT=0;tickFest(.1);if(festDeco.size)bad.push('節日過了燈籠還在');
      ST.days=1;const n0=rockets.length;daylight=0;festFw=0;for(let i=0;i<20;i++){daylight=0;festFw=0;tickFest(.1)}if(rockets.length<=n0)bad.push('沒有煙火');season=2;ST.days=9;for(let i=0;i<80;i++){daylight=0;tickFest(.1)}if(moon.scale.x<2||moonPhase()!==4)bad.push('月亮沒變大 '+moon.scale.x.toFixed(1));ST.days=10;for(let i=0;i<120;i++){daylight=0;tickFest(.1)}if(moon.scale.x>1.1)bad.push('月亮沒變回來');villages.delete('t');clearMobs();return bad}),'節慶')}},
  {name:'提示文字：依長度停留、舊訊息移到下一行、重要訊息不被擠掉、地名不重疊',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],W=ms=>new Promise(r=>setTimeout(r,ms));T.calm();trySpawn=()=>{};toastEnd=toastBEnd=0;const A=$('#toast');if(!(toastMs('短',false)<toastMs('這是一段長得多的提示文字，要多一點時間才讀得完，所以停留久一點',false)))bad.push('長短一樣久');
      toast('重要的節日消息',true);await W(100);toast('撿到木棍');const B=$('#toastb');if(!A.textContent.includes('木棍')||!B||!B.textContent.includes('節日')||+B.style.opacity!==1||!B.classList.contains('gold'))bad.push('舊訊息沒有移下去');const a=A.getBoundingClientRect(),b=B.getBoundingClientRect();if(b.top<a.bottom-1)bad.push('兩行重疊 '+a.bottom+' '+b.top);
      toast('又撿到石頭');if(!B.textContent.includes('節日'))bad.push('重要訊息被擠掉');toast('又撿到石頭');if(B.textContent.includes('石頭'))bad.push('同一句出現兩次');if(!toastOn())bad.push('顯示中卻說沒有');
      ui=null;atCur='';atSeen.clear();atShow=0;for(let i=0;i<12;i++)tickAreaTitle(.5);if(atShow>0)bad.push('地名和提示同時出現');toastEnd=toastBEnd=0;for(let i=0;i<6&&!(atShow>0);i++)tickAreaTitle(.5);if(!(atShow>0))bad.push('地名沒有補上');return bad}),'提示文字')}},
  {name:'大地圖：點一下插路標、刪除、標出家和攤位、探索紀錄存得下也讀得回',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    await pg.eval(()=>{T.calm();trySpawn=()=>{};ST.wmHint=0;clearWps();for(let i=0;i<30;i++){expT=0;tickExplore(1)}ST.stall={[MK(Math.floor(P.p.x)+20,70,Math.floor(P.p.z))]:{m:0,p:{}}};openWorldMap()});
    none(await pg.eval(()=>{const bad=[];if(wmPop.hidden||!wmPop.textContent.includes('點一下地圖'))bad.push('第一次沒有說明');wmHide();if(!wmMarks().some(m=>m[1]==='重生點')||!wmMarks().some(m=>m[1]==='攤位'))bad.push('沒有標記');return bad}),'地圖標記');
    await pg.tap([300,200]);none(await pg.eval(()=>wmPop.hidden?['點地圖沒有出現卡片']:[]),'點地圖');const b=await pg.eval(()=>{const r=$('#wmpop button').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});await pg.tap(b);
    none(await pg.eval(()=>{const bad=[];if(wps.length!==1)return['沒插上路標 '+wps.length];const[x,z]=wmXY(300,200);if(Math.abs(wps[0].x-x)>1.5||Math.abs(wps[0].z-z)>1.5)bad.push('路標位置不對');if(!$('#wmpop [data-wd]'))bad.push('插完沒有顯示路標卡片');$('#wmpop [data-wd]').click();if(wps.length!==1)bad.push('按一下就刪掉了');$('#wmpop [data-wd]').click();if(wps.length)bad.push('刪不掉');
      const a=packExplored(),k=a[0][0],px=c=>[...c.getContext('2d').getImageData(4,4,1,1).data],p0=px(explored.get(k)),n=explored.size;if(a[0][1].length!==172)bad.push('格式不對');const oldf=[['77,77',btoa(String.fromCharCode(...new Uint8Array(192).fill(120)))]];explored.clear();unpackExplored([...a,...oldf]);if(explored.size!==n+1)bad.push('讀回來少了 '+explored.size+'/'+n);const p1=px(explored.get(k));if(p0.some((v,i)=>Math.abs(v-p1[i])>9))bad.push('顏色不對 '+p0+' '+p1);if(px(explored.get('77,77'))[0]!==120)bad.push('舊格式讀不到');
      const c=explored.get(k);for(let i=0;i<WMMAX+50;i++)explored.set('q'+i,c);const t=performance.now(),L=packExplored(),ms=performance.now()-t;if(L.length!==WMMAX||L[L.length-1][0]!=='q'+(WMMAX+49))bad.push('新走過的地方沒存到');if(ms>60)bad.push('打包太慢 '+ms.toFixed(0));for(let i=0;i<WMMAX+50;i++)explored.delete('q'+i);ST.stall=0;setUI(null);return bad}),'大地圖')}},
  {name:'鑽地車：挖隧道、燒煤、收礦、上下鑽、不弄壞建築、下車搬礦、讀檔',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    const q=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();clearEnts();clearBoats();const[x,y,z]=T.pad();batch(()=>{for(let a=-5;a<=5;a++)for(let c=-24;c<=5;c++)for(let u=-9;u<=10;u++)setBlock(x+a,y+u,z+c,u<0||c<-3?STONE:AIR)});setBlock(x,y+1,z-6,DIAORE);setBlock(x,y+1,z-7,IRON);edits.clear();inv.fill(null);slot=0;inv[0]={id:DRILL,n:1};inv[1]={id:COALI,n:3};P.p.set(x+.5,y,z+4.5);P.yaw=0;return[x,y,z]});
    none(await pg.eval(([x,y,z])=>{const bad=[];if(!placeDrillAt({x,y:y-1,z:z+1,n:[0,1,0]}))return['放不下'];const c=boats[0];mountCart(c);if(!inDrill())return['坐不上去'];P.pitch=0;const full=()=>{P.hp=20;P.food=20};
      T.step(20,full);if(countItem(COALI)!==3)bad.push('沒動也燒煤');keys.KeyW=true;T.step(60*5,full);if(c.pos.z>z-8)bad.push('開不過去 '+(c.pos.z-z).toFixed(1));for(let a=-1;a<=1;a++)for(let u=0;u<3;u++)if(getBlock(x+a,y+u,z-6)!==AIR)bad.push('隧道沒挖乾淨 '+a+','+u);if(getBlock(x+3,y,z-6)!==STONE||getBlock(x,y-1,z-6)!==STONE||getBlock(x,y+3,z-6)!==STONE)bad.push('挖過頭');if(c.load[DIAMOND]!==1||c.load[IRON]!==1)bad.push('礦物沒收 '+JSON.stringify(c.load));if(countItem(COALI)!==2)bad.push('煤炭扣錯 '+countItem(COALI));
      const y1=c.pos.y;P.pitch=-.7;T.step(60*2,full);if(!(c.pos.y<y1-2))bad.push('往下鑽不了 '+(c.pos.y-y1).toFixed(1));P.pitch=.6;P.yaw=Math.PI;const y2=c.pos.y;T.step(60*3,full);if(!(c.pos.y>y2+2))bad.push('往上鑽不了 '+(c.pos.y-y2).toFixed(1));keys.KeyW=false;
      const X=Math.floor(c.pos.x),Y=Math.floor(c.pos.y+.05);for(const[a,,b]of drlCells(c,0))for(let u=0;u<3;u++)setBlock(a,Y+u,b,BRICK);drlBite(c,0);if(getBlock(...drlCells(c,0)[0])!==BRICK)bad.push('弄壞了磚牆');for(const[a,,b]of drlCells(c,0))for(let u=0;u<3;u++)setBlock(a,Y+u,b,LOG);drlBite(c,0);if(getBlock(...drlCells(c,0)[0])!==LOG)bad.push('弄壞了自己放的原木');for(const[a,,b]of drlCells(c,0))for(let u=0;u<3;u++)setBlock(a,Y+u,b,AIR);
      const hp=P.hp=20;P.hurtT=0;damage(4,'掉進岩漿');if(P.hp<20)bad.push('岩漿會傷到');T.step(60,full);takeItem(COALI,9);c.fuel=0;const p0=c.pos.z;keys.KeyW=true;T.step(40,full);keys.KeyW=false;if(Math.abs(c.pos.z-p0)>.4)bad.push('沒有煤也能開');const L0={...c.load},at=[c.pos.x-x,c.pos.y-y,c.pos.z-z].map(v=>v.toFixed(0));dismount();if(!L0[DIAMOND]||Object.keys(L0).some(k=>countItem(+k)!==L0[k])||Object.keys(c.load).length)bad.push('下車沒搬礦 '+[countItem(DIAMOND),countItem(IRON),JSON.stringify(L0),JSON.stringify(c.load),at]);c.fuel=30;c.load={[EMERALD]:4};dirtySave=true;save(true);return bad},q),'鑽地車');
    await pg.load();await pg.play();none(await pg.eval(()=>new Promise(r=>setTimeout(r,200)).then(()=>{const c=boats.find(b=>b.drill);return!c?['讀檔後車不見']:c.fuel!==30||c.load[EMERALD]!==4?['燃料或車斗沒存到']:(removeBoat(c,true),ents.some(e=>e.id===EMERALD)&&ents.some(e=>e.id===DRILL)?[]:['拆掉沒掉東西'])})),'鑽地車讀檔')}},
  {name:'倉庫管理台：列出附近箱子、搜尋、拿取、分類存入、合併，不碰遠處和沒開過的寶箱',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const bad=[],[x,y,z]=T.pad();inv.fill(null);slot=0;P.p.set(x+.5,y,z+2.5);const put=(a,c,b)=>{setBlock(x+a,y,z+c,b);return MK(x+a,y,z+c)};const A=getChest(put(2,0,CHEST)),B=getChest(put(-2,0,BARREL)),N=put(0,-2,CHEST);setBlock(x,y,z,DEPOT);
      A.s[0]={id:COBBLE,n:30};A.s[4]={id:COBBLE,n:20};B.s[0]={id:COBBLE,n:40};B.s[1]={id:APPLE,n:5};B.s[2]={id:IPICK,n:1,d:99,e:{eff:1}};B.s[3]={id:IPICK,n:1,d:50};chests.set(MK(x+200,y,z),{s:[{id:DIAMOND,n:9}]});
      useDepot({x,y,z});if(ui!=='dep')return['打不開'];const L=dpList(dpK),c=L.find(e=>e.id===COBBLE);if(dpBoxes(dpK).length!==3)bad.push('箱子數不對 '+dpBoxes(dpK).length);if(!c||c.n!==90||c.in.size!==2)bad.push('鵝卵石合計不對');if(L.filter(e=>e.id===IPICK).length!==2)bad.push('鎬子沒分開列');if(L.some(e=>e.id===DIAMOND))bad.push('列到遠處的箱子');
      const q=$('#dpq');q.value='蘋';q.dispatchEvent(new Event('input'));if(document.querySelectorAll('.dpc').length!==1)bad.push('搜尋不對');q.value='';q.dispatchEvent(new Event('input'));$('#dpcat [data-c="3"]').click();if(document.querySelectorAll('.dpc').length!==2)bad.push('分類不對');$('#dpcat [data-c="0"]').click();
      const tap=id=>{const e=dpList(dpK).find(v=>v.id===id);document.querySelector('.dpc[data-k="'+e.key+'"]').click()};tap(COBBLE);$('#dpfoot [data-t="64"]').click();if(countItem(COBBLE)!==64||dpList(dpK).find(e=>e.id===COBBLE).n!==26)bad.push('拿 64 不對 '+countItem(COBBLE));
      const pk=dpList(dpK).find(e=>e.id===IPICK&&e.e);document.querySelector('.dpc[data-k="'+pk.key+'"]').click();$('#dpfoot [data-t="1"]').click();const g=inv.find(s=>s&&s.id===IPICK);if(!g||g.d!==99||!g.e||!g.e.eff)bad.push('鎬子的耐久或附魔不見了');
      inv.fill(null);inv[0]={id:COBBLE,n:7};inv[12]={id:COBBLE,n:9};inv[13]={id:BREAD,n:3};$('#dpact [data-a="same"]').click();if(inv[12]||!inv[13]||!inv[0])bad.push('放同類不對');$('#dpact [data-a="all"]').click();if(inv[13]||!inv[0])bad.push('全部存入不對');if(!B.s.some(s=>s&&s.id===BREAD))bad.push('麵包沒跟食物放一起');
      A.s.fill(null);A.s[0]={id:DIRT,n:10};B.s[9]={id:DIRT,n:20};$('#dpact [data-a="tidy"]').click();const d=dpList(dpK).find(e=>e.id===DIRT);if(d.n!==30||d.at.length!==1)bad.push('合併不對');
      for(let i=0;i<36;i++)inv[i]={id:SAND,n:64};const n0=dpList(dpK).find(e=>e.id===DIRT).n;if(dpTake(dpK,''+DIRT,5)!==0||dpList(dpK).find(e=>e.id===DIRT).n!==n0)bad.push('背包滿時東西不見');$('#depclose').click();if(ui!==null)bad.push('關不掉');return bad}),'倉庫管理台')}},
  {name:'懸賞令：接下、找到、八個通緝犯都會出招、鐵面、賞金、升級、放棄、讀檔',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();clearEnts();const bad=[],[x,y,z]=T.pad();batch(()=>{for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++)for(let u=-1;u<9;u++)setBlock(x+a,y+u,z+c,u<0?STONE:AIR)});diff=2;ST.bnt=0;ST.bntN=0;ST.bntK={};ST.bntD=0;inv.fill(null);slot=0;P.p.set(x+.5,y,z+6.5);P.yaw=0;P.pitch=0;
      for(const k in BNT)if(!mobPortrait(BNT[k][1],true,k,R=>bntDress(k,R)))bad.push('沒有肖像 '+k);const L=bntList();if(L.length!==3||new Set(L.map(l=>l[0])).size!==3)bad.push('今天的三張不對');if(!bntTake(0))return['接不下來'];if(bntTake(1))bad.push('可以同時接兩張');const d=Math.hypot(ST.bnt[1]-P.p.x,ST.bnt[2]-P.p.z);if(d<90||d>270)bad.push('距離怪怪的 '+d);if(column(ST.bnt[1],ST.bnt[2]).h<=SEA)bad.push('在水裡');bntDrop();
      for(const k of Object.keys(BNT)){clearMobs();ST.bnt=[k,x,z-3,2,1,bntDay()];bntT=0;P.p.set(x+.5,y,z+6.5);P.hp=20;P.hurtT=0;let hit=0,casts=0;const c0=BNTA[k];BNTA[k]=(m,h)=>{casts++;return c0(m,h)};const full=()=>{P.food=20;if(P.hp<20)hit++;P.hp=20;P.fire=0;P.v.set(0,Math.min(P.v.y,3),0);P.p.set(x+.5,Math.min(P.p.y,y+1.5),z+6.5)};
        T.step(30,full);const m=bntM;if(!m){bad.push(k+' 沒出現');BNTA[k]=c0;continue}T.step(60*8,full);if(!casts)bad.push(k+' 不出招');if(!hit)bad.push(k+' 完全打不到人');if(bntM!==m)bad.push(k+' 打一打不見了');else{m.hp=m.D.hp*.4;const n=casts;T.step(60*7,full);if(casts===n)bad.push(k+' 半血後不出招');if(!m.rage)bad.push(k+' 沒發狂')}BNTA[k]=c0;
        if(k==='gron'&&!m.dead){m.open=0;m.hp=100;m.yaw=0;hurtMob(m,20,{x:m.p.x,y:m.p.y,z:m.p.z+3});if(m.hp<94)bad.push('正面沒擋住');m.hp=100;hurtMob(m,20,{x:m.p.x,y:m.p.y,z:m.p.z-3});if(m.hp>81)bad.push('背後打不痛')}
        const e0=ST.bntN;bntM.open=1;hurtMob(bntM,9999,P.p);T.step(5,full);if(ST.bntN!==e0+1||ST.bnt)bad.push(k+' 打倒後沒結案');if(mobs.some(q=>q.bnt&&!q.dead))bad.push(k+' 手下沒散')}
      if(Object.keys(ST.bntK).length!==8||!achieved.has('bntall'))bad.push('沒記到八個');if(bntLv()!==2)bad.push('等級不對');if(!bntDone(1))bad.push('今天那張沒標結案');if(!ents.some(e=>e.id===EMERALD))bad.push('沒有賞金');
      setUI('bnt');if(document.querySelectorAll('.bposter').length!==3)bad.push('海報數不對');$('#bntlist [data-bi]').click();if(!ST.bnt||ui!==null)bad.push('按接下沒反應');inv[0]={id:BOUNTY,n:1};T.step(2);tickCompass();if(!$('#compass').textContent.includes(BNT[ST.bnt[0]][0]))bad.push('沒有方向');dirtySave=true;save(true);return bad}),'懸賞令');
    await pg.load();await pg.play();none(await pg.eval(()=>ST.bnt&&ST.bntN===8?[]:['讀檔後懸賞不見']),'懸賞讀檔')}},
  {name:'圖鑑卡片：每種生物都有肖像和住處、剪影、點開看細節、打倒次數',mobile:true,async run(pg){await pg.size(390,664);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};const bad=[],all=bestTypes(),blank=[];for(const t of all){if(!BCW[t])bad.push('沒寫住處 '+t);if(!mobPortrait(t))blank.push(t)}if(blank.length)bad.push('拍不出肖像 '+blank);const u=new Set(all.map(t=>mobPortrait(t)));if(u.size<all.length-2)bad.push('有肖像長得一樣 '+(all.length-u.size));
      seenMobs.clear();seenMobs.add('cow');ST.bk={};setUI('menu');const n=document.querySelectorAll('.bcc').length;if(n!==all.length)bad.push('卡片數不對 '+n);if(document.querySelectorAll('.bcc.un').length!==all.length-1)bad.push('剪影數不對');const c=$('.bcc[data-bc="cow"]');if(!c.textContent.includes('牛'))bad.push('沒寫名字');c.click();if(!$('.bcd').textContent.includes('皮革'))bad.push('沒寫掉落物');$('.bcc[data-bc="yeti"]').click();if(!$('.bcd').textContent.includes('冰刺平原')||$('.bcd').textContent.includes('雪怪'))bad.push('沒見過的提示不對');setUI(null);
      const[x,y,z]=T.pad(),m=spawnMob('cow',x+1.5,y,z);hurtMob(m,99,P.p);if((ST.bk||{}).cow!==1)bad.push('沒記打倒次數');return bad}),'圖鑑卡片')}},
  {name:'村莊遠征隊：條件、出發、人不在村裡也不工作、回來放進倉庫、讀檔',async run(pg){await pg.size(900,600);await pg.load();await pg.play();
    none(await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();const bad=[],[x,y,z]=T.pad();inv.fill(null);setBlock(x+2,y,z,TOWNB);ST.days=3;ST.town={x:x+2,y,z,l:1,f:60,r:[['farmer',1],['smith',2]],s:{},d:3,n:3};vlBeds=[[x,y,z],[x,y,z]];
      setUI('town');const B=k=>$('#townlist [data-vx='+k+']');if(document.querySelectorAll('[data-vx]').length!==5)bad.push('地點數不對');if(!B('ruin').disabled||!B('sea').disabled)bad.push('等級不夠也能去');if(B('mine').disabled)return['礦坑不能去 '+vxWhy('mine')];if(vxTeam('mine')[0][0]!=='smith')bad.push('鐵匠沒帶路');townSpawn(ST.town,'smith',2);B('mine').click();
      const t=town();if(!t.exp||t.f!==50)bad.push('出發或糧食不對 '+t.f);if(mobs.some(m=>m.tk))bad.push('出門的人還在村裡');if(!$('#vxleft'))bad.push('沒有顯示時間');townLeave(2);if(t.r.length!==2)bad.push('出門的人被送走');ST.days=4;vlT=0;tickTown(1);if(Object.keys(t.s).length||t.f!==50)bad.push('出門還在工作');vlT=0;tickTown(1);if(mobs.some(m=>m.tk))bad.push('出門的人又冒出來');
      for(let i=0;i<300;i++){for(const k in VXP){t.exp=[k,[1],0,0,.5];t.s={};const[g,G]=vxBack();if(!G.length&&g)bad.push(k+' 空手回來');for(const i2 in t.s)if(!(t.s[i2]>0)||IT[i2]&&IT[i2].dur)bad.push(k+' 數量怪 '+i2)}}
      inv.fill(null);t.exp=0;t.s={[PO_HEAL]:3};townTake();if(countItem(PO_HEAL)!==3||inv.some(q=>q&&q.n>1))bad.push('藥水領取不對');t.s={};t.exp=0;t.f=60;vxGo('mine');ST.play=t.exp[2]+1;vxTk=0;tickExped(1);if(t.exp||!t.s[COALI])bad.push('沒回來 '+JSON.stringify(t.s));if(!achieved.has('exp1'))bad.push('沒成就');setUI(null);vxGo('wood');dirtySave=true;save(true);return[...new Set(bad)]}),'遠征隊');
    await pg.load();await pg.play();none(await pg.eval(()=>ST.town&&ST.town.exp&&ST.town.exp[0]==='wood'?[]:['讀檔後遠征不見']),'遠征讀檔')}},
  {name:'世界類型：選單、空島箱子、墜落、搬島、存讀檔、平坦和群島',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],wait=async()=>{ready=false;tkey='';for(let i=0;i<250&&!(ready&&pending===0);i++)await new Promise(r=>setTimeout(r,60));if(!ready)bad.push('地形沒有載入')};
      T.calm();trySpawn=()=>{};
      if(document.querySelectorAll('#wtrow button').length!==5)bad.push('選單不是五種');
      document.querySelector('#wtrow [data-wt="2"]').click();if(wtNext!==2)bad.push('選不到空島');
      newWorld(777);if(ST.wt!==2||wtNext!==0)bad.push('世界類型沒有寫進存檔 '+ST.wt);await wait();
      const s=skwIsle(0,0);P.fly=false;P.v.set(0,0,0);T.step(30);
      if(!P.ground||Math.abs(P.p.y-s.y-1)>.3)bad.push('沒有站在出生島上 '+P.p.y);
      const key=MK(s.x-3,s.y+1,s.z-1);if(getBlock(s.x-3,s.y+1,s.z-1)!==CHEST)bad.push('出生島沒有箱子');
      const c=getChest(key);for(const[id]of SKHOME)if(!c.s.some(q=>q&&q.id===id))bad.push('箱子少了 '+iname(id));
      if(c.s.some(q=>q&&!IT[q.id]&&!BL[q.id]))bad.push('箱子有不存在的東西');
      let logs=0;for(let x=s.x-8;x<=s.x+8;x++)for(let z=s.z-8;z<=s.z+8;z++)for(let y=s.y;y<s.y+9;y++)if(getBlock(x,y,z)===LOG)logs++;if(logs<4)bad.push('出生島沒有樹');
      for(const k in SKLOOT)for(const[id,a,b]of SKLOOT[k])if(!(IT[id]||BL[id])||!(a<=b))bad.push('島上戰利品有錯 '+k);
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!skwIsle(a,b))bad.push('隔壁沒有島 '+a+','+b);
      const ids=new Set(ACHV.map(a=>a[0]));for(const q of SKYQ){if(!ids.has(q[0]))bad.push('空島之路沒有對應成就 '+q[0]);for(const[id]of q[3])if(!(IT[id]||BL[id]))bad.push('獎勵不存在 '+q[1])}
      // 走過出生島，再掉下去
      wtT=0;T.step(5);if(!wtSafe)bad.push('沒有記住站過的地方');P.hp=20;P.hurtT=0;P.p.set(s.x+20,9,s.z+20);tickSky(.01);
      if(Math.abs(P.p.y-s.y-1)>.5)bad.push('掉下去沒有吹回島上 '+P.p.y);if(P.hp>=20||P.hp<8)bad.push('墜落傷害不對 '+P.hp);
      const o=skwIsle(1,0);P.p.set(o.x+.5,o.y+12,o.z+.5);await wait();P.p.set(o.x+.5,topAt(o.x,o.z)[1]+1.02,o.z+.5);P.v.set(0,0,0);P.fallY=null;T.step(20);wtT=0;tickSky(.5);
      if(!ST.skyV['1,0'])bad.push('走到第二座島沒有記錄 '+JSON.stringify(ST.skyV)+P.ground+P.p.y);if(!achieved.has('sky2'))bad.push('沒有解開第二座島');
      // 照說明做的刷石機要一直出石頭；岩漿變黑曜石也收得回來
      const[gx,gy,gz]=T.pad();for(let i=-2;i<9;i++)for(let k=-2;k<=2;k++)for(let j=-2;j<=0;j++)setBlock(gx+i,gy+j,gz+k,DIRT);for(let i=0;i<7;i++)setBlock(gx+i,gy,gz,AIR);
      pourLiquid(gx,gy,gz,WATER);T.step(100);pourLiquid(gx+6,gy,gz,LAVA);let got=0;for(let r=0;r<5;r++){T.step(260);for(let i=0;i<7;i++)if(getBlock(gx+i,gy,gz)===COBBLE){got++;setBlock(gx+i,gy,gz,AIR);waterCheck(gx+i,gy,gz)}}if(got<5||getBlock(gx+6,gy,gz)!==LAVA)bad.push('刷石機沒有一直出石頭 '+got);
      for(let i=0;i<7;i++)setBlock(gx+i,gy,gz,i<3?AIR:DIRT);T.step(120);setBlock(gx+1,gy,gz,WATER);pourLiquid(gx+2,gy,gz,LAVA);if(getBlock(gx+2,gy,gz)!==OBSIDIAN)bad.push('岩漿源頭沒有變黑曜石 '+getBlock(gx+2,gy,gz));
      inv.fill(null);slot=0;inv[0]={id:BUCKET,n:1};P.p.set(gx+2.5,gy+1.02,gz+1.5);P.v.set(0,0,0);P.yaw=0;P.pitch=-.95;T.step(2);useAction();if(!inv[0]||inv[0].id!==LBUCKET)bad.push('空桶收不回岩漿 '+JSON.stringify(inv[0])+JSON.stringify(ray()));
      if(xpFind('fort')===undefined)bad.push('探險羅盤出錯');dirtySave=true;save(true);return bad}),'空島');
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],wait=async()=>{ready=false;tkey='';for(let i=0;i<250&&!(ready&&pending===0);i++)await new Promise(r=>setTimeout(r,60))};
      if(ST.wt!==2||!ST.skyV['1,0'])bad.push('讀檔後不是空島');const s=skwIsle(0,0);if(column(s.x+28,s.z).h!==SEA)bad.push('雲海的高度不對');
      if(!/[?&]w=2/.test(shareLink()))bad.push('分享連結沒有世界類型');
      T.calm();wtNext=1;newWorld(777);await wait();if(column(500,-900).h!==SEA+4||column(-3000,40).h!==SEA+4)bad.push('平坦世界不平');if(column(60000,0)==null)bad.push('異界出錯');
      const land=()=>{let n=0;for(let i=0;i<900;i++)if(column((i%30)*70-1000,(i/30|0)*70-1000).h>SEA)n++;return n/900};
      const top=()=>{let m=0;for(let i=0;i<900;i++)if(column((i%30)*70-1000,(i/30|0)*70-1000).h>55)m++;return m};let hi=0;
      wtNext=0;newWorld(777);const l0=land(),t0=top();if(/[?&]w=/.test(shareLink()))bad.push('一般世界的連結不該帶類型');
      wtNext=3;newWorld(777);const l3=land();if(l3>l0*.75||l3<.05)bad.push('群島的陸地比例不對 '+l0+' → '+l3);
      wtNext=4;newWorld(777);const t4=top();for(let i=0;i<900;i++)hi=Math.max(hi,column((i%30)*70-1000,(i/30|0)*70-1000).h);if(t4<t0*1.3||hi>=H-5)bad.push('高山高度不對 '+t0+' → '+t4);
      wtNext=0;newWorld(777);if(land()!==l0||ST.wt)bad.push('換回一般世界不一樣');return bad}),'其他世界')}},
  {name:'多個世界：建立時收好舊的、切換、改名、刪除、寫入失敗、匯入',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[];T.calm();trySpawn=()=>{};inv.fill(null);inv[0]={id:DIAMOND,n:7};const[x,y,z]=T.pad();setBlock(x+2,y,z,BRICK);globalThis.mk=[x+2,y,z];localStorage.setItem('tmk',JSON.stringify(mk));achieve('log');ST.play=500;
      setUI('menu');await openWorlds();if(ui!=='wl'||$('#wlbox').hidden)bad.push('面板沒有打開');if(document.querySelectorAll('.wlc').length!==1)bad.push('一開始應該只有一個世界');
      if(!$('#wlbox').contains($('#newworld')))bad.push('建立新世界不在面板裡');const a=ST.wid;localStorage.setItem('ta',a);
      if(!await wlRename(a,'  老家  ')||wlList[0].name!=='老家')bad.push('改名失敗');if(await wlRename(a,'   '))bad.push('空白名字也收');
      $('#wtrow [data-wt="1"]').click();$('#seed').value='4242';$('#newworld').click();for(let i=0;i<80&&ui!=='menu';i++)await new Promise(r=>setTimeout(r,50));
      if(seed!==4242||ST.wt!==1||ST.wid===a)bad.push('新世界不對 '+seed+' '+ST.wt);if(inv.some(Boolean)||achieved.has('log'))bad.push('新世界帶著舊東西');
      if(wlList.length!==2)bad.push('清單不是兩個 '+wlList.length);const[r]=await wlGet(['w:'+a]);if(!r||!idbDecode(r).txt.includes('"seed":'))bad.push('舊世界沒有收好');
      if(!$('#wlbtn').textContent.includes('平坦世界 1'))bad.push('選單按鈕沒有更新 '+$('#wlbtn').textContent);
      inv[0]={id:APPLE,n:3};localStorage.setItem('tb',ST.wid);
      return bad}),'建立');
    none(await pg.eval(async()=>{const bad=[],a=localStorage.getItem('ta'),tx=IDBObjectStore.prototype.put;let went=0;
      IDBObjectStore.prototype.put=function(){throw new Error('滿了')};const ok=await wlSwitch(a,()=>went++);IDBObjectStore.prototype.put=tx;
      if(ok||went||saveFrozen)bad.push('寫入失敗還是換了世界');if(seed!==4242)bad.push('失敗後世界變了');const[r]=await wlGet(['w:'+a]);if(!r)bad.push('失敗後舊世界不見');
      if(!await wlSwitch(a,()=>went++)||went!==1)bad.push('換世界失敗');dirtySave=true;save(true);if(localStorage.getItem(SAVERAW))bad.push('換完還寫了舊的保險檔');return bad}),'切換');
    await pg.load();
    none(await pg.eval(async()=>{const bad=[],a=localStorage.getItem('ta'),b=localStorage.getItem('tb'),k=JSON.parse(localStorage.getItem('tmk'));await wlLoad();
      if(ST.wid!==a||seed===4242)bad.push('回來的不是老家');if(!inv[0]||inv[0].id!==DIAMOND||inv[0].n!==7)bad.push('老家的背包不對 '+JSON.stringify(inv[0]));if(getBlock(...k)!==BRICK)bad.push('老家的建築不見');if(!achieved.has('log'))bad.push('老家的成就不見');
      if(wlList.length!==2||wlList.find(w=>w.id===a).name!=='老家')bad.push('清單不對 '+JSON.stringify(wlList.map(w=>w.name)));if(!wlList.find(w=>w.id===b))bad.push('平坦世界沒有收好');if(!/^data:image/.test(wlList.find(w=>w.id===b).img))bad.push('沒有小圖');
      const[kept]=await wlGet(['w:'+a]);if(kept)bad.push('正在玩的世界還留著一份舊的');
      if(await wlDelete(a))bad.push('可以刪掉正在玩的世界');
      // 清單不見時從資料補回來
      await wlRun([['worlds',undefined]]);await wlLoad();if(!wlList.find(w=>w.id===b))bad.push('清單沒有補回來');
      await openWorlds();const del=()=>document.querySelector('.wlc[data-id="'+b+'"] [data-a=del]');del().click();await new Promise(r=>setTimeout(r,100));if(!wlList.find(w=>w.id===b))bad.push('按一次就刪掉了');del().click();for(let i=0;i<40&&wlList.find(w=>w.id===b);i++)await new Promise(r=>setTimeout(r,50));
      const[g]=await wlGet(['w:'+b]);if(g||wlList.find(w=>w.id===b))bad.push('刪除沒有生效');
      // 匯入：目前的世界收好，匯入的變成另一個
      everPlayed=true;dirtySave=true;save();const s=JSON.parse(lastSaveTxt);s.seed=99;const f=new File([JSON.stringify(s)],'a.json'),dt=new DataTransfer();dt.items.add(f);$('#bkfile').files=dt.files;$('#bkfile').dispatchEvent(new Event('change'));for(let i=0;i<40&&!/再按/.test($('#bkimp').textContent);i++)await new Promise(r=>setTimeout(r,50));
      const st=storeSaveNow;let got=null;storeSaveNow=async t=>{got=JSON.parse(t);return false};$('#bkimp').click();for(let i=0;i<60&&!got;i++)await new Promise(r=>setTimeout(r,50));if(!got||got.seed!==99||got.st.wid)bad.push('匯入的世界沒有換編號');const[h]=await wlGet(['w:'+a]);if(!h)bad.push('匯入前沒有收好目前的世界');return bad}),'回到老家')}},
  {name:'世界規則：不掉東西、爆炸、不餓、沒有黑夜、晴天；一命模式死了就結束',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],kill=()=>{P.hurtT=0;P.hp=1;P.fx={};damage(99,'測試倒下')};T.calm();trySpawn=()=>{};const[x,y,z]=T.pad();
      if(document.querySelectorAll('#rulebox input').length!==RULES.length)bad.push('規則開關數量不對');
      const tick=k=>{const i=document.querySelector('[data-rl='+k+']');i.click()};
      inv.fill(null);inv[0]={id:DIAMOND,n:5};kill();if(!dead||inv[0])bad.push('沒開規則時應該會掉東西');respawn();setUI(null);clearEnts();T.pad();
      tick('keep');inv[0]={id:DIAMOND,n:5};P.lvl=6;kill();if(!dead||!inv[0]||inv[0].n!==5||P.lvl!==6)bad.push('死亡還是掉東西');if(!/都還在/.test($('#deathwhy').textContent))bad.push('死亡說明不對');respawn();setUI(null);
      const[a,b,c]=T.pad();const count=()=>{let n=0;for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++)for(let j=-3;j<0;j++)if(getBlock(a+i,b+j,c+k)===STONE)n++;return n},n0=count();
      tick('safeb');P.hp=20;P.hurtT=0;explode(a+.5,b,c+3.5,3.6);if(count()!==n0)bad.push('方塊還是被炸壞');if(P.hp>=20)bad.push('爆炸應該還會傷人');tick('safeb');P.hp=20;explode(a+.5,b,c+.5,3.6);if(count()>=n0)bad.push('關掉規則後炸不壞');if(!BLAST_SAFE.has(BEDROCK)||BLAST_SAFE.has(STONE))bad.push('爆炸清單沒有還原');
      T.pad();P.hp=20;tick('food');P.food=15;P.sat=0;P.exh=50;survivalTick(.1);if(P.food!==15)bad.push('還是會餓');
      tick('nonight');time=.55;const d0=ST.days;T.step(200);if(time>.5&&time<.98)bad.push('還是有黑夜 '+time);time=.999;T.step(150);if(ST.days!==d0+1)bad.push('天數沒有加一 '+d0+' '+ST.days);
      tick('dry');setWeather(2);T.step(3);if(weather)bad.push('還是下雨');
      dirtySave=true;save(true);return bad}),'規則');
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],kill=()=>{P.hurtT=0;P.hp=1;P.fx={};damage(99,'測試倒下')};if(!rule('keep')||rule('safeb')||!rule('dry'))bad.push('規則沒有存下來');
      setUI('menu');await openWorlds();diff=0;$('#hcchk').click();$('#seed').value='5';$('#newworld').click();for(let i=0;i<80&&ui!=='menu';i++)await new Promise(r=>setTimeout(r,50));
      if(!ST.hc||rule('keep')||diff<2||!survival())bad.push('一命世界設定不對 '+ST.hc+diff);if(hcNext||$('#hcchk').checked)bad.push('勾選沒有還原');
      $('.mode[data-mode=creative]').click();if(!survival())bad.push('一命模式可以切創造');setDiff(0);if(diff!==2)bad.push('一命模式可以和平');if(setRule('keep',1))bad.push('一命模式可以不掉東西');
      ready=false;tkey='';for(let i=0;i<200&&!(ready&&pending===0);i++)await new Promise(r=>setTimeout(r,60));setUI(null);T.calm();trySpawn=()=>{};ST.days=11;T.step(80);if(!achieved.has('hc10'))bad.push('沒有活到第十天的成就');
      kill();if(!ST.hcEnd||ST.hcEnd[0]!==12)bad.push('沒有結束 '+JSON.stringify(ST.hcEnd));if(!/旅程結束/.test($('#death').textContent))bad.push('結束畫面不對');$('#respawn').click();if(survival())bad.push('結束後還是生存');
      setUI('menu');$('.mode[data-mode=survival]').click();if(survival())bad.push('結束後可以切回生存');
      await openWorlds();if(!/一命已結束/.test($('#wlgrid').textContent))bad.push('清單沒有標示結束');setUI('menu');
      await wlCreate(6,0);if(ST.hc||ST.hcEnd||/旅程/.test($('#death h1').textContent))bad.push('新世界還留著一命狀態');return bad}),'一命')}},
  {name:'遊戲手把：走路、視角、挖、放、背包游標、選單、斷線',async run(pg){
    await pg.load();
    none(await pg.eval(async()=>{const bad=[],pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[pad];
      const set=(i,v)=>{pad.buttons[i]={pressed:!!v,value:v?1:0}},poll=(n=1)=>{for(let i=0;i<n;i++)padPoll(.033)},press=i=>{set(i,1);poll();set(i,0);poll()},ax=(...a)=>{pad.axes=a};
      poll();if(padOn)bad.push('沒按就啟用');setUI('menu');set(3,1);poll();set(3,0);poll();if(!padOn||padCur.hidden)bad.push('按了沒有啟用 '+padOn);
      // 選單：游標在開始遊玩，A 進遊戲，而且不會順便跳
      const p=$('#play').getBoundingClientRect();if(Math.abs(padX-(p.left+p.width/2))>2)bad.push('游標沒有停在開始遊玩');set(0,1);poll(3);if(ui!==null)bad.push('A 沒有進遊戲 '+ui);if(keys.Space)bad.push('進遊戲時多跳了一下');set(0,0);poll();
      T.calm();trySpawn=()=>{};const[x,y,z]=T.pad();P.yaw=0;P.pitch=0;inv.fill(null);inv[0]={id:BRICK,n:5};slot=0;refreshHUD();
      const z0=P.p.z;ax(0,-1,0,0);T.step(12,()=>poll());if(!(P.p.z<z0-1))bad.push('左搖桿不會走 '+(P.p.z-z0));if(P.sprint)bad.push('推到底不該衝刺');set(10,1);poll();set(10,0);T.step(2,()=>poll());if(!P.sprint)bad.push('按左搖桿沒有衝刺');ax(0,0,0,0);poll();if(joy.x||joy.y)bad.push('放開還在走');
      ax(.1,.1,1,0);const yw=P.yaw;poll(5);if(!(P.yaw<yw-.1))bad.push('右搖桿不會轉');if(joy.x)bad.push('死區沒有作用');ax(0,0,0,0);
      set(0,1);poll();if(!keys.Space)bad.push('A 沒有跳');set(0,0);poll();if(keys.Space)bad.push('跳沒有放開');T.pad();
      set(7,1);poll();if(!breaking)bad.push('RT 沒有挖');set(7,0);poll();if(breaking)bad.push('RT 沒有放開');
      P.yaw=0;P.pitch=-1;P.v.set(0,0,0);T.step(2);const h=ray(reach());set(6,1);poll();set(6,0);poll();if(!h||inv[0].n!==4)bad.push('LT 沒有放方塊');
      press(5);if(slot!==1)bad.push('RB 沒有換格');press(4);if(slot!==0)bad.push('LB 沒有換回');
      press(1);if(!keys.ShiftLeft)bad.push('B 沒有蹲下');press(1);if(keys.ShiftLeft)bad.push('B 沒有站起來');
      press(2);if(ui!=='inv')bad.push('X 沒有開背包');
      const cell=document.querySelector('.cell[data-k=inv][data-i="0"]');padGo(cell);press(0);if(!held||held.id!==BRICK||inv[0])bad.push('背包裡拿不起來');const x0=padX;press(15);if(!(padX>x0+10))bad.push('十字鍵沒有往右');press(2);if(!inv[1]||inv[1].n!==1||held.n!==3)bad.push('X 沒有放一個 '+JSON.stringify([inv[1],held]));press(0);
      const w=padX;ax(1,0,0,0);poll(5);ax(0,0,0,0);if(!(padX>w+20))bad.push('游標不會動');press(1);if(ui!==null)bad.push('B 沒有關背包 '+ui);
      press(3);if(ui!=='wmap')bad.push('Y 沒有開地圖');const zm=wm.zoom,wx=wm.x;press(7);if(!(wm.zoom>zm))bad.push('地圖沒有放大');ax(0,0,1,0);poll(4);ax(0,0,0,0);if(!(wm.x>wx))bad.push('地圖不會移動');press(1);if(ui!==null)bad.push('B 沒有關地圖');
      press(9);if(ui!=='menu')bad.push('Start 沒有開選單');const t0=document.querySelector('#mtabs .on').dataset.t;press(5);if(document.querySelector('#mtabs .on').dataset.t===t0)bad.push('RB 沒有換分頁');press(9);if(ui!==null)bad.push('Start 沒有回遊戲');
      // 斷線：先暫停
      set(7,1);poll();navigator.getGamepads=()=>[];dispatchEvent(new Event('gamepaddisconnected'));if(ui!=='menu'||breaking||padOn)bad.push('斷線沒有暫停');return bad}),'手把')}},
  {name:'空島後期：旅人島有村民、要塞走得進去、異界來回、半空沒有海怪',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],go=async(x,y,z)=>{P.p.set(x,y,z);P.v.set(0,0,0);P.fallY=null;ready=false;tkey='';for(let i=0;i<250&&!(ready&&pending===0);i++)await new Promise(r=>setTimeout(r,60));if(!ready)bad.push('地形沒有載入')};
      T.calm();wtNext=2;newWorld(4321);if(!ST.skh)bad.push('新空島沒有旅人島');const h=skwIsle(1,1);if(h.t[0]!=='hamlet')bad.push('東南邊不是旅人島');
      await go(h.x+.5,h.y+1.02,h.z+2.5);T.step(10);if(!P.ground)bad.push('旅人島站不住 '+P.p.y);if(getBlock(h.x,h.y+1,h.z-1)!==DOOR)bad.push('小屋沒有門');if(!villages.size)bad.push('沒有登記村莊');
      for(let i=0;i<14;i++){villT=0;tickVillages(.1)}if(!mobs.some(m=>m.type==='villager'))bad.push('沒有村民');if(!nearVillage())bad.push('村莊系統找不到旅人島');
      // 夜裡讓怪物和動物生一陣子，不能有東西浮在半空或海平面
      time=.7;diff=2;P.fly=true;mode='creative';for(let i=0;i<120;i++)trySpawn();T.step(60);const odd=mobs.filter(m=>['whale','shark','octopus','kraken','squid'].includes(m.type)||m.p.y<8);if(odd.length)bad.push('半空有海怪 '+odd.map(m=>m.type+Math.round(m.p.y)));if(kraken)bad.push('海怪醒了');mode='survival';P.fly=false;clearMobs();
      const[a,b]=strongholds()[0];await go(a*16+11.5,SEA+1.02,b*16+5.5);T.step(10);if(!P.ground||Math.abs(P.p.y-SEA-1)>.2)bad.push('要塞入口站不住 '+P.p.y);for(let y=SY+1;y<=SEA;y++)if(getBlock(a*16+11,y,b*16+3)!==LADDER){bad.push('要塞梯子斷了 '+y);break}
      P.p.set(a*16+4.5,SY+1.02,b*16+4.5);P.v.set(0,0,0);P.hp=20;T.step(30);if(P.p.y>SY+3||P.hp<20)bad.push('在要塞裡被吹走 '+P.p.y);if(FRAMEPOS.some(([x,z])=>![EFRAME,EFRAME_F].includes(getBlock(a*16+7+x,SY+1,b*16+7+z))))bad.push('傳送門框不完整');
      // 異界來回
      const s=skwIsle(0,0);await go(s.x+.5,s.y+1.02,s.z+1.5);diff=0;travel();for(let i=0;i<250&&(pendingPortal||!ready);i++){tickPortal(.05);await new Promise(r=>setTimeout(r,60))}if(!inNether(P.p.x))bad.push('進不了異界');P.p.x+=30;travel();for(let i=0;i<250&&(pendingPortal||!ready);i++){tickPortal(.05);await new Promise(r=>setTimeout(r,60))}
      T.step(15);if(inNether(P.p.x)||P.p.y<20||!P.ground)bad.push('回來時掉下去了 '+P.p.toArray().map(Math.round));return bad}),'後期')}},
  {name:'物品百科：每樣東西都查得到、沒有副作用、搜尋、上一頁、入口',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();const a0=[...achieved].join(),st0=JSON.stringify(ST),n0=ents.length,rnd=Math.random;const M=wkBuild();if([...achieved].join()!==a0)bad.push('整理資料時解了成就');if(JSON.stringify(ST)!==st0)bad.push('整理資料時動到紀錄');if(ents.length!==n0)bad.push('整理資料時掉了東西');if(Math.random!==rnd||!achieve.toString().includes('achieved'))bad.push('沒有還原');
      const L=wkAll();for(const id of L){const e=M.get(id);if(!(e&&e.rc.length)&&!wkHow(id).length)bad.push('沒有說明 '+iname(id));wkSel=id;const h=wkDetail().replace(/src="[^"]*"/g,'');if(/undefined|NaN|未知物品|null/.test(h))bad.push('內容有錯 '+iname(id));if(bad.length>6)break}
      const has=(id,t)=>{const s=wkHow(id).join();if(!s.includes(t))bad.push(iname(id)+' 少了 '+t+'：'+s)};has(IINGOT,'鐵礦');has(LEATHER,'牛');has(PO_HEAL,'蘋果');has(BREAD,'農夫');has(COBBLE,'石頭');has(F_KOI,'櫻花');has(D_EGG,'番茄');
      if(![...M.get(STICK).use].includes(TORCH))bad.push('木棍的用途少了火把');
      // 背包入口：拿著東西就直接翻到那一頁
      openInv(2);held={id:DIAMOND,n:1};$('#wkopen').click();held=null;if(ui!=='wiki'||wkSel!==DIAMOND||!$('#wkdet').textContent.includes('鑽石'))bad.push('背包入口不對 '+ui+wkSel);
      const u=$('#wkdet .wkb');u.click();if(wkSel===DIAMOND)bad.push('點材料沒有翻頁');$('#wkback').click();if(wkSel!==DIAMOND)bad.push('上一頁不對');$('#wkback').click();if(wkSel!=null||$('#wklist').hidden)bad.push('回不到清單');
      $('#wkq').value='法杖';$('#wkq').dispatchEvent(new Event('input'));const c=[...document.querySelectorAll('#wklist .wkb')];if(c.length<5||c.some(b=>!b.textContent.includes('法杖')))bad.push('搜尋不對 '+c.length);
      $('#wikiclose').click();if(ui!==null)bad.push('關不掉 '+ui);setUI('menu');$('#wkmenu').click();if(ui!=='wiki')bad.push('選單入口打不開');$('#wikiclose').click();if(ui!=='menu')bad.push('應該回到選單 '+ui);return bad}),'百科')}},
  {name:'建造魔杖：選範圍、填滿、空心、換方塊、複製轉向貼上、復原，不動箱子',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();const[px,py,pz]=T.pad();clearMobs();const X=px+4,Y=py+2,Z=pz+4,all=(r,fn)=>{let n=0;edEach(r,(x,y,z)=>{if(fn(getBlock(x,y,z),x,y,z))n++});return n},go=a=>{edDo(a);T.step(20);if(edQ.length)bad.push(a+' 沒做完')};
      inv.fill(null);slot=0;inv[0]={id:EDWAND,n:1};mode='survival';useEditor();if(edA)bad.push('生存模式也能用');mode='creative';
      // 用準心選兩個角
      P.yaw=0;P.pitch=-.9;T.step(2);edLast=0;useEditor();if(!edA||edB)bad.push('第一個角沒選到');edLast=0;P.pitch=-.4;T.step(2);useEditor();if(ui!=='ed'||!edB)bad.push('選第二個角後沒開選單 '+ui);if(!edBox)bad.push('沒有框');
      const r={x0:X,y0:Y,z0:Z,x1:X+4,y1:Y+3,z1:Z+5};edA=[X,Y,Z];edB=[X+4,Y+3,Z+5];const V=5*4*6;edEach(r,(x,y,z)=>setBlock(x,y,z,AIR));edBlk=BRICK;renderEd();
      go('fill');if(all(r,b=>b===BRICK)!==V)bad.push('填滿不對 '+all(r,b=>b===BRICK));go('undo');if(all(r,b=>b===AIR)!==V)bad.push('復原不對');go('redo');if(all(r,b=>b===BRICK)!==V)bad.push('重做不對');
      edBlk=GLASS;go('shell');if(all(r,b=>b===AIR)!==3*2*4||all(r,b=>b===GLASS)!==V-24)bad.push('空心不對 '+all(r,b=>b===AIR));edFrom=GLASS;edBlk=STONE;go('swap');if(all(r,b=>b===STONE)!==V-24)bad.push('換方塊不對');
      go('clear');edBlk=PLANKS;go('wall');if(all(r,b=>b===PLANKS)!==4*(2*5+2*6-4))bad.push('圍牆不對 '+all(r,b=>b===PLANKS));
      // 裝著東西的箱子不能動，空箱子可以；基岩不動
      go('clear');setBlock(X+1,Y,Z+1,CHEST);getChest(MK(X+1,Y,Z+1)).s[0]={id:DIAMOND,n:3};setBlock(X+2,Y,Z+1,CHEST);edBlk=STONE;go('fill');if(getBlock(X+1,Y,Z+1)!==CHEST||getChest(MK(X+1,Y,Z+1)).s[0].n!==3)bad.push('裝東西的箱子被蓋掉');if(getBlock(X+2,Y,Z+1)!==STONE)bad.push('空箱子應該可以蓋');if(!edMsg.includes('不能動'))bad.push('沒說有東西沒改 '+edMsg);
      chests.delete(MK(X+1,Y,Z+1));setBlock(X+1,Y,Z+1,AIR);go('clear');
      // 門、樓梯、梯子轉向：轉四次要回到原樣
      setBlock(X,Y,Z,DOOR);meta.set(MK(X,Y,Z),1);setBlock(X,Y+1,Z,DOOR_TOP);const st=PAL.find(b=>BL[b]&&BL[b].shape==='stair');setBlock(X+1,Y,Z,st);meta.set(MK(X+1,Y,Z),0);setBlock(X+2,Y,Z,FURNACE);meta.set(MK(X+2,Y,Z),4);setBlock(X+4,Y,Z+5,BRICK);
      go('copy');const c0=JSON.stringify([...edClip.L].sort());edTurn();if(edClip.w!==6||edClip.d!==5)bad.push('轉向後大小不對');const dr=edClip.L.find(c=>c[3]===DOOR),sr=edClip.L.find(c=>c[3]===st),fr=edClip.L.find(c=>c[3]===FURNACE);if(dr[4]!==2)bad.push('門轉向 '+dr[4]);if(sr[4]!==2)bad.push('樓梯轉向 '+sr[4]);if(fr[4]!==1)bad.push('熔爐轉向 '+fr[4]);
      for(let i=0;i<3;i++)edTurn();if(JSON.stringify([...edClip.L].sort())!==c0)bad.push('轉四次沒有回到原樣');
      const q={x0:X,y0:Y+6,z0:Z,x1:X+4,y1:Y+9,z1:Z+5};edRun('貼上',edAt(q,false),q);T.step(20);if(getBlock(X,Y+6,Z)!==DOOR||getBlock(X,Y+7,Z)!==DOOR_TOP||meta.get(MK(X+2,Y+6,Z))!==4||getBlock(X+4,Y+6,Z+5)!==BRICK)bad.push('貼上不對');go('undo');if(all(q,b=>b)!==0)bad.push('貼上復原不對');
      // 用準心貼上
      setUI(null);edDo('paste');P.pitch=-.5;T.step(4);if(!edGhost||!edBox.visible)bad.push('沒有貼上預覽');const n0=edUn.length;edLast=0;useEditor();T.step(20);if(edUn.length!==n0+1&&n0<12)bad.push('準心貼上沒作用');go('undo');edDo('stop');
      // 太大、埋住自己、存檔前做完
      edA=[X,Y,Z];edB=[X+70,Y,Z];if(!edWhy(edDim()).includes('64'))bad.push('太長沒擋');edB=[X+40,Y+20,Z+40];if(!edWhy(edDim()))bad.push('太大沒擋');
      const bx=Math.floor(P.p.x),by=Math.floor(P.p.y),bz=Math.floor(P.p.z);edA=[bx-1,by,bz-1];edB=[bx+1,by+3,bz+1];edBlk=STONE;edDo('fill');dirtySave=true;save();if(edQ.length)bad.push('存檔前沒做完');if(SOLID[getBlock(bx,Math.floor(P.p.y),bz)]||P.p.y<by+3)bad.push('把自己埋住了 '+P.p.y);go('undo');
      newWorld(5);if(edA||edUn.length)bad.push('換世界後還留著');mode='survival';return bad}),'建造魔杖')}},
  {name:'自製藍圖：掃描、四個方向重蓋都一樣、扣材料、設計碼、壞碼不收、重開還在',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[];T.calm();localStorage.removeItem('mybp');mbpAll=[];mbpUsed=[];const[px,py,pz]=T.pad();clearMobs();clearEnts();trySpawn=()=>{};const flat=(X,Z)=>{for(let x=X-9;x<=X+9;x++)for(let z=Z-9;z<=Z+9;z++)for(let y=py-1;y<py+9;y++)setBlock(x,y,z,y<py?DIRT:AIR)};
      const X=px,Z=pz-5,st=PAL.find(b=>BL[b]&&BL[b].shape==='stair');batch(()=>flat(X,Z));
      // 5×4 的小屋：地板埋在地裡、有門、樓梯、梯子、熔爐、花盆、上鎖的寶箱內容不能跟著走
      batch(()=>{for(let x=0;x<5;x++)for(let z=0;z<4;z++){setBlock(X-2+x,py-1,Z+z,PLANKS);for(let y=0;y<3;y++)if(x===0||x===4||z===0||z===3)setBlock(X-2+x,py+y,Z+z,BRICK);setBlock(X-2+x,py+3,Z+z,COBBLE)}
        setBlock(X,py,Z+3,DOOR);meta.set(MK(X,py,Z+3),0);setBlock(X,py+1,Z+3,DOOR_TOP);setBlock(X-1,py,Z+1,st);meta.set(MK(X-1,py,Z+1),1);setBlock(X+1,py,Z+1,FURNACE);meta.set(MK(X+1,py,Z+1),5);setBlock(X+1,py+1,Z+1,FPOT);meta.set(MK(X+1,py+1,Z+1),FLOWER_R)});
      P.p.set(X+.5,py,Z+7.5);P.yaw=0;P.pitch=0;T.step(3);inv.fill(null);slot=0;inv[0]={id:BPRINT,n:1};mode='survival';
      const r={x0:X-2,x1:X+2,y0:py-1,y1:py+1,z0:Z,z1:Z+3};edA=[r.x0,r.y0,r.z0];edB=[r.x1,r.y1,r.z1];mbpScan=true;mbpFit();mbpForm='name';setUI('bp');
      if(mbpNew.D.h!==5)bad.push('沒有自動框到屋頂 '+mbpNew.D.h);if(mbpNew.D.base!==-1)bad.push('沒看出地板埋在地裡');if(!$('#mbname')||!$('#bplist .mbp'))bad.push('沒有取名表單或縮圖');
      $('#mbname').value='<b>我家</b>超級長的名字真的很長';$('[data-m=save]').click();if(mbpAll.length!==1||mbpScan)bad.push('沒存起來');const D=mbpAll[0];if([...D.n].length>12)bad.push('名字太長');if($('#bplist b b'))bad.push('名字沒有跳脫');if(!achieved.has('mybp'))bad.push('沒有成就');
      const pot=D.L.find(c=>c[3]===FPOT);if(!pot||pot[4]!=null)bad.push('花盆的花跟著走了');
      // 設計碼來回一樣；改一個字就不收
      const code=mbpCode(D),R=mbpRead('朋友傳的：\n'+code.slice(0,40)+'\n'+code.slice(40)+' 請收');if(!R||mbpCode(R)!==code||R.L.length!==D.L.length)bad.push('設計碼來回不同');if(mbpRead(code.slice(0,-1))||mbpRead(code.replace(/.(.{5})$/,'0$1').replace('TW1-','TW1-A'))||mbpRead('')||mbpRead('TW1-abc.def'))bad.push('壞碼也收');
      {const s='x|2|1|1|0|'+BEDROCK+','+CHEST+'|0,1',b='TW1-'+btoa(s)+'.'+mbpSum(s);if(mbpRead(b.replace(/=+/,'')))bad.push('含基岩的設計碼也收')}{const s='x|99|1|1|0|1|0.2r';if(mbpRead('TW1-'+btoa(s).replace(/=+$/,'')+'.'+mbpSum(s)))bad.push('太大的設計碼也收')}
      // 四個方向都蓋一次，再掃描回來要跟原本一樣
      const i=BPD.length;for(let a=0;a<4;a++){batch(()=>flat(X,Z));const f=[[0,-1],[1,0],[0,1],[-1,0]][a],rr=[-f[1],f[0]],o={x:X,y:py,z:Z,f,r:rr};P.p.set(X-f[0]*7+.5,py,Z-f[1]*7+.5);P.yaw=-a*Math.PI/2;bpSel=i;const w=bpWhy(o,bpGet(i));if(w){bad.push('方向 '+a+' 不能蓋：'+w);continue}
        inv.fill(null);for(const[id,n]of bpGet(i).need){let k=n;while(k>0){const t=Math.min(k,maxStack(id));addItem(id,t);k-=t}}bpBegin(o,bpGet(i));bpPut(1e9);if(inv.some(s=>s&&s.id!==BUCKET))bad.push('材料沒扣完');
        const cs=mbpUsed[0].c.map(c=>bpAt(o,c)),q={x0:Math.min(...cs.map(c=>c[0])),x1:Math.max(...cs.map(c=>c[0])),y0:py-1,y1:py+3,z0:Math.min(...cs.map(c=>c[2])),z1:Math.max(...cs.map(c=>c[2]))};const N=mbpFrom(q).D;N.n=D.n;if(mbpCode(N)!==code){const A=new Map(D.L.map(c=>[c.slice(0,3).join(),c]));bad.push('方向 '+a+' 蓋出來不同 '+N.w+'x'+N.d+' '+JSON.stringify(N.L.find(c=>{const e=A.get(c.slice(0,3).join());return!e||e[3]!==c[3]||e[4]!==c[4]})))}}
      // 介面：匯入、分享、刪除要按兩次
      setUI('bp');$('[data-m=code]').click();$('#mbcode').value='亂打';$('[data-m=load]').click();if(!mbpNote.includes('不對')||$('#mbcode').value!=='亂打')bad.push('壞碼沒有說明');$('#mbcode').value=code;$('[data-m=load]').click();if(mbpAll.length!==2)bad.push('匯入失敗');$('[data-m=share]').click();if(!$('#mbcode')||$('#mbcode').value!==code)bad.push('設計碼沒顯示');$('[data-m=cancel]').click();
      $('[data-m=del][data-i="1"]').click();if(mbpAll.length!==2)bad.push('按一次就刪了');$('[data-m=del][data-i="1"]').click();if(mbpAll.length!==1)bad.push('刪不掉');
      // 用準心掃描
      inv.fill(null);slot=0;inv[0]={id:BPRINT,n:1};$('[data-m=scan]').click();if(ui!==null||!mbpScan)bad.push('沒進入掃描');P.pitch=-.5;T.step(3);if(!edBox.visible)bad.push('掃描沒有框');edLast=0;useAction();edLast=0;P.yaw+=.3;T.step(2);useAction();if(ui!=='bp'||mbpForm!=='name')bad.push('選完兩角沒有取名 '+ui);$('#bpclose').click();if(mbpScan||mbpForm)bad.push('關掉後還在掃描');return bad}),'自製藍圖');
    await pg.load();none(await pg.eval(()=>{const n=mbpAll.length;localStorage.removeItem('mybp');return n===1?[]:['重開後剩 '+n+' 份']}),'自製藍圖')}},
  {name:'冒險夥伴：村莊出現、僱用、跟隨、打怪升級、裝備、背袋、倒下、存檔、道別',async run(pg){
    await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();const[px,py,pz]=T.pad();batch(()=>{for(let x=px-12;x<=px+12;x++)for(let z=pz-12;z<=pz+12;z++)for(let y=py-1;y<py+4;y++)setBlock(x,y,z,y<py?STONE:AIR)});clearMobs();clearEnts();trySpawn=()=>{};mode='survival';P.p.set(px+.5,py,pz+.5);inv.fill(null);slot=0;P.hp=20;
      villages.clear();let k=null;for(let a=0;a<60&&!k;a++)if(hash(a,941,0)<=.75)k=a+',0';villages.set(k,[px+.5,py,pz+.5]);cpnVT=0;T.step(3);const c=mobs.filter(m=>m.type==='mate');if(c.length!==1)bad.push('村莊出現 '+c.length+' 位');const m=c[0],d=m.md;cpnVT=0;T.step(3);if(mobs.filter(m=>m.type==='mate').length!==1)bad.push('重複出現');
      useMate(m,null);if(ui!=='mate')bad.push('沒打開面板');$('#matebox [data-a=hire]').click();if(ST.mates)bad.push('沒有綠寶石也能僱用');addItem(EMERALD,20);$('#matebox [data-a=hire]').click();if(cpnAll().length!==1||countItem(EMERALD)!==20-cpnPay(d)||!achieved.has('mate'))bad.push('僱用不對');setUI(null);
      // 跟著走、太遠會跟上來、叫他等就不動
      m.p.set(px+9.5,py,pz+.5);T.step(120);if(m.p.distanceTo(P.p)>4.5)bad.push('沒跟上 '+m.p.distanceTo(P.p).toFixed(1));m.p.set(px+.5,py,pz+60);T.step(40);if(m.p.distanceTo(P.p)>6)bad.push('太遠沒有回到身邊');d.st=1;const w=m.p.clone();P.p.x=px-9.5;T.step(90);if(m.p.distanceTo(w)>2.5)bad.push('叫他等還是走了');d.st=0;P.p.x=px+.5;
      // 三種職業都打得倒怪物，會拿到經驗；弓箭不傷村民
      for(const cl of[0,1,2]){d.c=cl;d.x=0;m.tgt=null;m.p.set(px+2.5,py,pz+.5);time=.6;const z=spawnMob('zombie',px+6.5,py,pz+.5);z.post=1;z.hp=10;z.burnT=99;const v=spawnMob('villager',px+4.5,py,pz+.5),vh=v.hp;let n=0;while(!z.dead&&n++<40){P.hp=20;P.hurtT=1;T.step(20)}if(!z.dead)bad.push(CPN_C[cl].n+'打不倒殭屍');if(d.x<2)bad.push(CPN_C[cl].n+'沒有經驗');if(v.hp<vh)bad.push(CPN_C[cl].n+'打到村民');removeMob(v);T.step(40)}
      // 裝備：武器變強、盔甲減傷、弓手只拿弓
      d.c=0;const a0=cpnDmg(d);inv.fill(null);inv[0]=mkStack(ISWORD,1);inv[1]=mkStack(DARMOR+1,1);inv[2]=mkStack(BOW,1);inv[3]={id:DIRT,n:5};useMate(m,null);$('#matebox [data-k=w]').click();if(document.querySelectorAll('#matebox .pick .mtc').length!==1)bad.push('武器清單不對');$('#matebox .pick .mtc').click();if(cpnDmg(d)<=a0||!d.w||inv[0])bad.push('武器沒裝上');$('#matebox [data-k="1"]').click();$('#matebox .pick .mtc').click();if(cpnPts(d)!==8||!m.R.A[1][0].visible)bad.push('胸甲沒裝上');if(cpnFits({c:1},'w',mkStack(ISWORD,1))||!cpnFits({c:1},'w',mkStack(BOW,1)))bad.push('弓手的武器不對');$('#matebox [data-k=w]').click();$('#matebox [data-a=off]').click();if(d.w||countItem(ISWORD)!==1)bad.push('武器拿不回來');setUI(null);
      // 撿東西：離玩家遠的才撿
      m.p.set(px+8.5,py,pz+.5);d.st=1;m.stay=null;const e=spawnItem(COBBLE,70,px+8.5,py+.5,pz+1.5,0,0,0);T.step(110,()=>{});e.age=9;T.step(30);if(d.bg.reduce((a,s)=>a+(s&&s.id===COBBLE?s.n:0),0)!==70)bad.push('沒撿到 '+JSON.stringify(d.bg));
      // 玩家打不到、怪打到會倒下、餵食站起來
      const h0=m.hp;hurtMob(m,5,P.p);if(m.hp!==h0)bad.push('玩家可以打夥伴');hurtMob(m,999,{x:0,z:0});if(m.dead||!(d.dn>0)||!mobs.includes(m))bad.push('倒下不對');inv[0]={id:BREAD,n:2};useMate(m,inv[0]);if(d.dn>0||m.hp<5||inv[0].n!==1)bad.push('餵食沒站起來');hurtMob(m,999,{x:0,z:0});d.dn=.05;T.step(10);if(d.dn>0||m.hp<10)bad.push('休息完沒起來');
      P.hp=9;d.c=2;d.st=0;m.p.set(px+2.5,py,pz+.5);m.heT=0;P.food=0;T.step(60);if(P.hp<=9)bad.push('療癒師沒補血');d.c=0;d.x=cpnNeed(4);dirtySave=true;save();window.__k=d.n;return bad}),'夥伴');
    await pg.eval(()=>{dirtySave=true;save(true)});await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[];T.calm();T.pad();trySpawn=()=>{};T.step(60);const L=cpnAll(),d=L[0],m=d&&cpnOf(d);if(L.length!==1||!m)return['重開後不見了 '+L.length];if(cpnLv(d)!==4||!d.ar[1]||d.ar[1].id!==DARMOR+1||!d.bg.some(s=>s&&s.id===COBBLE)||!m.R.A[1][0].visible)bad.push('重開後資料不對');
      inv.fill(null);useMate(m,null);const b=()=>$('#matebox [data-a=bye]');b().click();if(!cpnAll().length)bad.push('按一次就道別');b().click();if(cpnAll().length||mobs.includes(m)||countItem(COBBLE)!==70||countItem(DARMOR+1)!==1||ui!==null)bad.push('道別不對 '+countItem(COBBLE));if((ST.mtMem||{})[d.id]!==d.x)bad.push('等級沒記住');newWorld(9);if(cpnAll().length)bad.push('新世界還有夥伴');return bad}),'夥伴')}},
{name:'兩人同玩：連線、方塊、箱子、怪物、傷害、丟東西、離開',async run(pg,open){const b=await open(false);
  await pg.load();await pg.play();await b.load();await b.play();
  const home=await b.eval(()=>{localStorage.setItem('copname','小美');inv.fill(null);slot=0;addItem(DIAMOND,7);setBlock(Math.floor(P.p.x),80,Math.floor(P.p.z),BRICK);trySpawn=()=>{};tickDiary=()=>{};return{wid:ST.wid||0,seed,p:[Math.floor(P.p.x),80,Math.floor(P.p.z)]}});
  await pg.eval(()=>{T.calm();trySpawn=()=>{};localStorage.setItem('copname','阿明');tickDiary=()=>{};clearEnts();const[x,y,z]=T.pad();P.fallY=null;globalThis.Q=[x,y,z];setBlock(x+2,y,z,CHEST);getChest(MK(x+2,y,z)).s[0]=mkStack(BREAD,3);ST.days=5;setUI('coop')});
  await b.eval(()=>{setUI('coop')});
  // 邀請連結打開就會產生回覆碼（下面再正式連線）
  await b.eval(async()=>{await copMake();const c=copCode;copStop(true);copRole='';location.hash=c});await b.until("copStep==='guest'&&/^TWB-/.test(copCode)&&!location.hash",'點連結加入');await b.eval(()=>{copStop(true);copRole='';setUI('coop')});
  // 壞掉的連線碼不能把畫面弄壞
  const bad=await b.eval(async()=>{await copAnswer('TWA-亂寫');return copMsg});if(!bad.includes('不對'))throw new Error('壞的連線碼沒有提示');
  await pg.eval(()=>copMake());const o=await pg.eval('copCode');await b.eval(t=>copAnswer('你好 '+t+' 快來'),o);const a=await b.eval('copCode');if(!/^TWB-/.test(a))throw new Error('沒有產生回覆碼：'+await b.eval('copMsg'));
  await pg.eval(t=>copAccept(t),a);
  await b.until('copLive&&ready&&pending===0','客人進入世界',40000);await pg.until('copLive','主人連上');
  const g=await b.eval(()=>({n:copP.n,s:seed,days:ST.days,dia:inv.some(s=>s&&s.id===DIAMOND),fr:saveFrozen,ui}));if(g.n!=='阿明'||g.dia||!g.fr||g.ui!==null)throw new Error('客人進場狀態不對 '+JSON.stringify(g));
  const Q=await pg.eval('Q');
  await pg.eval(()=>{setUI(null);T.calm()});await b.eval(([x,y,z])=>{P.p.set(x-2+.5,y,z+.5);P.v.set(0,0,0);P.fallY=null;ready=false;tkey=''},Q);await b.until('ready&&pending===0','客人就位');
  await b.until(`getBlock(${Q[0]+2},${Q[1]},${Q[2]})===CHEST`,'客人看到箱子');
  // 兩邊都看得到對方
  await pg.until('copP.ok&&copP.p.distanceTo(P.p)<4&&copP.R&&copP.R.root.visible','主人看到客人');await b.until('copP.ok&&copP.R&&copP.R.root.visible','客人看到主人');
  // 方塊雙向
  await b.eval(([x,y,z])=>{setBlock(x-1,y+1,z+3,BRICK)},Q);await pg.until(`getBlock(${Q[0]-1},${Q[1]+1},${Q[2]+3})===BRICK`,'客人放的方塊到主人');
  await pg.eval(([x,y,z])=>{setBlock(x-1,y+1,z+3,AIR);setBlock(x,y+1,z+3,GLASS)},Q);await b.until(`getBlock(${Q[0]-1},${Q[1]+1},${Q[2]+3})===AIR&&getBlock(${Q[0]},${Q[1]+1},${Q[2]+3})===GLASS`,'主人改的方塊到客人');
  // 沙子只掉一次，不會變兩塊；門和按鈕兩邊一樣
  await b.eval(([x,y,z])=>{setBlock(x+3,y+5,z-3,SAND);setBlock(x-3,y,z-3,WIRE);setBlock(x-4,y,z-3,LAMP);setBlock(x-2,y,z-3,LEVER);setBlock(x+4,y,z+4,DOOR);setBlock(x+4,y+1,z+4,DOOR_TOP)},Q);
  await b.until(`getBlock(${Q[0]+3},${Q[1]},${Q[2]-3})===SAND`,'沙子掉到地上');await b.sleep(700);
  for(const[p,n]of[[pg,'主人'],[b,'客人']]){const c=await p.eval(([x,y,z])=>{let n=0;for(let k=-1;k<7;k++)if(getBlock(x+3,y+k,z-3)===SAND)n++;return n+ents.filter(e=>e.id===SAND).length},Q);if(c!==1)throw new Error(n+'那邊沙子變成 '+c+' 塊')}
  await b.eval(([x,y,z])=>{setSrc(x-2,y,z-3,true);meta.set(MK(x+4,y,z+4),5);setBlock(x+4,y,z+4,DOOR)},Q);await b.until(`getBlock(${Q[0]-4},${Q[1]},${Q[2]-3})===LAMP_ON`,'拉桿點亮燈');await pg.until(`meta.get('${Q[0]+4},${Q[1]},${Q[2]+4}')===5`,'門打開');
  // 作客時不能建立新世界
  const sd=await b.eval(async()=>{$('#newworld').click();await new Promise(r=>setTimeout(r,300));return[seed,ui]});if(sd[0]!==g.s||sd[1]!==null)throw new Error('作客時還能換世界');
  // 箱子：客人拿走麵包，主人那邊要少；同時開會被擋
  await b.eval(([x,y,z])=>openInv(2,null,MK(x+2,y,z)),Q);await b.until("copOpen&&!$('#inv').classList.contains('copwait')&&curChest&&curChest.s[0]&&curChest.s[0].id===BREAD",'客人看到箱子內容');
  await b.eval(()=>{curChest.s[0]=null;curChest.s[5]=mkStack(DIRT,9);renderInv()});await pg.until(`(c=>!c.s[0]&&c.s[5]&&c.s[5].id===DIRT)(getChest('${Q[0]+2},${Q[1]},${Q[2]}'))`,'箱子內容同步');
  await pg.eval(([x,y,z])=>openInv(2,null,MK(x+2,y,z)),Q);await pg.until('ui===null','同時開箱子會被擋');await b.eval(()=>{closeInv();setUI(null)});await b.sleep(300);
  // 怪物：主人生的客人看得到，客人打死後掉落物到客人這邊
  await pg.eval(([x,y,z])=>{clearMobs();const m=spawnMob('cow',x-2,y,z+3);globalThis.C=m;m.hp=3},Q);await b.until("mobs.some(m=>m.type==='cow'&&m.R.root.visible&&m.p.y>60)",'客人看到牛');
  await b.eval(()=>{clearEnts();const m=mobs.find(m=>m.type==='cow');hurtMob(m,20,P.p)});await pg.until('C.dead||!mobs.includes(C)','主人那邊的牛死掉');await b.until("ents.some(e=>e.id)||inv.some(s=>s&&(s.id===BEEF||s.id===LEATHER))",'掉落物到客人');
  // 殭屍追客人：扣客人的血，不扣主人的
  await pg.eval(([x,y,z])=>{time=.7;P.p.set(x+5.5,y,z+5.5);P.hp=20;globalThis.Z=spawnMob('zombie',x-1.5,y,z+.5);diff=2},Q);await b.eval(()=>{P.hp=20;armor.fill(null)});await b.until('P.hp<20','客人被殭屍打到',20000);
  if(await pg.eval('P.hp')<20)throw new Error('主人不該扣血');await pg.eval(()=>clearMobs());
  // 丟東西給對方
  await pg.eval(([x,y,z])=>{P.p.set(x+5.5,y,z+5.5);const e=spawnItem(EMERALD,2,copP.p.x,copP.p.y+.5,copP.p.z,0,0,0);e.thrown=true},Q);await b.until('inv.some(s=>s&&s.id===EMERALD&&s.n===2)','客人收到主人丟的東西');
  // 車船、裝飾、倒下提醒、睡覺
  await pg.eval(([x,y,z])=>{spawnBoat(x+2.5,y+.5,z-2.5,1);addDecor({type:'sign',x:x-4,y,z:z+4,floor:1,rot:0,ax:x-4,ay:y-1,az:z+4,text:'你好'})},Q);await b.until("[...cpqCars.values()].some(c=>c.k==='b')&&decor.some(d=>d.type==='sign'&&d.text==='你好')",'客人看到船和告示牌');
  await b.eval(()=>{const d=decor.find(d=>d.text==='你好');removeDecor(d,false,true);removeDecor(addDecor({type:'furn',x:d.x,y:d.y,z:d.z,floor:1,rot:1,seed:0,text:'',ax:d.ax,ay:d.ay,az:d.az}),false,true)});await pg.until("!decor.some(d=>d.text==='你好')",'客人拆掉的告示牌');
  await pg.until("$('#copcard')&&!$('#copcard').hidden&&$('#copcard .nm').textContent===copP.n",'朋友小卡').catch(async e=>{throw new Error(e.message+await pg.eval("JSON.stringify([ui,dead,P.hp,copLive,copMsg,copStep,copP&&copP.ok])")+await b.eval("JSON.stringify([ui,copLive,copMsg,copStep])"))});
  await pg.eval(()=>{startBloodMoon()});await b.until('bloodMoon','客人也看到血月');await pg.eval(()=>{bloodMoon=false;startBloodMoon=()=>{}});await b.until('!bloodMoon','血月一起結束');
  await pg.eval(()=>{time=.75;P.hp=20;clearMobs()});await b.until('daylight<.3&&!mobs.some(m=>m.D.hostile)','客人天黑');await b.eval(([x,y,z])=>{setBlock(x-3,y,z,BED);sleepIn(x-3,y,z)},Q);await pg.until('daylight>.35','客人睡覺後天亮',8000);await b.until('ui===null','客人醒來');
  // 傳話
  await b.eval(()=>copSay('<b>嗨</b>'));await pg.until("copLogs.some(l=>l[1]==='<b>嗨</b>')",'收到傳話');await pg.eval(()=>setUI('coop'));if(await pg.eval("!!document.querySelector('.copl div b b')"))throw new Error('傳話沒有過濾標籤');
  // 離開：客人的背包留在主人的世界，自己的世界原封不動
  await b.eval(()=>copLeave());await pg.until('!copLive&&ST.cog&&Object.values(ST.cog)[0]','主人記下客人的背包');
  if(!await pg.eval("Object.values(ST.cog)[0].inv.some(a=>a&&a[0]===EMERALD)"))throw new Error('客人的背包沒有記下來');
  await b.sleep(2500);await b.until("typeof BOOT==='object'&&BOOT.released&&ready&&!copBusy&&!saveFrozen",'客人回到自己的世界',30000);
  const h=await b.eval(p=>({dia:inv.some(s=>s&&s.id===DIAMOND&&s.n===7),gold:getBlock(...p)===BRICK,em:inv.some(s=>s&&s.id===EMERALD),wid:ST.wid||0}),home.p);if(!h.dia||!h.gold||h.em)throw new Error('客人自己的世界變了 '+JSON.stringify(h));
}},
{name:'防衛核心：放置、蓋塔、守波、失敗、存檔',async run(pg){await pg.load();await pg.play();
  const r=await pg.eval(async()=>{T.calm();trySpawn=()=>{};clearEnts();inv.fill(null);slot=0;const[x,y,z]=T.pad();for(let a=-26;a<=26;a++)for(let b=-26;b<=26;b++)if(Math.max(Math.abs(a),Math.abs(b))>6)setBlock(x+a,y-1,z+b,STONE);const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};
    craftSize=3;cgrid.fill(null);[GINGOT,DIAMOND,GINGOT,STONE,EMERALD,STONE,STONE,STONE,STONE].forEach((b,i)=>cgrid[i]=mkStack(b,1));const m=matchRecipe();ck(m&&m.out===TDCORE,'合成');cgrid.fill(null);
    addItem(TDCORE,1);P.p.set(x+.5,y,z+2.5);P.yaw=0;P.pitch=-.75;T.step(2);useAction();ck(ST.td&&!inv[0],'放下核心');T.step(3);ck(twMob(-1),'看得到核心');
    // 用準心打開面板
    P.p.set(ST.td.p[0],y,ST.td.p[2]+2.6);P.yaw=0;P.pitch=-.15;T.step(2);useAction();ck(ui==='td','打開面板 '+ui);
    twStart();ck(!twRun&&twMsg,'沒塔不能開始');
    const cl=q=>{const b=$('#twbody').querySelector(q);if(!b||b.disabled)bad.push('按不到 '+q);else b.click()};
    renderBastion();cl('[data-i="0"]');cl('[data-b="0"]');cl('[data-i="4"]');cl('[data-b="1"]');ck(ST.td.en===20&&ST.td.sl[0]&&ST.td.sl[4],'蓋塔扣能量 '+ST.td.en);T.step(20);ck(twMob(0)&&twMob(4),'塔的模型');
    if(!twMob(0))return[...bad,JSON.stringify([ST.td,twSpot(0),y,ready,mobs.map(m=>[m.type,m.twi]),[...tickTold]])];const hp=twMob(0).hp;hurtMob(twMob(0),50,P.p);ck(twMob(0).hp===hp,'塔不會被打壞');
    ST.td.en=999;cl('[data-i="4"]');cl('[data-i="4"]');cl('[data-a="up"]');cl('[data-a="up"]');ck(ST.td.sl[4][1]===3,'升級');
    cl('[data-i="2"]');cl('[data-b="2"]');cl('[data-i="6"]');cl('[data-b="3"]');
    const em=countItem(EMERALD);time=.2;cl('[data-a="go"]');ck(twRun&&ui===null,'開始第一波');
    let far=0,seen=0;P.p.set(ST.td.p[0]+1,y+8,ST.td.p[2]);P.fly=true;mode='creative';mode='survival';
    for(let i=0;i<90&&twRun;i++){T.step(30,()=>{P.hp=20;P.fly=true;P.v.set(0,0,0);P.p.y=y+8});seen=Math.max(seen,twRun?twRun.list.length:0)}
    ck(!twRun&&ST.td.w===1&&ST.tdBest===1,'守住第一波 '+JSON.stringify([ST.td.w,!!twRun,twRun&&twRun.list.map(m=>[m.type,m.p.x|0,m.p.y|0,m.p.z|0,m.hp]),ST.td.hp]));ck(seen>0,'有怪物');
    // 沒有塔打得到的時候核心會壞
    ST.td.sl=[[4,1],0,0,0,0,0,0,0];ST.td.hp=6;P.fly=true;twStart();for(let i=0;i<90&&twRun;i++)T.step(30,()=>{P.hp=20;P.v.set(0,0,0);P.p.y=y+8});ck(!twRun&&ST.td.w===0&&ST.td.hp===100&&!ST.td.sl[0],'核心壞掉重來 '+JSON.stringify([!!twRun,ST.td]));ck(!mobs.some(m=>m.twd),'怪物清掉');
    ST.td.sl[2]=[3,2];ST.td.en=77;P.fly=false;dirtySave=true;save(true);return bad});
  none(r,'防衛核心');await pg.load();await pg.play();await pg.until("ST.td&&ST.td.en===77&&twMob(2)&&twMob(2).type==='twbolt'",'重新載入後塔還在');
  none(await pg.eval(()=>{const bad=[];twSel=null;setUI('td');twAct({a:'pack'});if(!ST.td)bad.push('要再按一次才收');twAct({a:'pack'});if(ST.td||!countItem(TDCORE)||mobs.some(m=>m.tw))bad.push('收起核心');return bad}),'收起核心')}},
{name:'備份點：自動留、挑選保留、回到以前、反悔、刪世界一起刪',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickDiary=()=>{};inv.fill(null);
    // 保留規則：最近 4 份＋前 3 天各一份＋自己留的 3 份
    const n=Date.now(),L=[];for(let i=0;i<8;i++)L.push({t:n-i*6e5,w:'a'});for(let d=1;d<6;d++)for(let i=0;i<3;i++)L.push({t:n-d*864e5-i*6e5,w:'a'});for(let i=0;i<5;i++)L.push({t:n-i*1e6-7,w:'m'});const k=snsKeep(L);ck(k.filter(q=>q.w==='m').length===3,'自己留的 3 份');ck(k.filter(q=>q.w==='a').length===7,'自動的 7 份 '+k.filter(q=>q.w==='a').length);ck(k.every((q,i)=>!i||q.t<=k[i-1].t),'新的在前面');
    addItem(DIAMOND,5);const x=Math.floor(P.p.x),z=Math.floor(P.p.z);globalThis.X=[x,75,z];setBlock(x,75,z,BRICK);snsBusy=false;await snsLoad();const c=snsL.length;ck(await snsTake('m'),'留一份');ck(snsL.length===c+1&&/^data:image/.test(snsL[0].img),'有縮圖');
    // 弄丟東西、弄壞方塊
    inv.fill(null);addItem(DIRT,3);setBlock(x,75,z,AIR);ST.hc=1;ck(!await snsTake('m'),'一命模式不留');ST.hc=0;return bad}),'備份點');
  // 從畫面上回到以前（要按兩次）
  await pg.eval(()=>{setUI('menu');return openSnaps()});await pg.eval(()=>{const t=snsL.find(q=>q.w==='m').t;globalThis.OLD=1;$('#snsgrid').querySelector('[data-t="'+t+'"]').click()});if(await pg.eval('saveFrozen'))throw new Error('按一次就回去了');
  const p=await pg.eval('X');await pg.eval(()=>{$('#snsgrid .warn').click()});await pg.until("typeof OLD==='undefined'&&typeof BOOT==='object'&&BOOT.released&&ready&&pending===0",'重新載入',30000);
  none(await pg.eval(async p=>{const bad=[];if(getBlock(...p)!==BRICK)bad.push('方塊沒有回來');if(countItem(DIAMOND)!==5)bad.push('鑽石沒有回來');await wlLoad();await snsLoad();const b=snsL.find(q=>q.w==='b');if(!b)bad.push('沒有留下回去之前的樣子');else{globalThis.OLD=1;snsBack(b.t)}return bad},p),'回到以前');
  await pg.until("typeof OLD==='undefined'&&typeof BOOT==='object'&&BOOT.released&&ready&&pending===0",'反悔後重新載入',30000);
  none(await pg.eval(async p=>{const bad=[];if(getBlock(...p)===BRICK||countItem(DIRT)!==3)bad.push('反悔沒有回到後來的樣子');await wlLoad();const id=wlId();await wlCreate(5,0);if(snsL.length&&snsW===snsKey())bad.push('新世界不該有別人的備份點');if(!await wlDelete(id))bad.push('刪不掉');await new Promise(r=>setTimeout(r,400));
    const keys=await new Promise(r=>{const q=idbDB.transaction('save').objectStore('save').getAllKeys();q.onsuccess=()=>r(q.result)});if(keys.some(k=>k.startsWith('s:'+id)))bad.push('刪掉的世界還留著備份點');return bad},p),'反悔和刪除')}},
{name:'火車：放置、接車廂、來回、車站裝卸、補煤、上下車、拆除、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickDiary=()=>{};clearEnts();inv.fill(null);slot=0;const[x,y,z]=T.pad();batch(()=>{for(let a=-3;a<=24;a++)for(let b=-3;b<=3;b++){setBlock(x+a,y-1,z+b,STONE);for(let c=0;c<3;c++)setBlock(x+a,y+c,z+b,AIR)}for(let a=0;a<=20;a++)setBlock(x+a,y,z,RAIL)});
    // 盡頭轉個彎
    batch(()=>{setBlock(x+21,y,z,RAIL);setBlock(x+21,y,z+1,RAIL);setBlock(x+21,y,z+2,RAIL)});
    setBlock(x+2,y,z+1,CHEST);const A=getChest(MK(x+2,y,z+1));A.s.fill(null);A.s[0]=mkStack(IINGOT,64);A.s[1]=mkStack(COALI,40);A.s[2]=mkStack(BREAD,5);setBlock(x+15,y,z-1,CHEST);const B=getChest(MK(x+15,y,z-1));B.s.fill(null);
    addItem(LOCO,1);addItem(WAGON,3);P.yaw=-Math.PI/2;P.p.set(x+4.5,y,z+2.5);P.pitch=0;trnPlace({b:RAIL,x:x+4,y,z},LOCO);const t=trnAll()[0];ck(t&&!countItem(LOCO),'放火車頭');slot=inv.findIndex(s=>s&&s.id===WAGON);trnPlace({b:RAIL,x:x+4,y,z},WAGON);trnPlace({b:RAIL,x:x+4,y,z},WAGON);ck(t.w.length===2&&countItem(WAGON)===1,'接兩節 '+t.w.length);
    T.step(3);const G=trnGfx.get(t);ck(G&&G.cars.length===3,'模型');const gap=()=>{let m=0;for(let i=1;i<3;i++)m=Math.max(m,Math.abs(Math.hypot(G.cars[i].px-G.cars[i-1].px,G.cars[i].pz-G.cars[i-1].pz)-1.22));return m};ck(gap()<.02,'車廂間距');
    // 設成裝貨站，再到另一頭設卸貨站
    trnCur=t;t.g=0;trnAct('st');ck(t.s.length===1&&t.s[0][3]===0,'設車站');t.s.push([x+17,y,z,1]);t.f=10;t.si=-1;t.d=1;t.g=2;
    let mx=0,mn=1e9,load=0,mg=0;for(let i=0;i<150&&!(B.s.some(s=>s&&s.id===IINGOT)&&B.s.filter(s=>s&&s.id===IINGOT).reduce((q,s)=>q+s.n,0)===64);i++){T.step(15,()=>{P.hp=20;P.p.set(x+8.5,y,z+2.8);P.v.set(0,0,0);mx=Math.max(mx,t.x);mn=Math.min(mn,t.x);mg=Math.max(mg,gap())});if(t.w.some(w=>w.some(s=>s&&s.id===IINGOT)))load=1}
    ck(load,'裝上貨');ck(B.s.some(s=>s&&s.id===IINGOT&&s.n===64),'鐵錠送到 '+JSON.stringify([t.x-x,t.f,t.d,t.v,t.s,A.s.slice(0,3),B.s.slice(0,2)]));ck(!A.s[0],'原本的箱子空了');ck(t.f>60,'自己補煤 '+t.f);ck(mg<.5,'轉彎時車廂沒散 '+mg.toFixed(2));
    // 拿掉車站，跑到盡頭會自己回頭
    t.s=[];let turned=0,ld=t.d;t.f=600;for(let i=0;i<60;i++){T.step(15,()=>{P.p.set(x+8.5,y,z+2.8);P.v.set(0,0,0)});if(t.d!==ld){turned++;ld=t.d}}ck(turned>=2,'來回開 '+turned);
    // 上車、下車
    trnCur=t;setUI('trn');trnAct('ride');ck(P.riding&&P.riding.trn===t&&ui===null,'上車');const px=P.p.x;T.step(40);ck(Math.hypot(P.p.x-G.cars[0].px,P.p.z-G.cars[0].pz)<.2,'跟著走');dismount();ck(!P.riding,'下車');
    // 有東西的車廂拆不掉
    t.g=0;for(let i=0;i<20;i++)T.step(10);t.w[1][0]=mkStack(DIRT,1);removeCart(G.cars[2],true);ck(t.w.length===2,'有貨不能拆');t.w[1][0]=null;removeCart(G.cars[2],true);ck(t.w.length===1&&countItem(WAGON)===2,'拆車廂');
    t.w[0][3]=mkStack(DIAMOND,3);t.f=123;dirtySave=true;save(true);return bad}),'火車');
  await pg.load();await pg.play();await pg.until("trnAll().length===1&&trnGfx.size===1&&trnAll()[0].w[0][3].id===DIAMOND",'重新載入後火車還在');
  none(await pg.eval(()=>{const bad=[];clearEnts();const t=trnAll()[0];setBlock(t.x,t.y,t.z,AIR);T.step(3);if(trnAll().length||trnGfx.size)bad.push('鐵軌拆掉火車要散開');if(!ents.some(e=>e.id===DIAMOND)&&!countItem(DIAMOND))bad.push('貨物要掉出來');return bad}),'拆鐵軌')}},
{name:'鐵軌坡道：形狀、四個方向上下坡、下坡加速、爬不上會滑回、加速鐵軌、火車過山',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickDiary=()=>{};const[x,y,z]=T.pad();const wipe=()=>{clearCarts();for(const t of[...trnAll()])trnHide(t);ST.trains=[];batch(()=>{for(let a=-14;a<=14;a++)for(let b=-14;b<=14;b++){setBlock(x+a,y-1,z+b,STONE);for(let c=0;c<7;c++)setBlock(x+a,y+c,z+b,AIR)}})};
    // 一座山：平 3、上 4、頂 3、下 4、平 3
    const H=[0,0,0,0,1,2,3,4,4,4,4,3,2,1,0,0,0,0];P.fly=true;P.p.set(x+.5,y+6,z+9.5);
    const hill=(k,b=RAIL)=>{wipe();const[dx,dz]=SIDES[k];batch(()=>H.forEach((h,i)=>{const X=x+dx*(i-8),Z=z+dz*(i-8);for(let c=0;c<h;c++)setBlock(X,y+c,Z,STONE);setBlock(X,y+h,Z,b)}));return i=>[x+dx*(i-8),y+H[i],z+dz*(i-8)]};
    for(const k in SIDES){const at=hill(k),sh=H.map((_,i)=>railShape(...at(i)));ck(sh[3]==='u'+k&&sh[6]==='u'+k,k+' 上坡 '+sh);ck(sh[11]==='u'+OPP[k]&&sh[14]==='u'+OPP[k],k+' 下坡 '+sh);ck(sh[0][0]!=='u'&&sh[8][0]!=='u'&&sh[17][0]!=='u',k+' 平的 '+sh);
      // 頂端推一下：往下加速、到底停在盡頭
      const c=spawnCart(...at(10),OPP[k]);c.v=.8;let mx=0,jump=0,py=c.py;for(let i=0;i<30;i++)T.step(10,()=>{mx=Math.max(mx,Math.abs(c.v));jump=Math.max(jump,Math.abs(c.py-py));py=c.py});ck(c.y===y&&mx>4,k+' 滑下來 '+[c.y-y,mx.toFixed(1)]);ck(jump<.4,k+' 高度連續 '+jump.toFixed(2));clearCarts();
      // 沒有動力爬不上去，會滑回來
      const d=spawnCart(...at(1),OPP[k]);d.v=3;let top=0;for(let i=0;i<40;i++)T.step(10,()=>{top=Math.max(top,d.py-y)});ck(top>.3&&top<3&&d.py-y<.2,k+' 滑回來 '+[top.toFixed(1),(d.py-y).toFixed(1)]);clearCarts();
      const at2=hill(k,PRAIL),e=spawnCart(...at2(0),OPP[k]);e.v=1;let hi=0;for(let i=0;i<30;i++)T.step(10,()=>{hi=Math.max(hi,e.py-y)});ck(hi>3.9&&Math.abs(e.x-x)+Math.abs(e.z-z)>=8,k+' 加速鐵軌過山 '+hi.toFixed(1))}
    // 火車接兩節過山再回來
    const at=hill('e'),t={x:at(4)[0],y:at(4)[1],z,from:'w',t:.5,d:1,g:2,f:600,w:[],s:[]};t.x=at(3)[0];t.y=y;ST.trains=[t];ck(trnHook(t)&&trnHook(t),'接車廂');let hi=0,turn=0,ld=1,sep=0;for(let i=0;i<150;i++){T.step(10);const G=trnGfx.get(t);if(!G){bad.push('火車不見了');break}hi=Math.max(hi,t.y-y);for(let j=1;j<3;j++)sep=Math.max(sep,Math.abs(Math.hypot(G.cars[j].px-G.cars[j-1].px,G.cars[j].pz-G.cars[j-1].pz)-1.22));if(t.d!==ld){turn++;ld=t.d}}
    ck(hi===4&&turn>=2&&sep<.05,'火車過山 '+[hi,turn,sep.toFixed(2),t.x-x,t.y-y]);
    // 平的十字路口旁邊有高一格的鐵軌，直線不變
    wipe();batch(()=>{for(let a=-2;a<=2;a++)setBlock(x+a,y,z,RAIL);setBlock(x,y,z+1,STONE);setBlock(x,y+1,z+1,RAIL)});ck(railShape(x,y,z)==='ew','直線優先 '+railShape(x,y,z));wipe();return bad}),'坡道')}},
{name:'水族箱：相連、放魚、撈魚、餵食繁殖、底砂燈光、拆掉、存檔、舊存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickDiary=()=>{};clearEnts();inv.fill(null);slot=0;const[x,y,z]=T.pad(),mk=(a,b,rot,text='')=>addDecor({type:'furn',x:x+a,y,z:z+b,floor:1,rot,ax:x+a,ay:y-1,az:z+b,seed:6,text});
    const A=[mk(-1,-3,0,String(F_KOI)),mk(0,-3,2),mk(1,-3,0)],side=mk(2,-3,1);ck(aquRun(A[1]).length===3&&aquRun(A[1])[0]===A[0],'相連三格 '+aquRun(A[1]).length);ck(aquRun(side).length===1,'轉向的不相連');ck(aquGet(A[0]).f[0]===F_KOI,'舊存檔一條魚');
    inv[0]=mkStack(F_CLOWN,12);for(let i=0;i<11;i++)aquUse(A[1]);ck(countItem(F_CLOWN)===1&&A.every(d=>aquGet(d).f.length===4),'放滿 12 條 '+countItem(F_CLOWN));aquUse(A[1]);ck(countItem(F_CLOWN)===1,'滿了不能再放');
    T.step(40);const q=aquL.find(q=>q.R.includes(A[0]));ck(q&&q.F.length===12,'立體的魚');let out=0,lo=9,hi=-9;T.step(900,()=>{for(const f of q.F){lo=Math.min(lo,f.u);hi=Math.max(hi,f.u);if(f.u<.15||f.u>2.85||f.y<.4||f.y>.84||Math.abs(f.w)>.25)out++}});ck(!out,'魚跑出水槽 '+out);ck(hi-lo>1.8,'游過整個水槽 '+(hi-lo).toFixed(1));
    slot=5;aquUse(A[0]);ck(ui==='aqu','打開畫面');const n=countItem(F_CLOWN);$('#aqubody [data-a="o'+F_CLOWN+'"]').click();ck(countItem(F_CLOWN)===n+1,'撈起來');$('#aqubody [data-a="o'+F_CLOWN+'"]').click();$('#aqubody [data-a="sand"]').click();$('#aqubody [data-a="lamp"]').click();ck(A.every(d=>aquGet(d).s===1&&aquGet(d).off),'底砂和燈一起換');
    ck(/種子/.test(aquFeed(A)),'沒種子不能餵');addItem(SEEDS,3);aquFeed(A);ck(countItem(SEEDS)===2&&/餵過/.test(aquFeed(A)),'一天一次');setUI(null);
    const tot=()=>A.reduce((s,d)=>s+aquGet(d).f.length,0),t0=tot(),r=Math.random;Math.random=()=>.1;ST.days=(ST.days||0)+1;aquT=0;T.step(3);T.step(60);Math.random=r;ck(tot()===t0+1,'隔天多一條 '+[t0,tot()]);
    // 中間拆掉：魚掉出來，兩邊分開
    const m=aquGet(A[1]).f.length;clearEnts();P.p.set(x+.5,y,z+4.5);removeDecor(A[1],true);ck(ents.filter(e=>FISHY.has(e.id)).reduce((s,e)=>s+(e.n||1),0)===m,'魚掉出來');T.step(40);ck(aquL.length===3,'拆開變成各自的 '+aquL.length);clearEnts();dirtySave=true;save(true);return bad}),'水族箱');
  await pg.load();await pg.play();none(await pg.eval(()=>{const L=decor.filter(aquIs),bad=[];if(L.length!==3)bad.push('剩 '+L.length+' 格');if(!L.some(d=>aquGet(d).f.includes(F_KOI)&&aquGet(d).s===1&&aquGet(d).off))bad.push('魚、底砂、燈要留著 '+L.map(d=>d.text));return bad}),'讀檔')}},
{name:'接下來可以試試：每一項都對得上成就和指南、依狀況推薦、換一批、翻到指南',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();clearMobs();trySpawn=()=>{};inv.fill(null);const G=new Set([...document.querySelectorAll('.guide summary')].map(s=>s.textContent.trim())),keys=new Set();
    for(const q of IDEAS){ck(ACHV.some(a=>a[0]===q[0]),'沒有成就 '+q[0]);ck(G.has(q[1]),'指南沒有 '+q[1]);ck(isBlock(q[2])&&BL[q[2]]||IT[q[2]],'圖示 '+q[0]);ck(!keys.has(q[0]),'重複 '+q[0]);keys.add(q[0]);try{q[5]()}catch(e){bad.push(q[0]+' '+e.message)}ck(!/右鍵|左鍵|按 [A-Z]/.test(q[3]+q[4]),'字眼 '+q[0])}
    achieved.clear();ST.days=0;time=.2;const has=k=>idaPool().some(q=>q[0]===k);ck(!has('rail'),'沒材料不推薦');addItem(IINGOT,12);ck(has('rail'),'有鐵錠推薦礦車');achieved.add('rail');ck(!has('rail')&&has('train')&&has('coaster'),'做過就換下一步');
    addItem(F_KOI,2);addItem(PLANKS,20);addItem(STRING,4);addItem(PAPER,8);addItem(EMERALD,9);achieved.add('sleep');achieved.add('trade');const m=spawnMob('villager',P.p.x+3,P.p.y,P.p.z);ck(has('quest'),'村民在旁邊');idaPick();ck(idaNow.length===3&&idaNow[0][6]===2,'三件，把握當下的在前 '+idaNow.map(q=>q[0]));const a=idaNow.map(q=>q[0]);idaPick(true);ck(!idaNow.some(q=>a.includes(q[0])),'換一批不重複');
    setUI('menu');document.querySelector('#mtabs [data-t="guide"]').click();ck(!$('#ideas').hidden&&document.querySelectorAll('.idg [data-g]').length===3,'選單上三張');const b=document.querySelector('.idg button');b.click();const d=[...document.querySelectorAll('.guide details')].find(d=>d.classList.contains('idf'));ck(d&&d.open&&d.querySelector('summary').textContent===b.dataset.g,'翻到指南');const r=d.getBoundingClientRect();ck(r.top<innerHeight&&r.bottom>0,'捲到看得見');
    mode='creative';renderIdeas();ck($('#ideas').hidden,'創造模式不出現');mode='survival';return bad}),'推薦')}},
{name:'建材：新編號、合成、階梯轉角與倒放、台階合併、矮牆玻璃片、存檔',async run(pg){await pg.load();await pg.play();
  const p0=await pg.eval(()=>{T.calm();trySpawn=()=>{};tickDiary=()=>{};inv.fill(null);slot=0;return T.pad()});
  none(await pg.eval(async([x,y,z])=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};const N=BL.map((d,i)=>i).filter(i=>i>=1024&&BL[i]);ck(N.length>=40,'數量 '+N.length);for(const i of N){ck(isBlock(i)&&PAL.includes(i)&&iconURL(i,32).length>100,'方塊 '+i);ck(isMapleLeaf(i)||isWFlower(i)||i===STOCKF||RECIPES.some(r=>r.out===i||r.id===i||JSON.stringify(r).includes(String(i))),'沒有配方 '+iname(i))}ck(!isBlock(300)&&!isBlock(566)&&!SOLID[300],'物品不是方塊');
    batch(()=>{for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){setBlock(x+a,y-1,z+b,STONE);for(let c=0;c<5;c++)setBlock(x+a,y+c,z+b,AIR)}});
    const put=(a,b,c,id,m)=>{meta.set(MK(x+a,y+b,z+c),m);setBlock(x+a,y+b,z+c,id)},vol=(a,b,c)=>shapeParts(x+a,y+b,z+c,getBlock(x+a,y+b,z+c)).slice(1).reduce((s,q)=>s+(q[3]-q[0])*(q[4]-q[1])*(q[5]-q[2]),0);
    // 一圈屋簷往中間上升：四個角都是外角；反過來一圈往外上升是內角
    const ring=(m,M)=>{for(let i=-2;i<=2;i++){if(Math.abs(i)<2){put(i,0,-2,BXST+2,m[0]);put(i,0,2,BXST+2,m[1])}put(-2,0,i,BXST+2,m[2]);put(2,0,i,BXST+2,m[3])}put(-2,0,-2,BXST+2,m[0]);put(2,0,-2,BXST+2,m[0]);put(-2,0,2,BXST+2,m[1]);put(2,0,2,BXST+2,m[1])};
    ring([2,3,0,1]);for(const[a,c]of[[-2,-2],[2,-2],[-2,2],[2,2]])ck(Math.abs(vol(a,0,c)-.125)<1e-6,'外角 '+[a,c,vol(a,0,c)]);ck(vol(0,0,-2)===.25,'直的不變');
    ring([3,2,1,0]);for(const[a,c]of[[-2,-2],[2,-2],[-2,2],[2,2]])ck(Math.abs(vol(a,0,c)-.375)<1e-6,'內角 '+[a,c,vol(a,0,c)]);
    put(0,2,0,BXST,4);const q=shapeBoxes(x,y+2,z,BXST);ck(q.some(b=>b[1]===y+2.5&&b[4]===y+3&&b[0]===x&&b[3]===x+1),'倒放的平面在上半');setBlock(x,y+2,z,AIR);meta.delete(MK(x,y+2,z));
    // 台階：上半、下半、碰撞、合併
    batch(()=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=0;c<4;c++)setBlock(x+a,y+c,z+b,AIR)});put(0,2,0,BXSL,8);P.fly=false;P.p.set(x+.5,y,z+.5);P.v.set(0,9,0);let top=0;T.step(40,()=>{top=Math.max(top,P.p.y-y)});ck(top>.6&&top<.75,'頭頂到上半台階 '+top.toFixed(2));P.p.set(x+.5,y+3.4,z+.5);P.v.set(0,0,0);P.fallY=null;T.step(60);ck(Math.abs(P.p.y-y-3)<.02,'站在上半台階 '+(P.p.y-y).toFixed(2));setBlock(x,y+2,z,AIR);
    P.p.set(x+.5,y,z+3.5);P.v.set(0,0,0);P.yaw=0;P.pitch=-.42;P.fallY=null;T.step(2);inv[0]=mkStack(BXSL+1,8);slot=0;const h=ray(reach());ck(h&&h.n[1]===1,'看地板');useAction();const t=[h.x,h.y+1,h.z];ck(getBlock(...t)===BXSL+1&&!(meta.get(MK(...t))&8),'放下半台階');P.pitch=-.273;T.step(12);useAction();ck(getBlock(...t)===BRICK&&inv[0].n===6,'兩個合成整塊 '+iname(getBlock(...t)));
    // 對著牆的上半部放
    setBlock(...t,AIR);batch(()=>{for(let c=0;c<4;c++)setBlock(x,y+c,z,STONE)});P.p.set(x+.5,y,z+3.2);P.pitch=.06;T.step(12);const g=ray(reach());ck(g&&g.n[2]===1&&g.hy>.5,'看牆的上半 '+(g&&g.hy));useAction();ck(meta.get(MK(g.x,g.y,g.z+1))===8,'貼在上半');setBlock(g.x,g.y,g.z+1,AIR);T.step(12);inv[0]=mkStack(BXST+1,4);useAction();ck((meta.get(MK(g.x,g.y,g.z+1))|0)===7,'階梯倒放 '+meta.get(MK(g.x,g.y,g.z+1)));
    put(4,0,4,BXWA,0);put(5,0,4,BXWA,0);put(3,0,4,BXWA,0);put(-4,0,4,BXPN,0);put(-5,0,4,BXPN+1,0);ck(shapeParts(x+4,y,z+4,BXWA).length===2&&shapeParts(x-4,y,z+4,BXPN).length===2,'相連');dirtySave=true;save(true);return bad},p0),'建材');
  await pg.load();await pg.play();none(await pg.eval(([x,y,z])=>{const bad=[];for(const[a,c,b]of[[4,4,BXWA],[-4,4,BXPN],[-5,4,BXPN+1]])if(getBlock(x+a,y,z+c)!==b)bad.push('讀檔 '+[a,c,getBlock(x+a,y,z+c)]);if(!inv[0]||inv[0].id!==BXST+1)bad.push('背包裡的建材');return bad},p0),'讀檔')}},
{name:'樹種：各地形長對的樹、同種配方優先、混著用、扣材料、合成書、樹苗、柵欄門',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};inv.fill(null);slot=0;cgrid.fill(null);craftSize=3;
    const at=(...L)=>{cgrid.fill(null);L.forEach((id,i)=>{if(id)cgrid[i]={id,n:1}});const r=matchRecipe();cgrid.fill(null);return r?r.out:0};
    for(let k=0;k<4;k++){const L=BXWD+k*8,p=L+1;ck(at(L)===p,'原木做同色木板 '+k);ck(at(p,0,0,p,p,0,p,p,p)===p+1&&at(p,p,p)===p+2,'同色階梯台階 '+k);ck(at(p,p,0,p,p)===CRAFT,'做工作台 '+k);ck(FUEL[L]&&SMELT[L]===CHARCOAL&&FUEL[p],'燃料 '+k)}
    ck(at(PLANKS)===0&&at(LOG)===PLANKS,'原本的木頭');ck(at(BXWD+1,PLANKS,0,BXWD+9,BXWD+17)===CRAFT,'混色工作台');ck(at(BXWD+1,PLANKS,BXWD+9)===SLAB_P,'混色台階');ck(at(BXWD+1,STICK,BXWD+1,BXWD+1,STICK,BXWD+1)===BXWD+4,'白樺柵欄');ck(at(COBBLE,PLANKS)===0,'別的不受影響');
    addItem(BXWD+9,5);addItem(PLANKS,2);ck(countItem(PLANKS)===7&&countItem(BXWD+9)===5,'數量');takeItem(PLANKS,3);ck(countItem(BXWD+9)===4&&countItem(PLANKS)===4,'先扣一般木板 '+countItem(BXWD+9));const rc=RECIPES.findIndex(r=>r.out===CRAFT);ck(canMake(RECIPES[rc]),'合成書看得懂');useRecipe(rc);ck(cgrid.filter(c=>c&&c.id===BXWD+9).length===4,'排進去的是松木');cgrid.fill(null);inv.fill(null);
    addItem(BXWD+17,3);addItem(STICK,2);const pk=RECIPES.findIndex(r=>r.out===WPICK);ck(qcMake(RECIPES[pk],1)===1&&countItem(WPICK)===1&&!countItem(PLANKS),'快速合成');
    // 世界裡的樹
    const want={taiga:BXWD+8,cherry:BXWD+16,jungle:BXWD+24},got={},wrong=[];const G={};for(let i=0;i<1600&&(!got.taiga||!got.cherry||!got.jungle||!got.plains);i++){const cx=(i%40-20)*5,cz=((i/40|0)-20)*5,bio=column(cx*16+8,cz*16+8).bio;if(got[bio]||!want[bio]&&bio!=='plains'||(G[bio]=(G[bio]||0)+1)>14)continue;const ch=gen(cx,cz),d=(ch||{}).data;if(!d)continue;const S=new Set(d);if(bio==='plains'){if(S.has(BXWD))got.plains=1}else if(S.has(want[bio]))got[bio]=1}
    ck(got.taiga||!G.taiga,'針葉林松木');ck(got.cherry||!G.cherry,'櫻花木');ck(got.jungle||!G.jungle,'叢林木');ck(got.plains,'草原有白樺 '+JSON.stringify([got,G]));
    const[x,y,z]=T.pad();setBlock(x,y-1,z-3,GRASS);const c0=column;column=(a,b)=>({...c0(a,b),bio:'cherry'});growTree(x,y,z-3);column=c0;ck(getBlock(x,y,z-3)===BXWD+16&&getBlock(x+1,y+3,z-3)===PINKLEAF,'樹苗長成櫻花樹');
    setBlock(x+2,y,z,BXWD+13);P.p.set(x+.5,y,z+.5);P.yaw=-Math.PI/2;P.pitch=-.5;inv.fill(null);T.step(2);const h=ray(4);if(h&&h.b===BXWD+13){useAction();ck((meta.get(MK(x+2,y,z))|0)&2&&getBlock(x+2,y,z)===BXWD+13,'柵欄門打得開')}else bad.push('沒對準柵欄門');return bad}),'樹種')}},
{name:'電路元件：中繼器延遲與方向、反相器、閃燈、偵測鐵軌、讀檔後繼續',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();inv.fill(null);slot=0;craftSize=3;
    const at=(...L)=>{cgrid.fill(null);L.forEach((id,i)=>{if(id)cgrid[i]={id,n:1}});const r=matchRecipe();cgrid.fill(null);return r?r.out:0};
    ck(at(STICK,WIRE,STICK,STONE,STONE,STONE)===GTR&&at(WIRE,STICK,0,STONE,STONE)===GTN&&at(IINGOT,0,IINGOT,IINGOT,PLATE,IINGOT,IINGOT,WIRE,IINGOT)===DRAIL,'配方');
    const[x,y,z]=T.pad();P.p.set(x+.5,y,z+4.5);const run=s=>{for(let i=0;i<s*50;i++)tickCircuit(.02)},put=(a,b,id,m)=>{if(m!=null)meta.set(MK(x+a,y,z+b),m);setBlock(x+a,y,z+b,id);recompute(x+a,y,z+b)},lit=(a,b)=>getBlock(x+a,y,z+b)===LAMP_ON;
    // 拉桿→中繼器（朝東）→燈，旁邊的燈不會亮
    put(-3,0,LEVER,0);put(-2,0,GTR,1|8);put(-1,0,LAMP);put(-2,1,LAMP);put(-2,-1,LAMP);setSrc(x-3,y,z,true);run(.8);ck(!lit(-1,0),'太早亮');run(.4);ck(lit(-1,0),'一秒後要亮');ck(!lit(-2,1)&&!lit(-2,-1),'往旁邊漏電');
    setSrc(x-3,y,z,false);run(.1);setSrc(x-3,y,z,true);run(.1);setSrc(x-3,y,z,false);run(2.4);ck(!lit(-1,0),'關掉後要暗');setSrc(x-3,y,z,true);run(.1);setSrc(x-3,y,z,false);let seen=0;for(let i=0;i<30;i++){run(.1);if(lit(-1,0))seen++}ck(seen>=8&&!lit(-1,0),'短訊號 '+seen);
    // 從前面進來的電不能倒灌
    put(-1,0,AIR);put(-1,0,LEVER,0);put(-3,0,LAMP);setSrc(x-1,y,z,true);run(1.5);ck(!lit(-3,0),'倒灌');
    // 反相器
    put(1,0,LEVER,0);put(2,0,GTN,1);put(3,0,LAMP);run(.4);ck(lit(3,0),'反相器沒電時要亮');setSrc(x+1,y,z,true);run(.4);ck(!lit(3,0),'反相器有電時要暗');
    // 閃燈：輸出繞回後面
    put(1,3,WIRE);put(2,3,GTN,1);for(const[a,b]of[[3,3],[3,4],[2,4],[1,4]])put(a,b,WIRE);let ch=0,l=null;const t0=performance.now();for(let i=0;i<100;i++){run(.04);const q=getBlock(x+3,y,z+3)===WIRE_ON;if(q!==l){ch++;l=q}}ck(ch>=12&&ch<=30,'閃燈次數 '+ch);ck(achieved.has('logic'),'成就 logic');const cost=(performance.now()-t0)/200;if(cost>6)bad.push('閃燈太慢 '+cost);
    gateQ.clear();rcScanNow();run(2.2);ck(gateQ.size>0,'計時不見後要能繼續');put(2,3,AIR);
    // 放置方向與切換延遲
    inv[0]=mkStack(GTR,3);P.p.set(x+.5,y,z-3.5);P.yaw=0;P.pitch=-.9;T.step(1);useAction();let g=null;for(let a=-2;a<=2;a++)for(let b=-7;b<=-3;b++)if(getBlock(x+a,y,z+b)===GTR)g=[x+a,y,z+b];if(g){const m0=meta.get(MK(...g))|0;ck((m0&3)===0,'朝北 '+m0);inv[0]=null;T.step(1);useAction();ck(((meta.get(MK(...g))|0)&12)===4,'切換延遲');setBlock(...g,AIR)}else bad.push('放不下去');
    ck(edTurnMeta(GTR,1|8)===(2|8),'編輯器轉向');
    // 偵測鐵軌
    for(let a=-4;a<=4;a++)for(let b=5;b<=7;b++)put(a,b,AIR);for(let a=-4;a<=4;a++)setBlock(x+a,y,z+6,a===1?DRAIL:RAIL);put(1,7,LAMP);P.p.set(x+.5,y,z+9.5);const c=spawnCart(x-3,y,z+6);c.v=8*(c.dx>0?1:-1);let on=0;for(let i=0;i<90;i++){tickCarts(1/30);tickCircuit(1/30);if(lit(1,7))on++}ck(on>=10&&on<80&&!lit(1,7),'偵測鐵軌 '+on);ck(achieved.has('drail'),'成就 drail');clearCarts();
    meta.set(MK(x+1,y,z+6),1);setBlock(x+1,y,z+6,DRAIL);recompute(x+1,y,z+6);rcScanNow();run(3);ck(!lit(1,7),'車不在了要關掉');return bad}),'電路元件')}},
{name:'遊樂園：要有空地、坐摩天輪到頂端、木馬帶著轉、鞦韆盪高跳遠、存檔位置、拆掉',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();inv.fill(null);slot=0;let now=1000;pkClock=()=>now;tickCarts=()=>{};
    const step=(n,d=.05)=>{for(let i=0;i<n;i++){now+=d;tickPark(d)}},[x,y,z]=T.pad();batch(()=>{for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){setBlock(x+a,y-1,z+b,STONE);for(let c=0;c<16;c++)setBlock(x+a,y+c,z+b,AIR)}});
    const lay=(b,m=0)=>{for(const k of[...pkR.keys()]){const r=pkR.get(k);setBlock(r.x,r.y,r.z,AIR);pkDrop(k)}meta.set(MK(x,y,z),m);setBlock(x,y,z,b);rcScanNow();pkScan();return pkR.get(MK(x,y,z))};
    // 放置
    setBlock(x+3,y+6,z-4,STONE);inv[0]=mkStack(PKW,1);P.p.set(x+.5,y,z-1.5);P.yaw=0;P.pitch=-.75;T.step(1);const h=ray(reach());if(!h||h.n[1]!==1)bad.push('沒對準地面');else{const tz=h.z;setBlock(x+3,y+6,z-4,AIR);setBlock(x+3,y+6,tz,STONE);useAction();ck(getBlock(h.x,h.y+1,tz)!==PKW,'擋到還能放');setBlock(x+3,y+6,tz,AIR);useAction();ck(getBlock(h.x,h.y+1,tz)===PKW&&!inv[0],'空地放不下去');ck(((meta.get(MK(h.x,h.y+1,tz))|0)&1)===0,'方向');setBlock(h.x,h.y+1,tz,AIR)}
    for(const m of[0,1]){const r=lay(PKW,m);if(!r){bad.push('沒有摩天輪');continue}P.p.set(x+2.5,y,z+2.5);ck(pkBoard(r.k,-1),'坐不上去');ck(P.p.y<y+1.8,'要從最低的車廂上 '+P.p.y);let top=0;for(let i=0;i<230;i++){step(1,.1);top=Math.max(top,P.p.y);const s=pkSeat(r,P.riding.i),w=new THREE.Vector3(0,-1.15,0);r.g.updateMatrixWorld(true);r.seats[P.riding.i].rotation.z=0;r.seats[P.riding.i].updateMatrixWorld(true);r.seats[P.riding.i].localToWorld(w);if(w.distanceTo(new THREE.Vector3(...s))>.05){bad.push('座位和模型對不上 '+m);break}}
      ck(top>y+PKHUB+PKFR-2.3,'沒到頂 '+top);ck(achieved.has('wheeltop'),'成就 wheeltop');dirtySave=true;save(true);const sv=JSON.parse(lastSaveTxt).p;ck(Math.abs(sv[1]-y)<.2,'高處存檔 '+(sv[1]-y));dismount();ck(!P.riding&&P.p.y<y+1&&P.p.y>=y-.01,'下來的位置 '+(P.p.y-y))}
    for(const m of[0,1]){const r=lay(PKC,m);pkBoard(r.k,2);step(2);const y0=P.yaw,p0=P.p.clone();step(1,.1);const mv=P.p.clone().sub(p0),f=new THREE.Vector3(-Math.sin(P.yaw),0,-Math.cos(P.yaw));mv.y=0;ck(mv.length()>.05&&mv.normalize().dot(f)>.97,'木馬沒有往前看 '+m+' '+mv.dot(f));step(30,.1);let d=P.yaw-y0;ck(Math.abs(Math.abs(d)-3.1/13*Math.PI*2)<.1,'視角沒跟著轉 '+d);
      const s=pkSeat(r,2),w=new THREE.Vector3(0,.3,0);r.g.updateMatrixWorld(true);r.seats[2].localToWorld(w);ck(w.distanceTo(new THREE.Vector3(...s))<.08,'木馬對不上 '+m+' '+w.distanceTo(new THREE.Vector3(...s)));dismount()}
    let far=0;for(const m of[0,1]){const r=lay(PKS,m);pkBoard(r.k,0);step(60,.02);ck(Math.abs(r.th[0])<.5,'沒推不該盪高');keys.KeyW=true;let mx=0;for(let i=0;i<900;i++){step(1,.02);mx=Math.max(mx,Math.abs(r.th[0]))}ck(mx>1&&mx<1.45,'盪的高度 '+mx);
      const s=pkSeat(r,0),w=new THREE.Vector3(0,-PKL,0);r.g.updateMatrixWorld(true);r.seats[0].localToWorld(w);ck(w.distanceTo(new THREE.Vector3(...s))<.05,'鞦韆對不上 '+m);
      for(let i=0;i<300&&!(r.om[0]>2&&r.th[0]>.35);i++)step(1,.02);keys.KeyW=false;P.hp=20;dismount();const a=P.p.clone();for(let i=0;i<150&&pkJump;i++){physics(1/60);tickPark(1/60)}far=Math.max(far,Math.hypot(P.p.x-a.x,P.p.z-a.z));ck(P.hp===20,'摔傷了')}
    ck(far>=7&&far<16,'跳遠 '+far);ck(achieved.has('swingjump')&&achieved.has('park')&&ST.park.j>=7,'成就 '+JSON.stringify(ST.park));
    // 準星對著座位也能坐；拆掉底座會下來、模型也不見
    const r=lay(PKC);const s=pkSeat(r,0);P.p.set(s[0]+2.4*(s[0]>x+.5?1:-1),y,s[2]);const dx=s[0]-P.p.x,dy=s[1]+.25-P.p.y-1.62,dz=s[2]-P.p.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));camera.position.set(P.p.x,P.p.y+1.62,P.p.z);camera.rotation.set(P.pitch,P.yaw,0,'YXZ');camera.updateMatrixWorld();useAction();ck(P.riding&&P.riding.park,'看著木馬坐不上去');
    setBlock(x,y,z,AIR);step(1);ck(!P.riding,'拆掉還坐著');rcScanNow();pkScan();ck(!pkR.size,'模型還在');return bad}),'遊樂園')}},
{name:'指南分類：每一段都有分到、只列那一類、搜尋不受影響、從建議翻得到',mobile:true,async run(pg){await pg.load();await pg.play();
  none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();const all=[...document.querySelectorAll('.guide details')],names=all.map(d=>d.querySelector('summary').textContent.trim()),L=GDC.flatMap(c=>c[2].split('|'));
    for(const n of names)ck(L.filter(q=>q===n).length===1,'沒分類或重複：'+n);for(const n of L)ck(names.includes(n),'分類裡有不存在的：'+n);for(const c of GDC)ck(isBlock(c[1])&&BL[c[1]]||IT[c[1]],'圖示 '+c[0]);
    setUI('menu');$('#mtabs [data-t="guide"]').click();const vis=()=>$('.guide').hidden?0:all.filter(d=>!d.hidden).length;ck($('#gdcs').children.length===GDC.length&&!$('#gdcs').hidden&&vis()===0,'一開始只有分類');for(const i of $('#gdcs').querySelectorAll('img'))ck(i.src.startsWith('data:'),'圖示沒畫');
    GDC.forEach((c,i)=>{$('#gdcs [data-c="'+i+'"]').click();ck(vis()===c[2].split('|').length&&$('#gdcs').hidden,'數量 '+c[0]+' '+vis());$('#gdch [data-back]').click()});ck(!$('#gdcs').hidden&&vis()===0,'回得去');
    $('#gdcs [data-c="3"]').click();const q=$('#gq'),ty=v=>{q.value=v;q.dispatchEvent(new Event('input'))};ty('摩天輪');ck(vis()>=1&&vis()<8&&!all.find(d=>d.querySelector('summary').textContent==='遊樂園').hidden&&$('#gdch').hidden,'搜尋跨分類 '+vis());ty('');ck(!$('#gdch').hidden&&vis()===GDC[3][2].split('|').length,'清掉搜尋回到原本的分類');
    ck(idaOpen('火車'),'翻不到');const d=all.find(d=>d.querySelector('summary').textContent.trim()==='火車');ck(d.open&&!d.hidden&&d.getBoundingClientRect().height>40&&GDC[gdcOn][0]==='交通','建議翻到的段落 '+gdcOn);ck(all.filter(q=>q.open).length===1,'其他段落應該是收起來的');return bad}),'指南分類')}},
{name:'輸送帶與升降台：送人送貨、箱子到箱子、通電停下、轉彎、上下樓',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();inv.fill(null);slot=0;const[x,y,z]=T.pad();batch(()=>{for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){setBlock(x+a,y-1,z+b,STONE);for(let c=0;c<12;c++)setBlock(x+a,y+c,z+b,AIR)}});
    const put=(a,b,id,m,c=0)=>{if(m!=null)meta.set(MK(x+a,y+c,z+b),m);setBlock(x+a,y+c,z+b,id)},run=(s,d=1/30)=>{for(let i=0;i<s/d;i++){stepEnts(d);tickBelts(d)}};
    // 箱子 → 輸送帶（往東四格再往南兩格）→ 木桶
    put(-3,0,CHEST);for(let a=-2;a<=1;a++)put(a,0,BELT,1);put(2,0,BELT,2);put(2,1,BELT,2);put(2,2,BARREL);P.p.set(x-6.5,y,z-6.5);const A=getChest(MK(x-3,y,z)),B=getChest(MK(x+2,y,z+2));A.s[0]=mkStack(COBBLE,5);A.s[4]=mkStack(IPICK,1);A.s[4].d=77;rcScanNow();run(12);const nb=B.s.filter(Boolean);ck(!A.s.some(Boolean),'箱子沒有拿完');ck(nb.reduce((a,s)=>a+s.n,0)===6,'送到 '+JSON.stringify(nb));ck(nb.some(s=>s.id===IPICK&&s.d===77),'耐久不見');ck(!ents.length,'路上還有');
    // 通電停下
    A.s[0]=mkStack(COBBLE,3);put(-2,-1,LEVER,1);bltStop.clear();run(3);ck(A.s[0]&&A.s[0].n===3,'通電還在送');setBlock(x-2,y,z-1,AIR);ST.bltN=98;bltStop.clear();run(8);ck(!A.s[0]&&achieved.has('belt'),'斷電後沒有恢復');
    // 送人、送羊，牆邊停住不會卡進去
    put(2,0,AIR);put(2,0,STONE);put(2,0,STONE,null,1);P.p.set(x-1.5,y+1,z+.3);P.v.set(0,0,0);P.fallY=null;const m=spawnMob('sheep',x-.5,y+1,z+.5);m.move=false;for(let i=0;i<20;i++){physics(1/30);tickBelts(1/30)}const px=P.p.x;ck(px>x-1.2,'人沒有被送走 '+(px-x));ck(Math.abs(P.p.z-z-.5)<.15,'沒有靠到中間');ck(m.p.x>x,'羊沒有被送走');clearMobs();for(let i=0;i<150;i++){physics(1/30);tickBelts(1/30)}ck(P.p.x<x+1.75&&P.p.x>x+1.4,'牆邊 '+(P.p.x-x));
    // 放下的方向和編輯器轉向
    inv[0]=mkStack(BELT,2);P.p.set(x-5.5,y,z+5.5);P.yaw=-Math.PI/2;P.pitch=-.9;T.step(1);useAction();let g=null;for(let a=-6;a<=0;a++)for(let b=4;b<=7;b++)if(getBlock(x+a,y,z+b)===BELT)g=[x+a,y,z+b];ck(g&&(meta.get(MK(...g))|0)===1,'朝東');ck(edTurnMeta(BELT,1)===2,'轉向');
    // 升降台：中間隔著樓板
    put(6,6,LIFT,null,-1);for(let a=5;a<=7;a++)for(let b=5;b<=7;b++)put(a,b,STONE,null,4);put(6,6,LIFT,null,9);const go=(k,n=40)=>{keys[k]=true;for(let i=0;i<n;i++)physics(1/30);keys[k]=false;physics(1/30)};P.p.set(x+6.3,y,z+6.5);P.v.set(0,0,0);P.hp=20;for(let i=0;i<5;i++)physics(1/30);ck(P.onLift,'站上去沒有認出來');go('Space');ck(Math.abs(P.p.y-y-10)<.1,'沒有上樓 '+(P.p.y-y));for(let i=0;i<10;i++)physics(1/30);ck(Math.abs(P.p.y-y-10)<.1,'上樓後亂跳');go('KeyC');ck(Math.abs(P.p.y-y)<.1&&P.hp===20,'沒有下樓 '+(P.p.y-y));ck(achieved.has('lift'),'成就');
    put(6,6,LIFT,null,-6);put(6,6,AIR,null,-5);put(6,6,AIR,null,-4);for(let i=0;i<5;i++)physics(1/30);$('#bsneak').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));ck(!!lft&&!keys.ShiftLeft&&!keys.KeyC,'蹲下鍵沒有往下');lft=null;put(6,6,AIR,null,-6);P.p.y=y;
    put(6,6,STONE,null,11);go('Space',8);ck(P.p.y<y+2,'上面擋住還能上');put(6,6,AIR,null,11);
    P.p.set(x-5.5,y,z-5.5);for(let i=0;i<5;i++)physics(1/30);ck(!P.onLift,'離開後還認為在上面');return bad}),'輸送帶與升降台')}},
{name:'棋桌：黑白棋和四子棋規則、對手強弱、輪空、獎勵一天一次、兩人模式、點得到',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();clearMobs();trySpawn=()=>{};inv.fill(null);slot=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
    bgmNew('r',0,true);ck(bgmRM(bgm.b,1).sort((a,b)=>a-b).join()==='19,26,37,44','黑棋第一步 '+bgmRM(bgm.b,1));let b=Array(64).fill(0);b[7]=1;b[8]=2;ck(!bgmRM(b,1).length,'不能跨行翻');b=Array(64).fill(0);b[0]=1;b[1]=b[2]=2;b[9]=2;b[18]=2;ck(bgmRM(b,1).includes(3)&&bgmRM(b,1).includes(27)&&bgmFlip(b,3,1).length===2,'翻子');
    b=Array(42).fill(0);for(const[r,c]of[[5,0],[4,1],[3,2],[2,3]])b[r*7+c]=2;ck(bgmWin(b,2)&&!bgmWin(b,1),'斜線');b=Array(42).fill(0);b[5]=b[6]=b[7]=b[8]=1;ck(!bgmWin(b,1),'不能跨列連線');
    // 高手看得到馬上贏和要擋的
    b=Array(42).fill(0);b[35]=b[36]=b[37]=1;b[28]=b[29]=2;ck(bgmThink('c',b,2,2)===3,'要擋住');b[30]=2;b[38]=1;ck(bgmThink('c',b,2,1)===3,'能贏就贏');
    // 強弱：高手對新手。速度
    let w=0,mx=0;for(let k=0;k<4;k++)for(const g of['r','c']){let B=Array(g==='r'?64:42).fill(0),t=1,ps=0,n=0;if(g==='r'){B[27]=B[36]=2;B[28]=B[35]=1}while(ps<2&&n++<140){const t0=performance.now(),m=bgmThink(g,B,t,t===2?2:0);mx=Math.max(mx,performance.now()-t0);if(m<0){ps++;t=3-t;continue}ps=0;B=g==='r'?bgmRP(B,m,t):bgmCP(B,m,t);if(g==='c'&&bgmWin(B,t))break;t=3-t}if(g==='r'?bgmCnt(B,2)>bgmCnt(B,1):bgmWin(B,2))w++}ck(w>=7,'高手贏新手 '+w+'/8');ck(mx<400,'想太久 '+mx);
    // 獎勵一天一次
    mode='survival';for(let k=0;k<2;k++){bgmNew('c',2);for(const c of[0,1,2])bgm.b[35+c]=1;setUI('bgm');ck(bgmPlay(3)&&bgm.over===1,'贏不了')}ck(countItem(EMERALD)===3,'綠寶石 '+countItem(EMERALD));ck(achieved.has('bgm')&&!achieved.has('bgm3'),'成就');bgmNew('r',2);bgm.b=Array(64).fill(1);bgm.b[63]=0;bgm.b[62]=2;ck(bgmPlay(63)&&bgm.over===1&&achieved.has('bgm3'),'棋王');ck(ST.bgm.w===3,'次數');
    // 輪空
    bgmNew('r',0,true);bgm.b=Array(64).fill(0);bgm.b[0]=1;bgm.b[1]=2;bgm.b[8]=1;bgm.b[9]=2;bgm.b[10]=2;bgmPlay(2);ck(!bgm.over&&bgm.t===1&&bgm.msg.includes('輪空'),'輪空 '+bgm.t+bgm.msg+bgm.over);
    // 點棋盤，對手會回
    bgmNew('r',0);setUI('bgm');$('#bgmbd [data-p="19"]').click();ck(bgm.t===2&&bgmCnt(bgm.b,1)===4,'點不下去');$('#bgmbd [data-p="18"]').click();ck(bgmCnt(bgm.b,1)===4,'輪到對手還能下');await wait(900);ck(bgm.t===1&&bgm.n===2,'對手沒回');$('#bgmside [data-g="c"]').click();ck($('#bgmbd').children.length===42,'換四子棋');$('#bgmbd [data-p="3"]').click();ck(bgm.b[38]===1,'棋子要掉到底');setUI(null);await wait(700);
    // 桌子
    const[x,y,z]=T.pad();setBlock(x,y,z-2,BGTAB);P.p.set(x+.5,y,z+.5);P.yaw=0;P.pitch=-.5;T.step(1);useAction();ck(ui==='bgm','打不開棋桌');setUI(null);return bad}),'棋桌')}},
{name:'方塊更新：只重建受影響的區塊，畫面和全部重建一樣；很多閃燈也不拖慢',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();tickPlants=()=>{};tickWater=()=>{};const[x,y,z]=T.pad(),tc=tickCircuit;tickCircuit=()=>{};
    batch(()=>{for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++)for(let c=0;c<6;c++)setBlock(x+a,y+c,z+b,c===5?STONE:AIR)});
    const sig=c=>{let out='';for(const k of['m','wm']){const g=c[k]&&c[k].geometry;if(!g)continue;for(const q in g.attributes){let h=0;const A=g.attributes[q].array;for(let i=0;i<A.length;i++)h=(Math.imul(h,31)+Math.round(A[i]*1000))|0;out+=k+q+A.length+':'+h+';'}}return out},near=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const c=chunks.get(K((x>>4)+a,(z>>4)+b));if(c&&!c.dirty)near.push(c)}
    const nat=build,B=[TORCH,LAMP_ON,STONE,AIR,AIR,GLASS,WIRE_ON,WIRE,PLANKS];let rb=0,df=0;build=c=>{rb++;return nat(c)};for(let i=0;i<120;i++){setBlock(x+(Math.random()*40|0)-20,y+(Math.random()*6|0),z+(Math.random()*40|0)-20,B[Math.random()*B.length|0]);if(i%12)continue;for(const c of near){const q=sig(c);nat(c);if(sig(c)!==q)df++}}ck(!df,'畫面不同 '+df);const rb0=rb;/* 在區塊邊界附近開天窗：天光會散到隔壁區塊 */const bx=(x>>4)*16;df=0;batch(()=>{for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++)for(let c=0;c<6;c++)setBlock(x+a,y+c,z+b,c===5?STONE:AIR)});for(let q=-4;q<=4;q++){for(const w of[AIR,STONE,GLASS,STONE]){setBlock(bx+q,y+5,z+q*2,w);for(const c of near){const k=sig(c);nat(c);if(sig(c)!==k)df++}}}ck(!df,'天窗旁邊沒更新 '+df);ck(rb0/120<6,'重建太多 '+rb0/120);build=nat;
    batch(()=>{for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++)for(let c=0;c<6;c++)setBlock(x+a,y+c,z+b,AIR)});for(let k=0;k<8;k++){const X=x-16+k*4;meta.set(MK(X+1,y,z+4),1);setBlock(X+1,y,z+4,GTN);for(const[a,b]of[[0,0],[2,0],[2,1],[1,1],[0,1]])setBlock(X+a,y,z+4+b,WIRE);recompute(X,y,z+4);setBlock(X+3,y,z+4,LAMP)}
    let mx=0;const t0=performance.now();for(let i=0;i<240;i++){const t=performance.now();tc(1/60);mx=Math.max(mx,performance.now()-t)}const avg=(performance.now()-t0)/240;ck(avg<8,'閃燈每格 '+avg.toFixed(1)+' ms');for(let i=0;i<60&&lateQ.size;i++)flushLate();ck(!lateQ.size,'還有沒重建的');df=0;for(const c of near){const q=sig(c);nat(c);if(sig(c)!==q)df++}ck(!df,'排隊重建後畫面不同 '+df);return bad}),'方塊更新')}},
{name:'楓樹林與花海：舊家附近不變、楓木與糖漿、花可以種和做染料',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)},wait=async f=>{for(let i=0;i<300&&!f();i++)await new Promise(r=>setTimeout(r,50))};T.calm();trySpawn=()=>{};clearMobs();
    const find=()=>{const o={};for(let i=0;i<90000&&!(o.maple&&o.bloom);i++){const x=(i%300-150)*16,z=((i/300|0)-150)*16,c=column(x,z);if(c.bio!=='plains'||c.h<SEA+3)continue;const m=meadow(x,z);if(m&&!o[m]&&meadow(x+16,z)===m&&meadow(x,z+16)===m)o[m]=[x,z]}return o};
    let sd=seed,o;for(let k=0;k<8;k++){o=find();if(o.maple&&o.bloom)break;newWorld(++sd)}if(!o.maple||!o.bloom)return['找不到兩種景色'];
    // 舊存檔：家在楓樹林裡，讀進來後附近不能變；切換世界（先開新世界再讀檔）也一樣
    const[hx,hz]=o.maple;edits.set(K(hx>>4,hz>>4),new Map([[5000,PLANKS]]));dirtySave=true;save(true);const s=JSON.parse(lastSaveTxt),old=JSON.parse(lastSaveTxt);delete old.st.mdg;delete old.st.mdo;
    newWorld(s.seed);meadow(0,0);ck(load(JSON.stringify(old)),'舊檔讀不進來');ck(meadow(hx,hz)==='','舊家旁邊變了');dirtySave=true;save(true);const s2=JSON.parse(lastSaveTxt);ck(s2.st.mdg===1&&s2.st.mdo.length>=9,'名單沒存');newWorld(s.seed);load(JSON.stringify(s2));ck(meadow(hx,hz)==='','第二次讀檔變了');
    newWorld(s.seed);ck(meadow(hx,hz)==='maple','新世界沒有楓樹林');mode='survival';
    const go=async([x,z])=>{P.p.set(x+.5,column(x,z).h+6,z+.5);P.v.set(0,0,0);P.fallY=null;P.fly=true;ready=false;tkey='';await wait(()=>ready&&pending===0)},cnt=(x,z,f)=>{let n=0;for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++){const h=column(x+a,z+b).h;for(let y=h;y<h+12;y++)if(f(getBlock(x+a,y,z+b)))n++}return n};
    await go(o.bloom);ck(cnt(...o.bloom,isWFlower)>80,'花海沒有花');await go(o.maple);ck(cnt(...o.maple,isMapleLeaf)>60,'沒有楓葉');ck(cnt(...o.maple,b=>b===MAPLE)>5,'沒有楓木');ck(areaName()==='楓樹林'&&achieved.has('maple'),'地區名稱 '+areaName());
    ck(isLog(MAPLE)&&WOODOF[MAPLE+1]===PLANKS,'楓木不算木頭');
    // 楓糖漿：一棵樹一天一瓶
    const[x,y,z]=T.pad();for(let k=0;k<4;k++)setBlock(x,y+k,z-2,MAPLE);setBlock(x,y+4,z-2,MPL);inv.fill(null);slot=0;inv[0]={id:BOTTLE,n:3};const h={x,y,z:z-2,b:MAPLE};tapMaple(h);ck(countItem(SYRUP)===1&&countItem(BOTTLE)===2,'裝不到糖漿');tapMaple(h);ck(countItem(SYRUP)===1,'一天裝了兩次');ST.days=(ST.days||0)+1;tapMaple(h);ck(countItem(SYRUP)===2,'隔天裝不到');setBlock(x+4,y,z,MAPLE);tapMaple({x:x+4,y,z});ck(countItem(SYRUP)===2,'木頭也有糖漿');
    for(let k=0;k<6;k++){ck(POTTABLE.has(WFL+k)&&COMPOSTABLE.has(WFL+k)&&FLOWERS.has(WFL+k),'花 '+k);ck(drops(WFL+k)[0][0]===WFL+k,'花掉落 '+k)}ck(drops(MAPLE+1)[0][0]===MAPLE+1,'木板掉落');ck(DISH[PANCAKE],'沒有鬆餅');return bad}),'楓樹林')}},
{name:'鋼琴：曲子都彈得到、跟著彈計分、漏掉、錄音、刪除、打賞一天一次、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();T.pad();mode='survival';inv.fill(null);
    for(const k in PSONG){const L=pnoLine(k,1);ck(L.length>20&&L.every((a,i)=>a[1]>=0&&a[1]<=16&&a[0]>=0&&(!i||a[0]>L[i-1][0])),'曲子 '+k)}
    const raf=requestAnimationFrame;window.requestAnimationFrame=()=>0;const now=performance.now.bind(performance);let vt=1e6;performance.now=()=>vt;setUI('piano');
    const go=(k,off,skip=0)=>{pno.k=k;pnoStart('play');const end=pno.L[pno.L.length-1][0]+950;for(let i=0;i<pno.L.length;i++){vt=pno.t0+pno.L[i][0]+off;pno.last=vt;pnoLoop();if(i%4<skip)continue;pianoNote(pno.L[i][1])}for(let q=0;q<8&&pno.m;q++){vt+=400;pnoLoop()}return pno.res};
    let r=go('twinkle',20);ck(r&&r.pct===100&&r.st===3&&r.h[0]===pno.L.length&&r.combo===pno.L.length,'全中 '+JSON.stringify(r));ck(!r.tip&&countItem(EMERALD)===0,'沒村民也有打賞');ck(achieved.has('pno3')&&pnoSt().b.twinkle1===100,'成績');
    r=go('korob',150);ck(r.pct===60&&r.st===1,'偏一點 '+r.pct);r=go('joy',0,2);ck(r.h[2]>10&&r.pct<60,'漏掉 '+JSON.stringify(r));
    pno.k='joy';pnoStart('play');vt=pno.t0+pno.L[0][0];pianoNote(16);ck(pno.s===0&&pno.combo===0,'按錯也得分');vt+=30000;pnoLoop();ck(pno.m==='play'&&pno.J[0]!==3,'切出去回來漏掉一堆');ck(stopSong()===true&&!pno.m&&stopSong()===false,'停止');
    const v=spawnMob('villager',P.p.x+3,P.p.y,P.p.z);r=go('sheep',0);ck(r.tip&&countItem(EMERALD)===4,'打賞 '+countItem(EMERALD));go('sheep',0);ck(countItem(EMERALD)===4,'一天打賞兩次');
    pnoStart('rec');for(const[a,n]of[[500,0],[900,4],[1400,7],[1800,12]]){vt=1e7+a;pno.last=vt;pianoNote(n)}stopSong();const R=pnoSt().rec[0];ck(R&&R.length===4&&R[0][0]===0&&R[3][0]===1300&&pno.k==='@0','錄音 '+JSON.stringify(R));r=go('@0',0);ck(r.pct===100&&pnoSt().b['@0']==null,'彈自己的');
    dirtySave=true;save(true);const s=JSON.parse(lastSaveTxt);ck(s.st.pno.rec.length===1&&s.st.pno.b.twinkle1===100,'存檔');
    renderPiano();const del=()=>document.querySelector('#pnoctl [data-a=del]');del().click();ck(pnoSt().rec.length===1,'沒確認就刪掉');del().click();ck(pnoSt().rec.length===0&&pno.k==='twinkle','刪不掉');
    pnoStart('listen');vt=pno.t0+100;pno.last=vt;pnoLoop();ck(pno.i===1,'播放');dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));ck(ui==='piano'&&!pno.m,'第一下只停止');dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));ck(ui!=='piano','第二下關閉');
    performance.now=now;window.requestAnimationFrame=raf;return bad}),'鋼琴')}},
{name:'村民的一天：工作、聊天、開關門、回家、睡覺叫醒、下雨躲屋裡、受驚、聯機旗標',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickVillages=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();mode='survival';weather=0;rainAmt=0;
    // 小屋：7×7、一扇關著的門、裡面有床和熔爐；屋外有田和工作台
    batch(()=>{for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=0;c<4;c++){const e=Math.abs(a)===3||Math.abs(b)===3;setBlock(x+8+a,y+c,z+b,c===3||e?PLANKS:AIR);if(!c)setBlock(x+8+a,y-1,z+b,STONE)}meta.set(MK(x+5,y,z),1);setBlock(x+5,y,z,DOOR);setBlock(x+5,y+1,z,DOOR_TOP);setBlock(x+10,y,z+2,BED);setBlock(x+10,y,z-2,FURNACE);setBlock(x-4,y-1,z-4,FARMLAND);setBlock(x-4,y,z-4,CROPS[0]);setBlock(x-4,y,z+4,CRAFT)});
    P.p.set(x-8.5,y,z+.5);P.fly=false;const home=[x+.5,y,z+.5],mk=(p,a,b)=>{const m=spawnVillager(x+a+.5,y+.02,z+b+.5,home);m.prof=p;return m},run=(t,f,n=1500)=>{for(let i=0;i<n;i++){time=t;for(const m of mobs)if(m.vl&&m.vl.s!=='go'&&m.vl.s!=='do')m.vl.cd=Math.min(m.vl.cd,m.vl.bed?.1:.7);/* 沒床的人等久一點，不然會一直搶走找路的名額 */tickMobs(1/30);if(f())return true}return false};
    const s=mk('smith',0,1),f=mk('farmer',-1,-1),w=mk('fletcher',-1,1);ck(vllName(s).length===2&&vllName(s)===vllName(s),'名字');
    let op=0;const dk=MK(x+5,y,z);ck(run(.1,()=>{if((meta.get(dk)|0)&4)op=1;return s.vl.s==='do'}),'鐵匠沒去工作 '+s.p.toArray());ck(op&&s.p.x>x+6,'沒開門進屋');
    ck(run(.1,()=>f.vl.s==='do'),'農夫');vllAfter(.01);ck(f.vl.h&&f.vl.h.visible,'沒拿工具');/* 農夫可能在前面就把作物顧到成熟了，先換回幼苗 */setBlock(x-4,y,z-4,CROPS[0]);const c0=CROPS[0];f.vl.t=99;ck(run(.1,()=>{f.vl.t=99;return getBlock(x-4,y,z-4)>c0},3000),'作物沒有長');ck(run(.1,()=>w.vl.s==='do'&&w.vl.a==='work'),'弓箭手');
    ck(run(.1,()=>!((meta.get(dk)|0)&4),400),'門沒有關回去');
    ck(run(.24,()=>[s,f,w].every(m=>m.vl.a==='chat'&&m.vl.s==='do'),2600),'聊天 '+[s,f,w].map(m=>m.vl.s+Math.hypot(m.p.x-home[0],m.p.z-home[2]).toFixed(1)));vllTalk(s,'測試');ck(vllB.filter(b=>b.m===s).length===1,'泡泡');for(let i=0;i<200;i++)vllChat(.05);ui='x';
    // 只有一張床：一個人睡，其他人在外面；玩家的重生床不能睡
    ck(run(.6,()=>[s,f,w].some(m=>m.lie),2600),'沒人睡 '+JSON.stringify([s,f,w].map(m=>[m.vl.a,m.vl.s,m.vl.bed,m.p.toArray().map(Math.round),m.panic,m.vl.wake]))+[x,y,z]+' '+vllDay()+vllLook(home).bed);if(bad.length)return bad;const z0=[s,f,w].find(m=>m.lie);for(let i=0;i<300;i++){time=.6;tickMobs(1/30)}ck(z0.lie&&Math.abs(z0.p.x-x-10.5)<.1&&[s,f,w].filter(m=>m.lie).length===1&&!z0.R.legs[0].visible,'睡姿 '+[s,f,w].map(m=>[m.prof,!!m.lie,!!m.lay,m.vl.a,m.vl.s,m.panic,m.vl.wake|0,m.R.legs[0].visible,m.p.toArray().map((v,i)=>(v-[x,y,z][i]).toFixed(1))].join('/')).join(' ; '));ui=null;
    openTrade(z0);ck(!z0.lie&&z0.R.legs[0].visible&&achieved.has('sleepy')&&$('#invtitle').textContent.startsWith(vllName(z0)),'叫醒 '+$('#invtitle').textContent);closeInv();setUI(null);for(let i=0;i<60;i++){time=.6;tickMobs(1/30)}ck(!z0.lie,'馬上又睡著');ck(run(.6,()=>z0.lie,2600),'沒有回去睡 '+mobs.filter(m=>m.vl).map(m=>[m.prof,m.vl.a,m.vl.s,m.vl.cd.toFixed(1),(m.vl.wake||0).toFixed(1),m.vl.bad,!!m.vl.bed,m.p.toArray().map((v,i)=>(v-[x,y,z][i]).toFixed(1))].join('/')).join(' ; '));
    hurtMob(z0,1,P.p);z0.panic=3;time=.6;tickMobs(1/30);ck(!z0.lie,'被打還在睡');z0.panic=0;P.spawn=[x+10.5,y,z+2.5];z0.vl.bed=null;z0.vl.a='';ck(!run(.6,()=>[s,f,w].some(m=>m.lie),700),'睡了玩家的床');P.spawn=[0,60,0];for(const m of[s,f,w]){m.vl.a='';m.vl.bed=null}
    rainAmt=1;ck(run(.1,()=>[s,f,w].some(m=>m.vl.a==='home'&&m.vl.s==='do'&&m.p.x>x+5.5&&vllRoof(Math.floor(m.p.x),Math.floor(m.p.y+.1),Math.floor(m.p.z))),2600),'下雨沒躲進去 '+mobs.filter(m=>m.vl).map(m=>[m.prof,m.vl.a,m.vl.s,m.vl.cd.toFixed(1),m.vl.bad,!!m.vl.bed,m.vl.i,(m.vl.w||[]).length,m.p.toArray().map((v,i)=>(v-[x,y,z][i]).toFixed(1))].join('/')).join(' ; '));rainAmt=0;
    const g=mk('smith',2,2);g.shop={k:'0,0,0',s:0,t:0};ck(vllSteer(g,.1,1,1,2)===null,'攤位客人也有作息');const e=spawnMob('villager',x,y,z);e.prof='elf';e.home=home;ck(vllSteer(e,.1,1,1,2)===null,'精靈也有作息');
    clearMobs();ck(vllB.length===0&&vllDoors.size===0,'沒清乾淨');return bad}),'村民的一天')}},
{name:'各地的村莊：六種風格、建築齊全、村民走得到、舊世界不變、換世界不沿用位置',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickVillages=()=>{};clearMobs();mode='survival';newWorld(1234);const find=()=>{const F={};for(let i=0;i<160000&&Object.keys(F).length<6;i++){const rx=(i%400)-200,rz=(i/400|0)-200;for(const[a,b]of[[3,3],[4,4],[2,5]]){const v=villageAt(rx*8+a,rz*8+b);if(!v)continue;const s=vstBio(v[0]*16+8,v[1]*16+8);if(!F[s])F[s]=v;break}}return F},F=find();
    const load1=async v=>{const x=v[0]*16+8,z=v[1]*16+8;P.p.set(x+4.5,column(x,z).h+20,z+4.5);P.v.set(0,0,0);P.fallY=null;P.fly=true;ready=false;tkey='';for(let k=0;k<500&&!(ready&&pending===0);k++)await new Promise(r=>setTimeout(r,30));return villages.get(K(...v))};
    for(const s in VST){const v=F[s];if(!v){bad.push('沒有 '+s);continue}const c=await load1(v);if(!c){bad.push('沒蓋 '+s);continue}const S=vllLook(c),pl=vstPlan(v);ck(pl.length===8&&pl.filter(k=>k==='farm').length===2&&pl.includes('smith'),'清單 '+pl);ck(S.bed.length>=4&&S.smith.length>=3&&S.farmer.length>30&&S.fisher.length>4,s+' 缺東西 '+S.bed.length+S.smith.length);
      const st=[4,-5].flatMap(a=>[4,-5].flatMap(b=>[0,1,-1].map(y=>[Math.floor(c[0])+a,Math.floor(c[1])+y,Math.floor(c[2])+b]))).find(q=>vllStand(...q));for(const q of[...S.bed,...S.smith,...S.scholar])ck(st&&vllPath(...st,q,1),s+' 走不到 '+q);
      let w=0;for(const q of S.bed)for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)if(getBlock(q[0]+a,q[1]+1,q[2]+b)===VST[s].wall)w++;ck(w>10,s+' 牆不對');vstVisit(c)}
    ck(achieved.has('vst6')&&Object.keys(ST.vst).length===6,'走訪');
    // 舊存檔：動過的大區維持舊的樣子
    const v=F.plains,sd=seed;edits.set(K(v[0]+1,v[1]),new Map([[9000,PLANKS]]));dirtySave=true;save(true);const o=JSON.parse(lastSaveTxt);delete o.st.vlg;delete o.st.vlo;newWorld(sd);villageAt(0,0);load(JSON.stringify(o));ck(vstOld(Math.floor(v[0]/8),Math.floor(v[1]/8))&&!vstNew(...v),'舊大區變了');let nw=0;for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)if(!vstOld(i*5,j*5))nw++;ck(nw>130,'新的地方也不變');await load1(v);let b=0;for(let y=20;y<H;y++)for(let a=0;a<16;a++)for(let c=0;c<16;c++)if(getBlock(v[0]*16+a,y,v[1]*16+c)===BELL)b++;ck(b===1,'舊村莊不見了');
    const at=n=>{const L=[];for(let i=0;i<20;i++)for(let j=0;j<20;j++){const q=villageAt(i*8+3,j*8+3);if(q)L.push(q.join())}return L.join('|')};newWorld(777);const A=at();newWorld(778);ck(at()!==A,'換世界還是同樣的村莊');newWorld(777);ck(at()===A,'同一個世界不一樣');return bad}),'各地的村莊')}},
{name:'迷你高爾夫：開球、集力、進洞、太快飛過、地面差異、掉水加桿、反彈、獎勵、成績',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();mode='survival';ui=null;
    const lay=(b,L=30)=>batch(()=>{for(let a=-3;a<=3;a++)for(let c=-L;c<=2;c++){setBlock(x+a,y-2,z+c,STONE);setBlock(x+a,y-1,z+c,b);for(let k=0;k<6;k++)setBlock(x+a,y+k,z+c,AIR)}setBlock(x,y-1,z,GTEE);setBlock(x,y-1,z-12,GHOLE)}),near=()=>{P.p.set(glf.p.x+.8,glf.p.y,glf.p.z+1.2);P.yaw=0;P.pitch=0},tee=()=>{glfStart({x,y:y-1,z,b:GTEE});near()},run=(n=1500)=>{let i=0;for(;i<n&&glf&&!glf.rest&&!glf.done;i++){P.p.copy(glf.p);P.p.x+=1;tickGolf(1/60)}return i};
    inv.fill(null);slot=0;inv[0]={id:GCLUB,n:1};lay(GTURF);tee();ck(glf&&glf.par===2&&glf.h.join()===[x,y-1,z-12].join(),'開球 '+JSON.stringify(glf&&[glf.par,glf.h]));
    glfUse(null);ck(glfPw&&!glfPw.rel,'沒有集力');glfUse(null);ck(glf.n===0,'按住不放就打出去了');mouseHeld=-1;tickGolf(.02);glfPw.t=0;let p0=glfPow();for(let i=0;i<30;i++)tickGolf(.03);ck(p0<.01&&glfPow()>.4,'力道沒有動');
    // 力道太大飛過洞口，小一點就進
    glfPw=null;glfHit(.7);run();ck(glf&&!glf.done&&glf.n===1,'太快也進洞');let hit=0;for(let pw=.2;pw<.8&&!hit;pw+=.03){tee();glfHit(pw);run();if(glf.done)hit=pw}ck(hit,'怎麼打都不進');ck(achieved.has('golf1')&&achieved.has('golf')&&glfSt().b[[x,y-1,z-12].join()]===1,'一桿進洞');ck(countItem(EMERALD)===3,'獎勵 '+countItem(EMERALD));for(let i=0;i<40;i++)tickGolf(.05);ck(!glf,'球沒收掉');tee();glfHit(hit);run();ck(countItem(EMERALD)===3,'一天領兩次');
    const far=b=>{lay(b);setBlock(x,y-1,z-12,b);setBlock(x+3,y-1,z-29,GHOLE);tee();glfHit(.3);run();return z+.5-glf.p.z},T1=far(GTURF),G1=far(GRASS),S1=far(SAND),I1=far(ICE);ck(I1>T1&&T1>G1&&G1>S1&&S1>.3,'地面沒差 '+[I1,T1,G1,S1].map(v=>v.toFixed(1)));
    lay(GTURF);batch(()=>{for(let a=-3;a<=3;a++)setBlock(x+a,y,z-5,BRICK)});tee();glfHit(.5);run();ck(glf.p.z>z-4&&glf.p.z>z-3.9,'穿牆 '+(glf.p.z-z));tee();P.pitch=.8;glfHit(.62);run();ck(glf.p.z<z-5,'打不過牆');
    lay(GTURF);batch(()=>{for(let a=-3;a<=3;a++)for(let c=-8;c<=-4;c++)setBlock(x+a,y-1,z+c,WATER)});tee();glfHit(.4);run();ck(glf.rest&&glf.n===2&&Math.abs(glf.p.z-z-.5)<.01,'掉水 '+glf.n+','+(glf.p.z-z));
    lay(GTURF);tee();P.p.x+=9;glfUse(null);ck(!glfPw,'太遠也能打');setBlock(x,y-1,z-12,GTURF);tickGolf(.02);ck(!glf,'洞不見還在打');glfStart({x,y:y-1,z,b:GTEE});ck(!glf||glf.h[0]!==x,'沒有洞也能開始');glfEnd();dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.glf.n>=2,'存檔');return bad}),'迷你高爾夫')}},
{name:'生態相機：舉起放下、星等看距離和朝向、擋住不算、只留最好、委託、相簿、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();tickMobs=()=>{};const[x,y,z]=T.pad();mode='survival';ui=null;time=.2;inv.fill(null);slot=0;inv[0]={id:ECAM,n:1};inv[1]={id:STICK,n:1};
    const aim=(d,yaw=0,t='cow')=>{clearMobs();const m=spawnMob(t,x+.5,y,z-d+4);m.yaw=yaw;m.R.root.position.copy(m.p);m.R.root.rotation.y=yaw;P.p.set(x+.5,y,z+4);P.yaw=0;P.pitch=-Math.atan((1.62-m.D.h*.55)/d);T.step(1);camera.fov=baseFov/ECOZ;camera.updateProjectionMatrix();return m};
    aim(5);ck(!ecoUp,'一開始就舉著');useAction();ck(ecoUp&&ecoOn()&&ecoSt().n===0,'沒舉起來');T.step(60);ck(camera.fov<baseFov/2,'沒拉近 '+camera.fov);breaking=true;T.step(1);ck(!ecoUp,'挖掘沒放下');const h=mobs[0].hp;T.step(20);ck(mobs[0].hp===h,'放下相機時打到動物');breaking=false;T.step(1);useAction();slot=1;T.step(1);ck(!ecoUp,'換格子沒放下');slot=0;
    aim(6);const A=ecoLook();aim(6,Math.PI);const B=ecoLook();aim(30);const C=ecoLook();ck(A&&B&&A.s>B.s&&A.t==='cow','朝向 '+(A&&A.s)+','+(B&&B.s));ck(!C||C.s<A.s,'遠近');ck(A&&ecoStars(A.s)>=2&&(!B||B.tip==='等牠轉過來'),'星等 '+(A&&A.s)+(B&&B.tip));
    aim(6);P.yaw=.35;T.step(1);camera.fov=baseFov/ECOZ;camera.updateProjectionMatrix();const E=ecoLook();ck(!E||E.s<A.s,'偏一邊分數一樣');batch(()=>{for(let a=-2;a<3;a++)for(let k=0;k<4;k++)setBlock(x+a,y+k,z+1,STONE)});aim(6);ck(!ecoLook(),'隔著牆也拍得到');batch(()=>{for(let a=-2;a<3;a++)for(let k=0;k<4;k++)setBlock(x+a,y+k,z+1,AIR)});
    const S=ecoSt();aim(6,Math.PI);ecoUp=true;ecoCD=0;ecoUse();const s1=S.s.cow,p1=S.p.cow;ck(s1&&p1&&p1.startsWith('data:image/jpeg')&&p1.length<9000,'沒存 '+(p1||'').length);ecoUse();ck(S.n===1,'連拍沒有間隔');aim(6);ecoCD=0;ecoUse();const s2=S.s.cow,p2=S.p.cow;ck(s2>s1&&p2!==p1,'沒換成更好的');aim(6,Math.PI);ecoCD=0;ecoUse();ck(S.s.cow===s2&&S.p.cow===p2,'被比較差的蓋掉');ck(achieved.has('eco1'),'成就');
    clearMobs();ecoCD=0;ecoUse();ck(S.n===4&&Object.keys(S.s).length===1,'風景照');
    seenMobs.clear();ck(ecoWant()===null,'沒看過就有委託');for(const t of['pig','cow','sheep','duck','zombie'])seenMobs.add(t);const w=ecoWant();ck(w&&!MOBDEF[w].hostile,'委託 '+w);clearEnts();inv.fill(null);inv[0]={id:ECAM,n:1};let best=0;for(const d of[2.5,3,4,5,6]){aim(d,0,w);const q=ecoLook();if(q&&ecoStars(q.s)>=2){best=d;break}}ck(best,'委託拍不到兩顆星');aim(best,0,w);ecoCD=0;ecoUse();const g=countItem(EMERALD);ck(g>=2&&S.d===(ST.days||0)+1,'委託獎勵 '+g);aim(best,0,w);ecoCD=0;ecoUse();ck(countItem(EMERALD)===g,'一天領兩次');
    ecoTab=0;ecoOpen();ck(ui==='eco'&&!$('#ecobox').hidden&&!ecoUp,'相簿');const n=()=>document.querySelectorAll('#ecogrid figure').length;ck(n()===5||n()===new Set([...seenMobs,...Object.keys(S.s)]).size,'相簿張數 '+n());document.querySelector('#ecobody [data-t="2"]').click();ck(n()>0&&!document.querySelector('#ecogrid figure:not(.no)'),'還沒拍');setUI(null);dirtySave=true;save(true);const o=JSON.parse(lastSaveTxt);ck(o.st.eco.s.cow===s2&&o.st.eco.p.cow===p2,'存檔');newWorld(5);ck(!Object.keys(ecoSt().s).length,'新世界還有舊照片');return bad}),'生態相機')}},
{name:'花卉育種：八種配對、沒有空位、同種變多、自己長、蜜蜂、擁擠就停、紀錄、發光、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();tickMobs=()=>{};const[x,y,z]=T.pad(),R=Math.random;mode='survival';ui=null;
    const lay=()=>batch(()=>{for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){setBlock(x+a,y-1,z+b,GRASS);setBlock(x+a,y,z+b,AIR);setBlock(x+a,y+1,z+b,AIR)}}),cnt=t=>{let n=0;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(getBlock(x+a,y,z+b)===t)n++;return n};
    for(const[a,b,k]of BRDP){lay();setBlock(x,y,z,a);setBlock(x+1,y,z,b);let n=0;while(!cnt(HYB+k)&&n++<60)boneMeal({x,y,z,b:a});ck(cnt(HYB+k)>=1,'配不出 '+HYBN[k]);ck(plants.size>0&&ST.brd&&ST.brd[HYB+k],'沒記 '+HYBN[k]);ck(BL[HYB+k].name===HYBN[k]&&POTTABLE.has(HYB+k)&&FLOWERS.has(HYB+k)&&COMPOSTABLE.has(HYB+k)&&isPlant(HYB+k),'設定 '+k)}
    ck(achieved.has('brd1')&&achieved.has('brd8'),'成就');lay();setBlock(x,y,z,FLOWER_R);ck(brdNear(x,y,z).kids.length===0,'沒有伴也有配對');Math.random=()=>.45;boneMeal({x,y,z,b:FLOWER_R});Math.random=R;ck(cnt(FLOWER_R)===2,'沒有多一朵');
    batch(()=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)setBlock(x+a,y,z+b,STONE)});ck(boneMeal({x,y,z,b:FLOWER_R})===false,'沒空位也用掉骨粉');
    lay();plants.clear();inv.fill(null);slot=0;inv[0]={id:FLOWER_R,n:2};P.p.set(x+.5,y,z+2.5);P.yaw=0;P.pitch=-.75;T.step(1);useAction();ck(plants.size===1,'種下去沒登記 '+plants.size);const q=[...plants.keys()][0].split(',').map(Number);setBlock(q[0]+1,q[1],q[2],FLOWER_B);Math.random=()=>.002;brdTick(...q);Math.random=R;ck(cnt(HYB+1)===1,'自己不會長');lay();setBlock(x,y,z,FLOWER_R);setBlock(x+1,y,z,FLOWER_B);Math.random=()=>.005;brdTick(x,y,z);ck(cnt(HYB+1)===0,'太快');Math.random=R;const bee=spawnMob('bee',x+3,y+1,z);Math.random=()=>.005;brdTick(x,y,z);Math.random=R;ck(bee&&cnt(HYB+1)===1,'蜜蜂沒幫忙');clearMobs();
    lay();batch(()=>{for(let a=-2;a<=2;a++)for(const b of[-2,0,2])setBlock(x+a,y,z+b,a&1?FLOWER_B:FLOWER_R)});const f0=cnt(HYB+1);Math.random=()=>.001;brdTick(x,y,z);Math.random=R;ck(cnt(HYB+1)===f0,'太擠還在長');ck(BL[HYB+6].light===9&&BL[HYB+7].light===7,'不會亮');ck(drops(HYB+4)[0][0]===HYB+4&&STLV.get(HYB+7)>STLV.get(HYB),'掉落和價錢');
    for(let k=0;k<4;k++){tickPlants(2)}dirtySave=true;save(true);ck(Object.keys(JSON.parse(lastSaveTxt).st.brd).length===8,'存檔');return bad}),'花卉育種')}},
{name:'無線電：同頻道連動、不同頻道不動、離很遠、拆掉就斷、遙控器、面板、讀檔、藍圖',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();mode='survival';ui=null;const run=n=>{for(let i=0;i<n;i++)tickCircuit(.05);flushLate(999)},lamp=()=>getBlock(x+5,y,z)===LAMP_ON,ch=(X,c)=>{const k=MK(X,y,z);meta.set(k,(meta.get(k)|0)&~14|c<<1);rdDirty=true;if(getBlock(X,y,z)===RDTX)rdTx(X,y,z)};
    setBlock(x-4,y,z,LEVER);setBlock(x-3,y,z,RDTX);setBlock(x+4,y,z,RDRX);setBlock(x+5,y,z,LAMP);rcScanNow();run(30);ck(!lamp(),'沒電就亮');setSrc(x-4,y,z,true);run(4);ck(lamp()&&(meta.get(MK(x+4,y,z))&1),'同頻道不亮');ck(achieved.has('radio'),'成就');
    ch(x+4,3);run(4);ck(!lamp(),'不同頻道也亮');ch(x-3,3);run(4);ck(lamp(),'改成同頻道不亮');setSrc(x-4,y,z,false);run(4);ck(!lamp(),'斷電還亮');setSrc(x-4,y,z,true);run(4);
    const h=t=>({x:t,y,z,b:getBlock(t,y,z),n:[0,1,0]});rdTurn(h(x+4));ck((meta.get(MK(x+4,y,z))>>1&7)===4,'換頻道');run(4);ck(!lamp(),'換走了還亮');ch(x+4,3);run(4);ck(lamp(),'換回來');
    setBlock(x-3,y,z,AIR);run(30);ck(!lamp()&&!Object.keys(rdSt().t).length,'拆掉發射器還亮');
    // 發射器離得很遠、沒有載入，狀態還在
    rdSt().t['90000,40,90000']=3;run(30);ck(lamp(),'遠處的發射器');delete rdSt().t['90000,40,90000'];run(4);ck(!lamp(),'遠處的關掉');
    inv.fill(null);slot=0;inv[0]={id:RCTL,n:1};P.p.set(x+.5,y,z+4);P.yaw=0;P.pitch=.3;useAction();ck(ui==='rdo'&&!$('#rdobox').hidden,'第一次沒打開面板');document.querySelector('#rdogrid [data-c="3"]').click();run(4);ck(lamp()&&document.querySelector('#rdogrid [data-c="3"]').classList.contains('on'),'面板打開頻道');setUI(null);useAction();run(4);ck(!lamp()&&ui===null,'遙控器關不掉');useAction();run(4);ck(lamp(),'遙控器打不開');keys.ShiftLeft=true;useAction();ck(ui==='rdo','蹲下沒開面板');keys.ShiftLeft=false;setUI(null);
    // 導線接在接收器旁邊也會通電
    setBlock(x+4,y,z+1,WIRE);recompute(x+4,y,z+1);ck(getBlock(x+4,y,z+1)===WIRE_ON,'導線沒電');ck(mbpMeta(RDRX,7)===6,'藍圖沒留頻道');dirtySave=true;save(true);const o=lastSaveTxt;rdFlip(3);run(4);newWorld(9);ck(rdSt().m===0&&!rdRx.size,'新世界還記得');load(o);ck(rdSt().m===8&&rdSt().c===3,'讀檔');return bad}),'無線電')}},
{name:'鉤爪：拉到牆上、翻上牆頂、拉到地面、掛著跳和放手、天花板、擋住、太遠、拉生物、摔落',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad();mode='survival';ui=null;P.hp=20;inv.fill(null);slot=0;inv[0]={id:GRAP,n:1};
    batch(()=>{for(let a=-3;a<=3;a++)for(let c=-22;c<=6;c++){setBlock(x+a,y-1,z+c,STONE);for(let k=0;k<16;k++)setBlock(x+a,y+k,z+c,AIR)}for(let a=-3;a<=3;a++)for(let k=0;k<10;k++)setBlock(x+a,y+k,z-16,BRICK)});
    const aim=(tx,ty,tz)=>{const ex=P.p.x,ey=P.p.y+1.62,ez=P.p.z,d=Math.hypot(tx-ex,tz-ez);P.yaw=Math.atan2(ex-tx,ez-tz);P.pitch=Math.atan2(ty-ey,d);T.step(1);grpCD=0},st=()=>{grpEnd();P.p.set(x+.5,y,z+2.5);P.v.set(0,0,0);P.fallY=null;P.fly=false;T.step(3)},run=(n=240)=>{let i=0;for(;i<n&&grp&&grp.st==='pull';i++)T.step(1);return i};
    st();aim(x+.5,y+5.5,z-15);useAction();ck(grp&&grp.st==='pull','沒射中 '+(grp&&grp.st));const n=run();ck(grp&&grp.st==='hang'&&P.p.z<z-14&&P.p.y>y+3.5&&n<150,'沒掛在牆上 '+[P.p.y-y,P.p.z-z,n].map(v=>v.toFixed(1))+(grp&&grp.st));const hy=P.p.y;T.step(40);ck(Math.abs(P.p.y-hy)<.01,'掛著會滑');ck(achieved.has('grap'),'成就');
    keys.Space=true;T.step(2);keys.Space=false;ck(!grp&&P.v.y>5,'跳不開 '+P.v.y);st();aim(x+.5,y+5.5,z-15);useAction();run();keys.ShiftLeft=true;T.step(2);ck(!grp,'蹲下不放手');st();aim(x+.5,y+5.5,z-15);useAction();run();ck(grp&&grp.st==='swing','蹲著對高處要變成盪繩');grpEnd();st();aim(x+.5,y,z-10);useAction();ck(grp&&grp.st==='pull','蹲著對低處照樣拉過去');grpEnd();keys.ShiftLeft=false;
    st();aim(x+.5,y+9.4,z-15);useAction();run();T.step(5);ck(!grp&&P.p.y>=y+9.9&&P.p.z<z-15,'沒翻上牆頂 '+[P.p.y-y,P.p.z-z].map(v=>v.toFixed(1)));ck(P.hp===20,'受傷了');
    st();aim(x+.5,y,z-10);useAction();run();T.step(10);ck(!grp&&Math.abs(P.p.z-(z-10))<1.6&&Math.abs(P.p.y-y)<.05,'地面 '+(P.p.z-z));
    st();batch(()=>{for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)setBlock(x+a,y+8,z+c,BRICK)});aim(x+.5,y+8,z+.5);useAction();run();ck(grp&&grp.st==='hang'&&P.p.y>y+5.5,'天花板 '+(P.p.y-y));setBlock(...grp.b,AIR);T.step(2);ck(!grp,'方塊沒了還掛著');
    batch(()=>{for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)setBlock(x+a,y+8,z+c,AIR)});st();setBlock(x,y,z-3,TALLGRASS);aim(x+.5,y+.5,z-3);useAction();ck(grp&&grp.st==='pull'&&SOLID[getBlock(...grp.b)],'被草擋住');run();
    st();aim(x+.5,y+30,z+2);useAction();ck(grp&&grp.st==='miss','太遠也勾得到');T.step(30);ck(!grp&&P.p.y<y+.1,'沒勾到卻飛起來');
    st();const m=spawnMob('sheep',x+.5,y,z-7);aim(x+.5,y+.6,z-7);useAction();ck(grp&&grp.st==='mob'&&m.v.z>5,'拉生物 '+m.v.z);clearMobs();st();P.riding={seat:{}};useAction();ck(!grp,'坐著也能用');P.riding=null;return bad}),'鉤爪')}},
{name:'生態照片掛牆上：選照片、存讀檔、只收圖片資料、再改成畫、拆掉',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();mode='survival';ui=null;setBlock(x,y+1,z-3,PLANKS);const mk=(X,w)=>addDecor({type:'painting',x:X,y:y+1,z:z-2,nx:0,nz:1,w,seed:4,rot:0,ax:X,ay:y+1,az:z-3});const c=document.createElement('canvas');c.width=112;c.height=84;const g=c.getContext('2d');g.fillStyle='#e03020';g.fillRect(0,0,112,84);const u=c.toDataURL('image/jpeg',.6),S=ecoSt();
    const d=mk(x,1);openPaint(d);ck($('#pntpho').hidden,'沒有照片也出現');setUI(null);S.s.fox=70;S.p.fox=u;S.n++;openPaint(d);const b=document.querySelector('#pntpho [data-ph=fox]');ck(b,'沒列出照片');b.click();ck(ui===null&&d.text===u,'沒掛上');ck(achieved.has('gallery'),'成就');await new Promise(r=>setTimeout(r,250));const q=d.tex.image.getContext('2d').getImageData(64,64,1,1).data;ck(q[0]>180&&q[1]<90,'畫面不是照片 '+q.slice(0,3));ck(d.m.parent===scene,'沒重畫');
    ck(!pfrOk('https://example.com/a.jpg')&&!pfrOk('data:image/svg+xml;base64,AAAA')&&!pfrOk('data:image/jpeg;base64,"><b>')&&pfrOk(u),'檢查太鬆');dirtySave=true;save(true);const o=lastSaveTxt;clearWorld();load(o);const e=decor.find(k=>k.type==='painting');ck(e&&e.text===u,'讀檔');openPaint(e);ck(pntA.length===256,'不能再畫');pntPush();pntA[0]=(pntA[0]+1)%32;setUI(null);ck(pntOk(e.text,1),'改不回畫');return bad}),'照片掛牆')}},
{name:'大砲：裝彈、方向角度、落點、打怪不壞方塊、炸藥、煙火、通電、把自己射出去、拆掉掉彈藥、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();tickMobs=()=>{};const[x,y,z]=T.pad();mode='survival';ui=null;P.hp=20;const floor=()=>batch(()=>{for(let a=-4;a<=4;a++)for(let c=-60;c<=6;c++){setBlock(x+a,y-2,z+c,STONE);setBlock(x+a,y-1,z+c,STONE);for(let k=0;k<4;k++)setBlock(x+a,y+k,z+c,AIR)}});
    P.p.set(x+.5,y,z+3);R=5;ready=false;tkey='';for(let k=0;k<300&&!(ready&&pending===0);k++)await new Promise(r=>setTimeout(r,30));floor();setBlock(x,y,z,CANNON);meta.set(MK(x,y,z),0|1<<3);inv.fill(null);slot=0;inv[0]={id:CBALL,n:20};inv[1]={id:TNT,n:2};inv[2]={id:ROCKET,n:2};inv[3]={id:POWDER,n:2};inv[4]={id:FIRE,n:1};P.yaw=0;P.pitch=-.35;T.step(2);
    useAction();ck(cnSt()[MK(x,y,z)]&&cnSt()[MK(x,y,z)].n===1&&countItem(CBALL)===19&&ui===null,'拿砲彈裝');slot=8;T.step(1);useAction();ck(ui==='cnn'&&!$('#cnnbox').hidden,'面板');const K=k=>document.querySelector('#cnnbody [data-k="'+k+'"]').click();K('i'+CBALL);ck(cnSt()[MK(x,y,z)].n===16&&countItem(CBALL)===4,'裝滿 '+countItem(CBALL));K('r');ck((cnM(x,y,z)&7)===1,'轉向');K('l');K('a2');ck((cnM(x,y,z)>>3&3)===2,'角度');ck(cnRange(16)>40&&cnRange(16)<46&&cnRange(0)<cnRange(8),'預估距離 '+cnRange(16));K('a1');
    const zt=z-cnRange(8),m=spawnMob('zombie',x+.5,y,zt),h0=m.hp;K('fire');ck(ui===null&&cnQ,'發射沒關面板');let last=null;for(let i=0;i<200&&(cnQ||cnS.length||i<5);i++){tickCannon(1/60);if(cnS.length)last=cnS[0].p.clone()}ck(last&&Math.abs(last.z-zt)<3.2,'落點 '+(last&&last.z-z)+' 預估 '+(zt-z));ck(m.hp<h0||m.dead,'沒打傷怪物');let hole=0;for(let c=-60;c<0;c++)if(getBlock(x,y-1,z+c)!==STONE)hole++;ck(!hole,'砲彈炸壞方塊');ck(achieved.has('cannon')&&cnSt()[MK(x,y,z)].n===15,'成就或數量');clearMobs();
    const run=(n=240)=>{for(let i=0;i<n&&(cnS.length||i<3);i++)tickCannon(1/60)};cnCD.clear();slot=1;cnLoad(x,y,z,TNT,false);ck(cnSt()[MK(x,y,z)].i===TNT&&countItem(CBALL)===19,'換彈藥沒退回 '+countItem(CBALL));slot=4;T.step(1);useAction();ck(cnS.length===1,'打火器沒點著');run();hole=0;for(let c=-60;c<0;c++)if(getBlock(x,y-1,z+c)===AIR)hole++;ck(hole>1,'炸藥沒爆');floor();setBlock(x,y,z,CANNON);meta.set(MK(x,y,z),8);clearEnts();
    cnCD.clear();cnLoad(x,y,z,ROCKET,true);const r0=rockets.length;ck(cnFire(x,y,z)&&rockets.length===r0+1,'煙火');ck(!cnFire(x,y,z),'沒有冷卻');cnCD.clear();setBlock(x+1,y,z,LEVER);setSrc(x+1,y,z,true);flushLate(999);ck(rockets.length===r0+2,'通電沒發射');cnCD.clear();ck(!cnSt()[MK(x,y,z)]&&cnFire(x,y,z)===false,'沒彈藥也能發射');setBlock(x+1,y,z,AIR);
    clearEnts();P.p.set(x+.5,y,z+3);P.fallY=null;cnRide(x,y,z);ck(cnMe&&countItem(POWDER)===1,'沒射出去');let top=0;for(let i=0;i<300&&cnMe;i++){T.step(1);top=Math.max(top,P.p.y-y)}ck(!cnMe&&P.p.z<z-15&&top>3&&P.hp===20,'自己飛 '+(P.p.z-z)+' 高 '+top+' 血 '+P.hp);ck(achieved.has('cannonme')&&ST.cnB>15,'紀錄');
    cnLoad(x,y,z,CBALL,true);dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.cnn[MK(x,y,z)].n===16,'存檔');cnBroken(MK(x,y,z),{x,y,z});ck(!cnSt()[MK(x,y,z)],'拆掉還記著');return bad}),'大砲')}},
{name:'兩人同玩：育種、無線電、大砲、照片、鉤爪、水槍、保齡球、越野車、謎題遺跡都不會出錯',async run(pg,open){const b=await open(false);
  await pg.load();await pg.play();await b.load();await b.play();for(const q of[pg,b])await q.eval(()=>{T.calm();trySpawn=()=>{};tickDiary=()=>{};localStorage.setItem('copname','小美')});
  await pg.eval(()=>{clearEnts();const[x,y,z]=T.pad();globalThis.Q=[x,y,z];P.fallY=null;batch(()=>{for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++)setBlock(x+a,y-1,z+c,GRASS)});setUI('coop')});await b.eval(()=>setUI('coop'));
  await pg.eval(()=>copMake());const o=await pg.eval('copCode');await b.eval(t=>copAnswer(t),o);const a=await b.eval('copCode');await pg.eval(t=>copAccept(t),a);await b.until('copLive&&ready&&pending===0','客人進入世界',40000);await pg.until('copLive','主人連上');await pg.eval(()=>{setUI(null);T.calm()});
  const Q=await pg.eval('Q');await b.eval(([x,y,z])=>{globalThis.Q=[x,y,z];P.p.set(x+1.5,y,z+2.5);P.v.set(0,0,0);P.fallY=null;ready=false;tkey=''},Q);await b.until('ready&&pending===0','客人就位');await b.until(`getBlock(${Q[0]},${Q[1]-1},${Q[2]})===GRASS`,'草地');
  // 客人撒骨粉種出新品種，主人看得到
  await b.eval(([x,y,z])=>{setBlock(x-3,y,z,FLOWER_R);setBlock(x-2,y,z,FLOWER_Y);const R=Math.random;let n=0;Math.random=()=>.1;boneMeal({x:x-3,y,z,b:FLOWER_R});Math.random=R},Q);await pg.until(`(()=>{const[x,y,z]=Q;for(let a=-5;a<=0;a++)for(let c=-2;c<=2;c++)if(getBlock(x+a,y,z+c)===HYB)return 1})()`,'主人看到新品種');
  // 客人放接收器、換頻道，主人的發射器通電後客人看到燈亮
  await b.eval(([x,y,z])=>{setBlock(x+3,y,z,RDRX);setBlock(x+4,y,z,LAMP);rdTurn({x:x+3,y,z,b:RDRX})},Q);await pg.until(`(meta.get(MK(${Q[0]+3},${Q[1]},${Q[2]}))>>1&7)===1&&getBlock(${Q[0]+4},${Q[1]},${Q[2]})===LAMP`,'主人看到接收器');await pg.eval(([x,y,z])=>{setBlock(x+3,y,z-3,RDTX);meta.set(MK(x+3,y,z-3),2);setBlock(x+3,y,z-3,RDTX);setBlock(x+4,y,z-3,LEVER);setSrc(x+4,y,z-3,true)},Q);await b.until(`getBlock(${Q[0]+4},${Q[1]},${Q[2]})===LAMP_ON`,'客人看到燈亮');
  // 主人開砲，客人看到砲彈，但客人不能操作
  await pg.eval(([x,y,z])=>{setBlock(x,y,z-3,CANNON);meta.set(MK(x,y,z-3),24);setBlock(x,y,z-3,CANNON);cnSt()[MK(x,y,z-3)]={i:SNOWBALL,n:3}},Q);await b.until(`getBlock(${Q[0]},${Q[1]},${Q[2]-3})===CANNON&&meta.get(MK(${Q[0]},${Q[1]},${Q[2]-3}))===24`,'客人看到大砲');await b.eval(()=>{globalThis.shots=0;const f=cnFx;cnFx=m=>{shots++;return f(m)}});await pg.eval(([x,y,z])=>cnFire(x,y,z-3),Q);await b.until('shots===1','客人看到開砲');
  const r=await b.eval(async([x,y,z])=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};mode='survival';ui=null;inv.fill(null);slot=0;P.p.set(x+.5,y,z+.2);P.yaw=0;P.pitch=-.3;T.step(2);useAction();ck(ui===null,'客人能操作大砲');P.p.set(x+.5,y,z+4);inv[0]={id:ECAM,n:1};ecoUse();T.step(3);ecoCD=0;ecoUse();ck(ecoSt().n===1,'相機');ecoLower();inv[0]={id:GRAP,n:1};P.pitch=-.5;T.step(1);grpCD=0;grpUse();T.step(10);ck(!dead,'鉤爪');grpEnd();inv[0]={id:GCLUB,n:1};setBlock(x-5,y-1,z+5,GTEE);setBlock(x+4,y-1,z+5,GHOLE);glfStart({x:x-5,y:y-1,z:z+5,b:GTEE});ck(glf,'高爾夫');T.step(5);glfEnd();inv[0]={id:RCTL,n:1};keys.ShiftLeft=false;rdUse();ck(ui===null,'遙控器');return bad},Q);if(r.length)throw new Error(r.join('、'));
  // 客人包的禮物主人拆得到；主人包的禮物客人拆得到
  await b.eval(([x,y,z])=>{setBlock(x-1,y,z+1,GIFTB);const s=mkStack(DIAMOND,3);inv.fill(null);slot=0;inv[0]=s;gftUse({x:x-1,y,z:z+1,b:GIFTB},s);if(inv[0])throw new Error('客人的東西沒包進去')},Q);
  await pg.until(`gftSt()[MK(${Q[0]-1},${Q[1]},${Q[2]+1})]&&(meta.get(MK(${Q[0]-1},${Q[1]},${Q[2]+1}))&8)`,'主人收到禮物內容');
  const gi=await pg.eval(([x,y,z])=>{clearEnts();gftOpen(x-1,y,z+1);return ents.filter(e=>e.id===DIAMOND).reduce((a,e)=>a+e.n,0)},Q);if(gi!==3)throw new Error('主人拆到 '+gi);
  await b.until(`!(meta.get(MK(${Q[0]-1},${Q[1]},${Q[2]+1}))&8)`,'客人看到盒子打開');
  await pg.eval(([x,y,z])=>{mode='survival';const s=mkStack(EMERALD,6);inv.fill(null);slot=0;inv[0]=s;gftUse({x:x-1,y,z:z+1,b:GIFTB},s)},Q);await b.until(`meta.get(MK(${Q[0]-1},${Q[1]},${Q[2]+1}))&8`,'客人看到包好');
  await b.eval(([x,y,z])=>{clearEnts();inv.fill(null);gftOpen(x-1,y,z+1)},Q);await b.until('ents.filter(e=>e.id===EMERALD).reduce((a,e)=>a+e.n,0)+countItem(EMERALD)===6','客人拆到綠寶石');
  // 客人輸入主人設的密碼：由主人判斷，兩邊都看得到開門
  await pg.eval(([x,y,z])=>{batch(()=>{for(let a=2;a<=4;a++)for(let q=0;q<3;q++)setBlock(x+a,y+q,z+4,PLANKS);setBlock(x+3,y,z+4,DOOR);setBlock(x+3,y+1,z+4,DOOR_TOP);meta.set(MK(x+4,y+1,z+5),0);setBlock(x+4,y+1,z+5,KEYPAD)});kypSt()[MK(x+4,y+1,z+5)]={c:'52',m:1}},Q);
  await b.until(`getBlock(${Q[0]+4},${Q[1]+1},${Q[2]+5})===KEYPAD`,'客人看到密碼盤');await b.eval(([x,y,z])=>{P.p.set(x+4.5,y,z+7);P.v.set(0,0,0)},Q);await pg.until(`copP.p.distanceTo(new THREE.Vector3(${Q[0]+4.5},${Q[1]},${Q[2]+7}))<2`,'客人走到密碼盤');
  await b.eval(([x,y,z])=>{kypUse({x:x+4,y:y+1,z:z+5,b:KEYPAD});if(kypMode!=='enter')throw new Error('客人不能設密碼');kypKey('9');kypKey('ok')},Q);await b.until("kypMsg==='密碼不對'",'客人輸入錯的密碼');await b.eval(()=>{kypKey('5');kypKey('2');kypKey('ok')});await b.until(`ui===null&&(meta.get(MK(${Q[0]+3},${Q[1]},${Q[2]+4}))&4)`,'客人看到門打開');
  // 新內容：客人的水槍噴得到主人、澆得了菜；保齡球結果主人看得到；客人開越野車主人看得到車
  await b.eval(([x,y,z])=>{clearMobs();ST.days=1;season=0;setBlock(x-4,y-1,z+3,FARMLAND);setBlock(x-4,y,z+3,CROPS[0]);wguSoak(x-4,y,z+3);flushLate(999)},Q);await pg.until(`getBlock(${Q[0]-4},${Q[1]},${Q[2]+3})===CROPS[0]+1`,'主人看到作物長大');
  await pg.eval(([x,y,z])=>{P.fly=false;P.p.set(x+.5,y,z-4.5);P.v.set(0,0,0);globalThis.drips=0;const f=wguDrip;wguDrip=()=>{drips++;f()}},Q);await b.until(`copP.p.distanceTo(new THREE.Vector3(${Q[0]+.5},${Q[1]},${Q[2]-4.5}))<1`,'主人走過去');
  await b.eval(([x,y,z])=>{mode='survival';ui=null;setBlock(x,y,z-3,AIR);inv.fill(null);slot=0;inv[0]=mkStack(WGUN,1);P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.yaw=0;P.pitch=-.05;T.step(1);globalThis.wi=setInterval(()=>{ui=null;P.yaw=0;P.pitch=-.05;useAction()},90)},Q);await pg.until('drips>0','主人被噴濕');await b.eval(()=>clearInterval(wi));
  await b.eval(([x,y,z])=>{setBlock(x+5,y,z-5,PINSET);meta.set(MK(x+5,y,z-5),0);setBlock(x+5,y,z-5,PINSET)},Q);await pg.until(`getBlock(${Q[0]+5},${Q[1]},${Q[2]-5})===PINSET`,'主人看到球瓶機');await b.eval(([x,y,z])=>{const M=bwlGet(x+5,y,z-5);M.R=[];M.pins=bwlRack();for(let i=0;i<4;i++)M.pins[i].up=false;bwlCount(M)},Q);await pg.until(`(()=>{const M=bwlM.get(MK(${Q[0]+5},${Q[1]},${Q[2]-5}));return M&&M.pins.filter(q=>!q.gone).length===6})()`,'主人看到剩六瓶');
  await b.eval(([x,y,z])=>{inv.fill(null);inv[0]={id:COALI,n:5};globalThis.cr=spawnBgy(x+2.5,y+.02,z+.5,0);mountCart(cr);if(!inBgy())throw new Error('客人坐不上車')},Q);await pg.until("[...cpqCars.values()].some(c=>c.k==='k')",'主人看到越野車');await b.eval(()=>{dismount();removeBoat(cr,false)});
  // 謎題遺跡：兩邊生成一樣，客人自己也能打開兩道門
  const pz=await pg.eval(()=>{for(let r=0;r<40;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r){const m=pzlAt(a,c);if(m){P.fly=true;P.p.set(m.X+6.5,PZLY+2,m.Z+30.5);P.v.set(0,0,0);R=4;ready=false;tkey='';return[m.X,m.Z,m.n.join(''),m.lv]}}});if(!pz)throw new Error('沒有遺跡');await pg.until('ready&&pending===0','主人到遺跡',40000);
  await b.eval(([X,Z])=>{P.fly=true;P.p.set(X+9.5,PZLY+1.1,Z+11.5);P.v.set(0,0,0);R=4;ready=false;tkey=''},pz);await b.until('ready&&pending===0','客人到遺跡',40000);await b.eval(([X,Z,n,l])=>{const m=pzlOf(X>>4,Z>>4);if(!m||m.X!==X||m.n.join('')!==n||m.lv!==l)throw new Error('兩邊的題目不一樣');kypUse({x:X+9,y:PZLY+2,z:Z+13,b:getBlock(X+9,PZLY+2,Z+13)});for(const v of n)kypKey(v);kypKey('ok')},pz);
  await b.until(`getBlock(${pz[0]+6},PZLY+2,${pz[1]+14})===AIR`,'客人打開第一道門');await b.eval(([X,Z,,l])=>{ui=null;P.p.set(X+6.5,PZLY+1.1,Z+37.5);for(let i=0;i<5;i++)if(l>>i&1)setSrc(X+11,PZLY+1,Z+34+i,true)},pz);await pg.until(`getBlock(${pz[0]+6},PZLY+2,${pz[1]+40})===AIR`,'第二道門打開');
  for(const q of[pg,b])await q.eval(([x,y,z])=>{P.p.set(x+.5,y,z+4.5);P.v.set(0,0,0);P.fly=false;P.fallY=null;ready=false;tkey=''},Q);for(const q of[pg,b])await q.until('ready&&pending===0','回來',40000);
  // 主人掛的照片，客人也看得到
  await pg.eval(([x,y,z])=>{setBlock(x-3,y+1,z-5,PLANKS);const c=document.createElement('canvas');c.width=112;c.height=84;const g=c.getContext('2d');for(let i=0;i<900;i++){g.fillStyle='hsl('+i*7+',80%,50%)';g.fillRect(i*13%112,i*29%84,5,5)}globalThis.pu=c.toDataURL('image/jpeg',.6);const d=addDecor({type:'painting',x:x-3,y:y+1,z:z-4,nx:0,nz:1,w:1,seed:4,rot:0,ax:x-3,ay:y+1,az:z-5});if(!pfrHang(d,pu))throw new Error('掛不上 '+pu.length)},Q);await b.until("decor.some(d=>d.type==='painting'&&pfrOk(d.text))",'客人看到照片')}},
{name:'聖誕襪和禮物盒：包、拆、換包裝、拆掉掉東西、存檔、睡醒有禮物、一天一隻、夏天沒有',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();clearEnts();const[x,y,z]=T.pad(),k=MK(x,y,z),h=()=>({x,y,z,b:getBlock(x,y,z),n:[0,1,0]}),dr=()=>ents.map(e=>[e.id,e.n].join()).sort().join('|');mode='survival';ui=null;setBlock(x,y,z,GIFTB);meta.set(k,5);inv.fill(null);slot=0;
    gftUse(h(),null);ck((meta.get(k)|0)===0,'換包裝 '+meta.get(k));inv[0]={id:DIAMOND,n:5};P.p.set(x+.5,y,z+2.5);P.yaw=0;P.pitch=-.6;T.step(1);useAction();ck(!inv[0]&&(meta.get(k)&8)&&gftSt()[k].s[1]===5,'包起來');ck(achieved.has('wrap'),'成就');dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.gft[k].s[0]===DIAMOND,'存檔');P.p.set(x+.5,y,z+6);useAction();P.p.set(x+.5,y,z+2.5);T.step(1);useAction();ck(!(meta.get(k)&8)&&!gftSt()[k],'拆開');ck(ents.some(e=>e.id===DIAMOND&&e.n===5)||countItem(DIAMOND)===5,'東西不見了 '+dr());clearEnts();inv.fill(null);
    inv[0]={id:CSWORD,n:1,d:33,e:{sharp:2}};gftUse(h(),inv[0]);breakBlock(h());ck(ents.some(e=>e.id===CSWORD&&e.d===33&&e.e&&e.e.sharp===2)&&!gftSt()[k],'打掉盒子東西不見 '+dr());clearEnts();
    setBlock(x-2,y,z,BED);setBlock(x-3,y+1,z,PLANKS);setBlock(x-2,y+1,z,STOCK);meta.set(MK(x-2,y+1,z),1);season=3;ST.sck=0;sckMorning(x-2,y,z);ck(getBlock(x-2,y+1,z)===STOCKF,'早上沒有禮物');setBlock(x-2,y+2,z,STOCK);sckMorning(x-2,y,z);ck(getBlock(x-2,y+2,z)===STOCK,'一天兩隻');sckUse({x:x-2,y:y+1,z,b:STOCKF});ck(ents.length>=2&&getBlock(x-2,y+1,z)===STOCK&&achieved.has('sock'),'拿不到');
    const rx=realXmas;realXmas=()=>false;season=1;ST.sck=0;sckMorning(x-2,y,z);ck(getBlock(x-2,y+1,z)===STOCK,'夏天也有');realXmas=()=>true;sckMorning(x-2,y,z);ck([getBlock(x-2,y+1,z),getBlock(x-2,y+2,z)].includes(STOCKF),'聖誕節沒有');realXmas=rx;ck(drops(STOCKF)[0][0]===STOCK,'掉落');return bad}),'聖誕襪')}},
{name:'溜冰：保留速度、轉彎、煞車、空中轉圈、計分、刀痕、沒穿鞋不受影響、紀錄存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();mode='survival';ui=null;P.food=20;batch(()=>{for(let a=-24;a<=24;a++)for(let c=-24;c<=24;c++){setBlock(x+a,y-1,z+c,PICE);for(let q=0;q<4;q++)setBlock(x+a,y+q,z+c,AIR)}});inv.fill(null);armor.fill(null);
    const put=(yaw)=>{P.p.set(x+.5,y,z+18);P.v.set(0,0,0);P.yaw=yaw;P.fallY=null;for(const k in keys)keys[k]=false;T.step(3)},sp=()=>Math.hypot(P.v.x,P.v.z);
    put(0);keys.KeyW=true;T.step(90);const plain=sp();keys.KeyW=false;T.step(60);ck(sp()<1.6&&!isk,'沒穿鞋也滑 '+sp());
    armor[3]={id:SKATE,n:1};put(0);keys.KeyW=true;T.step(110);const a=sp();ck(a>plain*1.4,'沒有比較快 '+a+' '+plain);ck(isk&&isk.p>3,'沒計分');keys.KeyW=false;T.step(40);ck(sp()>a*.7,'沒保留速度 '+sp());const v0=sp();P.yaw=Math.PI/2;keys.KeyW=true;T.step(35);ck(sp()>v0*.8&&P.v.x<-sp()*.8,'轉彎 '+P.v.x+' '+sp());ck(iskAge&&iskAge.some(m=>m&&m.t>0)&&iskMesh.visible,'刀痕');keys.KeyW=false;keys.KeyS=true;let mn=99;T.step(40,()=>{mn=Math.min(mn,sp());if(sp()<1)keys.KeyS=false});ck(mn<1.2,'煞車 '+mn);keys.KeyS=false;T.step(120);ck(!isk&&iskSt().b>=15,'沒結算 '+(isk&&isk.p)+' '+iskSt().b);
    put(0);keys.KeyW=true;T.step(80);keys.KeyW=false;const p0=isk.p;keys.Space=true;T.step(1);keys.Space=false;T.step(40,()=>{if(!P.ground)P.yaw+=.33});ck(P.ground&&achieved.has('spin'),'轉圈 '+P.ground);ck(isk&&isk.p>p0+50,'轉圈分數 '+(isk&&isk.p-p0));ck(P.hp===20,'受傷');ck(!$('#iskhud').hidden,'分數卡');
    put(0);isk=null;setBlock(x,y-1,z+18,STONE);batch(()=>{for(let a=-3;a<=3;a++)for(let c=8;c<=20;c++)setBlock(x+a,y-1,z+c,STONE)});P.yaw=0;keys.KeyW=true;T.step(60);ck(sp()<plain*.8,'石頭上太快 '+sp());keys.KeyW=false;
    dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.isk.b===iskSt().b,'存檔');armor.fill(null);return bad}),'溜冰')}},
{name:'觀星：望遠鏡認星座、季節、白天和下雨沒有、星圖、星象儀投影、開關、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();mode='survival';ui=null;weather=0;rainAmt=0;startBloodMoon=()=>{};bloodMoon=false;weatherT=999;time=.75;ST.days=12;ST.cst=0;inv.fill(null);slot=0;inv[0]={id:SPYGLASS,n:1};P.p.set(x+.5,y,z+.5);seasonT=0;T.step(20);ck(season===3,'季節 '+season);ck(cstG&&cstG.visible&&cstG.L.length===3,'冬天三個星座');
    for(const c of CSTS){ck(c.l.every(i=>i<c.p.length)&&c.l.length%2===0,'連線 '+c.n);const D=cstDirs(c);ck(D.every(d=>Math.abs(d.length()-1)<1e-6&&d.y>.3),'方向 '+c.n)}for(let i=0;i<CSTN;i++)for(let j=0;j<i;j++)if(CSTS[i].s===CSTS[j].s)ck(cstDirs({...CSTS[i],p:[[0,0]]})[0].angleTo(cstDirs({...CSTS[j],p:[[0,0]]})[0])>.5,'太近 '+CSTS[i].n);
    const look=c=>{P.yaw=-c.a*Math.PI/180;P.pitch=c.h*Math.PI/180};bloodMoon=true;T.step(2);ck(!cstG.visible,'血月還看得到');bloodMoon=false;T.step(2);look(CSTS[9]);T.step(60);ck(!ST.cst,'沒用望遠鏡也找到');T.step(60,()=>useSpy());ck(cstHas(9)&&cstNum()===1&&achieved.has('cst1'),'獵戶座 '+ST.cst);ck(cstG.L.find(l=>l.i===9).material.opacity>.1,'連線沒亮');look({a:20,h:10});T.step(50,()=>useSpy());ck(cstNum()===1,'亂看也找到');
    time=.25;T.step(20);look(CSTS[10]);T.step(50,()=>useSpy());ck(!cstHas(10)&&!cstG.visible,'白天也有');time=.75;T.step(10);ST.days=4;seasonT=0;T.step(10);ck(cstG.L.every(l=>CSTS[l.i].s===1),'夏天的星座');
    spyT=0;keys.ShiftLeft=true;useAction();keys.ShiftLeft=false;ck(ui==='cst'&&document.querySelectorAll('#cstbody .cstc').length===12&&document.querySelectorAll('#cstbody .cstc.ok').length===1&&!document.querySelector('#cstbody [data-m]'),'星圖');setUI(null);
    batch(()=>{for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++)for(let q=0;q<=4;q++)setBlock(x+a,y+q,z+c,Math.abs(a)===4||Math.abs(c)===4||q===4?PLANKS:AIR)});setBlock(x,y,z-2,STARPJ);rcScanNow();P.yaw=0;P.pitch=-.3;inv[0]=null;P.p.set(x+.5,y,z+1.5);T.step(1);useAction();ck(ui==='cst'&&cstP,'星象儀面板');$('#cstbody [data-m="10"]').click();const k=MK(x,y,z-2);ck((meta.get(k)&15)===10&&achieved.has('csj'),'選星座');setUI(null);T.step(3);const q=csjM.get(k);ck(q&&q.g.children.length===CSTS[9].p.length+1,'投影');if(q)for(const s of q.g.children)if(s.isSprite)ck(s.position.x>x-3.1&&s.position.x<x+4.1&&s.position.y<y+4.05&&s.position.z>z-3.1&&s.position.z<z+4.1,'投影跑到牆外 '+s.position.toArray().map(v=>v.toFixed(1)));
    csjUse({x,y,z:z-2});$('#cstbody [data-m="13"]').click();setUI(null);T.step(3);ck(csjM.get(k)&&csjM.get(k).m===13,'全部');dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.cst===1<<9,'存檔');csjUse({x,y,z:z-2});$('#cstbody [data-m="0"]').click();setUI(null);T.step(3);ck(!csjM.size,'關掉');csjUse({x,y,z:z-2});$('#cstbody [data-m="10"]').click();setUI(null);T.step(3);breakBlock({x,y,z:z-2,b:STARPJ});rcScanNow();T.step(40);ck(!csjM.size,'拆掉還在投影');return bad}),'觀星')}},
{name:'密碼盤和計數器：設密碼、對錯、門不能用手開、三秒關、切換、改密碼、拆掉、數到送電、存檔',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();mode='survival';ui=null;inv.fill(null);slot=0;batch(()=>{for(let a=-4;a<=4;a++)for(let q=0;q<3;q++)setBlock(x+a,y+q,z-3,PLANKS);setBlock(x,y,z-3,DOOR);setBlock(x,y+1,z-3,DOOR_TOP)});
    const kx=x+1,ky=y+1,kz=z-2,k=MK(kx,ky,kz),dk=MK(x,y,z-3),open=()=>!!((meta.get(dk)|0)&4),K=s=>{for(const v of s)$('#kypbody [data-v="'+v+'"]').click()},go=v=>{kypUse({x:kx,y:ky,z:kz,b:KEYPAD});K(v);if(ui==='kyp')$('#kypbody [data-v="ok"]').click()},w=s=>{for(let i=0;i<s*30;i++){tickCircuit(1/30)}flushLate(999)};
    P.p.set(kx+.5,y,z+.5);P.yaw=0;P.pitch=-.05;inv[0]={id:KEYPAD,n:1};T.step(2);useAction();ck(getBlock(kx,ky,kz)===KEYPAD&&((meta.get(k)|0)&3)===0,'裝在牆上 '+getBlock(kx,ky,kz));rcScanNow();
    P.p.set(x+.5,y,z+.2);T.step(1);useAction();ck(!open(),'門用手就能開');go('1234');ck(kypSt()[k]&&kypSt()[k].c==='1234'&&ui===null,'設密碼');go('99');ck(ui==='kyp'&&!open()&&$('.kypscr').textContent.includes('不對'),'錯的密碼');setUI(null);go('1234');ck(ui===null&&open()&&achieved.has('keypad'),'對的密碼沒開門');w(2);ck(open(),'太早關');w(1.5);ck(!open(),'三秒後沒關');
    kypUse({x:kx,y:ky,z:kz,b:KEYPAD});K(['chg']);K('1234');K(['ok']);ck(kypMode==='set'&&ui==='kyp','改密碼');K(['h1']);K('7');K(['ok']);ck(kypSt()[k].c==='7'&&kypSt()[k].m===1,'新密碼');dispatchEvent(new KeyboardEvent('keydown',{key:'1'}));ck(!open(),'關著也能按');go('7');w(4);ck(open(),'切換沒維持');kypOn.clear();setBlock(kx,ky-1,kz-1,PLANKS);kypScan=0;w(1.2);ck(kypOn.has(k)&&open(),'重新載入接不回來');go('7');ck(!open(),'切換沒關');
    setBlock(kx+1,ky,kz-1,LAMP);go('7');flushLate(999);ck(getBlock(kx+1,ky,kz-1)===LAMP_ON,'牆壁旁邊的燈');dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.kyp[k].c==='7','存檔');breakBlock({x:kx,y:ky,z:kz,b:KEYPAD});await new Promise(r=>setTimeout(r,60));flushLate(999);ck(!kypSt()[k]&&getBlock(kx+1,ky,kz-1)===LAMP&&!open(),'拆掉還有電');P.p.set(x+.5,y,z+.2);inv[0]=null;T.step(1);useAction();ck(open(),'沒有密碼盤了門還是打不開');
    // 計數器：後面是南，往北送
    const cy=y,cz=z+4,ck2=MK(x,cy,cz);setBlock(x,cy,cz,COUNTR);meta.set(ck2,0);setBlock(x,cy,cz,COUNTR);setBlock(x,cy,cz-1,LAMP);setBlock(x,cy,cz+1,LEVER);rcScanNow();const pulse=()=>{setSrc(x,cy,cz+1,true);setSrc(x,cy,cz+1,false);flushLate(999)},n=()=>(meta.get(ck2)|0)>>5;pulse();pulse();ck(n()===2,'計數 '+n());ck(getBlock(x,cy,cz-1)===LAMP,'還沒到就送電');kypUse({x,y:cy,z:cz,b:COUNTR});ck(document.querySelectorAll('#kypbody .kyprow button').length===4,'計數器面板');for(let i=0;i<4;i++)$('#kypbody [data-v="1"]').click();setUI(null);ck(kycSt()[ck2]===4,'次數');pulse();ck(n()===3,'三');pulse();ck(n()===0&&getBlock(x,cy,cz-1)===LAMP_ON&&achieved.has('count'),'數到沒送電 '+n());w(1.4);ck(getBlock(x,cy,cz-1)===LAMP,'一秒後沒關');
    for(const s of[0,1,2,3])for(const L of[kypParts(s|16),kycParts(s|88<<5)])for(const q of L)ck(q.slice(0,6).every(v=>v>=-1e-9&&v<=1+1e-9)&&q[0]<q[3]&&q[1]<q[4]&&q[2]<q[5],'形狀超出 '+s);return bad}),'密碼盤')}},
{name:'鉤爪盪繩：蹲下才會盪、繩長不變、越盪越高、收繩、撞牆、跳出去保留衝力、不摔傷、沒蹲照舊',async run(pg){await pg.load();await pg.play();
  none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};clearMobs();const[x,y,z]=T.pad();mode='survival';ui=null;P.hp=20;batch(()=>{for(let a=-3;a<=3;a++)for(let c=-22;c<=10;c++){for(let q=0;q<14;q++)setBlock(x+a,y+q,z+c,AIR);setBlock(x+a,y-1,z+c,STONE);setBlock(x+a,y+12,z+c,STONE)}});inv.fill(null);slot=0;inv[0]={id:GRAP,n:1};
    const put=(sn)=>{grpEnd();grpFl=false;grpCD=0;for(const k in keys)keys[k]=false;P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.fallY=null;P.yaw=0;P.pitch=1.2;T.step(3);keys.ShiftLeft=!!sn;T.step(1);grpCD=0;grpUse()},D=()=>Math.hypot(grp.x-P.p.x,grp.y-P.p.y-1.1,grp.z-P.p.z);
    put(false);ck(grp&&grp.st==='pull','沒蹲應該是拉過去 '+(grp&&grp.st));put(true);ck(grp&&grp.st==='swing','蹲下沒變成盪繩 '+(grp&&grp.st));T.step(25);ck(grp&&!P.ground&&P.p.y>y+1,'沒離地 '+(P.p.y-y));keys.ShiftLeft=false;const L=grp.L;let mx=0,over=0;T.step(240,()=>{if(!grp)return;keys.KeyW=P.v.z<=0;keys.KeyS=P.v.z>0;mx=Math.max(mx,Math.abs(P.v.z));over=Math.max(over,D()-grp.L)});ck(grp,'盪一盪就掉了');ck(mx>7,'盪不起來 '+mx.toFixed(1));ck(over<.25&&grp.L===L,'繩子被拉長 '+over.toFixed(2));
    keys.KeyW=keys.KeyS=false;const y0=grp.L;keys.ShiftLeft=true;T.step(12);ck(grp.L<y0-1,'蹲下沒收繩');keys.ShiftLeft=false;
    put(true);T.step(25);keys.ShiftLeft=false;let done=false;for(let i=0;i<500&&!done;i++)T.step(1,()=>{keys.KeyW=P.v.z<=0;keys.KeyS=P.v.z>0;if(P.v.z<-8&&P.p.z<grp.z-.4&&P.p.z>grp.z-2.5){keys.KeyW=keys.KeyS=false;keys.Space=true;done=true}});ck(done,'沒有盪到夠快');T.step(1);keys.Space=false;const z0=P.p.z;ck(!grp&&P.v.z<-8,'跳出去沒有衝力 '+P.v.z);T.step(14);ck(P.p.z<z0-3.5,'衝力不見 '+(z0-P.p.z));T.step(90);ck(P.ground&&!grpFl&&P.hp===20,'落地 '+P.hp);ck(achieved.has('swing'),'成就');
    batch(()=>{for(let a=-3;a<=3;a++)for(let q=0;q<12;q++)setBlock(x+a,y+q,z-4,STONE)});put(true);ck(grp,'牆前');T.step(25);keys.ShiftLeft=false;T.step(200,()=>{if(grp){keys.KeyW=true}});ck(P.p.z>z-3.01,'穿牆 '+(P.p.z-z));keys.KeyW=false;if(grp){setBlock(...grp.b,AIR);T.step(3);ck(!grp,'掛點沒了還掛著')}return bad}),'盪繩')}},
{name:'謎題遺跡：找得到、梯子通、數得對、密碼開門、真的盪得過深坑、掉下去爬得回來、拉桿開門、寶箱、回地面、牆挖不動、舊世界不變',async run(pg){await pg.load();await pg.play();
    const at=await pg.eval(()=>{T.calm();trySpawn=()=>{};clearMobs();const L=[];for(let r=0;r<40&&L.length<8;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r){const m=pzlAt(a,b);if(m)L.push(m)}if(L.length<8)return'只找到 '+L.length+' 座';for(const m of L)if(m.n.some(v=>v<2||v>7)||m.lv<1||m.lv>30)return'題目超出範圍';const m=L[0];P.fly=false;mode='survival';P.p.set(m.X+6.5,PZLY+1.1,m.Z+4.5);P.v.set(0,0,0);P.fallY=null;R=5;ready=false;tkey='';return[m.X,m.Z,L.length]});
    if(typeof at==='string')throw new Error(at);await pg.until('ready&&pending===0','載入遺跡',40000);
    none(await pg.eval(async([X,Z])=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)},Y=PZLY,B=(u,y,w)=>getBlock(X+u,Y+y,Z+w),go=(u,y,w)=>{P.p.set(X+u+.5,Y+y+.05,Z+w+.5);P.v.set(0,0,0);P.fallY=null;pzlT=0;T.step(4)},m=pzlOf(X>>4,Z>>4);inv.fill(null);slot=0;P.hp=20;P.food=20;ui=null;
      const g=column(X+6,Z+1).h;for(let y=Y+1;y<=g;y++)if(getBlock(X+6,y,Z+1)!==LADDER){bad.push('梯子斷在 '+y);break}ck(getBlock(X+6,g+1,Z+1)===AIR&&getBlock(X+6,g+2,Z+1)===AIR,'入口被擋');go(6,1,5);ck(areaName()==='謎題遺跡'&&achieved.has('pzl'),'進入');
      const n=[0,0,0];for(let w=1;w<14;w++)for(let u=0;u<13;u++)for(let y=0;y<=7;y++){const i=[PUMPKIN,MELON,BOOKSH].indexOf(B(u,y,w));if(i>=0)n[i]++}ck(n.join()===m.n.join(),'數量 '+n+' / '+m.n);
      breakBlock({x:X,y:Y+3,z:Z+5,b:SBRICK});ck(B(0,3,5)!==AIR,'牆挖得動');ck(B(6,2,14)===OBSIDIAN,'門一開始就開著');kypUse({x:X+9,y:Y+2,z:Z+13,b:B(9,2,13)});ck(B(9,2,13)===KEYPAD&&kypMode==='enter'&&$('#kypbody').textContent.includes('南瓜')&&!$('#kypbody [data-v="chg"]'),'密碼盤');for(const v of'000')kypKey(v);kypKey('ok');ck(ui==='kyp'&&B(6,2,14)===OBSIDIAN,'亂猜也開');kypIn='';for(const v of n.join(''))kypKey(v);kypKey('ok');ck(ui===null&&B(6,2,14)===AIR,'密碼沒開門');
      // 深坑：真的盪過去
      go(6,1,16);const c=getChest(MK(X+2,Y+1,Z+16));ck(c.s.some(s=>s&&s.id===GRAP),'沒準備鉤爪');inv[0]={id:GRAP,n:1};go(6,1,17);P.p.z=Z+18.4;P.yaw=Math.PI;P.pitch=1.12;keys.ShiftLeft=true;T.step(2);grpCD=0;grpUse();ck(grp&&grp.st==='swing','勾不到天花板 '+(grp&&grp.st));T.step(12);keys.ShiftLeft=false;let ok=false;T.step(360,()=>{if(!grp)return;const f=P.v.z>=0;keys.KeyW=f;keys.KeyS=!f;if(P.p.z>Z+24.5&&P.v.z>6&&P.p.y>Y+1.4){keys.Space=true;ok=true}});keys.Space=keys.KeyW=keys.KeyS=false;T.step(30);ck(ok&&P.p.z>Z+27.9&&P.p.y>Y+.9,'盪不過去 '+[P.p.y-Y,P.p.z-Z].map(v=>v.toFixed(1)));ck(P.hp===20,'盪過去會受傷 '+P.hp);grpEnd();
      go(6,0,20);T.step(60);ck(P.hp===20&&P.p.y<Y-2,'掉下去 '+(P.p.y-Y));P.yaw=0;P.p.set(X+6.5,Y-3.5,Z+19.5);keys.KeyW=true;T.step(150);keys.KeyW=false;ck(P.p.y>Y+.9&&P.p.z<Z+19.2,'爬不回來 '+[P.p.y-Y,P.p.z-Z].map(v=>v.toFixed(1)));
      let v=0;for(let i=0;i<5;i++)if(B(12,5,21+i)===LAMP_ON)v|=1<<i;ck(v===m.lv,'燈 '+v+' '+m.lv);go(6,1,37);for(let i=0;i<5;i++)ck(B(11,1,34+i)===LEVER,'拉桿');ck(B(6,2,40)===OBSIDIAN,'第二道門');for(let i=0;i<5;i++)if(v>>i&1)setSrc(X+11,Y+1,Z+34+i,true);flushLate(999);for(let i=0;i<5;i++)ck(B(12,1,34+i)===(v>>i&1?LAMP_ON:LAMP),'對照的燈 '+i);pzlT=0;T.step(2);ck(B(6,2,40)===AIR,'拉桿對了沒開門');
      go(5,1,42);ck(pzlSt(m)===7&&achieved.has('pzl1'),'沒記錄走完 '+pzlSt(m));for(const u of[3,9]){ck(B(u,1,43)===CHEST,'寶箱');ck(getChest(MK(X+u,Y+1,Z+43)).s.filter(Boolean).length>=2,'寶箱是空的')}go(6,1,43);T.step(70);ck(P.p.y>g,'沒回地面 '+(P.p.y-g));breakBlock({x:X,y:Y+3,z:Z+5,b:SBRICK});ck(B(0,3,5)===AIR,'走完還是挖不動');
      dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.pzl[m.key]===7,'存檔');ck(XPS.some(s=>s[0]==='puzzle')&&xpFind('puzzle'),'羅盤');pzlMark([m.cx+','+m.cz]);ck(!pzlAt(...m.key.split(',').map(Number)),'動過的地方還會長');pzlMark(0);return bad},at),'謎題遺跡')}},
{name:'村民好感度：固定居民、送禮一天一份、生日三倍、交易上限、折扣、每日留東西、大禮、打人扣分、打招呼、存檔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)},[x,y,z]=T.pad(60);T.calm();trySpawn=()=>{};tickVillages=()=>{};clearMobs();mode='survival';P.p.set(x+.5,y,z+.5);inv.fill(null);slot=0;ST.frd=0;ST.days=1;ST.rep=0;const c=[x+.5,y,z+.5];villages.set('998,998',c);
      const mk=()=>spawnVillager(x+2.5,y+.05,z+1.5,c),A=[0,1,2,3].map(mk),ids=l=>l.map(m=>m.fk+m.nm+m.prof).sort();ck(new Set(A.map(m=>m.fk)).size===4&&new Set(A.map(m=>m.nm)).size===4&&new Set(A.map(m=>m.prof)).size===4,'四位不同 '+ids(A));
      const all=new Set([0,1,2,3,4].map(i=>{const w=frnWho(c,i);return w.fk+w.nm+w.prof}));for(let r=0;r<6;r++){clearMobs();for(const q of ids([0,1,2,3].map(mk)))ck(all.has(q),'換人了 '+q)}ck(all.size===5,'五位');clearMobs();
      const m=mk(),k=frnKey(m),L=frnLoves(k);ST.days=frnBday(k)+1;while((ST.days%16)===frnBday(k))ST.days++;openTrade(m);ck($('#invtitle').textContent.startsWith(m.nm)&&document.querySelectorAll('.frng .trow').length===3,'畫面');
      const chip=i=>document.querySelector('.frng [data-fg="'+L[i][0]+'"]');frnGift(L[1][0]);ck(frnSt(k).p===0,'沒東西也能送');addItem(L[1][0],3);renderInv();chip(1).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'mouse'}));ck(frnSt(k).p===L[1][1]&&countItem(L[1][0])===2,'送禮 '+frnSt(k).p);ck(!document.querySelector('.frng'),'送完還能送');frnGift(L[1][0]);ck(countItem(L[1][0])===2,'同一天送兩份');
      ST.days=16+frnBday(k);renderInv();ck($('.frnbox').textContent.includes('今天生日'),'生日');let p=frnSt(k).p;frnGift(L[1][0]);ck(frnSt(k).p===p+L[1][1]*3&&achieved.has('frnbd')&&achieved.has('frn1'),'生日三倍');
      const F=frnMut(k);F.p=10;addItem(EMERALD,60);const ti=PROF[m.prof].trades.findIndex(t=>t[0][0]===EMERALD&&!t[2]);for(let i=0;i<5;i++)doTrade(ti);ck(frnSt(k).p===13,'交易上限 '+frnSt(k).p);
      const t=PROF[m.prof].trades.find(t=>t[0][0]===EMERALD&&t[0][1]>=3)||[[EMERALD,3],[BREAD,1]];curTrade=m;F.p=59;const c0=tradeCost(t);F.p=60;ck(tradeCost(t)===c0-1,'折扣');setUI(null);inv.fill(null);openTrade(m);const J=VLJOB[m.prof][2][0][0];ck(countItem(J)>0,'沒留東西');const n=countItem(J);setUI(null);openTrade(m);ck(countItem(J)===n,'一天留兩次');
      inv.fill(null);F.p=99;frnAdd(m,5);ck(F.p===100&&achieved.has('frn5')&&FRNBIG[m.prof].every(([i,q])=>countItem(i)>=q),'大禮');inv.fill(null);F.p=99;frnAdd(m,5);ck(!inv.some(Boolean),'大禮送兩次');setUI(null);hurtMob(m,1,P.p);ck(F.p===90,'打人 '+F.p);
      if(!m.vl)m.vl={};m.lie=false;m.p.set(x+2.5,y,z+.5);frnHi.clear();vllB.length=0;frnT=0;tickFrn(.1);ck(vllB.length===1,'沒打招呼');frnT=0;tickFrn(.1);ck(vllB.length===1,'一直打招呼');
      const q=spawnVillager(x+3.5,y+.1,z+.5,[x,y,z]);ck(!frnKey(q),'路人也有好感');openTrade(q);ck(!$('.frnbox'),'路人有愛心');setUI(null);q.tk=5;ck(frnKey(q)==='t5','自己村莊的居民');villages.delete('998,998');dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.frd[k].p===90,'存檔');return bad}),'好感度')}},
{name:'保齡球：計分規則、球瓶擺好、太近不能丟、撞倒會連鎖、丟歪沒中、轉視角會彎、打完一局、獎勵、四個方向、存檔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)},tot=(R)=>{const c=bwlCalc(R);return c.t+(c.done?'!':'')};
      ck(tot(Array(12).fill(10))==='300!','全倒 '+tot(Array(12).fill(10)));ck(tot(Array(21).fill(5))==='150!','全補中');ck(tot(Array(20).fill(4))==='80!','平常');ck(tot([10,3,4])==='24','全倒加兩球 '+tot([10,3,4]));ck(tot([...Array(18).fill(0),10,5,5])==='20!','第十格');ck(bwlCalc([...Array(18).fill(0),3,7]).left===10&&!bwlCalc([...Array(18).fill(0),3,7]).done,'第十格補中多一球');ck(bwlCalc([3]).left===7&&bwlCalc([3]).b===1,'剩幾瓶');
      const[x,y,z]=T.pad(60);T.calm();trySpawn=()=>{};tickMobs=()=>{};clearMobs();mode='survival';ui=null;inv.fill(null);slot=0;inv[0]={id:BOWL,n:1};ST.bwl=0;ST.days=1;bwlJit=0;
      batch(()=>{for(let a=-3;a<=3;a++)for(let d=-14;d<=14;d++)for(const[X,Z]of[[x+a,z+d],[x+d,z+a]]){setBlock(X,y-1,Z,STONE);for(let k=0;k<3;k++)setBlock(X,y+k,Z,AIR)}});
      const roll=()=>{let n=0;while((bwlBall||bwl&&bwl.st)&&n++<400)T.step(1);T.step(1)},DX=[[0,-1],[1,0],[0,1],[-1,0]];
      for(const m of[1,2,3,0]){const[fx,fz]=DX[m],bx=x+fx*4,bz=z+fz*4;setBlock(bx,y,bz,PINSET);meta.set(MK(bx,y,bz),m);rcScanNow();bwlScanT=0;P.p.set(x+.5-fx*6,y+.02,z+.5-fz*6);P.v.set(0,0,0);P.yaw=Math.atan2(-fx,-fz);P.pitch=0;T.step(3);const M=bwlM.get(MK(bx,y,bz));ck(M&&M.pins.length===10&&M.ms.every(q=>q.visible),'球瓶 '+m);if(!M)continue;
        useAction();ck(bwlBall&&bwl===M,'沒丟出去 '+m);roll();ck(M.R.length===1&&M.R[0]>=3,'正中間只倒 '+M.R+' 方向 '+m);if(m){bwlReset();setBlock(bx,y,bz,AIR)}}
      const M=bwl;P.p.z=z-4+3+.5;P.p.x=x+.5;T.step(1);const n0=M.R.length;useAction();ck(!bwlBall&&M.R.length===n0,'太近也能丟');P.p.set(x+.5,y+.02,z+6.5);T.step(1);
      const hit=(a,w=0)=>{bwlStart(M);P.p.set(x+.5+a,y+.02,z+6.5);P.yaw=0;T.step(1);useAction();if(w){T.step(2);P.yaw=w}let e=0;while(bwlBall){T.step(1);if(bwlBall)e=bwlBall.p.x-x-.5}while(M.st)T.step(1);return[M.R[0],e]};
      ck(hit(1.7)[0]===0,'丟歪也中');const L=[];for(let a=-.5;a<=.5;a+=.05)L.push(hit(a)[0]);const avg=L.reduce((a,b)=>a+b,0)/L.length;ck(avg>5.5&&avg<9.6&&L.some(v=>v===10)&&L.some(v=>v<9),'分布 '+L);const c0=hit(1.7,.3),c1=hit(-1.7,-.3);ck(c0[1]<1.4&&c1[1]>-1.4,'沒轉彎 '+c0+' '+c1);
      bwlStart(M);P.p.set(x+.5,y+.02,z+6.5);P.yaw=0;let g=0;while(bwl&&!bwlCalc(M.R).done&&g++<30){P.p.x=x+.5+[.25,-.25,.1][g%3];P.yaw=0;T.step(1);M.st='';while(M.pins.filter(q=>q.up).length>2)M.pins.find(q=>q.up).up=false;M.st='settle';M.t=1;T.step(14)}const c=bwlCalc(M.R);ck(c.done&&M.R.every(v=>v>=0&&v<=10),'一局 '+M.R);ck(ST.bwl.n===1&&ST.bwl.b===c.t&&achieved.has('bwl')&&countItem(EMERALD)>0,'結算 '+JSON.stringify(ST.bwl)+c.t);T.step(260);ck(!bwl,'分數板沒收');
      dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.bwl.n===1,'存檔');setBlock(M.x,y,M.z,AIR);bwlScanT=0;T.step(1);ck(!bwlM.size,'拆掉還有球瓶');return bad.length?bad:(window.BL9=L,[])}),'保齡球');console.log('   分布',(await pg.eval(()=>BL9)).join(' '))}},
{name:'越野車：放車、加速、路面快慢、轉彎、爬坡、飛躍、甩尾加速、撞牆、燃料、撞怪、換色、下車、競速、存讀檔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(async()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickMobs=()=>{};clearMobs();mode='survival';ui=null;ST.bgy=0;P.food=20;const[x,y,z]=T.pad(66);
      const lane=(b)=>batch(()=>{for(let a=-3;a<=3;a++)for(let d=-60;d<=8;d++){setBlock(x+a,y-1,z+d,b);for(let k=0;k<7;k++)if(getBlock(x+a,y+k,z+d)!==AIR)setBlock(x+a,y+k,z+d,AIR)}});lane(STONE);
      inv.fill(null);slot=0;inv[0]={id:BUGGY,n:1};inv[1]={id:COALI,n:20};P.p.set(x+.5,y,z+5.5);P.yaw=0;P.pitch=-.6;T.step(1);useAction();const c=boats.find(b=>b.bgy);ck(c&&!inv[0]&&achieved.has('bgy'),'放車');if(!c)return bad;
      const put=(Z=5.5,v=0)=>{c.pos.set(x+.5,y+.01,z+Z);c.yaw=0;P.yaw=0;c.vx=0;c.vz=-v;c.vy=0;c.gr=true;c.bo=c.df=c.air=c.up=c.vis=0;for(const k of['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space'])keys[k]=false},sp=()=>Math.hypot(c.vx,c.vz);
      mountCart(c);ck(inBgy(),'坐上去');put();keys.KeyW=true;T.step(100);const v0=sp();ck(v0>10&&v0<12.6,'草地速度 '+v0);ck(countItem(COALI)===19&&c.fuel>0,'燃料');ck(P.p.distanceTo(c.pos)<.6,'人沒跟著');lane(BRICK);put();keys.KeyW=true;T.step(100);const v1=sp();lane(SAND);put();keys.KeyW=true;T.step(80);const v2=sp();ck(v1>v0+2&&v2<v0-2,'路面 '+[v0,v1,v2].map(v=>v.toFixed(1)));lane(STONE);
      put();keys.KeyS=true;T.step(40);ck(c.vz>2&&c.vz<5,'倒車 '+c.vz);put(5.5,8);keys.KeyW=keys.KeyD=true;T.step(10);ck(c.yaw<-.3&&Math.abs(P.yaw-c.yaw)<.4&&c.vx>1,'右轉 '+c.yaw);
      batch(()=>{for(let a=-3;a<=3;a++)for(let i=0;i<3;i++)for(let k=0;k<=i;k++)for(let q=0;q<2;q++)setBlock(x+a,y+k,z-10-i*2-q,STONE)});put(0,10);keys.KeyW=true;let top=0,far=0;T.step(140,()=>{top=Math.max(top,c.pos.y-y)});ck(top>3.3,'沒爬上坡或沒飛 '+top);ck(ST.bgy.j>5,'飛躍 '+JSON.stringify(ST.bgy));
      lane(STONE);batch(()=>{for(let a=-3;a<=3;a++)for(let k=0;k<3;k++)setBlock(x+a,y+k,z-8,BRICK)});put(0,11);keys.KeyW=true;T.step(40);ck(c.pos.z>z-6.4&&sp()<4,'穿牆 '+(c.pos.z-z));lane(STONE);
      put(5.5,11);keys.KeyW=keys.KeyD=keys.ShiftLeft=true;let sl=0;T.step(38,()=>{sl=Math.max(sl,Math.abs(c.vx*Math.cos(c.yaw)-c.vz*Math.sin(c.yaw)));c.pos.x=x+.5;c.pos.z=z});ck(sl>2&&c.df>.8,'沒甩尾 '+sl+' '+c.df);keys.ShiftLeft=keys.KeyD=false;T.step(2);ck(c.bo>.4&&achieved.has('bgydr'),'沒加速 '+c.bo);
      put(5.5,10);const m=spawnMob('zombie',x+.5,y,z);m.hurtT=0;const hp=m.hp;keys.KeyW=true;T.step(26);ck(m.hp<hp||m.dead,'沒撞到');clearMobs();
      inv.fill(null);put();c.fuel=0;keys.KeyW=true;T.step(20);ck(sp()<.5,'沒燃料還能開');inv[0]={id:DYE+1,n:2};keys.KeyW=false;keys.Space=true;T.step(2);keys.Space=false;ck(!P.riding,'下車');mountCart(c);ck(!P.riding&&c.col===1&&countItem(DYE+1)===1,'換色');inv.fill(null);
      inv[1]={id:COALI,n:9};mountCart(c);put();ck(rcKind()==='car'&&RCK.car,'競速');T.step(1);dirtySave=true;save(true);const q=JSON.parse(lastSaveTxt).boats.find(b=>b[4]==='k');ck(q&&q[5][1]===1,'存檔');dismount();removeBoat(c,true);ck(!boats.some(b=>b.bgy)&&ents.some(e=>e.id===BUGGY),'收回');const c2=spawnBgy(...q.slice(0,4),q[5]);ck(c2.col===1,'讀檔');return bad}),'越野車')}},
{name:'水槍：噴水耗水、裝滿、澆菜一天一次、岩漿、推怪、燙火怪、夏天水仗輸贏、別的季節不打、存檔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickMobs=()=>{};clearMobs();mode='survival';ui=null;startBloodMoon=()=>{};weatherT=999;time=.2;const[x,y,z]=T.pad(66);inv.fill(null);slot=0;inv[0]=mkStack(WGUN,1);const s=inv[0];ck(s&&s.id===WGUN&&s.d===WGFULL,'新的是滿的 '+JSON.stringify(s));
      P.fly=false;P.p.set(x+.5,y,z+4.5);P.yaw=0;P.pitch=-.35;T.step(2);const fire=(n)=>T.step(n,()=>{useAction()});fire(30);ck(s.d<WGFULL-5&&s.d>WGFULL-14,'耗水 '+s.d);ck(wguD.length>5&&wguMesh.visible,'沒水柱');T.step(60);ck(!wguD.length&&!wguMesh.visible,'水滴沒消失');s.d=2;fire(30);ck(s.d===1&&inv[0]===s,'噴光會壞掉');T.step(60);fire(1);ck(!wguD.length,'空的還能噴');
      setBlock(x,y-1,z+3,WATER);P.pitch=-1;T.step(1);useAction();ck(s.d===WGFULL,'沒裝滿 '+s.d);setBlock(x,y-1,z+3,STONE);
      const c0=CROPS[0];setBlock(x,y-1,z,FARMLAND);setBlock(x,y,z,c0);const aim=(X,Y,Z)=>{const dx=X-P.p.x,dz=Z-P.p.z,d=Math.hypot(dx,dz);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(Y-(P.p.y+1.62),d);T.step(1)};aim(x+.5,y+.3,z+.5);fire(30);T.step(20);flushLate(999);ck(getBlock(x,y,z)===c0+1,'沒長 '+(getBlock(x,y,z)-c0));fire(30);T.step(20);flushLate(999);ck(getBlock(x,y,z)===c0+1,'一天長兩次');ST.days=(ST.days||0)+1;fire(30);T.step(20);flushLate(999);ck(getBlock(x,y,z)===c0+2,'隔天');setBlock(x,y,z,AIR);
      setBlock(x,y-1,z,LAVA);fire(60);T.step(20);flushLate(999);ck(getBlock(x,y-1,z)===COBBLE,'岩漿');setBlock(x,y-1,z,STONE);s.d=WGFULL;
      const m=spawnMob('zombie',x+.5,y,z-.5);aim(x+.5,y+1,z-.5);fire(20);ck(m.v.z<-3&&m.hp===m.D.hp,'推怪 '+m.v.z);clearMobs();const g=spawnMob('mslime',x+.5,y,z-.5);aim(x+.5,y+.5,z-.5);fire(20);ck(g.hp<g.D.hp||g.dead,'火怪');clearMobs();
      ST.days=4;season=1;ST.wgd=0;s.d=WGFULL;const v=spawnMob('villager',x+.5,y,z-.5);v.prof='farmer';v.tk=3;ST.frd=0;aim(x+.5,y+1,z-.5);let n=0;const pn=performance.now.bind(performance);let off=0;performance.now=()=>pn()+off;while(!achieved.has('wgwin')&&n++<40){fire(12);off+=1000;if(wguF){wguF.cd=9;wguF.b=null;wguFT=9}}ck(achieved.has('wgwin')&&countItem(EMERALD)===2&&frnSt('t3').p===5&&!wguF,'水仗贏 '+[n,countItem(EMERALD),frnSt('t3').p,!!wguF]);
      T.step(70);n=0;wguRest=0;wguScore((v.wgcd=0,v));ck(wguF&&wguF.me===1,'再開一場');P.v.set(0,0,0);while(wguF&&n++<300){wguFT=0;wguF.cd-=.05;T.step(2);P.p.set(x+.5,y,z+4.5)}ck(!wguF&&n<299,'村民噴不到人 '+n);T.step(70);wguF=null;wguRest=0;season=0;v.wgcd=0;wguScore(v);ck(!wguF,'春天也打水仗');performance.now=pn;dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).inv[0],'存檔');return bad}),'水槍')}},
{name:'煙火大會：選形狀顏色高度、試放、通電、天花板、四種表演、村民開心、圖案朝向玩家、粒子收乾淨、存檔',async run(pg){await pg.load();await pg.play();
    none(await pg.eval(()=>{const bad=[],ck=(c,m)=>{if(!c)bad.push(m)};T.calm();trySpawn=()=>{};tickMobs=()=>{};clearMobs();mode='survival';ui=null;startBloodMoon=()=>{};weatherT=999;const[x,y,z]=T.pad(60);batch(()=>{for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)for(let k=0;k<30;k++)if(getBlock(x+a,y+k,z+b)!==AIR)setBlock(x+a,y+k,z+b,AIR)});P.p.set(x+.5,y,z+5.5);T.step(1);
      const put=(a,m)=>{setBlock(x+a,y,z-3,FWBOX);meta.set(MK(x+a,y,z-3),m)},done=()=>{let n=0;while((fwkQ||fwkF.length||fwkP.length)&&n++<900)T.step(1);return n<900};put(0,0);fwkUse({x,y,z:z-3,b:FWBOX});ck(ui==='fwk'&&document.querySelectorAll('.fwks button').length===8,'面板');const tap=v=>$('#fwkbody [data-f="'+v+'"]').click();tap('s2');tap('c6');tap('h0');const k=MK(x,y,z-3);ck((meta.get(k)|0)===(2|6<<3),'設定 '+meta.get(k));tap('go');ck(ui===null&&fwkF.length===1&&achieved.has('fwk'),'試放');
      let top=0;for(let i=0;i<90&&fwkF.length;i++){T.step(1)}T.step(12);const L=fwkP.filter(q=>q.m>1.5);ck(L.length===76,'點數 '+L.length);const X=L.map(q=>q.x),Z=L.map(q=>q.z),Y=L.map(q=>q.y),w=a=>Math.max(...a)-Math.min(...a);ck(w(X)>5&&w(Z)<w(X)*.35,'沒面向玩家 '+[w(X),w(Z)]);ck(Math.max(...Y)>y+13,'高度 '+(Math.max(...Y)-y));ck(L.every(q=>q.r>q.g),'顏色');ck(done()&&!fwkPt.visible,'粒子沒收');
      for(let s=0;s<8;s++)for(const c of[0,8]){fwkBurst(x,y+20,z,s,c);T.step(3)}ck(fwkP.length<=FWKN&&fwkP.every(q=>[q.x,q.y,q.z,q.r].every(Number.isFinite)),'形狀');done();
      setBlock(x+1,y,z-3,LEVER);fwkCD.clear();setSrc(x+1,y,z-3,true);ck(fwkF.length===1,'通電');fwkCD.clear();recompute(x+1,y,z-3);ck(fwkF.length===1,'一直發射');setSrc(x+1,y,z-3,false);setBlock(x+1,y,z-3,AIR);done();setBlock(x,y+6,z-3,STONE);fwkCD.clear();fwkFire(x,y,z-3);ck(fwkF[0].h<6,'穿過天花板');setBlock(x,y+6,z-3,AIR);done();
      for(let a=-3;a<=3;a++)put(a,(a+3)|(a+3)<<3|128);for(const m of['one','wave','all']){const n=fwkPlan(m,fwkNear());ck(n.length===(m==='wave'?14:7)&&n.every((q,i)=>!i||q[0]>=n[i-1][0]),m)}time=.75;daylight=0;ST.rep=0;ST.days=3;ST.fwd=0;ST.frd=0;const v=spawnMob('villager',x+4.5,y,z+2.5);v.prof='farmer';v.tk=7;ck(fwkShow('big')&&!fwkShow('all'),'開始');let mx=0;for(let i=0;i<900&&fwkQ;i++){daylight=0;T.step(1);mx=Math.max(mx,fwkP.length)}ck(!fwkQ&&mx>900,'放完 '+mx);ck(ST.rep===6&&frnSt('t7').p===3&&achieved.has('fwkbig'),'村民 '+ST.rep);daylight=0;fwkQ={L:[],t:0,m:'big',n:7,p:[x,y,z]};fwkEnd();ck(ST.rep===6,'一天算兩次');done();
      dirtySave=true;save(true);ck(JSON.parse(lastSaveTxt).st.fwd===4&&lastSaveTxt.includes(k),'存檔');for(let a=-3;a<=3;a++)setBlock(x+a,y,z-3,AIR);ck(!fwkShow('all'),'沒有筒子');return bad}),'煙火大會')}},
];
/* 排版：每種尺寸一題，打開每個畫面，找出按不到、太小、超出螢幕或重疊的東西。環境變數 SHOTS=資料夾 會順便存截圖 */
for(const[w,h,ins]of SIZES)cases.push({name:`手機排版 ${w}×${h}${ins?' 有瀏海':''}：沒有重疊、超出或太小的按鈕`,mobile:true,async run(pg){await pg.size(w,h,ins);await pg.load();await pg.play();await pg.eval(`window.__inset=${JSON.stringify(ins||null)};1`);
  const bad=[],shots=process.env.SHOTS;
  await pg.eval(draw=>{T.calm();T.pad();time=.3;if(!draw)renderFrame=()=>{};globalThis.R0=()=>{swClose(false);setUI(null);dead=false;mode='survival';P.fly=false;P.hp=20;P.lvl=0;drawXP();$('#bossbar').hidden=true;inv.fill(null);inv[0]={id:DIRT,n:64};inv[9]={id:STONE,n:30};slot=0;clearMobs();$('#toast').style.opacity=0;tcSet({size:1,lefty:false});if(coachI>=0)coachEnd();touchUI();refreshHUD()}},!!shots);
  for(const[k,f]of Object.entries(SCREENS)){await pg.eval('R0()');await pg.eval(typeof f==='string'?`{${f}}`:`{(${f})()}`);await pg.sleep(130);
    for(const m of await pg.eval(scan,36))bad.push(k+'：'+m);if(shots)await pg.shot(`${shots}/${k}_${w}x${h}.jpg`)}
  none(bad,'排版')}});
