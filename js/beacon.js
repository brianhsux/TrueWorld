'use strict';
/* 信標：放在 3×3 鐵塊上會亮起，往天空射出光柱，24 格內的玩家持續得到效果；5×5 第二層會擴大到 40 格 */
const beacons=new Map(),BEFX=[['speed','迅捷'],['jump','跳躍'],['night','夜視'],['regen','回復']];
const beamGeo=new THREE.CylinderGeometry(.28,.28,1,8,1,true);let beaconT=0,regenT=0;
function beaconLevel(x,y,z){let lv=0;for(let k=1;k<=2;k++){for(let dz=-k;dz<=k;dz++)for(let dx=-k;dx<=k;dx++)if(getBlock(x+dx,y-k,z+dz)!==IRONBLK)return lv;lv=k}return lv}
function addBeacon(x,y,z,fx){const k=MK(x,y,z);if(beacons.has(k))return;const m=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:0x80fff0,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  m.visible=false;scene.add(m);beacons.set(k,{x,y,z,fx:fx|0,m,lv:0})}
function removeBeacon(k){const b=beacons.get(k);if(!b)return;scene.remove(b.m);b.m.material.dispose();beacons.delete(k)}
function clearBeacons(){for(const k of[...beacons.keys()])removeBeacon(k)}
function useBeacon(h){const k=MK(h.x,h.y,h.z);if(!beacons.has(k))addBeacon(h.x,h.y,h.z,0);const b=beacons.get(k);b.fx=(b.fx+1)%BEFX.length;
  b.lv=beaconLevel(b.x,b.y,b.z);swing();snd('portal');dirtySave=true;
  toast(b.lv?`信標效果：${BEFX[b.fx][1]}（範圍 ${b.lv>1?40:24} 格）`:`信標效果設為${BEFX[b.fx][1]}，但底下要先鋪 3×3 鐵塊才會亮`)}
function tickBeacons(dt){const t=performance.now()/1000;
  for(const b of beacons.values())if(b.m.visible){b.m.material.opacity=.28+.1*Math.sin(t*3+b.x);b.m.rotation.y+=dt}
  if(fxOn('regen')&&survival()&&!dead){regenT-=dt;if(regenT<=0){regenT=3;if(P.hp<20){P.hp=Math.min(20,P.hp+1);statsDirty=true}}}
  beaconT-=dt;if(beaconT>0)return;beaconT=1;
  for(const[k,b]of beacons){if(!loadedAt(b.x,b.z))continue;if(getBlock(b.x,b.y,b.z)!==BEACON){removeBeacon(k);dirtySave=true;continue}
    b.lv=beaconLevel(b.x,b.y,b.z);const on=b.lv>0;b.m.visible=on;
    if(on){const h=H+40-b.y;b.m.scale.set(1,h,1);b.m.position.set(b.x+.5,b.y+1+h/2,b.z+.5);
      const r=b.lv>1?40:24;if(!dead&&Math.hypot(P.p.x-b.x-.5,P.p.z-b.z-.5)<r){const e=BEFX[b.fx][0];if((P.fx[e]||0)<8){P.fx[e]=12;fxKey=''}achieve('beacon')}}}}
function beaconSave(){return[...beacons.values()].map(b=>[b.x,b.y,b.z,b.fx])}
