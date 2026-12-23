'use strict';
/* 天賦：拿到的所有經驗值會另外累積在 ST.txp（附魔花掉等級不會扣），到一定數量就得到一個天賦點。
   十二種天賦分採集、戰鬥、探險三系，每種最多三級，記在 ST.tal={代號:級數}；可以隨時免費重新分配 */
const TALENT=[['採集',[['dig','快手','挖掘快 10%'],['ore','慧眼','礦石多掉的機會 +8%'],['crop','綠手指','收成多一份的機會 +15%'],['care','惜物','工具不磨損的機會 +12%']]],
  ['戰鬥',[['might','力道','近戰傷害 +7%'],['aim','神射','弓箭傷害 +9%'],['tough','韌性','受到的傷害 -5%'],['mend','復原','沒受傷時自己回血更快']]],
  ['探險',[['step','健步','移動快 4%'],['belly','鐵胃','少餓 12%'],['lung','長氣','憋氣久 25%'],['mana','聚靈','法力上限 +2']]]];
const TALMAX=3,TALALL=TALENT.flatMap(t=>t[1].map(q=>q[0])),talNeed=n=>25*n+3*n*(n-1);
const tal=k=>survival()&&ST.tal&&ST.tal[k]||0;
const talSpent=()=>Object.values(ST.tal||{}).reduce((a,b)=>a+b,0);
function talPoints(){let n=0;while(n<TALALL.length*TALMAX&&(ST.txp||0)>=talNeed(n+1))n++;return n}
/* 舊世界第一次用到時，依目前等級補上累積經驗 */
function talSync(){if(ST.txp)return;let s=P.xp||0;for(let l=0;l<P.lvl;l++)s+=xpNeed(l);ST.txp=s}
function talAdd(k){if(!TALALL.includes(k)||!survival())return false;const T=ST.tal||(ST.tal={});if(talSpent()>=talPoints()||(T[k]||0)>=TALMAX)return false;T[k]=(T[k]||0)+1;dirtySave=true;snd('level');buzz(15);achieve('tal1');if(T[k]===TALMAX)achieve('tal3');if(talSpent()>=18)achieve('tal18');renderTalent();return true}
function talReset(){ST.tal={};dirtySave=true;snd('pop');P.mana=Math.min(P.mana||0,maxMana());renderTalent()}
function renderTalent(){talSync();const n=talPoints(),free=n-talSpent(),next=n<TALALL.length*TALMAX?talNeed(n+1)-(ST.txp||0):0;
  $('#taln').textContent=survival()?(free>0?'還有 '+free+' 點可以用':next>0?'再 '+Math.ceil(next)+' 經驗得到下一點':'點數全滿'):'創造模式沒有作用';
  $('#talent').innerHTML=TALENT.map(([b,L])=>`<section><h3>${b}</h3>${L.map(([k,nm,t])=>{const r=ST.tal&&ST.tal[k]||0,can=free>0&&r<TALMAX&&survival();return`<button type="button" class="tal${r?' has':''}${can?' can':''}" data-tal="${k}"${can?'':' aria-disabled="true"'}><b>${nm}</b><i>${'<u class="on"></u>'.repeat(r)}${'<u></u>'.repeat(TALMAX-r)}</i><small>${/\d/.test(t)?'每級':''}${t}</small></button>`}).join('')}</section>`).join('');
  $('#talreset').hidden=!talSpent()}
let talRegen=0;
function tickTalent(dt){const m=tal('mend');if(!m||dead||P.hp>=20||P.food<6){talRegen=0;return}if(P.hurtT>0)talRegen=-6;talRegen+=dt;const w=[0,9,6,4][m];if(talRegen>=w){talRegen=0;P.hp=Math.min(20,P.hp+1);statsDirty=true}}
{const ax=addXP;addXP=function(n){if(survival()&&n>0){talSync();const a=talPoints();ST.txp=(ST.txp||0)+n;const b=talPoints();if(b>a){toast('得到天賦點！在選單的統計頁使用',true);snd('level')}}ax(n)};
  const mm=maxMana;maxMana=function(){return mm()+tal('mana')*2};
  const wt=wearTool;wearTool=function(){if(tal('care')&&Math.random()<tal('care')*.12)return;wt()};
  const bt=breakTime;breakTime=function(b){return bt(b)/(1+.1*tal('dig'))};
  const d0=damage;damage=function(n,why){if(n<900&&n>1&&tal('tough')){const q=n*(1-.05*tal('tough'));n=Math.floor(q)+(Math.random()<q%1?1:0)}return d0(n,why)};
  const h0=hurtMob;hurtMob=function(mb,n,from,...r){if(from&&n<900){if(from===P.p)n*=1+.07*tal('might');else if(from.arrow)n*=1+.09*tal('aim')}return h0(mb,n,from,...r)}}
$('#talent').addEventListener('click',e=>{const b=e.target.closest('[data-tal]');if(b&&!talAdd(b.dataset.tal))toast(!survival()?'創造模式不能使用天賦':(ST.tal&&ST.tal[b.dataset.tal]||0)>=TALMAX?'已經滿級了':'沒有天賦點了')});
$('#talreset').addEventListener('click',talReset);
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='menu')renderTalent();return su(u,...r)}});
