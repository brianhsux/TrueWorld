'use strict';
/* 村莊遠征隊：派居民出門找東西，過一段遊戲時間後帶著收穫回來，直接放進村莊倉庫。
   出門的人不工作、不吃飯，也不會出現在村裡；帶路的職業對了比較容易大豐收，受挫只是帶回來的少，沒有人會受傷。
   ST.town.exp=[地點代號, 居民編號們, 回來的遊玩秒數, 出發的遊玩秒數, 大豐收的機會]，ST.expN 是總次數 */
const VXP={wood:['附近的林地',LOG,1,1,240,'farmer','原木、蘋果和樹苗',[[LOG,14,26,1],[APPLE,3,7,1],[SAPLING,2,5,1],[HONEY,1,2,.4],[EMERALD,1,2,.3]]],
  mine:['廢棄礦坑',IPICK,2,1,420,'smith','煤炭、鐵錠和金錠',[[COALI,12,24,1],[IINGOT,6,12,1],[GINGOT,2,5,.7],[EMERALD,1,4,.6],[DIAMOND,1,1,.2]]],
  sea:['外海沉船',BOAT,2,2,540,'fisher','海鮮、綠寶石和珍珠',[[FISH,6,12,1],[F_SALMON,2,4,1],[EMERALD,2,5,1],[GINGOT,2,5,.7],[PEARL,1,2,.5],[DIAMOND,1,1,.3]]],
  ruin:['古代遺跡',MOSSY,3,3,720,'scholar','書、鑽石和稀有的東西',[[BOOKI,3,6,1],[EMERALD,4,8,1],[DIAMOND,1,3,.8],[PO_HEAL,1,2,.6],[TKEY,1,1,.35],[BPRINT,1,1,.25]]],
  nether:['異界邊境',QUARTZ,4,4,960,'fletcher','石英、火藥和熔核',[[QUARTZ,14,26,1],[POWDER,6,12,1],[EMERALD,5,10,1],[DIAMOND,2,4,.9],[TCORE,1,1,.3],[RKEY,1,1,.15]]]};
/* 派誰去：拿手的職業優先，再來是農夫以外的人，免得村裡沒人種田 */
function vxTeam(k){const t=town(),V=VXP[k];return[...t.r].sort((a,b)=>(b[0]===V[5])-(a[0]===V[5])||(a[0]==='farmer')-(b[0]==='farmer')).slice(0,V[2])}
const vxFood=k=>VXP[k][2]*5,vxLuck=(k,R)=>.25+R.filter(r=>r[0]===VXP[k][5]).length*.2+(town().l-1)*.05;
const vxWhy=k=>{const t=town(),V=VXP[k];return t.l<V[3]?'村莊要先升級為'+VLLV[V[3]].n:t.r.length<V[2]?'需要 '+V[2]+' 位居民':t.f<vxFood(k)?'糧食不夠，要帶 '+vxFood(k)+' 點':''};
function vxGo(k){const t=town();if(!t||t.exp||vxWhy(k))return false;const R=vxTeam(k);t.f-=vxFood(k);t.exp=[k,R.map(r=>r[1]),(ST.play||0)+VXP[k][4],ST.play||0,vxLuck(k,R)];for(const m of[...mobs])if(m.tk&&vxAway(m.tk)){burst(m.p.x-.5,m.p.y+1,m.p.z-.5,WOOL,8,.8);removeMob(m)}snd('levelup');toast('遠征隊出發去'+VXP[k][0]+'了');dirtySave=true;return true}
const vxAway=id=>{const t=ST.town;return!!(t&&t.exp&&t.exp[1].includes(id))};
function vxBack(rnd=Math.random){const t=ST.town,[k,ids,,,luck]=t.exp,V=VXP[k],r=rnd(),g=r<luck?2:r<luck+.55?1:0,mul=[.5,1,1.6][g],got=[];t.exp=0;for(const[id,a,b,p]of V[7]){if(g<2&&rnd()>p||g===2&&rnd()>Math.min(1,p*1.5))continue;const n=Math.max(1,Math.round((a+rnd()*(b-a))*(a===b?1:mul)));t.s[id]=Math.min(999,(t.s[id]||0)+n);got.push(iname(id)+'×'+n)}
  ST.expN=(ST.expN||0)+1;dirtySave=true;snd('levelup');toast('遠征隊從'+V[0]+'回來了，'+['這趟不太順利','一切順利','大豐收'][g]+'！東西放在村莊倉庫',true);achieve('exp1');if(ST.expN>=20)achieve('exp20');if(ui==='town')renderTown();return[g,got]}
const vxLeft=t=>Math.max(0,t.exp[2]-(ST.play||0)),vxT=s=>s>=60?Math.ceil(s/60)+' 分鐘':Math.ceil(s)+' 秒';let vxTk=0;
function tickExped(dt){vxTk-=dt;if(vxTk>0)return;vxTk=1;const t=ST.town;if(!t||!t.exp||!survival())return;if(!VXP[t.exp[0]]){t.exp=0;return}if(vxLeft(t)<=0){vxBack();return}if(ui==='town'){const e=$('#vxleft');if(e)e.textContent='還要 '+vxT(vxLeft(t));const u=$('#vxbar');if(u)u.style.width=vxPct(t)}}
const vxPct=t=>(100-vxLeft(t)/VXP[t.exp[0]][4]*100).toFixed(1)+'%';
function vxHtml(){const t=town();if(!t||!t.r.length)return'';let h='<h3>遠征隊<small>出門的人這段時間不工作</small></h3>';if(t.exp){const[k,ids]=t.exp,V=VXP[k];return h+vlDish(V[1],'正在'+V[0],ids.map(i=>{const r=t.r.find(q=>q[1]===i);return r?PROF[r[0]].name:''}).filter(Boolean).join('、')+' 出門了','',1,`<small id="vxleft">還要 ${vxT(vxLeft(t))}</small><div class="drgm"><i><u id="vxbar" style="width:${vxPct(t)}"></u></i></div>`)}
  for(const k in VXP){const V=VXP[k],w=vxWhy(k);h+=vlDish(V[1],V[0],w||`可能找到${V[6]}。${V[2]} 人，大約 ${Math.round(V[4]/60)} 分鐘，帶 ${vxFood(k)} 點糧食。${PROF[V[5]].name}帶路更順利`,`<button type="button" data-vx="${k}"${w?' disabled':''}>出發</button>`,!w)}return h}
{const r=renderTown;renderTown=function(){r();const L=$('#townlist'),d=document.createElement('template');d.innerHTML=vxHtml();L.append(d.content)};
  $('#townbox').addEventListener('click',e=>{const b=e.target.closest('button[data-vx]');if(!b||b.disabled)return;if(vxGo(b.dataset.vx)){renderTown();const n=$('#vxleft');if(n)n.scrollIntoView({block:'nearest'})}});
  const l=townLeave;townLeave=function(id){if(vxAway(id)){toast('他出門遠征了，等回來再說');return}return l(id)};
  const d=townDay;townDay=function(t){if(!t.exp)return d(t);const all=t.r;t.r=all.filter(q=>!vxAway(q[1]));try{return d(t)+all.length-t.r.length}finally{t.r=all}};
  const s=townSpawn;townSpawn=function(t,p,id){return vxAway(id)?null:s(t,p,id)};
  const t=tickFurn;tickFurn=function(dt){t(dt);tickExped(dt)}}
