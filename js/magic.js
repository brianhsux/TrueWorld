'use strict';
/* 魔法：法力值（藍色法力條，會自動回復）與四種法杖——火焰（燃燒敵人）、冰霜（凍緩敵人並把水面結冰）、閃現（瞬間移動到準心處）、治癒（回復生命）。法杖用紫水晶碎片、木棍加上對應的核心材料合成 */
const SPELLS={};
let manaShown=false;const bolts=[];
function wandSpell(id){return SPELLS[id]}
function initMagic(){
  SPELLS[WFIRE]={name:'火焰',cost:4,col:0xff6020,col2:0xffd040,speed:26,dmg:6,cd:.45};
  SPELLS[WFROST]={name:'冰霜',cost:3,col:0x80d8ff,col2:0xffffff,speed:22,dmg:3,cd:.4};
  SPELLS[WBLINK]={name:'閃現',cost:5,col:0xc070ff,cd:.6};
  SPELLS[WHEAL]={name:'治癒',cost:6,col:0x60ff90,cd:1};
  SPELLS[WSPIRIT]={name:'召喚光靈',cost:12,col:0xffd070,col2:0xffffff,speed:18,dmg:4,cd:2};
  SPELLS[WTIME]={name:'時間',cost:9,col:0xc0e0ff,col2:0xffffff,dmg:0,cd:10};
  SPELLS[WPOLY]={name:'變形',cost:6,col:0xff80c0,col2:0xffe080,dmg:0,cd:1.5};
  SPELLS[WVINE]={name:'藤縛',cost:5,col:0x60d050,col2:0xc0ff80,dmg:3,cd:1.2};
  SPELLS[WGUST]={name:'疾風',cost:4,col:0xd0f0ff,col2:0xffffff,dmg:2,cd:.9};
  SPELLS[WDRAIN]={name:'汲魂',cost:5,col:0xc01840,col2:0xff8fb0,dmg:5,cd:1};
  SPELLS[WMIASMA]={name:'毒霧',cost:6,col:0x6fae28,col2:0xc8f070,dmg:2,cd:1.4};
  SPELLS[WGRAV]={name:'重力',cost:7,col:0x8040ff,col2:0x200040,dmg:8,cd:2.5};
  SPELLS[WEARTH]={name:'大地',cost:5,col:0xa08060,dmg:8,cd:1.1};
  SPELLS[WSTORM]={name:'風暴',cost:6,col:0xfff080,dmg:12,cd:1.2};
  SPELLS[WWARD]={name:'守護',cost:8,col:0x80d0ff,cd:1.5};
  SPELLS[WARCH]={name:'奧術飛彈',cost:6,col:0x60e0ff,col2:0xe0faff,speed:16,dmg:7,cd:.5};
  SPELLS[WSTAR]={name:'星落',cost:10,dmg:5,col:0xffc040,col2:0xfff6c0,cd:1.5}}
function maxMana(){return 20+(typeof manaBonus==='function'?manaBonus():0)}
function tickMana(dt){if(P.mana===undefined)P.mana=maxMana();const mm=maxMana();
  if(P.mana<mm)P.mana=Math.min(mm,P.mana+dt*(1.2+(P.manaRegen||0)+robeRegen()+(fxOn('arcane')?3:0)));P.castCd=Math.max(0,(P.castCd||0)-dt);
  const holding=inv[slot]&&SPELLS[inv[slot].id];const show=holding||P.mana<mm-.01;const el=$('#mana');
  if(show!==manaShown){el.hidden=!show;manaShown=show}
  if(show){el.firstChild.style.width=(P.mana/mm*100)+'%';el.lastChild.textContent=Math.floor(P.mana)+' / '+mm}}
function spendMana(n){if(!survival())return true;if(P.mana<n){toast('法力不足……');snd('fizz');return false}P.mana-=n;return true}
function castWand(id,lvOv){const S0=SPELLS[id];if(!S0||P.castCd>0)return;const L=lvOv??wandLv(inv[slot]),AM=fxOn('arcane')?1.3:1,S=robeApply(masteryApply(id,L||AM>1?Object.assign({},S0,{dmg:(S0.dmg||0)*(1+.5*L)*AM,cost:Math.max(1,S0.cost-L)}):S0));
  if(!spendMana(S.cost))return;masteryGain(id);P.castCd=S.cd;swing();ST.spells=(ST.spells||0)+1;achieve('magic1');if(ST.spells>=100)achieve('magic100');
  const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position.clone().addScaledVector(d,.6);o.y-=.15;
  if(id===WARCH){for(let i=0;i<3;i++){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshBasicMaterial({color:S.col2})),new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.32),new THREE.MeshBasicMaterial({color:S.col,transparent:true,opacity:.5})));g.position.copy(o);scene.add(g);
      const v=d.clone().add(new THREE.Vector3((i-1)*.35,.15,0).applyAxisAngle(new THREE.Vector3(0,1,0),P.yaw)).normalize().multiplyScalar(S.speed);bolts.push({g,kind:id,v,life:3,S})}snd('glide');return}
  if(id===WFIRE||id===WFROST){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),new THREE.MeshBasicMaterial({color:S.col2}));
      const halo=new THREE.Mesh(new THREE.BoxGeometry(.38,.38,.38),new THREE.MeshBasicMaterial({color:S.col,transparent:true,opacity:.5}));g.add(core,halo);g.position.copy(o);scene.add(g);
      bolts.push({g,kind:id,v:d.clone().multiplyScalar(S.speed),life:3,S});snd(id===WFIRE?'fire':'glide');return}
  if(id===WBLINK){const h=ray(24+8*L);let tg=null;
    if(h){const x=h.x+h.n[0],y=h.y+h.n[1],z=h.z+h.n[2];for(let k=0;k<3&&!tg;k++)if(!SOLID[getBlock(x,y+k,z)]&&!SOLID[getBlock(x,y+k+1,z)])tg=[x+.5,y+k+.02,z+.5]}
    else{const p=camera.position.clone().addScaledVector(d,24+8*L);if(!SOLID[getBlock(Math.floor(p.x),Math.floor(p.y-1.6),Math.floor(p.z))]&&!SOLID[getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))])tg=[p.x,p.y-1.6,p.z]}
    if(!tg){if(survival())P.mana+=S.cost;toast('那裡沒辦法閃現');return}
    glowBurst(P.p.x,P.p.y+1,P.p.z,S.col,16,1.4);P.p.set(tg[0],tg[1],tg[2]);P.v.set(0,0,0);P.fallStart=P.p.y;glowBurst(P.p.x,P.p.y+1,P.p.z,S.col,16,1.4);snd('portal');achieve('blink');return}
  if(id===WSPIRIT){summonSpirit(L);return}
  if(id===WWARD){castWard(L);return}
  if(id===WEARTH){castEarth(S,L);return}if(id===WGRAV){castGrav(S,L);return}if(id===WTIME){castTime(S,L);return}if(id===WGUST){castGust(S,L);return}if(id===WMIASMA){castMiasma(S,L);return}if(id===WDRAIN){if(!castDrain(S,L)){if(survival())P.mana+=S.cost;P.castCd=0}return}if(id===WVINE){if(!castVine(S,L)){if(survival())P.mana+=S.cost;P.castCd=0}return}if(id===WPOLY){if(!castPoly(S,L)){if(survival())P.mana+=S.cost;P.castCd=0}return}
  if(id===WSTORM){if(!castStorm(S)){if(survival())P.mana+=S.cost;P.castCd=0}return}
  if(id===WSTAR){castStarfall(S);achieve('starfall');return}
  if(id===WHEAL){P.hp=Math.min(20,P.hp+6+3*L);statsDirty=true;for(const m of mobs)if(m.owned&&!m.dead&&m.p.distanceTo(P.p)<8){m.hp=Math.min(m.D.hp,m.hp+6);glowBurst(m.p.x,m.p.y+.8,m.p.z,S.col,8,.8)}
    for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+.4+i*.5,P.p.z,S.col,10,1);snd('levelup')}}
function boltHit(b,mb){const S=b.S,p=b.g.position;glowBurst(p.x,p.y,p.z,S.col,14,2);glowBurst(p.x,p.y,p.z,S.col2,6,1.2);
  if(mb){mb.vapor=0;hurtMob(mb,elemBolt(b.kind,mb,S.dmg),P.p);if(b.kind===WFIRE)mb.fireT=Math.max(mb.fireT||0,4);if(b.kind===WFROST&&!mb.vapor)mb.frozenT=elemFrostT(mb);if(mb.hp<=0)achieve('mage_kill')}
  if(b.kind===WFROST){const cx=Math.floor(p.x),cy=Math.floor(p.y),cz=Math.floor(p.z);let n=0;
    batch(()=>{for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let y=-2;y<=1;y++)if(x*x+z*z<=5&&getBlock(cx+x,cy+y,cz+z)===WATER&&getBlock(cx+x,cy+y+1,cz+z)!==WATER){setBlock(cx+x,cy+y,cz+z,ICE);n++}});if(n)snd('break')}
  if(b.kind===WFIRE){snd('boom')}
  if(b.kind===WSTAR){snd('boom');starImpact(p,S.dmg)}
  scene.remove(b.g);b.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
function tickMagic(dt){if(!SPELLS[WFIRE])initMagic();tickMana(dt);tickSpirits(dt);tickWard(dt);tickSpikes(dt);
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i],p=b.g.position;b.life-=dt;let hit=false,mb=null;const st=4;
    for(let k=0;k<st&&!hit;k++){p.addScaledVector(b.v,dt/st);const bl=getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));
      if(SOLID[bl]||(b.kind===WFROST&&bl===WATER)){hit=true;break}
      if(b.kind===WSTAR)continue;for(const m of mobs){if(m.dead||m.tame||m.owned)continue;const dy=p.y-(m.p.y+m.D.h/2);if(Math.abs(dy)<m.D.h/2+.3&&Math.hypot(p.x-m.p.x,p.z-m.p.z)<m.D.w/2+.35){hit=true;mb=m;break}}}
    if(b.kind===WARCH||b.kind===WSPIRIT){let best=null,bd=18;for(const m of mobs)if(!m.dead&&(m.D.hostile||m.angry)&&!m.tame&&!m.owned){const q=m.p.distanceTo(p);if(q<bd){bd=q;best=m}}if(best){const want=new THREE.Vector3(best.p.x,best.p.y+best.D.h/2,best.p.z).sub(p).normalize().multiplyScalar(b.S.speed);b.v.lerp(want,Math.min(1,dt*4))}}
    b.g.rotation.x+=dt*8;b.g.rotation.y+=dt*6;if(Math.random()<dt*40)glowBurst(p.x,p.y,p.z,Math.random()<.5?b.S.col:b.S.col2,1,.3);
    if(hit||b.life<=0){boltHit(b,mb);bolts.splice(i,1)}}
  for(const m of mobs)if(m.rootT>0){m.rootT-=dt;m.v.x=0;m.v.z=0;if(Math.random()<dt*5)glowBurst(m.p.x+(Math.random()-.5)*.6,m.p.y+.2,m.p.z+(Math.random()-.5)*.6,0x60d050,1,.25)}
  for(const m of mobs)if(m.frozenT>0){m.frozenT-=dt;m.v.x*=.2;m.v.z*=.2;if(Math.random()<dt*6)glowBurst(m.p.x,m.p.y+m.D.h*.6,m.p.z,0xc0ecff,1,.3)}}
