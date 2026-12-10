'use strict';
/* 命名牌：幫生物取名字。有名字的生物頭上會顯示名字，不會消失，也會跟著存檔 */
let curNameMob=null,pendingNames=null;
function openNameTag(mb){curNameMob=mb;$('#nametext').value=mb.label||'';setUI('name');setTimeout(()=>$('#nametext').focus(),30)}
function closeNameTag(ok){const mb=curNameMob,n=$('#nametext').value.trim().slice(0,16);curNameMob=null;setUI(null);
  if(!ok||!mb||mb.dead||!n)return;setMobName(mb,n);useSelected(1);refreshHUD();snd('pop');achieve('nametag');dirtySave=true;toast(`${mb.D.name}現在叫做「${n}」`)}
function setMobName(mb,n){mb.label=n;if(mb.R.nameS){mb.R.root.remove(mb.R.nameS);mb.R.nameS.material.map.dispose()}
  const s=wpLabel(n,'#ffffff');s.material.depthTest=true;s.scale.set(2.6,.49,1);s.position.y=mb.D.h+.45;s.renderOrder=5;mb.R.root.add(s);mb.R.nameS=s}
function nameSave(){return mobs.filter(m=>m.label&&!m.dead).map(m=>[m.type,+m.p.x.toFixed(2),+m.p.y.toFixed(2),+m.p.z.toFixed(2),m.label,m.tame||m.owned?1:0])}
// 讀檔後等生物都生出來，再把名字掛回去
function tickNames(){if(!pendingNames||!ready)return;const L=pendingNames;pendingNames=null;
  for(const[t,x,y,z,n,own]of L){let mb=null;
    if(own){let bd=9;for(const m of mobs)if(m.type===t&&!m.label){const d=(m.p.x-x)**2+(m.p.z-z)**2;if(d<bd){bd=d;mb=m}}}
    else if(MOBDEF[t])mb=spawnMob(t,x,y,z);if(mb)setMobName(mb,n)}}
$('#namedone').onclick=()=>closeNameTag(true);
$('#nametext').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();closeNameTag(true)}else if(e.key==='Escape'){e.preventDefault();closeNameTag(false)}});
