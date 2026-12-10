'use strict';
/* 鳳凰：傍晚時分，火山口上空偶爾會有一隻全身燃燒的鳳凰盤旋，拖著火花尾巴。靠近牠會掉下一根鳳凰羽毛——帶在身上時如果受到致命傷害，羽毛會燃燒殆盡讓你浴火重生 */
let phx=null,phxT=20;
function makePhoenix(){const g=new THREE.Group(),M=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:e}),B=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(p||g).add(b);return b};
  const red=M(0xe0401a,.8),org=M(0xff9a20,.9),yel=M(0xffe060,1);B(.6,.5,1.4,red,0,0,0);B(.4,.4,.5,org,0,.25,.85);B(.12,.12,.3,yel,0,.2,1.2);for(let i=0;i<3;i++)B(.06,.35,.06,yel,(i-1)*.12,.55,.8);
  const wings=[];for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.3,.1,0);g.add(p);B(1.4,.08,.9,red,s*.7,0,0,p);B(1,.08,.6,org,s*1.6,0,-.1,p);B(.6,.08,.4,yel,s*2.2,0,-.15,p);p.side=s;wings.push(p)}
  for(let i=0;i<3;i++)B(.15,.06,1.4,[red,org,yel][i],(i-1)*.25,-.05,-1.3-i*.1);
  const L=new THREE.PointLight(0xff7020,1.5,22);g.add(L);g.scale.setScalar(1.3);scene.add(g);return{g,wings,ang:0,t:0}}
function tickPhoenix(dt){
  if(!phx){phxT-=dt;if(phxT>0)return;phxT=30;const ss=time>.44&&time<.56;if(!ss||rainAmt>.3||typeof volcanoesNear!=='function')return;
    const vs=volcanoesNear(P.p.x,P.p.z,90).filter(v=>Math.hypot(v.x-P.p.x,v.z-P.p.z)<90);if(!vs.length||Math.random()>.5)return;
    phx=makePhoenix();phx.v=vs[0];phx.gave=false;phx.life=120;toast('🔥 火山上空有什麼在燃燒……是鳳凰！',true);return}
  const F=phx;F.t+=dt;F.life-=dt;F.ang+=dt*.35;const r=14,cx=F.v.x+Math.cos(F.ang)*r,cz=F.v.z+Math.sin(F.ang)*r,cy=F.v.top+8+Math.sin(F.t*.7)*3;
  F.g.position.set(cx,cy,cz);F.g.rotation.y=-F.ang;F.g.rotation.z=-.35;F.wings.forEach(w=>w.rotation.z=Math.sin(F.t*4)*.5*w.side);
  if(Math.random()<dt*25)glowBurst(cx-Math.sin(-F.ang)*1.8,cy,cz-Math.cos(-F.ang)*1.8,Math.random()<.5?0xff8020:0xffd040,2,.4);
  const d=F.g.position.distanceTo(P.p);if(!F.gave&&d<9){F.gave=true;spawnItem(PFEATHER,1,cx,cy-1,cz,0,-2,0);toast('🪶 鳳凰抖落了一根閃著火光的羽毛！');achieve('phoenix');snd('levelup')}
  if(F.life<=0||Math.hypot(F.v.x-P.p.x,F.v.z-P.p.z)>160){scene.remove(F.g);F.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});phx=null}}
/* 浴火重生：致命傷害時若帶著鳳凰羽毛就復活 */
function phoenixRevive(){if(!survival()||countItem(PFEATHER)<1)return false;takeItem(PFEATHER,1);P.hp=10;P.fire=0;P.fx.fire=Math.max(P.fx.fire||0,20);P.fx.regen=Math.max(P.fx.regen||0,10);P.v.set(0,6,0);
  for(let i=0;i<4;i++)glowBurst(P.p.x,P.p.y+.5+i*.4,P.p.z,[0xff4010,0xff9a20,0xffe060,0xffffff][i],14,1.6);snd('levelup');camShake=.4;toast('🔥 鳳凰羽毛燃燒殆盡——你浴火重生了！',true);achieve('rebirth');statsDirty=true;refreshHUD();return true}
