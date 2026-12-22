'use strict';
/* 配方圖示有兩百多張，第一次打開背包時一次畫完會卡住（iPhone 上約 0.9 秒）。
   所以平常趁空檔一次畫一點；打開時還沒畫好的先留白，接著陸續補上 */
const iwQ=[];let iwOn=false;
/* 圖示的 <img>：畫好了就直接給圖，還沒畫好就排進去，畫好再補 */
function iconImg(id,s=40,now=false){const k=id+'@'+s;if(now||iconCache.has(k))return`<img src="${iconURL(id,s)}" alt="">`;
  iconWant(id,s,true);return`<img data-ico="${k}" alt="">`}
function iconWant(id,s,first){const i=iwQ.findIndex(q=>q[0]===id&&q[1]===s);if(i>=0){if(!first)return;iwQ.splice(i,1)}iwQ.push([id,s,first]);if(!iwOn){iwOn=true;setTimeout(iconStep,30)}}
/* 有人在等的優先，每次最多用 ms 毫秒；其他的一次只畫一張 */
function iconStep(){iwOn=false;const t=performance.now();
  for(let n=0;iwQ.length;n++){let i=iwQ.findIndex(q=>q[2]);const wait=i>=0;if(n&&(!wait||performance.now()-t>8))break;const[id,s]=iwQ.splice(wait?i:0,1)[0],u=iconURL(id,s);
    if(wait)for(const e of document.querySelectorAll(`img[data-ico="${id}@${s}"]`)){e.src=u;e.removeAttribute('data-ico')}}
  if(iwQ.length){iwOn=true;setTimeout(iconStep,iwQ.some(q=>q[2])?0:50)}}
addEventListener('load',()=>setTimeout(()=>{for(const rc of RECIPES)if(!iconCache.has(rc.out+'@40'))iconWant(rc.out,40,false)},1500));
