'use strict';
/* 背包整理：背包面板多一顆「整理」按鈕，把背包（不含快捷列）裡同種物品合併成整組，再依種類排好：
   法杖與工具等不可堆疊的放前面，其餘照物品編號排序。快捷列保持不動 */
function sortInv(){const items=[];for(let i=9;i<36;i++){const s=inv[i];if(s)items.push(s);inv[i]=null}
  const out=[];for(const s of items){let rest=s.n;for(const o of out){if(rest<=0)break;if(sameKind(o,s)&&o.n<maxStack(o.id)){const t=Math.min(maxStack(o.id)-o.n,rest);o.n+=t;rest-=t}}
    if(rest>0){s.n=rest;out.push(s)}}
  const key=s=>(maxStack(s.id)>1?1:0)*1e6+(SPELLS[s.id]?0:1)*5e5+s.id;out.sort((a,b)=>key(a)-key(b)||b.n-a.n);
  out.forEach((s,k)=>{inv[9+k]=s});dirtySave=true;renderInv();drawBar();try{if(ac)noiseHit(.12,900,.25,2)}catch(e){}
  achieve('tidy');const merged=items.length-out.length;toast(merged>0?'🧹 背包已整理，合併了 '+merged+' 組':'🧹 背包已整理')}
{const b=document.createElement('button');b.id='sortbtn';b.className='btn2';b.textContent='🧹 整理';$('#bookbtn').after(b);b.addEventListener('click',sortInv)}
