'use strict';
/* 新武器：長槍打得遠、會刺穿後面一隻；匕首出手快、從背後刺是三倍傷害；戰鎚慢但會震到周圍；十字弩射得快又直，能穿過三隻。
   前三種各有鐵和鑽石兩級，單數編號是鑽石 */
const wpHeld=()=>{const s=inv[slot];return s?s.id:0},isSpear=i=>i===SPEAR||i===SPEAR+1,isDagger=i=>i===DAGGER||i===DAGGER+1,isHammer=i=>i===HAMMER||i===HAMMER+1;
const hitReach=()=>reach()-1.4+(isSpear(wpHeld())?3:0),wpFoe=(m,t)=>m!==t&&!m.dead&&!m.tame&&!m.owned&&m!==P.riding&&m.type!=='villager'&&(m.D.hostile||m.angry);
/* 生物正面朝著 (sin yaw, cos yaw)；玩家在牠背後 100 度左右的範圍才算背刺 */
const isBack=mb=>{const dx=P.p.x-mb.p.x,dz=P.p.z-mb.p.z,l=Math.hypot(dx,dz)||1;return(Math.sin(mb.yaw||0)*dx+Math.cos(mb.yaw||0)*dz)/l<-.55};
const wpDmg=()=>{const s=inv[slot];return(IT[s.id].dmg+enchOf(s,'sharp')*1.25)*(fxOn('strong')?1.35:1)};
let wpBusy=false;
{const am=attackMob;attackMob=function(mb){const id=wpHeld(),sp=isSpear(id),dg=isDagger(id),hm=isHammer(id);if(wpBusy||!(sp||dg||hm))return am(mb);
    const back=dg&&isBack(mb),n=wpDmg(),at=mb.p.clone();if(back){hurtMob(mb,survival()?n*2:999,P.p);glowBurst(at.x,at.y+mb.D.h*.6,at.z,0xff4030,14,1.3);ST.backN=(ST.backN||0)+1;achieve('backstab')}
    if(!mb.dead)am(mb);else{swing();if(survival())wearTool()}attackCool=dg?.22:hm?1.1:.62;
    if(sp){camera.getWorldDirection(rdir);const o=camera.position;let b=null,bt=9;for(const m of mobs){if(!wpFoe(m,mb))continue;const v=new THREE.Vector3(m.p.x-o.x,m.p.y+m.D.h*.5-o.y,m.p.z-o.z),t=v.dot(rdir);if(t<.5||t>hitReach()+1.5||t>bt)continue;if(v.addScaledVector(rdir,-t).length()<m.D.w/2+.5){b=m;bt=t}}if(b){hurtMob(b,n*.7,P.p);achieve('skewer')}}
    if(hm){let c=0;for(const m of[...mobs])if(wpFoe(m,mb)&&Math.hypot(m.p.x-at.x,m.p.z-at.z)<2.8&&Math.abs(m.p.y-at.y)<2){hurtMob(m,n*.6,at);c++}const l=Math.hypot(mb.v.x,mb.v.z)||1;if(!mb.D.boss){mb.v.x+=mb.v.x/l*5;mb.v.z+=mb.v.z/l*5}camShake=Math.max(camShake,.22);snd('boom');for(let i=0;i<10;i++)glowBurst(at.x+Math.cos(i*.63)*1.6,at.y+.15,at.z+Math.sin(i*.63)*1.6,0xffe0a0,1,.8);if(c>=3)achieve('hammer3')}}}
function fireXbow(){if(bowCool>0)return;const s=inv[slot],ai=inv.findIndex(x=>x&&x.id===ARROW);if(ai<0&&survival()){toast('沒有箭了');return}bowCool=1.5;camera.getWorldDirection(rdir);shootArrow(camera.position.clone().addScaledVector(rdir,.5),rdir,52,'player');const a=arrows[arrows.length-1];a.pow=1.15+enchOf(s,'power')*.3;a.pierce=2;a.hit=new Set();a.light=1;bowExtras(s,rdir);swing();camShake=Math.max(camShake,.08);setTimeout(()=>{if(wpHeld()===XBOW&&ui===null)snd('click')},1450);
  if(survival()){if(!enchOf(s,'inf')){inv[ai].n--;if(inv[ai].n<=0)inv[ai]=null}wearTool();refreshHUD()}}
{const rm=repairMat;repairMat=function(id){if(id===XBOW)return IINGOT;if(id>=SPEAR&&id<=HAMMER+1)return(id-SPEAR)%2?DIAMOND:IINGOT;return rm(id)}}
PROF.smith.trades.push([[EMERALD,7],[DAGGER,1],1],[[EMERALD,9],[HAMMER,1],2]);PROF.fletcher.trades.push([[EMERALD,7],[SPEAR,1],1],[[EMERALD,12],[XBOW,1],2]);
