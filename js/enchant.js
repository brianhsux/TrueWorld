'use strict';
/* 經驗值與附魔 */
const xpNeed=l=>l<15?7+2*l:l<30?37+5*(l-15):112+9*(l-30);
function addXP(n){if(!survival()||n<=0)return;P.xp+=n;let up=false;while(P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);P.lvl++;up=true}
  if(up){snd('level');if(P.lvl%5===0)toast('等級提升到 '+P.lvl+'！',true)}else snd('xp');drawXP();dirtySave=true}
function drawXP(){const on=survival();$('#xp').hidden=!on;if(!on)return;$('#xpfill').style.width=(P.xp/xpNeed(P.lvl)*100).toFixed(1)+'%';$('#xplvl').textContent=P.lvl||'';$('#xp').classList.toggle('lv',P.lvl>0)}

/* 經驗球：會被玩家吸過去 */
const orbs=[];
const orbTex=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),g=x.createRadialGradient(8,8,1,8,8,7);
  g.addColorStop(0,'#fbffb0');g.addColorStop(.5,'#9cf03c');g.addColorStop(1,'rgba(60,160,20,0)');x.fillStyle=g;x.fillRect(0,0,16,16);
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;return t})();
const orbMat=new THREE.SpriteMaterial({map:orbTex,transparent:true,depthWrite:false});
function spawnXP(x,y,z,n){if(!survival())return;n=Math.round(n);while(n>0){const k=Math.min(n,n>12?6:3);n-=k;
  const m=new THREE.Sprite(orbMat);const s=.18+k*.03;m.scale.set(s,s,s);scene.add(m);
  orbs.push({p:new THREE.Vector3(x,y,z),v:new THREE.Vector3((Math.random()-.5)*3,3+Math.random()*2,(Math.random()-.5)*3),n:k,age:0,m});if(orbs.length>80){const o=orbs.shift();scene.remove(o.m)}}}
function tickOrbs(dt){
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i];o.age+=dt;if(o.age>300){scene.remove(o.m);orbs.splice(i,1);continue}
    const tx=P.p.x-o.p.x,ty=P.p.y+.8-o.p.y,tz=P.p.z-o.p.z,d=Math.hypot(tx,ty,tz);
    if(!dead&&o.age>.4&&d<1){addXP(o.n);scene.remove(o.m);orbs.splice(i,1);continue}
    if(!dead&&o.age>.4&&d<7){const k=dt*18/Math.max(d,.5);o.v.x+=tx*k;o.v.y+=ty*k;o.v.z+=tz*k;o.v.multiplyScalar(1-dt*2)}
    else{o.v.y-=12*dt;o.v.x*=1-dt*2;o.v.z*=1-dt*2}
    const n=o.p.clone().addScaledVector(o.v,dt);if(SOLID[getBlock(Math.floor(n.x),Math.floor(n.y-.1),Math.floor(n.z))]){o.v.y=Math.max(0,o.v.y);o.v.x*=.5;o.v.z*=.5;n.y=o.p.y}
    o.p.copy(n);o.m.position.set(o.p.x,o.p.y+Math.sin(o.age*5)*.05,o.p.z)}}
function clearOrbs(){for(const o of orbs)scene.remove(o.m);orbs.length=0}

/* ---------- 附魔 ---------- */
const ENCH={
  eff:{name:'效率',max:4,ok:k=>k==='pick'||k==='axe'||k==='shovel'||k==='hoe'},
  sharp:{name:'鋒利',max:4,ok:k=>k==='sword'||k==='axe'},
  fire:{name:'火焰',max:2,ok:k=>k==='sword'},
  unb:{name:'耐久',max:3,ok:k=>true},
  prot:{name:'保護',max:4,ok:k=>k==='armor'},
  power:{name:'力量',max:4,ok:k=>k==='bow'},
  lure:{name:'誘餌',max:3,ok:k=>k==='rod'},
  luck:{name:'幸運',max:3,ok:k=>k==='pick'||k==='rod'},
  arcane:{name:'奧術強化',max:3,ok:k=>false}};
const ROMAN=['','I','II','III','IV','V'];
const enchOf=(s,k)=>s&&s.e&&s.e[k]||0;
const enchText=s=>s&&s.e?Object.entries(s.e).map(([k,l])=>ENCH[k]?ENCH[k].name+' '+ROMAN[l]:'').join('、'):'';
function enchKind(id){const it=IT[id];if(!it||!it.dur)return null;if(it.armor)return'armor';if(it.tool)return it.tool.type;return it.art==='bow'||it.art==='xbow'?'bow':it.art==='rod'?'rod':null}
/* 耐久附魔：有機率不扣耐久 */
const unbSave=s=>{const l=enchOf(s,'unb');return l>0&&Math.random()<l/(l+1)};
let enchSlot=null,enchSeed=Math.random()*1e9|0,curEnch=false;
/* 書架：附魔台周圍兩格內（中間要空著）的書架越多，能附魔的等級越高，最多 15 個 */
let enchPos=null;
function shelfCount(){if(!enchPos)return 15;const[x,y,z]=enchPos;let n=0;for(let dy=0;dy<=1;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==2)continue;if(getBlock(x+dx,y+dy,z+dz)===BOOKSH&&getBlock(x+Math.sign(dx),y+dy,z+Math.sign(dz))===AIR)n++}return Math.min(15,n)}
function enchOptions(){
  const s=enchSlot;if(!s)return[];const kind=enchKind(s.id);if(!kind)return[];
  const ar=IT[s.id].armor,keys=Object.keys(ENCH).filter(k=>ENCH[k].ok(kind,ar?ar.slot:-1));
  return[0,1,2].map(i=>{const r=rng(Math.imul(enchSeed^(i+1)*0x9E3779B1,0x85EBCA6B)+s.id*40503);r();r();const sf=(8+shelfCount()*20/15)/28,req=Math.max(i+1,Math.round((i===0?1+(r()*4|0):i===1?6+(r()*8|0):15+(r()*14|0))*sf));
    const k=keys[r()*keys.length|0],E=ENCH[k],lv=clamp(Math.round(E.max*req/28+.3),1,E.max);return{k,lv,req,cost:i+1}})}
function renderEnch(){
  const box=$('#enchbox');box.hidden=!curEnch;if(!curEnch)return;
  {const n=shelfCount(),el=$('#shelfn');if(el)el.textContent=n?'周圍有 '+n+' 個書架':'附魔台周圍放書架可以提高附魔等級';if(n>=15)achieve('shelves')}
  cellEn.innerHTML=stackHTML(enchSlot,40);const ops=enchOptions(),can=o=>!survival()||P.lvl>=o.req;
  $('#enops').innerHTML=enchSlot&&!ops.length?'<p class="ennote">這件東西不能附魔</p>':!enchSlot?'<p class="ennote">放入工具、武器、盔甲、弓或釣竿</p>':
    ops.map((o,i)=>`<div class="enop${can(o)?'':' no'}" data-i="${i}"><b>${ENCH[o.k].name} ${ROMAN[o.lv]}</b><small>${ENCH[o.k].desc}・需要 ${o.req} 級</small><span>${o.cost}</span></div>`).join('')}
function doEnchant(i){
  const o=enchOptions()[i];if(!o||!enchSlot)return;
  if(survival()&&P.lvl<o.req){toast('等級不夠：需要 '+o.req+' 級');return}
  if(survival()){P.lvl-=o.cost;P.xp=0;drawXP()}
  enchSlot.e=Object.assign({},enchSlot.e||{},{[o.k]:Math.max(enchOf(enchSlot,o.k),o.lv)});
  if(ENCH[o.k].not&&enchSlot.e[ENCH[o.k].not]){delete enchSlot.e[ENCH[o.k].not];toast(ENCH[o.k].name+'蓋掉了'+ENCH[ENCH[o.k].not].name)}
  enchSeed=Math.random()*1e9|0;snd('level');burst(P.p.x-.5,P.p.y+1,P.p.z-.5,DIAORE,12,1.5);achieve('enchant');renderInv()}
