'use strict';
/* 自己的攤位：把農產、魚和料理放上去訂好價錢，白天會有客人走過來買，收入存在攤位裡等你領。
   貨物放在 chests 的同一個位置（漏斗也能補貨），其他記在 ST.stall{位置:{m:還沒領的錢, p:{物品:價位}}}。錢用分計算，100 分是一顆綠寶石。
   賣得越多名氣越大，客人越常來；每天有兩樣東西特別搶手 */
const STLV=new Map([...HYBN.map((_,k)=>[HYB+k,[14,14,18,18,18,18,30,60][k]]),[WHEATI,5],[CARROT,6],[POTATO,5],[TOMATO,12],[CORN,12],[BERRY,8],[APPLE,14],[PEACH,18],[ORANGE,18],[CHERRY,9],[EGG,8],[MILK,22],[HONEY,45],[BREAD,14],[BPOTATO,11],[PIE,45],[SUGAR,5],[FISH,15],[FISH_C,20],[PORK_C,18],[CHICKEN_C,18],[STEAK,24],[MUTTON_C,18],[LEATHER,18],[KELP,5],[COCOA,40],[ICECREAM,40],
  [F_CARP,22],[F_BASS,24],[F_SALMON,80],[F_CLOWN,115],[F_PUFF,60],[F_TUNA,320],[F_SQUIRE,150],[F_CAT,60],[F_PIR,80],[F_KOI,180],[F_MOON,300],[F_EEL,540],[F_BLIND,200]]);
/* 料理比材料本身值錢，越費工越好賣 */
for(const id of DISHES)STLV.set(id,Math.round(DISH[id].need.reduce((a,[i,n])=>a+(STLV.get(i)||8)*n,0)*1.35+10));
const STLT=[['便宜',.75,.95],['普通',1,.7],['貴一點',1.35,.4]],STLR=[0,20,60,150,300],STLRN=['沒人認識','小有名氣','附近都知道','遠近馳名','荒原名店'];
const stlVal=id=>STLV.get(id)||0,stlLv=()=>{const n=ST.stallN||0;let k=0;while(k<4&&n>=STLR[k+1])k++;return k},stl=k=>(ST.stall||(ST.stall={}))[k]||(ST.stall[k]={m:0,p:{}});
function stlHot(){const L=[...STLV.keys()].filter(i=>STLV.get(i)<150),d=ST.days||0,a=hash(d,811,3)*L.length|0,b=hash(d,812,5)*(L.length-1)|0;return[L[a],L[b>=a?b+1:b]]}
const stlTier=(k,id)=>{const t=stl(k).p[id];return t==null?1:t},stlPrice=(k,id)=>Math.max(1,Math.round(stlVal(id)*STLT[stlTier(k,id)][1]*(stlHot().includes(id)?1.3:1)));
/* 攤位上的貨：[物品, 數量] */
function stlGoods(k){const c=chests.get(k),M=new Map();if(c)for(const s of c.s)if(s&&stlVal(s.id))M.set(s.id,(M.get(s.id)||0)+s.n);return[...M]}
/* 一位客人挑一樣、決定買不買；回傳 [物品, 數量, 分] 或 null */
function stlSell(k,rnd=Math.random){const G=stlGoods(k),H=stlHot();if(!G.length)return null;const w=G.map(g=>H.includes(g[0])?3:1);let r=rnd()*w.reduce((a,b)=>a+b),i=0;while(i<G.length-1&&(r-=w[i])>=0)i++;const[id,have]=G[i],hot=H.includes(id),S=stl(k);
  if(rnd()>STLT[stlTier(k,id)][2]+(hot?.25:0))return null;const p=stlPrice(k,id),n=Math.min(have,p>=60?1:1+(rnd()*4|0));let q=n;const c=chests.get(k);for(let j=0;j<27&&q>0;j++){const s=c.s[j];if(!s||s.id!==id)continue;const u=Math.min(s.n,q);s.n-=u;q-=u;if(s.n<=0)c.s[j]=null}
  const l0=stlLv();S.m+=p*n;ST.stallN=(ST.stallN||0)+n;dirtySave=true;if(curChest===c)renderInv();achieve('stall');const l=stlLv();if(l>l0){toast('你的攤位現在是「'+STLRN[l]+'」，客人會更常來',true);snd('levelup');if(l>=3)achieve('stall3')}return[id,n,p*n]}
/* 客人：從附近走過來，看一看、買東西，再走開消失 */
let stlT=0,stlUi=0;const stlM=new Map();
function stlGuest(x,y,z){for(let i=0;i<14;i++){const a=Math.random()*6.28,r=8+Math.random()*5,X=Math.floor(x+Math.sin(a)*r),Z=Math.floor(z+Math.cos(a)*r);if(!loadedAt(X,Z)||Math.hypot(X-P.p.x,Z-P.p.z)<4)continue;
    for(let Y=y+3;Y>=y-3;Y--)if(SOLID[getBlock(X,Y-1,Z)]&&getBlock(X,Y-1,Z)!==LEAVES&&getBlock(X,Y,Z)===AIR&&getBlock(X,Y+1,Z)===AIR){const m=spawnVillager(X+.5,Y+.1,Z+.5,[x+.5,y,z+.5]);m.shop={k:MK(x,y,z),s:0,t:0};return m}}return null}
function stlWalk(m,dt){const S=m.shop,[x,y,z]=S.k.split(',').map(Number),dx=x+.5-m.p.x,dz=z+.5-m.p.z,d=Math.hypot(dx,dz);S.t+=dt;m.wanderT=1;
  if(S.s===0){m.dir=Math.atan2(dx,dz);m.move=d>1.5;if(d<=1.6){S.s=1;S.t=0}else if(S.t>25)S.s=2,S.t=0}
  else if(S.s===1){m.dir=Math.atan2(dx,dz);m.move=false;if(S.t>1.8){S.s=2;S.t=0;const r=getBlock(x,y,z)===STALL?stlSell(S.k):null;if(r){glowBurst(x+.5,y+1.3,z+.5,0x60e080,10,1);snd('pop');mobSound(m,1);if(Math.hypot(x-P.p.x,z-P.p.z)<24)toast('客人買了 '+iname(r[0])+' ×'+r[1])}else burst(m.p.x-.5,m.p.y+2,m.p.z-.5,COBBLE,4,.4)}}
  else{m.home=null;m.dir=Math.atan2(-dx,-dz);m.move=true;if(S.t>9||d>14){burst(m.p.x-.5,m.p.y+1,m.p.z-.5,SNOW,6,.6);removeMob(m)}}}
/* 遮陽棚和擺在檯面上的貨 */
function stlMesh(k,x,y,z){const G=stlGoods(k).slice(0,4).map(g=>g[0]),key=G.join();let g=stlM.get(k);if(g&&g.key===key)return;if(g)stlDrop(k);g=new THREE.Group();g.key=key;const B=(w,h,d,a,b,c,col,rx)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),fmat(col));q.position.set(a,b,c);if(rx)q.rotation.x=rx;g.add(q)};
  for(const a of[-.46,.46])for(const c of[-.46,.46])B(.07,1.15,.07,a,.575,c,0x7a5230);for(let i=0;i<6;i++){const a=-.583+i*.2333,col=i%2?0xf2ead8:0xc8443c;B(.234,.05,.78,a,1.2,.34,col,.32);B(.234,.05,.78,a,1.2,-.34,col,-.32);for(const c of[-.72,.72])B(.234,.14,.03,a,1.02,c,col)}
  G.forEach((id,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshLambertMaterial({map:itemTex(id),alphaTest:.5,side:THREE.DoubleSide}));m.position.set(i%2?.22:-.22,.12+(i>1?.02:0),i>1?-.2:.2);m.rotation.x=-1.1;m.own=1;g.add(m)});
  g.position.set(x+.5,y+1,z+.5);scene.add(g);stlM.set(k,g)}
function stlDrop(k){const g=stlM.get(k);if(!g)return;scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.own)o.material.dispose()});stlM.delete(k)}
function tickStall(dt){for(const m of[...mobs])if(m.shop&&!m.dead)stlWalk(m,dt);stlT-=dt;if(stlT>0||!ready)return;stlT=1;const live=new Set();
  for(const[x,y,z]of rcL[STALL]){if(getBlock(x,y,z)!==STALL)continue;const k=MK(x,y,z);live.add(k);stlMesh(k,x,y,z);
    if(!survival()||daylight<.35||bloodMoon||Math.hypot(x-P.p.x,z-P.p.z)>48||inNether(x)||inVoid(x)||!stlGoods(k).length||mobs.filter(m=>m.shop).length>=3)continue;
    const near=mobs.some(m=>m.type==='villager'&&!m.shop&&Math.hypot(m.p.x-x,m.p.z-z)<40);if(Math.random()<(1+stlLv()*.35)*(near?1.8:1)*(rainAmt>.5?.5:1)/24)stlGuest(x,y,z)}
  for(const k of[...stlM.keys()])if(!live.has(k))stlDrop(k);if(ui==='stl')renderStl()}
rcL[STALL]=[];{const t=tickRanch;tickRanch=function(dt){t(dt);tickStall(dt)}}
function stlTake(k){const S=stl(k),n=Math.floor(S.m/100);if(!n)return 0;S.m-=n*100;const l=addItem(EMERALD,n);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);ST.stallE=(ST.stallE||0)+n;snd('pop');dirtySave=true;refreshHUD();toast('收下 '+n+' 顆綠寶石');return n}
function stlBroken(k){const S=ST.stall&&ST.stall[k];if(S){const n=Math.floor(S.m/100);const[x,y,z]=k.split(',').map(Number);if(n)spawnItem(EMERALD,n,x+.5,y+.6,z+.5);delete ST.stall[k];dirtySave=true}stlDrop(k);for(const m of mobs)if(m.shop&&m.shop.k===k&&m.shop.s<2){m.shop.s=2;m.shop.t=0}}
let stlK=null;function useStall(h){if(!survival()){toast('攤位要在生存模式才能經營');return}stlK=MK(h.x,h.y,h.z);getChest(stlK);rcScanNow();setUI('stl')}
const stlTxt=p=>p>=100?'一個賣 '+(p/100).toFixed(p%100?1:0)+' 顆綠寶石':Math.ceil(100/p)+' 個賣 1 顆綠寶石';
function renderStl(){const k=stlK,S=stl(k),G=stlGoods(k),H=stlHot(),n=Math.floor(S.m/100),l=stlLv(),junk=(chests.get(k)||{s:[]}).s.some(s=>s&&!stlVal(s.id));
  const h=vlDish(EMERALD,'收入 '+n+' 顆綠寶石','名氣：'+STLRN[l]+(l<4?'，再賣 '+(STLR[l+1]-(ST.stallN||0))+' 個會更有名':''),`<button type="button" data-stk="1"${n?'':' disabled'}>領取</button>`,n>0,`<div class="drgm"><span>下一顆</span><i><u style="width:${S.m%100}%"></u></i></div>`)
   +`<div class="stlhot"><b>今天搶手</b>${H.map(i=>`<span><img src="${iconURL(i,40)}" alt="">${iname(i)}</span>`).join('')}</div>`
   +vlDish(CHEST,'貨物',G.length?'客人白天會過來買':'放農產、水果、魚或料理',`<button type="button" data-stb="1">補貨</button>`,true,junk?'<small>有些東西客人不買，會留在攤位裡</small>':'')
   +G.map(([id,q])=>{const t=stlTier(k,id);return`<div class="dish ok stlg"><img src="${iconURL(id,48)}" alt=""><div class="dinfo"><b>${iname(id)} ×${q}${H.includes(id)?'<i>搶手</i>':''}</b><small>${stlTxt(stlPrice(k,id))}</small></div><div class="stlp">${STLT.map((a,i)=>`<button type="button" data-stp="${id}|${i}" aria-pressed="${i===t}">${a[0]}</button>`).join('')}</div></div>`}).join('');
  const el=$('#stllist');if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}
{const box=document.createElement('div');box.id='stlbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>我的攤位</h2><button id="stlclose" type="button" aria-label="關閉">✕</button></div><div id="stllist"></div></div>';$('#letterbox').after(box);$('#stlclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button'),d=b&&b.dataset;if(!b||b.disabled)return;if(d.stk){stlTake(stlK);renderStl()}else if(d.stb){openInv(2,null,stlK);$('#invtitle').textContent='攤位的貨物'}else if(d.stp){const[i,t]=d.stp.split('|').map(Number);stl(stlK).p[i]=t;dirtySave=true;snd('pop');renderStl()}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='stl'){$('#stllist').dataset.h='';renderStl()}return su(u,...r)}})}
