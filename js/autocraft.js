'use strict';
/* 自動合成機：選好一種配方，材料用漏斗送進來（或自己放），湊齊就每秒做一次，成品放進緊鄰的箱子；沒有箱子就丟在上面。
   材料放在 chests 的同一個位置，配方記在 ST.ac{位置:[成品,材料代號]}；用材料代號比對，配方清單的順序變了也認得 */
let acK=null,acQ='',acT=0,acFx=new Map();rcL[AUTOC]=[];
const acSig=rc=>[...needOf(rc)].sort((a,b)=>a[0]-b[0]).map(q=>q.join('*')).join('+');
const acList=()=>RECIPES.map((r,i)=>[r,i]).filter(q=>!q[0].up);
function acRecipe(k){const a=(ST.ac||0)[k];return a?RECIPES.find(r=>r.out===a[0]&&!r.up&&acSig(r)===a[1])||null:null}
function acSet(k,rc){(ST.ac||(ST.ac={}))[k]=[rc.out,acSig(rc)];dirtySave=true}
const acHave=(k,id)=>{const c=chests.get(k);return c?c.s.reduce((a,s)=>a+(qcUse(s,id)?s.n:0),0):0};
/* 漏斗能不能把這個東西送進來：只收配方要的，每種最多留八份，才不會被其中一種塞滿 */
function acTakes(k,s){const rc=acRecipe(k);if(!rc||!s)return false;const q=[...needOf(rc)].find(q=>asId(s.id,q[0])),n=q&&q[1];return!!n&&qcUse(s,s.id)&&acHave(k,q[0])<Math.min(n*8,maxStack(s.id)*3)}
/* 做一次；材料不夠或成品沒地方放就不動 */
function acMake(x,y,z){const k=MK(x,y,z),rc=acRecipe(k),c=chests.get(k);if(!rc||!c)return false;const need=[...needOf(rc)];if(need.some(([id,n])=>acHave(k,id)<n))return false;
  const ok=chestNear(x,y,z),o=ok&&getChest(ok);if(o){const mx=maxStack(rc.out),room=o.s.reduce((a,s)=>a+(!s?mx:s.id===rc.out&&s.d==null&&!s.e?Math.max(0,mx-s.n):0),0);if(room<rc.n)return false}
  for(const[id,n]of need){let q=n;for(let i=0;i<27&&q>0;i++){const s=c.s[i];if(!qcUse(s,id))continue;const u=Math.min(s.n,q);s.n-=u;q-=u;if(s.n<=0)c.s[i]=null}}
  const s=mkStack(rc.out,rc.n);if(o)putInto(o,s.id,s.n,s.d);else spawnItem(s.id,s.n,x+.5,y+1.2,z+.5,0,2,0,s.d);
  if(curChest&&(curChest===c||curChest===o))renderInv();ST.acN=(ST.acN||0)+1;dirtySave=true;achieve('autoc');if(ST.acN>=100)achieve('autoc100');return true}
function tickAutoc(dt){acT-=dt;if(acT>0||!ready)return;acT=1;for(const[x,y,z]of rcL[AUTOC])if(getBlock(x,y,z)===AUTOC&&acMake(x,y,z)){glowBurst(x+.5,y+1.1,z+.5,0xffd860,4,.7);if(Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)<9)snd('place')}if(ui==='ac')acHead()}
{const t=tickRanch;tickRanch=function(dt){t(dt);tickAutoc(dt)}}
function acBroken(k){if(ST.ac&&ST.ac[k]){delete ST.ac[k];dirtySave=true}}
function useAutoc(h){acK=MK(h.x,h.y,h.z);acQ='';$('#acq').value='';getChest(acK);rcScanNow();setUI('ac')}
function acHead(){const rc=acRecipe(acK),el=$('#achead');if(!rc){el.innerHTML='<p class="actip">在下面選一種要自動做的東西</p>';return}
  el.innerHTML=vlDish(rc.out,iname(rc.out)+(rc.n>1?' ×'+rc.n:''),'機器裡的材料',"<button type=\"button\" data-acbox>放材料</button>",true,`<div class="dneed">${[...needOf(rc)].map(([id,n])=>{const q=acHave(acK,id);return`<span class="${q>=n?'ok':''}"><img src="${iconURL(id,40)}" alt="">${iname(id)} ${q}/${n}</span>`}).join('')}</div>`)}
function renderAc(){acHead();const cur=acRecipe(acK),q=acQ.trim(),have=id=>acHave(acK,id)+qcPlain(id);
  $('#aclist').innerHTML=acList().filter(([r])=>!q||iname(r.out).includes(q)).map(([r,i])=>[r===cur?0:[...needOf(r)].every(([id,n])=>have(id)>=n)?1:2,r,i]).sort((a,b)=>a[0]-b[0]||a[2]-b[2]).map(([k,r,i])=>`<button type="button" data-ac="${i}" class="${k===2?'dim':''}" aria-pressed="${k===0}" aria-label="${iname(r.out)}"><img src="${iconURL(r.out,40)}" alt=""><span>${iname(r.out)}</span></button>`).join('')||'<p class="actip">找不到這個名字</p>'}
{const box=document.createElement('div');box.id='acbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>自動合成機</h2><button id="acclose" type="button" aria-label="關閉">✕</button></div><div id="achead"></div><input id="acq" type="search" placeholder="搜尋配方" aria-label="搜尋配方" autocomplete="off"><div id="aclist"></div></div>';$('#letterbox').after(box);
  $('#acclose').addEventListener('click',()=>setUI(null,true));$('#acq').addEventListener('input',e=>{acQ=e.target.value;renderAc()});
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}if(e.target.closest('[data-acbox]')){openInv(2,null,acK);$('#invtitle').textContent='合成機的材料';return}
    const b=e.target.closest('[data-ac]');if(!b)return;acSet(acK,RECIPES[+b.dataset.ac]);snd('craft');renderAc();$('#aclist').scrollTop=0});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='ac')renderAc();return su(u,...r)}})}
