'use strict';
/* 海怪：住在 16 格以上深的海溝裡。潛到巢穴附近牠就會醒來，用觸手抽打、噴墨、衝撞；離得夠遠牠會回巢。打倒後三天會再出現。
   巢穴有兩個寶箱。海怪之心用掉之後，游泳永遠快三成、在水裡看得更遠、憋氣更久 */
const mod3=n=>((n%3)+3)%3,krKeys=new Set();let kraken=null,krHome=null,krKey='',krAtk=0,krInk=0,krWind=0,krDash=0,krScan=0;
function krakenLair(cx,cz){const X=cx*CS;return mod3(cx)===1&&mod3(cz)===1&&!inNether(X)&&!inVoid(X)&&!inMagic(X)&&hash(cx,931,cz)<.7&&column(X+8,cz*CS+8).h<=SEA-16}
function krakenGen(ch){if(!krakenLair(ch.cx,ch.cz))return;const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,y=column(X0+8,Z0+8).h,S=(x,Y,z,b)=>{if(Y>0&&Y<SEA)d[x+z*CS+Y*CSCS]=b};
  for(let x=2;x<=14;x++)for(let z=2;z<=14;z++){const q=Math.hypot(x-8,z-8);if(q>6.4)continue;S(x,y,z,hash(X0+x,932,Z0+z)<.6?PRISM:STONE);S(x,y-1,z,STONE);for(let Y=y+1;Y<SEA;Y++)S(x,Y,z,WATER)}
  for(let k=0;k<6;k++){const a=k/6*6.28,x=Math.round(8+Math.cos(a)*5),z=Math.round(8+Math.sin(a)*5),h=2+Math.floor(hash(X0+k,933,Z0)*3);for(let i=1;i<=h;i++)S(x,y+i,z,PRISM);S(x,y+h+1,z,SEALAN)}
  for(const[x,z,r]of[[7,8,4],[9,8,2]]){S(x,y+1,z,CHEST);const k=MK(X0+x,y+1,Z0+z);krKeys.add(k);if(!meta.has(k))meta.set(k,r)}}
const KRLOOT=[[()=>DIAMOND,1,3,.6],[()=>EMERALD,3,9,.7],[()=>GINGOT,3,8,.7],[()=>SEALAN,1,3,.6],[()=>PO_BREATH,1,2,.6],[()=>TIDE,1,1,.3],[()=>TRIDENT,1,1,.3],[()=>PEARL,1,3,.4],[()=>BPRINT,1,1,.2]];
function fillKr(c){for(const[f,a,b,p]of KRLOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id:f(),n:a+Math.floor(Math.random()*(b-a+1))}}}
{const gc=getChest;getChest=function(k){const n=!chests.has(k),c=gc(k);if(n&&krKeys.has(k))fillKr(c);return c}}
function wakeKraken(cx,cz){const X=cx*CS+8,Z=cz*CS+8,y=column(X,Z).h;krHome=new THREE.Vector3(X+.5,y+3,Z+.5);krKey=cx+','+cz;kraken=spawnMob('kraken',X+.5,y+3,Z+.5);krAtk=2;krInk=6;krWind=krDash=0;camShake=.7;snd('boom');toast('海底有東西醒了——是海怪！',true)}
function krakenSteer(mb,dt,dist,dx,dy,dz){const t=performance.now()/1000,w=krWind>0;mb.R.legs.forEach((l,i)=>{l.rotation.x=w?-1.5+Math.sin(t*30+i)*.08:-.35+Math.sin(t*2.2+i*1.3)*.4});mb.R.mats[0].color.setHex(w?0xff6a50:mb.hp<mb.D.hp/2?0x9a2f4a:0x7a3a5e);
  if(dead||!survival()){mb.spd=.3;return}mb.dir=Math.atan2(dx,dz);mb.ty=clamp((P.p.y-.4-mb.p.y)*1.2,-2.6,2.6);if(mb.p.y>SEA-3)mb.ty=Math.min(mb.ty,-.5);mb.spd=krDash>0?2.9:w?.15:dist>3.2?1:.1}
function tickKraken(dt){const bar=$('#bossbar');
  if(!kraken){krScan-=dt;if(krScan>0)return;krScan=1;if(!survival()||diff===0||dead||P.p.y>SEA-7||!(P.eyeWater||inSub()))return;const cx=Math.floor(P.p.x)>>4,cz=Math.floor(P.p.z)>>4;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!krakenLair(cx+a,cz+b)||!loadedAt((cx+a)*CS+8,(cz+b)*CS+8))continue;const D=(ST.kr||{})[(cx+a)+','+(cz+b)];if(D!=null&&ST.days-D<3)continue;if(Math.hypot((cx+a)*CS+8-P.p.x,(cz+b)*CS+8-P.p.z)<16){wakeKraken(cx+a,cz+b);return}}return}
  const k=kraken,p=k.p;
  if(k.dead||!mobs.includes(k)){if(k.hp<=0){const L=ST.kr||(ST.kr={});L[krKey]=ST.days;achieve('kraken');toast('打倒了海怪！',true);snd('levelup');spawnXP(p.x,p.y+1,p.z,90);if(!ST.kheart)spawnItem(KHEART,1,p.x,p.y+1,p.z);spawnItem(DIAMOND,3,p.x,p.y+1,p.z);spawnItem(PRISM,12,p.x,p.y+1,p.z);for(let i=0;i<5;i++)glowBurst(p.x,p.y+i*.6,p.z,0xff80b0,18,2.4)}kraken=null;bar.hidden=true;dirtySave=true;return}
  const D=p.distanceTo(P.p),far=Math.hypot(P.p.x-krHome.x,P.p.z-krHome.z)>38||P.p.y>SEA+6;k.awayT=far?(k.awayT||0)+dt:0;if(dead||k.awayT>4||!survival()||diff===0){removeMob(k);kraken=null;bar.hidden=true;if(!dead)toast('海怪沉回巢穴了');return}
  bar.hidden=ui!==null;$('#bossname').textContent='海怪';$('#bossfill').style.width=Math.max(0,k.hp/k.D.hp*100)+'%';
  const half=k.hp<k.D.hp/2;krAtk-=dt;krInk-=dt;if(krDash>0){krDash-=dt;if(D<3.2){krDash=0;krHit(k,8,'被海怪撞飛了')}}
  if(krWind>0){krWind-=dt;if(krWind<=0){krAtk=half?1.7:2.4;snd('splash');for(let i=0;i<8;i++)glowBurst(p.x+Math.sin(i/8*6.28)*3,p.y+1,p.z+Math.cos(i/8*6.28)*3,0xffa0c0,3,1.4);if(D<5.4)krHit(k,10,'被海怪的觸手抽中了')}}
  else if(krAtk<=0){if(D<5){krWind=.85;mobSound(k,.5)}else if(half&&D<18){krDash=1.3;krAtk=3.4}else krAtk=.4}
  if(krInk<=0&&D<12){krInk=half?9:13;for(let i=0;i<3;i++)burst(p.x-.5,p.y+1,p.z-.5,KWOOL,14,2);if(D<9&&(P.eyeWater||inSub()))inkT=2.2;snd('splash')}}
function krHit(k,n,why){damage(armorHit(n),why);const c=inSub()?P.riding:null,dx=P.p.x-k.p.x,dz=P.p.z-k.p.z,l=Math.hypot(dx,dz)||1;if(c){c.vx+=dx/l*7;c.vz+=dz/l*7}else{P.v.x+=dx/l*7;P.v.z+=dz/l*7}camShake=.5}
function clearKraken(){kraken=null;krKeys.clear()}
function useHeart(){if(ST.kheart){toast('你已經得到海怪的力量了');return}if(survival())useSelected(1);ST.kheart=1;dirtySave=true;snd('levelup');glowBurst(P.p.x,P.p.y+1,P.p.z,0xff80b0,30,2);toast('海怪之心：游泳快三成、水裡看得更遠、憋氣更久',true);achieve('kheart')}
