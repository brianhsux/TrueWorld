'use strict';
/* 展示台：把各地找到的東西各捐一個，湊滿一組就永久得到一個小能力。捐過的記在 ST.mus {物品編號:1}，不能拿回 */
const MUSET=[
  ['mine','礦物','挖掘快 5%',[COALI,IINGOT,CINGOT,GINGOT,DIAMOND,EMERALD,SHARD]],
  ['hunt','獵人','打怪的傷害多 5%',[BONE,STRING,ROTTEN,SLIMEBALL,LEATHER,FEATHER]],
  ['farm','農家','吃東西多補 1 點飽足',[WHEATI,CARROT,POTATO,TOMATO,CORN,PUMPKIN,MELONS]],
  ['wild','花草','得到的經驗多一成',[FLOWER_R,FLOWER_Y,FLOWER_B,LILY,MUSH_R,MUSH_B,BERRY,BAMBOO]],
  ['sea','海洋','游泳快一成',[FISH,DKELP,INK,CLAW,SCUTE,PRISM]],
  ['dig','遺跡','可以搆到遠半格的地方',[SHERD,MOSSY,COBWEB,OBSIDIAN,NAMETAG,METEOR]],
  ['nether','異界','受傷時有兩成機會少受 1 點',[QUARTZ,GLOWDUST,SALTP,SOULS,BASALT,CORE]],
  ['magic','秘境','魔力上限加 2',[MANASHARD,MPETAL,STARD,GSHROOM,MLOG,GBERRY]],
  ['deep','深處','走路快 4%',[ESHARD,PEARL,VSHD,VFRI,VBLOOM,VBRICK]]];
let musC={},musN=-1;
/* 這一組湊滿了沒。展品數量沒變就用上次算好的結果 */
function mus(k){const M=ST.mus||0,n=M?M.n|0:0;if(n!==musN){musN=n;musC={};for(const s of MUSET)musC[s[0]]=!!M&&s[3].every(i=>M[i])}return survival()&&!!musC[k]}
function musGive(k){const S=MUSET.find(s=>s[0]===k),M=ST.mus||(ST.mus={n:0});let c=0;for(const i of S[3])if(!M[i]&&countItem(i)>0){takeItem(i,1);M[i]=1;M.n++;c++}if(!c)return;dirtySave=true;addXP(c*3);achieve('mus1');
  if(mus(k)){const l=addItem(EMERALD,6);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);snd('levelup');toast(S[1]+'展區完成！'+S[2],true);achieve('musset');if(MUSET.every(s=>mus(s[0])))achieve('musall')}else{snd('place');toast('捐出 '+c+' 件展品')}}
function useMuseum(){if(!survival()){toast('展示台要在生存模式才能使用');return}setUI('mus')}
function renderMus(){const M=ST.mus||{};let all=0,got=0;const R=MUSET.map(([k,n,t,L])=>{const g=L.filter(i=>M[i]).length,can=L.some(i=>!M[i]&&countItem(i)>0);all+=L.length;got+=g;return[g===L.length?2:can?0:1,
    vlDish(L[0],n+' '+g+'／'+L.length,(g===L.length?'已得到：':'湊滿得到：')+t,g===L.length?'':`<button type="button" data-mu="${k}"${can?'':' disabled'}>捐出</button>`,g===L.length||can,`<div class="dneed mus">${L.map(i=>`<span class="${M[i]?'ok':countItem(i)>0?'can':''}"><img src="${iconURL(i,40)}" alt="">${iname(i)}</span>`).join('')}</div>`)]});
  $('#musn').textContent=got+'／'+all;$('#muslist').innerHTML=R.sort((a,b)=>a[0]-b[0]).map(r=>r[1]).join('')}
{const box=document.createElement('div');box.id='musbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>展示台 <small id="musn"></small></h2><button id="musclose" type="button" aria-label="關閉">✕</button></div><div id="muslist"></div></div>';$('#letterbox').after(box);$('#musclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('[data-mu]');if(!b||b.disabled)return;musGive(b.dataset.mu);renderMus();refreshHUD()});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='mus')renderMus();return su(u,...r)}});
  const hm=hurtMob;hurtMob=function(mb,n,from,...r){return hm(mb,from&&(from===P.p||from.arrow)&&mus('hunt')?n*1.05:n,from,...r)};
  const bt=breakTime;breakTime=function(b){return bt(b)/(mus('mine')?1.05:1)};const ax=addXP;addXP=function(n){return ax(n>0&&mus('wild')?n*1.1:n)};
  const mm=maxMana;maxMana=function(){return mm()+(mus('magic')?2:0)};const rc=reach;reach=function(){return rc()+(mus('dig')?.5:0)};const ah=armorHit;armorHit=function(n){const v=ah(n);return v>1&&mus('nether')&&Math.random()<.2?v-1:v}}
