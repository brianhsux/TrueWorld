'use strict';
/* 旅人的日記：一條貫穿各個世界的故事。走到對的地方，附近會飄著一張發光的紙；撿齊十頁就知道寫日記的人去了哪裡。
   進度在 ST.dia{n:撿到第幾頁, seen:翻到第幾頁}。讀完全部有永久的「旅人的祝福」 */
const DIAP=[
  ['出發','今天，我決定離開家。\n\n小時候聽人說，世界上有一顆會唱歌的星星，聽過的人就不會再覺得孤單。大家都說那只是故事。\n\n我想親自去聽聽看。如果有人撿到這本日記，請陪我走一段路。','才剛開始，走走看吧',[[BREAD,3]]],
  ['第一個村莊','走了好幾天，終於看見炊煙。\n\n村裡的人分我一碗熱湯，問我要去哪裡。我說要找會唱歌的星星，他們沒有笑我。\n\n一位老農夫說：「星星掉下來的時候，會先鑽進地底。」','到村莊裡走走',[[EMERALD,3]]],
  ['地底','下面好暗，只聽得見自己的呼吸聲。\n\n我在牆上刻了記號，免得迷路。刻到第一百個的時候，我聽見遠遠的地方有水滴聲，叮、叮、叮，好像在唱歌。\n\n不是星星。可是那天晚上我睡得很好。','到很深的地底下',[[TORCH,12],[IINGOT,4]]],
  ['沙漠的晚上','白天熱得走不動，我只好晚上趕路。\n\n沙漠的夜空，星星多到像打翻的鹽。我躺在沙丘上一顆一顆聽，聽到睡著。\n\n它們都沒有唱歌，但是很好看。','晚上到沙漠或紅土峽谷',[[GINGOT,4]]],
  ['很高的地方','我想，也許是離得太遠才聽不到，所以爬上了最冷的山。\n\n風大得站不穩。我對著天空喊了一聲，過了很久，山把我的聲音還給我。\n\n原來山也會回答人。','爬到寒冷的高山上',[[DIAMOND,1]]],
  ['海裡','潛進海裡的時候，全世界忽然安靜下來。\n\n一隻海龜從我旁邊游過去，看了我一眼，好像在說：你也迷路了嗎？\n\n我跟著牠游了一小段。那是整趟旅程裡最輕的一天。','潛到深一點的海裡',[[PEARL,2]]],
  ['火的世界','這裡沒有天空，也就沒有星星。\n\n我差一點就放棄了。可是在熔岩旁邊，有個灰色的小傢伙遞給我一塊石頭，是溫的。\n\n原來最不像會有朋友的地方，也會有人願意對你好。','穿過傳送門，到異界去',[[QUARTZ,8],[GINGOT,6]]],
  ['會發光的森林','樹是銀色的，草會發亮，連風都有顏色。\n\n一隻妖精停在我的肩膀上，哼了一段很短的旋律。我問牠是從哪裡學來的。\n\n牠指了指天空最黑的地方。','到魔法秘境去',[[MANASHARD,4]]],
  ['最黑的地方','我終於到了。這裡什麼都沒有，連聲音都沒有。\n\n我等了很久很久，最後忍不住，自己哼起那段旋律。\n\n然後我懂了。會唱歌的星星，要先有人唱給它聽。\n\n我該回家了。','到世界盡頭的虛空',[[DIAMOND,3]]],
  ['回家','繞了這麼大一圈，家還是老樣子。\n\n我把這本日記拆開，一頁一頁留在走過的地方。如果你讀到這裡，表示你也走完了整趟路。\n\n那麼，會唱歌的星星，你已經聽過了。\n\n它就是一路陪我走到這裡的你。','晚上回到重生的地方',[[DIAMOND,8],[EMERALD,30]]]];
const dia=()=>ST.dia||(ST.dia={n:0,seen:0}),diaDone=()=>dia().n>=DIAP.length;
const diaBio=()=>column(Math.floor(P.p.x),Math.floor(P.p.z)).bio,diaLand=()=>!inNether(P.p.x)&&!inMagic(P.p.x)&&!inVoid(P.p.x);
const DIAC=[()=>diaLand()&&(ST.days||0)>=1&&P.p.y>SEA-4,()=>diaLand()&&[...villages.values()].some(c=>Math.hypot(c[0]-P.p.x,c[2]-P.p.z)<26),()=>diaLand()&&P.p.y<15&&!P.water,()=>diaLand()&&daylight<.4&&P.p.y>SEA-4&&['desert','badlands'].includes(diaBio()),
  ()=>diaLand()&&P.p.y>=50&&['mount','icespike','taiga'].includes(diaBio())&&P.p.y<column(Math.floor(P.p.x),Math.floor(P.p.z)).h+8,()=>diaLand()&&P.eyeWater&&P.p.y<SEA-5,()=>inNether(P.p.x),()=>inMagic(P.p.x),()=>inVoid(P.p.x)&&!inTower(),()=>diaLand()&&daylight<.35&&Math.hypot(P.p.x-P.spawn[0],P.p.z-P.spawn[2])<24];
let diaPg=null,diaT=4,diaRest=0;
const diaMat=new THREE.MeshBasicMaterial({color:0xfff2c8,side:THREE.DoubleSide}),diaBeam=new THREE.MeshBasicMaterial({color:0xffc860,transparent:true,opacity:.3,vertexColors:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
/* 在玩家附近找一個走得到、看得見的位置；水裡就飄在水中 */
function diaSpot(){const wet=P.eyeWater,px=P.p.x,py=Math.floor(P.p.y),pz=P.p.z;for(let i=0;i<40;i++){const a=Math.random()*6.28,r=4+Math.random()*4,x=Math.floor(px+Math.sin(a)*r),z=Math.floor(pz+Math.cos(a)*r);if(!loadedAt(x,z))continue;
    for(let y=py+2;y>=py-3;y--){const b=getBlock(x,y,z),u=getBlock(x,y+1,z);if(wet?b===WATER&&u===WATER:!SOLID[b]&&b!==WATER&&b!==LAVA&&!SOLID[u]&&u!==LAVA&&SOLID[getBlock(x,y-1,z)]){const o=new THREE.Vector3(px,P.p.y+1.5,pz),d=new THREE.Vector3(x+.5,y+.9,z+.5).sub(o),l=d.length();d.normalize();let ok=true;for(let t=.5;t<l;t+=.4)if(SOLID[getBlock(Math.floor(o.x+d.x*t),Math.floor(o.y+d.y*t),Math.floor(o.z+d.z*t))]){ok=false;break}if(ok)return[x+.5,y+.9,z+.5]}}}return null}
/* 光柱往上漸漸變淡 */
function diaBeamGeo(){const g=new THREE.CylinderGeometry(.1,.34,4.6,14,6,true),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=Math.pow(clamp(.5-p.getY(i)/4.6,0,1),1.6);c.push(k,k,k)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
function diaShow(){const s=diaSpot();if(!s)return false;const g=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(.42,.54),diaMat);g.add(p);for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.PlaneGeometry(i===3?.16:.28,.025),new THREE.MeshBasicMaterial({color:0x8a6a3a,side:THREE.DoubleSide}));l.position.set(i===3?-.06:0,.16-i*.1,.004);p.add(l);const k=l.clone();k.position.z=-.004;p.add(k)}
  const b=new THREE.Mesh(diaBeamGeo(),diaBeam);b.position.y=1.7;b.renderOrder=3;g.add(b);g.position.set(...s);scene.add(g);diaPg={g,p,y:s[1],n:dia().n};toast('📖 附近有一張發光的紙');snd('levelup');return true}
function diaHide(){if(!diaPg)return;scene.remove(diaPg.g);diaPg.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});diaPg=null}
function diaTake(){const D=dia(),q=DIAP[D.n];if(!q)return;const s=diaPg&&diaPg.g.position;if(s)glowBurst(s.x,s.y,s.z,0xffe08a,30,2.2);diaHide();D.n++;diaRest=40;dirtySave=true;
  if(!countItem(DIARY)){const l=addItem(DIARY,1);if(l>0)spawnItem(DIARY,1,P.p.x,P.p.y+1,P.p.z)}for(const[id,n]of q[3]){const l=addItem(id,n);if(l>0)spawnItem(id,l,P.p.x,P.p.y+1,P.p.z)}if(survival())addXP(10+D.n*4);achieve('dia1');if(D.n>=5)achieve('dia5');refreshHUD();snd('pop');
  if(diaDone()){achieve('diaall');const c=P.p;for(let i=0;i<8;i++)setTimeout(()=>{if(inVoid(P.p.x))return;const a=i*.8;glowBurst(c.x+Math.sin(a)*7,c.y+7+i%3*2,c.z+Math.cos(a)*7,[0xffe08a,0x9ad8ff,0xffa0c8,0xb0ffb0][i%4],46,6);diaNote(i)},500+i*380);toast('你讀完了旅人的日記。得到「旅人的祝福」',true)}diaOpen(D.n-1)}
/* 會唱歌的星星的旋律：八個音 */
function diaNote(i){if(!ac)return;const f=[523,659,784,659,880,784,1047,1319][i];try{tone(f,f,.5,'sine',.09)}catch(e){}}
function tickDiary(dt){if(diaPg){const g=diaPg.g,t=performance.now()/1000;diaPg.p.rotation.y=Math.atan2(P.p.x-g.position.x,P.p.z-g.position.z)+Math.sin(t*1.4)*.5;g.position.y=diaPg.y+Math.sin(t*2)*.09;const d=Math.hypot(g.position.x-P.p.x,g.position.z-P.p.z),dy=g.position.y-P.p.y-.9;if(Math.random()<dt*5)glowBurst(g.position.x,g.position.y,g.position.z,0xffe08a,1,.6);
    if(d<1.5&&Math.abs(dy)<2.2&&!dead&&ui===null)diaTake();else if(d>40||Math.abs(dy)>24)diaHide();return}
  if(diaRest>0)diaRest-=dt;diaT-=dt;if(diaT>0)return;diaT=2;if(!survival()||dead||!ready||ui!==null||diaRest>0||diaDone()||inTower()||P.riding||bloodMoon)return;if(DIAC[dia().n]())diaShow()}
/* 日記本：可以翻頁，最後一頁寫著下一張可能在哪裡 */
let diaI=0;function diaOpen(i){diaI=Math.max(0,Math.min(i,dia().n));setUI('dia')}
function renderDia(){const D=dia(),n=D.n,i=diaI,q=DIAP[i],has=i<n;$('#diat').textContent=has?q[0]:diaDone()?'':'下一頁還沒找到';$('#diax').textContent=has?q[1]:'這裡的紙被撕掉了，邊邊有一行小字：\n\n「'+(q?q[2]:'')+'」';$('#diax').classList.toggle('lost',!has);$('#diax').scrollTop=0;
  $('#dian').textContent=(i+1)+'／'+DIAP.length;$('#diap').disabled=i<=0;$('#diaq').disabled=i>=Math.min(n,DIAP.length-1);if(has&&D.seen<i+1){D.seen=i+1;dirtySave=true}}
{const box=document.createElement('div');box.id='diabox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>旅人的日記</h2><button id="diaclose" type="button" aria-label="關閉">✕</button></div><div class="diapg"><h3 id="diat"></h3><p id="diax"></p></div><div class="dianav"><button id="diap" type="button" aria-label="上一頁"></button><span id="dian"></span><button id="diaq" type="button" aria-label="下一頁"></button></div></div>';$('#letterbox').after(box);
  $('#diaclose').addEventListener('click',()=>setUI(null,true));box.addEventListener('click',e=>{if(e.target===box)setUI(null)});for(const[id,s]of[['#diap',-1],['#diaq',1]])$(id).addEventListener('click',()=>{diaI+=s;snd('pop');renderDia()});
  addEventListener('keydown',e=>{if(ui!=='dia')return;const s=e.code==='ArrowLeft'?'#diap':e.code==='ArrowRight'?'#diaq':'';if(s)$(s).click()});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='dia')renderDia();return su(u,...r)}});
  const t=tickFurn;tickFurn=function(dt){t(dt);tickDiary(dt)};
  // 旅人的祝福：從高處落下少受三成傷害
  const d=damage;damage=function(n,why){return d(diaDone()&&n<900&&why&&why.startsWith('從高處摔')?Math.max(1,Math.round(n*.7)):n,why)}}
