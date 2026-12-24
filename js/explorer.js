'use strict';
/* 探險羅盤：選一種建築，羅盤會找出最近、還沒去過的一座，拿在手上時畫面上方顯示方向和距離，小地圖上也有記號。
   目標記在 ST.xt=[x,z,種類,鑰匙]，去過的記在 ST.xf={鑰匙:1}、找到過的種類記在 ST.xk={種類:次數} */
const xpC=f=>(cx,cz)=>f(cx,cz)?[cx*CS+8,cz*CS+8]:null,xpR=(f,n)=>(cx,cz)=>{if(cx%n||cz%n)return null;const v=f(cx/n,cz/n);return v?[v.x,v.z]:null};
/* [代號,名稱,說明,圖示,定位函式]；定位函式吃區塊座標，回傳中心位置或 null */
const XPS=[['village','村莊','有村民可以交易',EMERALD,(cx,cz)=>{const v=villageAt(cx,cz);return v&&v[0]===cx&&v[1]===cz?[cx*CS+8,cz*CS+8]:null}],
  ['windmill','風車','平原上的磨坊',WHEATI,xpC((a,b)=>wmChunk(a,b)!=null)],['outpost','掠奪者哨塔','有敵人看守',SHIELD,xpC(postChunk)],
  ['temple','沙漠神殿','寶物藏在地底下',GINGOT,xpC(templeChunk)],['treehouse','叢林樹屋','蓋在高高的樹上',LOG,xpC(treeChunk)],
  ['igloo','冰屋','在針葉林的雪地',SNOWBALL,xpC(iglooChunk)],['witch','女巫小屋','在沼澤的水面上',BOTTLE,xpC((a,b)=>hutChunk(a,b)!=null)],
  ['light','燈塔','在海邊的沙灘',LANTERN,xpC((a,b)=>lhChunk(a,b)!=null)],['ship','沉船','沉在海底',BOAT,xpC(shipChunk)],['ruin','海底遺跡','沉在海底',TRIDENT,xpC(ruinChunk)],
  ['treasure','埋藏的寶藏','埋在沙灘下兩三格',MAP,xpC((a,b)=>treasureChunk(a,b)&&!treasureFound.has(K(a,b)))],['trial','試煉密室','在地底深處',TCORE,xpC(trialChunk)],
  ['strong','地底要塞','通往虛空的門在裡面',SEYE,xpC(isStrong)],['volcano','火山','小心岩漿',LBUCKET,xpR(volcanoAt,VREG)],
  ['spring','溫泉','泡一下會回復生命',WBUCKET,xpR(springAt,96/CS)],['sky','浮空島','飄在高空，要想辦法上去',FEATHER,xpR(skyIslandAt,128/CS)],
  ['krak','海怪巢穴','在很深的海溝裡',KHEART,xpC((a,b)=>krakenLair(a,b))],
  ['echo','回響深淵','在地底深處，別出聲',ESHARD,xpC((a,b)=>echoHall(a,b))],
  ['vtow','虛空遺塔','塔頂有寶箱',VSHD,xpC((a,b)=>vtChunk(a,b)!=null)],
  ['maze','沙漠地宮','迷宮深處有法老王',PMASK,xpC((a,b)=>mazeChunk(a,b))],
  ['frost','冰封城堡','塔頂住著冰霜女王，記得帶火把',FHRT,xpC((a,b)=>frcChunk(a,b))],
  ['serpent','羽蛇神廟','叢林裡的金字塔，最底層睡著羽蛇神',QFTH,xpC((a,b)=>qzlChunk(a,b))],
  ['puzzle','謎題遺跡','地底有三道謎題',COUNTR,xpC((a,b)=>pzlChunk(a,b))],
  ['fort','異界堡壘','在異界裡才找得到',QUARTZ,xpC(fortChunk)]];
const XPFAR=150,xpKey=(k,x,z)=>k+':'+(x>>4)+':'+(z>>4);
const xpHere=k=>k==='fort'?inNether(P.p.x):k==='vtow'?inOuter():!inNether(P.p.x)&&!inVoid(P.p.x)&&!inMagic(P.p.x);
/* 一圈一圈往外找；圈的距離超過目前最近的一座就可以停 */
function xpFind(k){const S=XPS.find(s=>s[0]===k);if(!S||!xpHere(k))return null;const f=S[4],F=ST.xf||{},pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4;let best=null;
  const at=(cx,cz)=>{const q=f(cx,cz);if(!q||k!=='fort'&&k!=='vtow'&&(inNether(q[0])||inVoid(q[0])||inMagic(q[0]))||k==='fort'&&!inNether(q[0])||F[xpKey(k,q[0],q[1])])return;const d=Math.hypot(q[0]-P.p.x,q[1]-P.p.z);if(!best||d<best.d)best={x:q[0],z:q[1],d}};
  if(k==='strong'){for(const[a,b]of strongholds())at(a,b);return best}
  for(let r=0;r<=XPFAR;r++){if(best&&(r-9)*CS>best.d)break;if(!r){at(pcx,pcz);continue}for(let i=-r;i<r;i++){at(pcx+i,pcz-r);at(pcx+r,pcz+i);at(pcx-i,pcz+r);at(pcx-r,pcz-i)}}
  return best}
function xpPick(k){const S=XPS.find(s=>s[0]===k);if(!S)return false;if(!xpHere(k)){toast(k==='fort'?'要先到異界才找得到堡壘':k==='vtow'?'要先到虛空外島才找得到遺塔':'這個世界裡沒有'+S[1]);return false}
  const b=xpFind(k);if(!b){toast('附近找不到還沒去過的'+S[1]);return false}
  ST.xt=[b.x,b.z,k,xpKey(k,b.x,b.z)];dirtySave=true;setUI(null,true);snd('pop');toast('找到'+S[1]+'了，大約 '+Math.round(b.d)+' 格遠。拿著羅盤跟著箭頭走');return true}
function xpStop(){ST.xt=0;dirtySave=true;renderXp();snd('pop')}
function useExplorer(){setUI('xp')}
function renderXp(){const t=ST.xt,kn=ST.xk||{};$('#xplist').innerHTML=XPS.map(([k,n,d,ic])=>{const on=t&&t[2]===k,c=kn[k]||0,ok=xpHere(k);
  return`<div class="dish${on?' ok':''}"><img src="${iconURL(ic,48)}" alt=""><div class="dinfo"><b>${n}</b><small>${ok?d:k==='fort'?'要先到異界':k==='vtow'?'要先到虛空外島':'在主世界才找得到'}${ST.wt===2&&!['strong','fort','vtow'].includes(k)?'，空島世界沒有':''}</small><small class="xpc">${c?'去過 '+c+' 座':'還沒去過'}</small></div><button type="button" ${on?'data-xs="1"':`data-xp="${k}"`}${ok||on?'':' disabled'}>${on?'停止':'尋找'}</button></div>`}).join('')}
/* 走到附近就算找到 */
let xpT=0;
function tickExplorer(dt){xpT-=dt;if(xpT>0)return;xpT=.5;const t=ST.xt;if(!t||dead||!xpHere(t[2])||Math.hypot(t[0]-P.p.x,t[1]-P.p.z)>14)return;
  const S=XPS.find(s=>s[0]===t[2]);ST.xt=0;(ST.xf||(ST.xf={}))[t[3]]=1;const N=ST.xk||(ST.xk={}),first=!N[t[2]];N[t[2]]=(N[t[2]]||0)+1;dirtySave=true;
  addXP(first?15:4);snd('levelup');toast('抵達'+(S?S[1]:'目的地')+'！'+(S?S[2]:''),true);achieve('xp1');const c=Object.keys(N).length;if(c>=8)achieve('xp8');if(c>=XPS.length)achieve('xpall')}
{const tc=tickCompass;tickCompass=function(){if(raceCompass())return;const s=inv[slot];if(!s||s.id!==XCOMP)return tc();const el=$('#compass');if(ui!==null){el.hidden=true;return}el.hidden=false;const t=ST.xt,S=t&&XPS.find(q=>q[0]===t[2]);
    if(!S){el.innerHTML='<i>✦</i> 按使用鍵選目的地';return}if(!xpHere(t[2])){el.innerHTML='<i>✦</i> '+S[1]+'不在這個世界';return}
    const dx=t[0]-P.p.x,dz=t[1]-P.p.z;el.innerHTML=`<i style="transform:rotate(${((Math.atan2(dx,-dz)+P.yaw)*180/Math.PI-90).toFixed(0)}deg)">➤</i> ${S[1]} ${Math.round(Math.hypot(dx,dz))} 格`};
  // 方向提示和任務卡重疊時，移到卡片下面（每半秒量一次就夠）
  let cpT=0;const tc2=tickCompass;tickCompass=function(){tc2();const el=$('#compass'),now=performance.now();if(el.hidden){cpT=0;return}if(now-cpT<500)return;cpT=now;el.style.top='';const r=el.getBoundingClientRect();let y=r.top;
    const L=['#starter','#quest','#daily'].map(q=>$(q)).filter(e=>e&&!e.hidden).map(e=>e.getBoundingClientRect()).filter(q=>q.width&&q.left<r.right+4&&q.right>r.left-4).sort((a,b)=>a.top-b.top);
    for(const q of L)if(q.top<y+r.height+4&&q.bottom>y-4)y=q.bottom+6;if(y!==r.top)el.style.top=y+'px'};
  const mm=mapMarker;mapMarker=function(){mm();const t=ST.xt;if(!t||!xpHere(t[2]))return;let dx=(t[0]-P.p.x)*2,dz=(t[1]-P.p.z)*2;const l=Math.hypot(dx,dz);if(l>54){dx*=54/l;dz*=54/l}
    mctx.save();mctx.translate(64+dx,64+dz);mctx.rotate(Math.PI/4);mctx.fillStyle='#ffd45a';mctx.strokeStyle='#4a2c08';mctx.lineWidth=1.5;mctx.fillRect(-3.5,-3.5,7,7);mctx.strokeRect(-3.5,-3.5,7,7);mctx.restore()};
  const box=document.createElement('div');box.id='xpbox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>探險羅盤</h2><button id="xpclose" type="button" aria-label="關閉">✕</button></div><div id="xplist"></div></div>';
  $('#letterbox').after(box);$('#xpclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.xs)xpStop();else if(b.dataset.xp)xpPick(b.dataset.xp)});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='xp')renderXp();return su(u,...r)}})}
