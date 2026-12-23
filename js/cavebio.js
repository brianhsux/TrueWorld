'use strict';
/* 洞穴生態：地底每 4×4 個區塊有機會是冰晶洞、蘑菇洞、熔岩洞或回響深淵，岩壁、地面和出沒的怪物都不一樣。
   回響深淵裡沒有怪物，但有東西在聽：跑步、挖掘、放方塊都會累積噪音，滿了回聲獸就會鑽出來。蹲著走不會出聲；躲在遠處安靜一陣子牠就會離開。
   深淵中央有一座大廳，放著寶箱；回聲碎片加山羊角可以做回聲號角，吹出能穿過好幾隻敵人的音波 */
const CBN={ice:'冰晶洞',fungi:'蘑菇洞',magma:'熔岩洞',echo:'回響深淵'},ecKeys=new Set(),mod4=n=>((n%4)+4)%4;
function caveBio(cx,cz){const X=cx*CS;if(inNether(X)||inVoid(X)||inMagic(X))return null;const h=hash(cx>>2,921,cz>>2);return h<.13?'ice':h<.27?'fungi':h<.41?'magma':h<.52?'echo':null}
/* 回響深淵的大廳在 4×4 區塊的正中間那塊；地面太低就沒有 */
function echoHall(cx,cz){return caveBio(cx,cz)==='echo'&&mod4(cx)===2&&mod4(cz)===2&&column(cx*CS+8,cz*CS+8).h>36&&!isStrong(cx,cz)&&!trialChunk(cx,cz)}
function caveDress(ch){const B=caveBio(ch.cx,ch.cz);if(!B)return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,I=(x,y,z)=>x+z*CS+y*CSCS,r=rng(ch.cx*911+ch.cz*577+921),STN=b=>b===STONE||b===DSTONE||b===DIRT||b===MOSS,hall=B==='echo'&&echoHall(ch.cx,ch.cz);
  if(hall)for(let x=1;x<15;x++)for(let z=1;z<15;z++){const q=((x-7.5)**2+(z-7.5)**2)/46;if(q>=1)continue;const t=13+Math.floor(7*Math.sqrt(1-q));d[I(x,11,z)]=d[I(x,12,z)]=ECHOB;for(let y=13;y<=t;y++)d[I(x,y,z)]=AIR}
  const skin=B==='ice'?PICE:B==='magma'?BASALT:B==='echo'?ECHOB:null;
  for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){const top=Math.min(B==='magma'?30:B==='echo'?28:60,column(X0+x,Z0+z).h-7);
    for(let y=5;y<top;y++){const i=I(x,y,z);if(d[i]!==AIR)continue;const dn=d[i-CSCS],up=d[i+CSCS];
      if(skin){if(STN(dn)&&r()<.88)d[i-CSCS]=skin;if(STN(up)&&r()<.8)d[i+CSCS]=B!=='echo'&&r()<.035?(B==='ice'?ICELAMP:GLOW):skin;
        for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+a,zz=z+b;if(xx<0||zz<0||xx>=CS||zz>=CS)continue;const j=I(xx,y,zz);if(STN(d[j])&&r()<.75)d[j]=skin}
        if(B==='echo'&&d[i-CSCS]===ECHOB&&r()<.05)d[i]=EBUD}
      else{if(STN(dn)&&r()<.88)d[i-CSCS]=MYCEL;if(d[i-CSCS]===MYCEL){const q=r();if(q<.07)d[i]=GSHROOM;else if(q<.12)d[i]=MUSH_R;else if(q<.17)d[i]=MUSH_B;else if(q<.178&&x>1&&x<14&&z>1&&z<14){let n=0;while(n<6&&d[I(x,y+n+1,z)]===AIR)n++;if(n>=4){const c=r()<.5?MCAP_R:MCAP_B,h=n-1;for(let k=0;k<h;k++)d[I(x,y+k,z)]=MSTEM;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(d[I(x+a,y+h,z+b)]===AIR)d[I(x+a,y+h,z+b)]=c}}}}}}
  if(hall){const put=(x,z)=>{d[I(x,13,z)]=CHEST;const k=MK(X0+x,13,Z0+z);ecKeys.add(k);if(!meta.has(k))meta.set(k,4)};put(7,7);if(hash(X0,922,Z0)<.5)put(9,8);for(const[x,z]of[[4,4],[11,4],[4,11],[11,11]]){for(let y=13;y<=15;y++)d[I(x,y,z)]=ECHOB;d[I(x,16,z)]=ICELAMP}}}
const ECLOOT=[[()=>ESHARD,1,3,1],[()=>DIAMOND,1,4,.7],[()=>EMERALD,3,8,.7],[()=>PO_SPEED,1,2,.5],[()=>PO_NIGHT,1,2,.6],[()=>PEARL,1,3,.4],[()=>TKEY,1,1,.3],[()=>BPRINT,1,1,.2]];
function fillEcho(c){for(const[f,a,b,p]of ECLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}achieve('edark')}
/* 現在站的地方是哪一種洞穴；要在地面以下才算 */
function caveHere(){const x=Math.floor(P.p.x),z=Math.floor(P.p.z),B=caveBio(x>>4,z>>4);return B&&P.p.y<column(x,z).h-6&&P.p.y<(B==='echo'?32:B==='magma'?34:62)?B:null}
/* 噪音 */
let noise=0,nzM=0,nzP=0,nzT=0,nzEl=null,ebeast=null;
function spawnEcho(){for(let t=0;t<160;t++){const a=Math.random()*6.28,r=6+Math.random()*7,x=Math.floor(P.p.x+Math.sin(a)*r),z=Math.floor(P.p.z+Math.cos(a)*r);for(let y=Math.floor(P.p.y)+3;y>P.p.y-5&&y>2;y--){if(!SOLID[getBlock(x,y-1,z)]||SOLID[getBlock(x,y,z)]||SOLID[getBlock(x,y+1,z)]||SOLID[getBlock(x,y+2,z)]||getBlock(x,y,z)===LAVA)continue;
    const m=ebeast=spawnMob('ebeast',x+.5,y+.02,z+.5);m.angry=1;m.calm=0;const g=new THREE.MeshBasicMaterial({color:0x4ff0e0});boxM(.34,.36,.05,g,0,1.12,.27,m.R.root);for(const s of[-1,1]){boxM(.09,.5,.09,g,.3*s,2.05,0,m.R.root);boxM(.3,.09,.09,g,.42*s,2.28,0,m.R.root)}
    burst(x,y,z,ECHOB,30,2);snd('boom');camShake=.6;toast('回聲獸被吵醒了！快跑，或躲遠一點蹲著不動',true);return true}}return false}
function tickNoise(dt){const act=survival()&&!dead&&diff>0,B=act&&ready?caveHere():null,m=ST.mined,p=ST.placed;
  if(ebeast&&(ebeast.dead||!mobs.includes(ebeast))){if(ebeast.dead&&survival())achieve('ebeast');ebeast=null;noise=0}
  if(ebeast){const q=ebeast,dd=q.p.distanceTo(P.p);q.calm=dd>7&&(sneaking()||Math.hypot(P.v.x,P.v.z)<.4)&&!(q.hurtT>0)?q.calm+dt:Math.max(0,q.calm-dt*2);if(q.calm>9||dead){burst(q.p.x,q.p.y,q.p.z,ECHOB,30,2);snd('dig');removeMob(q);ebeast=null;noise=0;if(!dead){toast('回聲獸聽不到聲音，鑽回地底了');achieve('ehide')}}}
  else if(B==='echo'){const v=Math.hypot(P.v.x,P.v.z);let g=(m-nzM)*9+(p-nzP)*5;if(!sneaking()&&v>1&&P.ground)g+=dt*(P.sprint?13:4.5);const o=noise;noise=clamp(noise+(g>0?g:-dt*6),0,100);
    if(o<45&&noise>=45)toast('有什麼東西在聽…走慢一點');if(o<78&&noise>=78){snd('hurt');toast('牠聽見你了！別再出聲',true)}if(noise>=100){noise=55;spawnEcho()}}
  else noise=Math.max(0,noise-dt*12);nzM=m;nzP=p;
  nzT-=dt;if(nzT>0)return;nzT=.15;const vis=act&&ui===null&&(B==='echo'||noise>0||!!ebeast);if(!nzEl){if(!vis)return;nzEl=document.createElement('div');nzEl.id='noise';nzEl.innerHTML='<span>噪音</span><i><u></u></i><small></small>';hudCards().prepend(nzEl)}
  nzEl.hidden=!vis;if(vis){const n=ebeast?100:noise;nzEl.classList.toggle('hot',n>=78);nzEl.children[1].firstChild.style.width=n.toFixed(0)+'%';const t=ebeast?'躲遠一點，蹲著不動':'蹲著走不會出聲';if(nzEl.children[2].textContent!==t)nzEl.children[2].textContent=t}}
/* 回聲號角：往前送出一道音波，穿過路上所有敵人 */
let ehCD=0;
function useEchoHorn(){const n=performance.now();if(n<ehCD){toast('號角還在震動，等 '+Math.ceil((ehCD-n)/1000)+' 秒');return}ehCD=n+(survival()?7000:500);const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position.clone();let hit=0;snd('boom');swing();camShake=Math.max(camShake,.2);
  for(let k=1;k<=16;k++){const q=o.clone().addScaledVector(d,k);if(SOLID[getBlock(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z))])break;glowBurst(q.x,q.y-.1,q.z,0x4ff0e0,5,.9)}
  for(const m of[...mobs]){if(m.dead||m.tame||m.owned||m===P.riding||m.type==='villager')continue;const v=new THREE.Vector3(m.p.x,m.p.y+m.D.h/2,m.p.z).sub(o),t=v.dot(d);if(t<.5||t>16||v.addScaledVector(d,-t).length()>1.5)continue;hurtMob(m,16,P.p);hit++}
  wearTool();if(hit>=3)achieve('ehorn')}
{const an=areaName;areaName=function(){const n=an();if(n!=='地底洞穴')return n;const B=caveHere();return B?CBN[B]:n};
  const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&ecKeys.has(k))fillEcho(c);return c};
  // 地底出生的怪物依洞穴種類替換
  const ts=trySpawn;trySpawn=function(){const n=mobs.length;ts();for(const m of mobs.slice(n)){if(!m.D.hostile||m.elite)continue;const x=Math.floor(m.p.x),z=Math.floor(m.p.z);if(m.p.y>column(x,z).h-6)continue;const B=caveBio(x>>4,z>>4);if(!B)continue;const y=m.p.y,to=B==='magma'?(Math.random()<.6?'mslime':null):B==='fungi'?(Math.random()<.5?'slime':null):B==='ice'?(Math.random()<.18?'yeti':'skeleton'):'';if(to==null||B==='echo'&&y>30)continue;
      if(to==='yeti'&&getBlock(x,Math.floor(y)+2,z)!==AIR)continue;removeMob(m);if(to)spawnMob(to,x+.5,y,z+.5)}}}
