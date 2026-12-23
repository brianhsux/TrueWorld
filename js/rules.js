'use strict';
/* 世界規則：每個世界各自的設定，存在 ST.rl={代號:1}，選單「設定 → 世界」可以隨時開關。
   一命模式（ST.hc=1）只能在建立世界時選：不能和平、不能切創造，死了就結束（ST.hcEnd=[天,死因]），之後只能用創造模式逛 */
const RULES=[['keep','死亡不掉東西','背包、盔甲和經驗都留著'],['safeb','爆炸不破壞方塊','苦力怕和炸藥只會傷人'],['food','不會餓','飽食度不會下降'],['nonight','沒有黑夜','天一黑就直接天亮，天數照算'],['dry','永遠晴天','不下雨、不打雷']];
let hcNext=0;const rule=k=>!!(ST.rl&&ST.rl[k]);
function setRule(k,on){if(ST.hc&&k==='keep')return false;ST.rl={...(ST.rl||{}),[k]:on?1:0};dirtySave=true;return true}
{const t=survivalTick;survivalTick=function(dt){if(rule('food'))P.exh=0;t(dt)};
  const w=tickWeather;tickWeather=function(dt){if(rule('dry')&&weather){setWeather(0);weatherT=600}w(dt)};
  // 太陽下山就跳到日出前一刻，讓天數自然加一
  const s=sky;sky=function(dt,a,b){if(rule('nonight')&&!fast&&time>.5&&time<.985)time=.985;s(dt,a,b)};
  // 爆炸：把方塊全部當成炸不壞的，傷害和擊退照舊；炸藥之間還是會連鎖
  const e=explode;explode=function(x,y,z,r){if(!rule('safeb'))return e(x,y,z,r);const h=BLAST_SAFE.has;BLAST_SAFE.has=b=>b!==TNT;try{return e(x,y,z,r)}finally{BLAST_SAFE.has=h}};
  const d=die;die=function(why){const r=d(why);if(ST.hc&&!ST.hcEnd&&dead){ST.hcEnd=[(ST.days||0)+1,why||'倒下了'];dirtySave=true;save();hcScreen()}return r};
  const rs=respawn;respawn=function(){if(ST.hcEnd){mode='creative';syncModeButtons();statsKey=''}rs()};
  const sd=setDiff;setDiff=function(v){if(ST.hc&&!ST.hcEnd&&v<2){sd(2);toast('一命模式至少是普通難度')}else sd(v)};
  const f=tickFurn;let hT=0;tickFurn=function(dt){f(dt);if(!ST.hc||ST.hcEnd||!survival()||(hT-=dt)>0)return;hT=2;const n=(ST.days||0)+1;if(n>=10)achieve('hc10');if(n>=30)achieve('hc30');if(achieved.has('dragon'))achieve('hcdragon')}}
function hcScreen(){const n=ST.hcEnd;$('#death h1').textContent=n?'旅程結束':'你死了';$('#respawn').textContent=n?'用創造模式逛逛':'重生';if(n)$('#deathwhy').textContent=`你${n[1]}。\n這個一命世界走到第 ${n[0]} 天。\n想再挑戰，就到「我的世界」建立一個新的。`}
function rulesDraw(){const b=$('#rulebox');if(!b)return;for(const i of b.querySelectorAll('input')){i.checked=rule(i.dataset.rl);i.disabled=!!ST.hc&&i.dataset.rl==='keep'}b.querySelector('p').textContent=ST.hc?ST.hcEnd?`一命模式已經結束，走到第 ${ST.hcEnd[0]} 天。`:'一命模式：死了就結束，不能切換成創造。':'只影響這個世界，隨時可以改。';document.body.classList.toggle('hc',!!ST.hc&&!ST.hcEnd)}
/* 換模式：一命世界活著不能進創造，結束後不能回生存 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.mode');if(!b||!ST.hc)return;const no=ST.hcEnd?b.dataset.mode==='survival':b.dataset.mode==='creative';if(!no)return;e.stopImmediatePropagation();e.preventDefault();msg(ST.hcEnd?'這個一命世界已經結束，只能用創造模式逛。':'一命模式不能切換成創造。')},true);
addEventListener('load',()=>{
  const b=document.createElement('div');b.id='rulebox';b.innerHTML='<b>世界規則</b><p class="hint"></p>'+RULES.map(([k,n,d])=>`<label class="chk"><span>${n}<small>${d}</small></span><input type="checkbox" data-rl="${k}"></label>`).join('');
  const df=[...$('#menu .set').children].find(c=>c.contains($('#diff')))||$('#diff').parentElement;df.after(b);b.addEventListener('change',e=>{const k=e.target.dataset.rl;if(k){setRule(k,e.target.checked);snd('pop');rulesDraw()}});
  const h=document.createElement('label');h.id='hcrow';h.className='chk';h.innerHTML='<span>一命模式<small>死了這個世界就結束，也不能切換成創造</small></span><input type="checkbox" id="hcchk">';$('#wtrow').after(h);$('#hcchk').addEventListener('change',e=>{hcNext=e.target.checked?1:0});
  const w=newWorld;newWorld=function(s){if(hcNext){mode='survival';if(diff<2)diff=2}w(s);$('#diff').value=String(diff);syncModeButtons();hcNext=0;$('#hcchk').checked=false;hcScreen();rulesDraw()};
  const u=setUI;setUI=function(n){if(n==='death')hcScreen();const r=u(n);if(n==='menu')rulesDraw();return r};rulesDraw();
  if(ST.hcEnd&&survival()){mode='creative';syncModeButtons();statsKey='';hcScreen()}});
