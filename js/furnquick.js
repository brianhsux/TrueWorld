'use strict';
/* 手機熔爐：把背包裡能燒的東西和燃料列成按鈕，點一下整組放進去；成品點一下直接收進背包（收成品在 touchinv.js） */
/* 把背包裡所有的 id 放進熔爐第 to 格（0 材料、1 燃料），回傳放進去的數量。那一格有別的東西就先收回背包，收不回去就不動 */
function fqPut(id,to){if(!curFurn||!(to?FUEL[id]:SMELT[id]))return 0;let d=curFurn.s[to];
  if(d&&(d.id!==id||d.d!=null)){const l=addItem(d.id,d.n,d.d,d.e);if(l>0){d.n=l;renderInv();return 0}d=curFurn.s[to]=null}
  const mx=maxStack(id);let put=0;for(let i=35;i>=0;i--){const s=inv[i];if(!s||s.id!==id||s.d!=null||s.e)continue;const have=curFurn.s[to]?curFurn.s[to].n:0,t=Math.min(mx-have,s.n);if(t<=0)break;
    if(curFurn.s[to])curFurn.s[to].n+=t;else curFurn.s[to]={id,n:t};s.n-=t;put+=t;if(s.n<=0)inv[i]=null}
  if(put){snd('pop');buzz(8);dirtySave=true}renderInv();drawBar();return put}
addEventListener('load',()=>{const box=document.createElement('div');box.id='fquick';$('#furnbox').append(box);let key='';
  const list=T=>{const m=new Map();for(const s of inv)if(s&&s.d==null&&!s.e&&T[s.id])m.set(s.id,(m.get(s.id)||0)+s.n);return[...m]};
  const row=(name,to,L,none)=>`<div><small>${name}</small>`+(L.length?L.map(([id,n])=>`<button type="button" data-to="${to}" data-id="${id}" aria-label="放入${iname(id)}"><img src="${iconURL(id,40)}" alt=""><b>${n}</b></button>`).join(''):`<em>${none}</em>`)+'</div>';
  const _r=renderInv;renderInv=function(){const r=_r.apply(this,arguments);if(!curFurn||!touchMode){box.hidden=true;return r}box.hidden=false;
    // 熱值高的燃料排前面；木板、原木這些還有別的用處，排後面
    const a=list(SMELT),b=list(FUEL).sort((x,y)=>FUEL[y[0]]-FUEL[x[0]]),k=JSON.stringify([a,b]);if(k!==key){key=k;box.innerHTML=row('材料',0,a,'背包裡沒有能燒的東西')+row('燃料',1,b,'找些煤炭或木頭當燃料')}return r};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)fqPut(+b.dataset.id,+b.dataset.to)})});

/* 附魔台：把背包裡可以附魔的東西列出來，點一下放上去；點台上的東西就收回背包（在 touchinv.js） */
function eqPut(i){const s=inv[i];if(!curEnch||!s||!enchKind(s.id))return false;
  if(enchSlot){const e=enchSlot;inv[i]=null;const l=addItem(e.id,e.n,e.d,e.e);if(l>0){inv[i]=s;renderInv();return false}}else inv[i]=null;
  enchSlot=s;snd('pop');buzz(8);dirtySave=true;renderInv();drawBar();return true}
addEventListener('load',()=>{const box=document.createElement('div');box.id='equick';$('#enchbox').append(box);
  const _r=renderEnch;renderEnch=function(){const r=_r.apply(this,arguments);box.hidden=!curEnch||!touchMode;if(box.hidden)return r;
    const L=inv.map((s,i)=>[s,i]).filter(([s])=>s&&enchKind(s.id));
    box.innerHTML='<small>可附魔</small>'+(L.length?L.map(([s,i])=>`<button type="button" data-i="${i}" aria-label="附魔${iname(s.id)}">${stackHTML(s,36)}</button>`).join(''):'<em>'+(enchSlot?'背包裡沒有其他能附魔的東西':'背包裡沒有能附魔的東西')+'</em>');return r};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)eqPut(+b.dataset.i)})});
