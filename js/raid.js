'use strict';
/* 村莊保衛戰：在村莊裡使用「強盜戰書」（強盜掉落、弓箭手販售），三波強盜會從外圍攻進來，最後一波有頭目。
   強盜也會攻擊村民；全部打退就算守住，村民都倒下、玩家倒下或離開太遠就算失敗。
   守住後得到謝禮，並成為「村莊英雄」：十分鐘內向村民買東西綠寶石減半（ST.heroT＝到期的遊玩秒數）。
   進行中沒有存檔；中途關掉遊戲的話，下次開啟會把戰書退回背包（ST.raidOn） */
const RWAVES=[{bandit:3},{bandit:4,cspider:2},{bandit:4,chief:1}],RAID_R=60;
let raid=null;
const heroOn=()=>(ST.heroT||0)>ST.play;
/* 這筆交易實際要付的數量 */
const tradeCost=t=>frnCut(t,tradeCost0(t));
const tradeCost0=t=>t[0][0]===EMERALD&&heroOn()?Math.ceil(t[0][1]/2):t[0][0]===EMERALD&&curTrade&&PROFS.includes(curTrade.prof)&&repRank()>=3?Math.ceil(t[0][1]*.8):t[0][1];
const raidVillagers=c=>mobs.filter(m=>m.type==='villager'&&!m.dead&&Math.hypot(m.p.x-c[0],m.p.z-c[2])<45);
function nearVillage(){let b=null,bd=40;for(const c of villages.values()){const d=Math.hypot(c[0]-P.p.x,c[2]-P.p.z);if(d<bd){bd=d;b=c}}return b}
function useRaidScroll(){if(raid){toast('保衛戰已經在進行了');return false}
  if(!survival()){toast('保衛戰要在生存模式進行');return false}
  if(diff===0){toast('和平難度不會有強盜來');return false}
  const c=nearVillage();if(!c){toast('要在村莊裡使用');return false}
  if(!raidVillagers(c).length){toast('這裡現在沒有村民，等他們出來再用');return false}
  useSelected(1);swing();raid={c,wave:0,wait:6,list:[],max:1,t:0};ST.raidOn=1;dirtySave=true;
  toast('⚔️ 強盜接下戰書了！6 秒後第一波來襲',true);buzz([40,60,40]);if(ac)try{tone(196,190,1.1,'sawtooth',.06);tone(294,290,1.1,'triangle',.06)}catch(e){}
  for(const m of raidVillagers(c))m.panic=6;return true}
/* 在離村莊中心 r 格外找一塊站得住的地 */
function raidSpot(c,a,r){for(let k=0;k<10;k++){const b=a+(Math.random()-.5)*(.4+k*.3),q=r-k,x=Math.floor(c[0]+Math.cos(b)*q),z=Math.floor(c[2]+Math.sin(b)*q);if(!loadedAt(x,z))continue;
    const y=groundAt(x,z);if(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&getBlock(x,y,z)!==WATER&&getBlock(x,y,z)!==LAVA&&getBlock(x,y+1,z)===AIR&&Math.abs(y-c[1])<14)return[x+.5,y+.02,z+.5]}return null}
function raidSpawn(){const c=raid.c,a0=Math.random()*6.28;raid.list=[];let i=0;
  for(const[t,n]of Object.entries(RWAVES[raid.wave]))for(let k=0;k<n+(diff>1&&t==='bandit'?1:0);k++){const s=raidSpot(c,a0+(i++-2)*.28,26)||raidSpot(c,Math.random()*6.28,16);if(!s)continue;const m=spawnMob(t,...s);m.raid=1;raid.list.push(m)}
  // 一個都放不下（四周還沒載入或全是水）：等一下再試，試太多次就取消並退回戰書
  if(!raid.list.length){raid.wait=3;raid.miss=(raid.miss||0)+1;if(raid.miss>5){raid=null;$('#bossbar').hidden=true}return}
  raid.max=raid.list.reduce((s,m)=>s+m.D.hp,0)||1;raid.t=0;toast('⚔️ 第 '+(raid.wave+1)+' 波：'+(RWAVES[raid.wave].chief?'強盜頭目來了！':raid.list.length+' 個敵人逼近！'),true);buzz(50);snd('hurt')}
/* 強盜的走位：附近有村民就打村民，離玩家遠就往村莊走；其他時候交給一般的追擊行為 */
function raidSteer(mb,dist){if(!raid)return null;const p=mb.p;let v=null,vd=9;
  for(const m of mobs)if(m.type==='villager'&&!m.dead){const d=m.p.distanceTo(p);if(d<vd){vd=d;v=m}}
  if(v&&vd<dist-1){const dx=v.p.x-p.x,dz=v.p.z-p.z;if(vd<1.9&&mb.atkT<=0){mb.atkT=1.4;mb.swing=.3;hurtMob(v,mb.type==='chief'?6:3,p)}return[Math.atan2(dx,dz),vd>1.4?mb.D.speed:0]}
  if(dist>16){const dx=raid.c[0]-p.x,dz=raid.c[2]-p.z;if(Math.hypot(dx,dz)>5)return[Math.atan2(dx,dz)+Math.sin(ST.play*.7+p.x)*.25,mb.D.speed];return[Math.atan2(P.p.x-p.x,P.p.z-p.z),mb.D.speed]}
  return null}
function raidEnd(win,why){const c=raid.c,L=raid.list;raid=null;ST.raidOn=0;dirtySave=true;$('#bossbar').hidden=true;
  if(!win){for(const m of L)m.raid=0;toast('保衛戰失敗：'+why);return}
  const v=raidVillagers(c);ST.raids=(ST.raids||0)+1;addRep(30);ST.heroT=ST.play+600;
  toast('🏅 守住村莊了！你是村莊英雄，10 分鐘內買東西綠寶石減半',true);snd('levelup');achieve('raid');if(v.length>=4)achieve('raidall');addXP(60);
  const give=(id,n,p)=>spawnItem(id,n,p.x,p.y+1.2,p.z,(P.p.x-p.x)*.5,4,(P.p.z-p.z)*.5);give(EMERALD,8+v.length*2,P.p);
  const G=[[BREAD,4],[D_STEW,2],[IINGOT,6],[D_FEAST,1],[ARROW,16],[DIAMOND,1]];v.slice(0,6).forEach((m,i)=>{give(...G[(i+ST.raids)%G.length],m.p);m.hp=m.D.hp;for(let k=0;k<4;k++)glowBurst(m.p.x,m.p.y+2+k*.2,m.p.z,0x60ff80,3,.8)})}
function tickRaid(dt){if(!raid){if(ST.raidOn&&ready){ST.raidOn=0;if(addItem(RAIDS,1)>0)spawnItem(RAIDS,1,P.p.x,P.p.y+1,P.p.z);toast('上次的保衛戰中斷了，戰書已退回背包')}return}
  if(ui==='menu'||!ready)return;const c=raid.c;
  if(dead){raidEnd(false,'你倒下了');return}if(!survival()||diff===0){raidEnd(false,'模式改變了');return}
  if(Math.hypot(P.p.x-c[0],P.p.z-c[2])>RAID_R){raidEnd(false,'你離開村莊太遠了');return}
  const bar=$('#bossbar');bar.hidden=ui!==null;
  if(raid.wait>0){raid.wait-=dt;$('#bossname').textContent='村莊保衛戰・第 '+(raid.wave+1)+'/'+RWAVES.length+' 波 '+Math.ceil(raid.wait)+' 秒後來襲';$('#bossfill').style.width='100%';if(raid.wait<=0)raidSpawn();return}
  raid.t+=dt;raid.list=raid.list.filter(m=>!m.dead&&mobs.includes(m));
  if(!raidVillagers(c).length){raidEnd(false,'村民都倒下了');return}
  if(!raid.list.length){raid.wave++;if(raid.wave>=RWAVES.length){raidEnd(true);return}raid.wait=8;toast('打退這一波了！準備迎接下一波');snd('levelup');return}
  $('#bossname').textContent='村莊保衛戰・第 '+(raid.wave+1)+'/'+RWAVES.length+' 波・剩 '+raid.list.length+' 個';$('#bossfill').style.width=raid.list.reduce((s,m)=>s+Math.max(0,m.hp),0)/raid.max*100+'%';
  // 拖太久就標出剩下的敵人；卡在遠處的拉回附近
  if(raid.t>25){raid.t=15;for(const m of raid.list){markMob(m,12);if(Math.hypot(m.p.x-c[0],m.p.z-c[2])>22&&m.p.distanceTo(P.p)>20){const s=raidSpot(c,Math.random()*6.28,14);if(s){m.p.set(...s);m.v.set(0,0,0)}}}}}
function clearRaid(){if(raid){raid=null;$('#bossbar').hidden=true}}
