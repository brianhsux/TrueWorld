'use strict';
/* 寵物養成：狼、貓、鸚鵡跟著你打倒敵人、吃東西、一起走路都會長經驗，最高 10 級，3、6、10 級各學會一招。
   資料放在 mb.pet={x:總經驗, c:項圈顏色(0-4), t:下次帶禮物的遊玩時間}，跟著 pets 一起存檔 */
const PETSK={wolf:[['飛撲','會跳起來撲向遠一點的敵人'],['撕裂','咬中後敵人會持續流血'],['不屈','快倒下時撐住一次，休息 5 分鐘後可再用']],
  cat:[['小禮物','偶爾叼東西回來給你'],['威嚇','骷髏和暗影行者離更遠就逃跑'],['夜眼','黑暗中待在你身邊時，你也看得見']],
  parrot:[['警戒','附近有敵人時會叫，並標出位置'],['尋寶','偶爾帶小東西回來'],['緩降','從高處落下時接住你']]};
const PETMAX=10,PETNEED=[0];for(let l=1;l<PETMAX;l++)PETNEED[l]=PETNEED[l-1]+12+(l-1)*8;
const petOf=m=>m.pet||(m.pet={x:0,c:null,t:0});
const petLv=m=>{if(!m.tame||!m.pet)return 1;let l=1;while(l<PETMAX&&m.pet.x>=PETNEED[l])l++;return l};
const petHp=m=>(m.type==='wolf'?20:m.D.hp)+(petLv(m)-1)*(m.type==='wolf'?3:1);
const petName=m=>m.label||(m.type==='wolf'?'狼':m.D.name);
const petBite=m=>4+(petLv(m)-1)*.7;
function petXP(m,n){if(!m.tame||m.dead||!PETSK[m.type])return;const p=petOf(m),a=petLv(m);p.x+=n;const b=petLv(m);if(b===a)return;dirtySave=true;m.hp=petHp(m);snd('level');glowBurst(m.p.x,m.p.y+.8,m.p.z,0xffe070,18,1.2);
  const i=[3,6,10].indexOf(b);toast(petName(m)+' 升到 '+b+' 級'+(i>=0?'，學會「'+PETSK[m.type][i][0]+'」':''),i>=0);if(b>=5)achieve('pet5');if(b>=10)achieve('pet10')}
function petCollar(m){if(m.collarM&&m.pet&&m.pet.c!=null)m.collarM.color.setHex(FCOL[m.pet.c])}
const petEats=(m,s)=>m.type==='parrot'?s.id===SEEDS:IT[s.id]&&IT[s.id].art==='meat'||m.type==='cat'&&(FISHY.has(s.id)||s.id===FISH_C);
/* 對寵物按使用鍵：染料換項圈、食物補血加經驗。沒有用到就回傳 false，讓牠坐下或跟上 */
function petUse(m,s){if(!s||!PETSK[m.type])return false;
  if(m.collarM&&s.id>=DYE&&s.id<DYE+5){petOf(m).c=s.id-DYE;petCollar(m);useSelected(1);refreshHUD();snd('place');swing();dirtySave=true;achieve('collar');return true}
  if(!petEats(m,s))return false;const hurt=m.hp<petHp(m);if(!hurt&&(m.fedT||0)>ST.play){toast(petName(m)+'吃飽了');return true}
  m.hp=Math.min(petHp(m),m.hp+5);if(!((m.fedT||0)>ST.play)){m.fedT=ST.play+45;petXP(m,4)}useSelected(1);refreshHUD();snd('eat');swing();burst(m.p.x-.5,m.p.y+.7,m.p.z-.5,FLOWER_R,4,.6);return true}
const CATGIFT=[[STRING,2],[FEATHER,2],[FISH,1],[SEEDS,3],[LEATHER,1],[EMERALD,1]],BIRDGIFT=[[SEEDS,4],[FEATHER,2],[BERRY,3],[APPLE,1],[GLOWDUST,2],[EMERALD,1]];
let petT=0,petWalk=0,petCry=0;
function tickPets(dt){for(const m of mobs)if(m.bleed>0&&!m.dead){m.bleed-=dt;m.bleedT=(m.bleedT||0)-dt;if(m.bleedT<=0){m.bleedT=1;hurtMob(m,1.5,null);burst(m.p.x-.5,m.p.y+m.D.h*.5,m.p.z-.5,BRICK,3,.5)}}
  petT-=dt;petCry-=dt;if(petT>0||dead||!ready)return;petT=.5;petWalk+=.5;const walk=petWalk>=30;if(walk)petWalk=0;
  for(const m of[...mobs]){if(!m.tame||m.dead||!PETSK[m.type])continue;if(!m.pet){petOf(m);if(m.type!=='parrot'&&!m.collarM)m.collarM=m.R.mats[m.R.mats.length-1]}if(m.sit)continue;const d=m.p.distanceTo(P.p),l=petLv(m);if(d>24)continue;if(walk)petXP(m,1);
    if(m.type==='wolf'){const t=m.target;if(l>=3&&t&&!t.dead&&(m.leapT=(m.leapT||0)-.5)<=0){const dx=t.p.x-m.p.x,dz=t.p.z-m.p.z,q=Math.hypot(dx,dz);if(q>2.5&&q<8&&m.ground){m.leapT=4;m.v.set(dx/q*9,6.5,dz/q*9);m.atkT=0;mobSound(m,1)}}continue}
    const gl=m.type==='cat'?3:6;if(l>=gl){const p=m.pet;if(!p.t)p.t=ST.play+120+Math.random()*240;else if(ST.play>=p.t&&d<10){p.t=ST.play+420+Math.random()*300;const G=m.type==='cat'?CATGIFT:BIRDGIFT,[id,n]=G[Math.min(G.length-1,Math.random()*G.length|0)];spawnItem(id,n,m.p.x,m.p.y+.5,m.p.z);toast(petName(m)+'帶了'+iname(id)+'給你');mobSound(m,1);achieve('petgift');dirtySave=true}}
    if(m.type==='cat'){if(l>=10&&d<8&&(daylight<.3||P.p.y<SEA-6)&&(P.fx.night||0)<12)P.fx.night=20}
    else{if(l>=3&&petCry<=0&&survival()){const F=mobs.filter(o=>o.D.hostile&&!o.dead&&!o.tame&&!o.owned&&o.p.distanceTo(P.p)<18);if(F.length){petCry=25;for(const o of F)markMob(o,8);mobSound(m,1);toast(petName(m)+'發現 '+F.length+' 個敵人')}}
      if(l>=10&&P.v.y<-13&&!P.fly&&!fxOn('slowfall')){P.fx.slowfall=4;glowBurst(P.p.x,P.p.y+1.5,P.p.z,0xffd040,10,1);toast(petName(m)+'接住你了')}}}}
function petCall(i){const m=mobs.filter(m=>m.tame&&!m.dead&&PETSK[m.type])[i];if(!m)return;m.sit=false;m.target=null;m.p.set(P.p.x+(Math.random()-.5)*2,P.p.y+.1,P.p.z+(Math.random()-.5)*2);m.v.set(0,0,0);setUI(null,true);snd('pop');toast(petName(m)+'來了')}
function renderPets(){const L=mobs.filter(m=>m.tame&&!m.dead&&PETSK[m.type]);$('#petsn').textContent=L.length||'';
  $('#pets').innerHTML=L.map((m,i)=>{const l=petLv(m),x=petOf(m).x,f=l>=PETMAX?100:(x-PETNEED[l-1])/(PETNEED[l]-PETNEED[l-1])*100;
    return`<div class="ok"><b></b> <small>${l} 級・生命 ${Math.ceil(m.hp)}/${petHp(m)}${petOf(m).rb?'・獎章 '+petOf(m).rb:''}${m.sit?'・坐著':''}</small><i class="petbar"><u style="width:${f.toFixed(0)}%"></u></i>${PETSK[m.type].map(([n,t],k)=>{const q=[3,6,10][k];return`<small class="petsk${l>=q?' on':''}">${n}<em>${l>=q?t:q+' 級學會'}</em></small>`}).join('')}<button type="button" class="btn2" data-pet="${i}">叫過來</button></div>`}).join('')||'<div><small>還沒有寵物。狼喜歡骨頭、貓喜歡生魚、鸚鵡喜歡種子。</small></div>';
  $('#pets').querySelectorAll('b').forEach((b,i)=>{if(L[i])b.textContent=petName(L[i])})}
$('#pets').addEventListener('click',e=>{const b=e.target.closest('[data-pet]');if(b)petCall(+b.dataset.pet)});
{const w=tameWolf;tameWolf=function(m,q){w(m,q);m.collarM=m.R.mats[m.R.mats.length-1];petOf(m)};const c=tameCat;tameCat=function(m,q){c(m,q);m.collarM=m.R.mats[m.R.mats.length-1];petOf(m)};const p=tameParrot;tameParrot=function(m,q){p(m,q);petOf(m)};
  const h=hurtMob;hurtMob=function(mb,n,from,...r){const was=mb.dead;
    if(!was&&mb.tame&&mb.type==='wolf'&&mb.hp-n<=0&&petLv(mb)>=10&&(mb.saveT||0)<=ST.play){mb.saveT=ST.play+300;mb.hp=8;mb.hurtT=.4;mb.target=null;glowBurst(mb.p.x,mb.p.y+.6,mb.p.z,0xffe070,16,1);toast(petName(mb)+'撐住了！');return}
    const v=h(mb,n,from,...r);if(mb.dead&&!was){if(mb.tame&&PETSK[mb.type])toast(petName(mb)+'倒下了…');else if(mb.D.hostile&&(from||mb.bleed>0))for(const m of mobs)if(m.tame&&!m.sit&&!m.dead&&m.p.distanceTo(P.p)<20)petXP(m,m.type==='wolf'?4:2)}return v};
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){const v=su(u,...r);if(u==='menu')renderPets();return v}})}
