'use strict';
/* 天馬之翼：對已經馴服的馬或獨角獸使用，牠會長出一對羽翼變成天馬。騎著天馬時按住跳躍鍵往上飛，放開就會緩緩滑翔下降，不會摔傷 */
function giveWings(mb,quiet){if(mb.wings&&!quiet)return;mb.wings=1;if(mb.R.wl)return;const m=new THREE.MeshLambertMaterial({color:mb.type==='unicorn'?0xfff4ff:0xf4f0e8});mb.R.mats.push(m);
  for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*.42,1.05,.15);for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.BoxGeometry(.9-k*.14,.06,.32),m);f.position.set(s*(.45+k*.05),0,-k*.22);g.add(f)}mb.R.root.add(g);if(s<0)mb.R.wl=g;else mb.R.wr=g}
  if(!quiet){glowBurst(mb.p.x,mb.p.y+1.2,mb.p.z,0xfff4c0,20,1.5);snd('levelup');toast('🪽 '+(mb.type==='unicorn'?'獨角獸':'馬')+'長出了翅膀，變成天馬！');achieve('pegasus');dirtySave=true}}
function useWings(mb){if(!mb||!RIDE.has(mb.type)||!['horse','unicorn'].includes(mb.type)){toast('天馬之翼要對你的馬或獨角獸使用');return false}
  if(!mb.owned){toast('要先馴服牠才行');return false}if(mb.wings){toast('牠已經有翅膀了');return false}if(survival())useSelected(1);giveWings(mb);swing();return true}
function tickPegasus(dt){const mb=P.riding;if(!mb||!mb.wings||mb.dead)return;
  if(!ST.pegHint){ST.pegHint=1;toast('🪽 按住跳躍鍵往上飛，放開就滑翔；落地後按 Shift 下來',true)}
  const up=!!keys.Space,x=Math.floor(mb.p.x),z=Math.floor(mb.p.z);P.fallY=null;mb.fallY=null;
  if(up){const ny=mb.p.y+6*dt;if(!SOLID[getBlock(x,Math.floor(ny+mb.D.h+1.9),z)]&&ny<H-3){mb.p.y=ny;mb.ground=false}mb.v.y=26*dt}
  else if(!mb.ground)mb.v.y=Math.max(mb.v.y,-2.2);
  if(mb.R.wl){const t=performance.now()/1000,f=mb.ground?.25:up?Math.sin(t*12)*.7:.15+Math.sin(t*3)*.1;mb.R.wl.rotation.z=f;mb.R.wr.rotation.z=-f}
  if(!mb.ground&&Math.random()<dt*6)glowBurst(mb.p.x,mb.p.y+.9,mb.p.z,0xfff4c0,1,.5);
  if(mb.p.y>90)achieve('pegasus_hi')}
