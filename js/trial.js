'use strict';
/* 試煉密室：地底的石室，地面有兩根燈籠柱和一口梯井。走進去就開始三波試煉，全部打倒後中央的試煉籠會噴出獎勵；
   遊玩 20 分鐘後可以再挑戰。第一次通過一定拿得到試煉核心，用來做重鎚。
   已經蓋過東西的舊區塊不會冒出密室（ST.trials 記得哪些區塊有）
   重鎚：從高處落下時打中，落差越大傷害越高，而且不會摔傷。風彈：把自己和附近的怪物彈飛 */
const TRY=9,TRN=5,trials=new Map(),TRKIND=[[['zombie',2],['skeleton',2]],[['spider',2],['cspider',2]],[['skeleton',2],['slime',2]],[['zombie',2],['spider',2]]];
let trial=null,trialT=0;
function trialChunk(cx,cz){if(inNether(cx*CS)||inVoid(cx*CS)||inMagic(cx*CS))return false;const rx=Math.floor(cx/TRN),rz=Math.floor(cz/TRN);if(hash(rx,611,rz)>=.55)return false;
  if(cx!==rx*TRN+Math.floor(hash(rx,612,rz)*TRN)||cz!==rz*TRN+Math.floor(hash(rx,613,rz)*TRN))return false;
  const X=cx*CS,Z=cz*CS,h=column(X+12,Z+3).h;if(h<=SEA+1||h>H-14||isStrong(cx,cz)||villageAt(cx,cz)||postChunk(cx,cz))return false;
  for(const[a,b]of[[2,2],[13,2],[2,13],[13,13],[7,7]])if(column(X+a,Z+b).h<TRY+11)return false;return true}
function trialRoom(ch){const{cx,cz}=ch;if(!trialChunk(cx,cz))return;const ck=K(cx,cz),L=ST.trials||(ST.trials={});if(!L[ck]){if(edits.get(ck))return;L[ck]=1}
  const d=ch.data,X0=cx*CS,Z0=cz*CS,S=(x,y,z,b)=>{d[x+z*CS+y*CSCS]=b},wall=(x,y,z)=>hash(X0+x,y,Z0+z)<.25?MOSSY:SBRICK;
  for(let z=1;z<=14;z++)for(let x=1;x<=14;x++)for(let y=TRY;y<=TRY+7;y++)S(x,y,z,x===1||x===14||z===1||z===14||y===TRY||y===TRY+7?wall(x,y,z):AIR);
  // 四根柱子當掩護，柱子內側掛燈；中央是試煉籠
  for(const[x,z]of[[4,4],[11,4],[4,11],[11,11]]){for(let y=TRY+1;y<TRY+7;y++)S(x,y,z,y===TRY+4?LAMP_ON:SBRICK)}
  for(const[x,z]of[[2,2],[13,13],[2,13],[7,2],[7,13],[2,7],[13,7]])S(x,TRY+3,z,TORCH);
  for(let z=6;z<=9;z++)for(let x=6;x<=9;x++)S(x,TRY,z,PRISM);S(7,TRY+1,7,TRIAL);
  // 梯井通到地面，井口圍一圈石磚、兩根燈籠柱
  const top=column(X0+12,Z0+3).h;for(let y=TRY+1;y<=top;y++){S(12,y,2,SBRICK);S(12,y,3,LADDER);meta.set(MK(X0+12,y,Z0+3),0);if(y>TRY+6)for(const[a,b]of[[11,3],[13,3],[12,4]])S(a,y,b,SBRICK)}
  for(let a=10;a<=14;a++)for(let b=1;b<=5;b++){for(let y=top+1;y<=top+4;y++)S(a,y,b,AIR);if(a!==12||b!==3)S(a,top,b,wall(a,top,b))}
  for(const[a,b]of[[10,1],[14,1]]){S(a,top+1,b,SBRICK);S(a,top+2,b,SBRICK);S(a,top+3,b,LANTERN)}
  trials.set(ck,{k:ck,x:X0+7.5,y:TRY+1,z:Z0+7.5,kind:TRKIND[Math.floor(hash(cx,614,cz)*TRKIND.length)]})}
const inTrial=o=>Math.abs(P.p.x-o.x-.5)<6&&Math.abs(P.p.z-o.z-.5)<6&&P.p.y>o.y-1&&P.p.y<o.y+5;
function trialWave(){const o=trial.o;trial.list=[];const n=trial.wave;
  for(const[t,c]of o.kind)for(let k=0;k<c+(n>0?1:0)-(t==='slime'?1:0);k++)for(let q=0;q<14;q++){const a=Math.random()*6.28,r=3+Math.random()*2.6,x=Math.floor(o.x+Math.cos(a)*r),z=Math.floor(o.z+Math.sin(a)*r);
    if(getBlock(x,o.y,z)!==AIR||getBlock(x,o.y+1,z)!==AIR||Math.hypot(x+.5-P.p.x,z+.5-P.p.z)<2.5&&q<10)continue;
    const m=spawnMob(t,x+.5,o.y+.05,z+.5);m.trial=1;m.atkT=1;if(n===2){m.hp*=1.4}trial.list.push(m);glowBurst(x+.5,o.y+1,z+.5,0xffa040,8,.9);break}
  trial.max=trial.list.reduce((s,m)=>s+m.hp,0)||1;snd('portal');buzz(40);toast('🔥 試煉第 '+(n+1)+' 波')}
function trialStop(msg){for(const m of trial.list)if(!m.dead&&mobs.includes(m))removeMob(m);trial=null;$('#bossbar').hidden=true;if(msg)toast(msg)}
function trialWin(){const o=trial.o;trial=null;$('#bossbar').hidden=true;const cd=ST.trialCD||(ST.trialCD={});cd[o.k]=ST.play+1200;ST.trialN=(ST.trialN||0)+1;dirtySave=true;
  achieve('trial');if(ST.trialN>=5)achieve('trial5');addXP(45);snd('levelup');toast('🏆 試煉完成！',true);camShake=.2;
  const G=[[EMERALD,2+Math.random()*4|0],[WINDB,4+Math.random()*4|0],[IINGOT,3+Math.random()*4|0],[PO_HEAL,1],[GINGOT,1+Math.random()*4|0]];if(Math.random()<.5)G.push([DIAMOND,1+Math.random()*2|0]);if(ST.trialN===1||Math.random()<.35)G.push([TCORE,1]);
  G.forEach(([id,n],i)=>setTimeout(()=>{if(!ready)return;const a=i*1.1;spawnItem(id,n,o.x+.0,o.y+1.4,o.z+.0,Math.cos(a)*2.2,6,Math.sin(a)*2.2);glowBurst(o.x,o.y+1.4,o.z,0xffd060,8,1);snd('pop')},i*260))}
function tickTrial(dt){if(ui==='menu'||!ready)return;
  if(!trial){trialT-=dt;if(trialT>0)return;trialT=.4;if(!trials.size||dead)return;
    for(const o of trials.values()){const dd=Math.hypot(o.x-P.p.x,o.z-P.p.z);if(dd>20||Math.abs(P.p.y-o.y)>12)continue;const cd=(ST.trialCD||{})[o.k]||0;
      if(cd<=ST.play)glowBurst(o.x,o.y+.9,o.z,0xff9040,2,.5);if(!inTrial(o))continue;addPOI('🔥 試煉密室',o.x,o.z);
      if(!survival()||diff===0||cd>ST.play){if(!o.told){o.told=1;toast(!survival()||diff===0?'試煉籠安靜無聲（要在生存模式、非和平難度挑戰）':'試煉籠在休息，約 '+Math.ceil((cd-ST.play)/60)+' 分鐘後可以再挑戰')}return}
      trial={o,wave:0,wait:2.5,list:[],max:1};toast('🔥 試煉開始！撐過三波',true);return}
    return}
  const o=trial.o;if(dead||!survival()||diff===0||Math.hypot(o.x-P.p.x,o.z-P.p.z)>14||Math.abs(P.p.y-o.y)>9){trialStop(dead?'':'你離開了，試煉重新來過');return}
  $('#bossbar').hidden=ui!==null;$('#bossname').textContent='試煉密室・第 '+(trial.wave+1)+'/3 波'+(trial.wait>0?'':'・剩 '+trial.list.length+' 隻');
  if(trial.wait>0){trial.wait-=dt;$('#bossfill').style.width='100%';if(trial.wait<=0)trialWave();return}
  trial.list=trial.list.filter(m=>!m.dead&&mobs.includes(m));for(const m of mobs)if(m.type==='slimelet'&&!m.dead&&!m.trial&&m.p.distanceTo(P.p)<14&&m.p.y<o.y+6){m.trial=1;trial.list.push(m)}
  $('#bossfill').style.width=Math.min(100,trial.list.reduce((s,m)=>s+Math.max(0,m.hp),0)/trial.max*100)+'%';
  if(!trial.list.length){if(++trial.wave>2)trialWin();else{trial.wait=3;snd('levelup')}}}
function clearTrial(){trial=null;trials.clear();$('#bossbar').hidden=true}
/* 重鎚的落下加成：落差 1.5 格以上才算，每格 +3，最多 +45。打中後重設墜落高度並往上彈一下 */
function maceHit(mb){const f=P.fallY==null||P.ground||P.fly?0:P.fallY-P.p.y;if(f<1.5)return 0;const b=Math.min(45,Math.round(f*3));
  P.fallY=P.p.y;P.windS=0;P.v.y=Math.max(P.v.y,f>5?11:7);camShake=Math.min(.6,.15+f*.03);snd('boom');buzz(40);
  for(const m of mobs)if(m!==mb&&!m.dead&&m.D.hostile&&m.p.distanceTo(mb.p)<4){hurtMob(m,b*.3,mb.p);m.v.y=7}
  glowBurst(mb.p.x,mb.p.y+.4,mb.p.z,0xffe0a0,18,2.2);if(b>=30)achieve('mace30');return b}
function useWind(){const h=ray(7),d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position,c=h?new THREE.Vector3(h.x+.5+(h.nx||0)*.6,h.y+.5+(h.ny||0)*.6,h.z+.5+(h.nz||0)*.6):o.clone().addScaledVector(d,6);
  useSelected(1);swing();try{if(ac)noiseHit(.28,700,.4,1.2)}catch(e){}buzz(20);for(let k=0;k<20;k++){const a=k/20*6.28;glowBurst(c.x+Math.cos(a)*1.3,c.y+.2,c.z+Math.sin(a)*1.3,0xd8f4ff,1,1.2)}
  for(const m of mobs){if(m.dead||m.tame||m.owned||m.type==='villager')continue;const v=m.p.clone().sub(c),l=v.length();if(l>4)continue;if(m.D.hostile)hurtMob(m,2,c);if(!m.D.boss&&!m.dead){m.v.set(v.x/(l||1)*8,10,v.z/(l||1)*8);m.hurtT=Math.max(m.hurtT||0,.9)}}
  const v=P.p.clone().sub(c),l=Math.hypot(v.x,v.y,v.z);if(l<4&&!P.fly&&!P.riding){const hl=Math.hypot(v.x,v.z);P.v.y=Math.max(P.v.y,14);if(hl>.6){P.v.x+=v.x/hl*7;P.v.z+=v.z/hl*7}P.ground=false;P.fallY=null;P.windS=1;achieve('wind')}}
