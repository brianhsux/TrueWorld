'use strict';
/* 龍的照顧與騎乘：按 G（手機長按蹲下鈕）打開龍的面板，可以餵肉、取名、換顏色、叫牠休息；成年龍可以騎。
   騎乘時往看的方向飛，按住攻擊會噴火；飛和噴火都用體力，體力用完會慢慢落地，不騎的時候會恢復。
   資料加在 ST.drake：st 體力、c 外觀編號、n 名字、fed 下次能長經驗的時間 */
const DRGC=[['紫鱗',0x7a4ad0,0x8a5ae0,0x5a3aa0,0x60e0d0],['赤焰',0xc03a2c,0xd8503a,0x7c1f1a,0xffb040],['金鱗',0xd8a020,0xf0bc3c,0x94681a,0xfff0a0],['蒼藍',0x2f62c8,0x4a80e4,0x1c3c88,0x9ae8ff],['翠綠',0x3c8a3a,0x54a84e,0x205a28,0xd8f070],['墨黑',0x2c2c36,0x3c3c4a,0x16161e,0xe04848],['虛空',0x1c1030,0x2c1a4a,0x0e0818,0xff50e0]],DRGB=[0x7a4ad0,0x8a5ae0,0x5a3aa0,0x60e0d0];
let drgShot=0,drgOff=.35,drgHud=null,drgKey='';
const drgMax=()=>drk().c===6?140:100,drgSt=()=>drk().st==null?drk().st=drgMax():Math.min(drk().st,drgMax()),drgName=()=>drk().n||DRK[drk().lv].name;
/* 每種顏色只換四個主色，肚子和眼睛不變 */
function drgPaint(){if(!drake)return;const C=DRGC[drk().c|0];drake.g.traverse(o=>{if(!o.material)return;const u=o.userData;if(u.k==null)u.k=DRGB.indexOf(o.material.color.getHex());if(u.k>=0)o.material.color.setHex(C[u.k+1])})}
{const s=spawnDrake;spawnDrake=function(){const had=drake;s();if(!had)drgPaint()}}
function drgGrow(n){const D=drk(),L=DRK[D.lv];if(!L.need)return;D.xp+=n;dirtySave=true;if(D.xp<L.need)return;D.lv++;D.xp=0;if(drake){const p=drake.g.position;drake.g.scale.setScalar(DRK[D.lv].sc);for(let i=0;i<3;i++)glowBurst(p.x,p.y+i*.3,p.z,0xfff060,10,1.5)}snd('levelup');toast('🐉 '+drgName()+'長大了，成為'+DRK[D.lv].name+'！',true);if(D.lv===2)achieve('drake2')}
const drgFood=()=>{const s=inv.find(s=>s&&IT[s.id]&&IT[s.id].art==='meat'&&s.id!==ROTTEN);return s?s.id:0};
function drgFeed(){const D=drk(),id=drgFood();if(!id){toast('背包裡沒有肉');return}const grow=DRK[D.lv].need&&!((D.fed||0)>ST.play);if(!grow&&drgSt()>=drgMax()){toast(drgName()+'吃飽了');return}
  takeItem(id,1);D.st=Math.min(drgMax(),drgSt()+30);if(grow){D.fed=ST.play+20;drgGrow(5)}dirtySave=true;snd('eat');achieve('drgfeed')}
/* 騎上去：要成年、有體力，頭上要有空間 */
function drgWhy(){const D=drk();return D.lv<2?'長到成年就能騎':drgSt()<15?'太累了，讓牠休息一下或餵肉':inTower()?'塔裡飛不起來':P.riding?'先從坐騎下來':P.water?'要先離開水裡':P.broom?'先收起掃帚':''}
function drgMount(){const w=drgWhy();if(w){toast(w);return}if(!drk().out)drk().out=1;spawnDrake();P.drg=true;P.fly=true;P.gliding=false;P.v.y=5;snd('glide');drake.g.scale.setScalar(1.6);drgOff=.35;achieve('drgride');toast(drgName()+'載著你起飛了');if(!ST.drgHint){ST.drgHint=1;toast(touchMode?'往前推就往看的方向飛，按住攻擊鈕噴火，點蹲下鈕下來':'往看的方向飛，按住左鍵噴火，按 G 下來',true)}}
function drgDismount(soft){if(!P.drg)return;P.drg=false;if(!P.broom)P.fly=false;P.fallY=P.p.y;if(soft||!P.ground)P.fx.slowfall=Math.max(P.fx.slowfall||0,8);if(drake){drake.g.rotation.set(0,drake.g.rotation.y,0,'XYZ');drake.g.scale.setScalar(DRK[drk()?drk().lv:0].sc)}snd('place')}
function drgFire(){const D=drk();if(drgShot>0||drgSt()<2)return;drgShot=.4;D.st-=1.5;const d=drake,hp=new THREE.Vector3(0,.45,1.5).applyEuler(d.g.rotation).multiplyScalar(1.6).add(d.g.position),dir=camera.getWorldDirection(new THREE.Vector3()),r=ray(30),to=new THREE.Vector3(P.p.x,P.p.y+1.62,P.p.z).addScaledVector(dir,r?Math.max(5,r.t):30),v=to.sub(hp).normalize().multiplyScalar(24);
  const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),new THREE.MeshBasicMaterial({color:0xffffa0})),new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshBasicMaterial({color:D.c===6?0xe040ff:0xff7020,transparent:true,opacity:.55})));
  g.position.copy(hp);scene.add(g);bolts.push({g,kind:WSPIRIT,v,life:2.2,S:Object.assign({},SPELLS[WSPIRIT],{col:D.c===6?0xe040ff:0xff7020,dmg:D.c===6?12:10,speed:24})});snd('fire')}
{const m=tickMining;tickMining=function(dt){if(!P.drg)return m(dt);stopMining();if(breaking&&!ui&&!dead)drgFire()}}
{const t=tickDrake;tickDrake=function(dt){const D=drk();drgShot-=dt;
    if(P.drg&&(!D||!D.out||dead||P.riding||P.broom||!P.fly||P.water||inTower()))drgDismount(true);
    if(!P.drg){if(D&&D.st!=null&&D.st<drgMax())D.st=Math.min(drgMax(),D.st+dt*(D.out?1.2:2));drgBar();return t(dt)}
    if(!drake)spawnDrake();const sp=Math.hypot(P.v.x,P.v.y,P.v.z),d=drake;D.st=drgSt()-dt*(P.ground?0:sp>19?1.5:.7);if(D.st<=0){D.st=0;toast(drgName()+'累了，慢慢降落');drgDismount(true);return}
    P.fallY=null;d.t+=dt;drgOff+=((P.ground?.85:.35)-drgOff)*Math.min(1,dt*6);const g=d.g;g.position.set(P.p.x,P.p.y+drgOff-(camOn()||P.ground?0:.55),P.p.z);g.rotation.set(-P.pitch*.45*Math.min(1,sp/8),P.yaw+Math.PI,0,'YXZ');
    const fl=Math.sin(d.t*(P.v.y>1?11:sp>14?5:7))*(P.v.y<-4?.15:.55);d.wl.rotation.z=fl;d.wr.rotation.z=-fl;d.tail.rotation.y=Math.sin(d.t*2.3)*.25;d.head.rotation.x=P.pitch*-.2;if(sp>18&&Math.random()<dt*14)glowBurst(P.p.x+Math.sin(P.yaw)*2,P.p.y+.6,P.p.z+Math.cos(P.yaw)*2,DRGC[D.c|0][4],1,.4);
    if(P.p.y>90)achieve('drghigh');drgBar()}}
{const b=toggleBroom;toggleBroom=function(){if(P.drg){toast('先從龍身上下來');return}return b()}}
/* 騎乘時畫面左上顯示體力 */
function drgBar(){if(!P.drg||ui!==null){if(drgHud)drgHud.hidden=true;return}if(!drgHud){drgHud=document.createElement('div');drgHud.id='drgbar';hudCards().prepend(drgHud)}drgHud.hidden=false;const p=Math.round(drgSt()/drgMax()*100),k=drgName()+p;if(k===drgKey)return;drgKey=k;drgHud.innerHTML='<b></b><i><u style="width:'+p+'%"></u></i>';drgHud.firstChild.textContent=drgName();drgHud.classList.toggle('low',p<25)}
function drgOpen(){if(!drk())return;if(P.drg){drgDismount();return}setUI('drg')}
function drgLook(i){const D=drk(),id=i===6?DEGG:DYE+i-1;if((D.c|0)===i)return;if(i&&countItem(id)<1&&survival()){toast('需要一個'+iname(id));return}if(i&&survival())takeItem(id,1);D.c=i;D.st=Math.min(drgSt(),drgMax());dirtySave=true;drgPaint();snd('place');achieve('drglook')}
function renderDrg(){const D=drk();if(!D)return;const L=DRK[D.lv],w=drgWhy(),f=drgFood(),el=$('#drgname');if(document.activeElement!==el)el.value=D.n||'';
  $('#drglist').innerHTML=vlDish(MDEGG,L.name,w||'往看的方向飛，按住攻擊噴火',`<button type="button" data-dg="ride"${w?' disabled':''}>騎</button>`,!w,`<div class="drgm"><span>體力</span><i><u style="width:${drgSt()/drgMax()*100}%"></u></i></div>`+(L.need?`<div class="drgm xp"><span>成長</span><i><u style="width:${D.xp/L.need*100}%"></u></i></div>`:''))+
    vlDish(f||PORK,'餵肉',(L.need?'長得更快，也會':'')+'恢復 30 點體力',`<button type="button" data-dg="feed"${f?'':' disabled'}>餵</button>`,!!f)+
    vlDish(BED,D.out?'去休息':'叫回來',D.out?'收起來，體力恢復得比較快':'回到你身邊，一起打怪物',`<button type="button" data-dg="rest">${D.out?'休息':'叫牠'}</button>`,true);
  $('#drgcol').innerHTML=DRGC.map((c,i)=>{const id=i===6?DEGG:DYE+i-1,ok=!i||!survival()||countItem(id)>0;return`<button type="button" data-dc="${i}" aria-pressed="${(D.c|0)===i}" class="${ok||(D.c|0)===i?'':'no'}" style="--a:#${c[1].toString(16).padStart(6,'0')};--b:#${c[4].toString(16).padStart(6,'0')}"><i></i>${c[0]}<small>${i?iname(id):'原本的樣子'}</small></button>`}).join('')}
{const box=document.createElement('div');box.id='drgbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>我的龍</h2><button id="drgclose" type="button" aria-label="關閉">✕</button></div><div class="drgwrap"><input id="drgname" type="text" maxlength="8" placeholder="幫牠取個名字" aria-label="龍的名字" autocomplete="off"><div id="drglist"></div><div id="drgcol"></div></div></div>';$('#letterbox').after(box);$('#drgclose').addEventListener('click',()=>setUI(null,true));
  $('#drgname').addEventListener('input',e=>{if(drk()){drk().n=e.target.value.trim();dirtySave=true}});$('#drgname').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const c=e.target.closest('[data-dc]'),b=e.target.closest('[data-dg]');if(c)drgLook(+c.dataset.dc);else if(!b||b.disabled)return;else if(b.dataset.dg==='ride'){setUI(null,true);drgMount();return}else if(b.dataset.dg==='feed')drgFeed();else drkToggle();renderDrg();refreshHUD()});
  $('#bsneak').addEventListener('pointerdown',e=>{if(!P.drg)return;e.preventDefault();e.stopImmediatePropagation();drgDismount()},true);
  addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||ui!==null||!started||dead||sneaking()&&!P.drg)return;drgOpen()});
  $('#pets').addEventListener('click',e=>{if(e.target.closest('[data-drg]'))setUI('drg')});
  const rp=renderPets;renderPets=function(){rp();const D=drk();if(!D||!started)return;const d=document.createElement('div');d.className='ok';d.innerHTML=`<b></b> <small>${DRK[D.lv].name}・體力 ${Math.round(drgSt())}/${drgMax()}${D.out?'':'・休息中'}</small><button type="button" class="btn2" data-drg>照顧與騎乘</button>`;d.firstChild.textContent=D.n||'你的龍';const p=$('#pets');if(!p.querySelector('.ok'))p.innerHTML='';p.prepend(d)};
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='drg'){if(!drk())return;renderDrg()}return su(u,...r)}})}
