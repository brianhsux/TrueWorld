'use strict';
/* 建築藍圖：選一張設計圖，準心對著地面會看到半透明預覽，按使用鍵就扣材料、由下往上自動蓋好。
   設計圖用本地座標：x 左右、z 往前（遠離玩家）、y=0 是地面上第一格、y=-1 是地板。side 是門和梯子貼著哪一邊（f 前 b 後 l 左 r 右）
   保護：範圍裡有你蓋過的東西、或村莊之類的人造方塊時不能蓋；天然的草木土石會自動清掉 */
const BPD=(()=>{
  const make=(w,d,h,fn)=>{const m=new Map(),S=(x,y,z,b,side)=>m.set(x+','+y+','+z,[x,y,z,b,side]);for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=-w;x<=w;x++)S(x,y,z,AIR);fn(S);return[...m.values()].sort((a,b)=>a[1]-b[1]||a[2]-b[2])};
  const cabin=make(3,6,6,S=>{for(let z=0;z<6;z++)for(let x=-3;x<=3;x++){const e=Math.abs(x)===3||z===0||z===5,c=Math.abs(x)===3&&(z===0||z===5);S(x,-1,z,PLANKS);if(e)for(let y=0;y<3;y++)S(x,y,z,c?LOG:PLANKS)}
    for(const z of[2,3])for(const x of[-3,3])S(x,1,z,GLASS);for(const x of[-2,2])S(x,1,0,GLASS);S(0,1,5,GLASS);S(0,0,0,DOOR,'f');S(0,1,0,DOOR_TOP);
    for(let k=0;k<3;k++)for(let z=k;z<6-k;z++)for(let x=-3+k;x<=3-k;x++)S(x,3+k,z,(Math.abs(x)===3-k||z===k||z===5-k||k===2)?(k===2?SLAB_P:PLANKS):AIR);S(-2,0,4,TORCH);S(2,0,4,TORCH)});
  const tower=make(2,5,11,S=>{for(let y=-1;y<9;y++)for(let z=0;z<5;z++)for(let x=-2;x<=2;x++){const e=Math.abs(x)===2||z===0||z===4;if(y===-1||e)S(x,y,z,COBBLE)}for(const y of[3,6])for(const[x,z]of[[-2,2],[2,2],[0,0]])S(x,y,z,GLASS);
    for(let z=0;z<5;z++)for(let x=-2;x<=2;x++){if(x||z!==3)S(x,8,z,PLANKS);if(Math.abs(x)===2||z===0||z===4)S(x,9,z,FENCE)}for(const x of[-2,2])for(const z of[0,4])S(x,10,z,TORCH);
    for(let y=0;y<=8;y++)S(0,y,3,LADDER,'b');S(0,0,0,DOOR,'f');S(0,1,0,DOOR_TOP);S(-1,0,1,TORCH)});
  const farm=make(4,9,2,S=>{for(let z=0;z<9;z++)for(let x=-4;x<=4;x++){const e=Math.abs(x)===4||z===0||z===8;S(x,-1,z,e?DIRT:x===0&&z===4?WATER:FARMLAND);if(e&&!(x===0&&z===0))S(x,0,z,FENCE)}for(const x of[-4,4])for(const z of[0,8])S(x,1,z,TORCH)});
  const bridge=make(1,14,2,S=>{for(let z=0;z<14;z++){for(let x=-1;x<=1;x++)S(x,-1,z,x?COBBLE:PLANKS);for(const x of[-1,1])S(x,0,z,FENCE)}for(const z of[0,6,13])for(const x of[-1,1])S(x,1,z,TORCH)});
  const well=make(2,5,5,S=>{for(let z=0;z<5;z++)for(let x=-2;x<=2;x++){const r=Math.max(Math.abs(x),Math.abs(z-2));S(x,-1,z,r<2?WATER:COBBLE);if(r===2)S(x,-2,z,COBBLE);else{S(x,-2,z,COBBLE)}if(r===1)S(x,0,z,COBBLE);if(r<2)S(x,3,z,SLAB_P)}S(0,0,2,AIR);S(0,-1,2,WATER);for(const x of[-1,1])for(const z of[1,3])for(const y of[1,2])S(x,y,z,FENCE);for(const x of[-1,0,1])for(const z of[1,2,3])if(x||z!==2)S(x,-1,z,COBBLE)});
  const stable=make(4,7,5,S=>{for(let z=0;z<7;z++)for(let x=-4;x<=4;x++){const e=Math.abs(x)===4||z===6;if(z>=3){S(x,-1,z,PLANKS);if(e)for(let y=0;y<3;y++)S(x,y,z,(Math.abs(x)===4&&(z===3||z===6))?LOG:y===1&&x%2===0&&z===6?GLASS:PLANKS);S(x,3,z,SLAB_P)}else if((Math.abs(x)===4||z===0)&&!(x===0&&z===0))S(x,0,z,FENCE)}for(const x of[-4,4]){for(let y=0;y<3;y++)S(x,y,3,LOG);S(x,1,0,TORCH)}S(0,0,5,TORCH)});
  return[['小木屋','有門窗和尖屋頂',cabin],['瞭望塔','爬梯子上去，九格高',tower],['農田','中央有水，圍著柵欄',farm],['石橋','十四格長，過河過谷',bridge],['水井','有屋頂的裝飾水井',well],['馬廄','半開放棚子加圍欄',stable]].map(([n,t,c])=>{const need=new Map();for(const[,,,b]of c){const id=b===WATER?WBUCKET:b===FARMLAND?DIRT:b===DOOR_TOP||b===AIR?0:b;if(id)need.set(id,b===WATER?1:(need.get(id)||0)+1)}return{n,t,c,need:[...need]}})})();
const BPNAT=new Set([GRASS,DIRT,STONE,SAND,SNOW,RSAND,LEAVES,PINE,PINKLEAF,LOG,BXWD,BXWD+8,BXWD+16,BXWD+24,MAPLE,MPL,MPL+1,MPL+2,ICE,WATER,MCAP_R,MCAP_B,KELP,PICE,BAMBOO,CACTUS,PUMPKIN,MELON]),BPSOFT=new Set([GRASS,DIRT,SAND,SNOW,WATER]);
let bpSel=-1,bpGhost=null,bpKey='',bpT=0,bpQ=[],bpNow=null;
const bpHave=n=>!survival()||n.every(([i,k])=>countItem(i)>=k);
/* 依玩家面向把本地座標轉成世界座標 */
function bpSpot(){const h=ray(14);if(!h)return null;const a=Math.round(-P.yaw/(Math.PI/2))&3,f=[[0,-1],[1,0],[0,1],[-1,0]][a],r=[-f[1],f[0]];let y=h.y+1;if(isPlant(h.b))y=h.y;return{x:h.x,y,z:h.z,f,r}}
const bpAt=(o,c)=>[o.x+o.r[0]*c[0]+o.f[0]*c[2],o.y+c[1],o.z+o.r[1]*c[0]+o.f[1]*c[2]];
const bpFace=o=>o.f[1]===-1?0:o.f[0]===1?1:o.f[1]===1?2:3;
const bpSide=(o,s)=>{const v=s==='f'?[-o.f[0],-o.f[1]]:s==='b'?o.f:s==='r'?o.r:[-o.r[0],-o.r[1]];return v[1]===-1?0:v[0]===1?1:v[1]===1?2:3};
/* 不能蓋的原因；可以蓋就回傳空字串 */
function bpWhy(o,D){for(const c of D.c){const[x,y,z]=bpAt(o,c);if(y<2||y>=thmH(x>>4,z>>4))return'太高或太低了';if(!loadedAt(x,z))return'那邊還沒載入，走近一點';const b=getBlock(x,y,z);
    if(b!==AIR){const e=edits.get(K(x>>4,z>>4)),mine=e&&e.has((x&15)+(z&15)*CS+y*CSCS);if(mine?!(BPSOFT.has(b)||isPlant(b)&&!isCrop(b)&&b!==TORCH):!(BPNAT.has(b)||isPlant(b)&&b!==TORCH))return'範圍裡有別的建築或物品'}
    if((SOLID[c[3]]||c[3]===DOOR)&&x+1>P.p.x-.35&&x<P.p.x+.35&&z+1>P.p.z-.35&&z<P.p.z+.35&&y+1>P.p.y+.01&&y<P.p.y+1.8)return'你站在範圍裡，退後一點';
    if(decor.some(d=>d.x===x&&d.y===y&&d.z===z))return'範圍裡有裝飾品'}return''}
const bpGeo=new THREE.BoxGeometry(1.002,1.002,1.002),bpMat=new THREE.MeshBasicMaterial({color:0x70c8ff,transparent:true,opacity:.75,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,0,32,32);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(1,1,30,30);return new THREE.CanvasTexture(c)})()});
function bpHide(){if(bpGhost){scene.remove(bpGhost);bpGhost.dispose();bpGhost=null}bpKey='';bpNow=null}
function bpDraw(o,D){const L=D.c.filter(c=>c[3]!==AIR&&c[3]!==DOOR_TOP);if(!bpGhost||bpGhost.count!==L.length){if(bpGhost){scene.remove(bpGhost);bpGhost.dispose()}bpGhost=new THREE.InstancedMesh(bpGeo,bpMat,L.length);bpGhost.frustumCulled=false;bpGhost.renderOrder=6;scene.add(bpGhost)}
  const m=new THREE.Matrix4();L.forEach((c,i)=>{const[x,y,z]=bpAt(o,c),t=c[3]===FENCE||c[3]===TORCH||c[3]===LADDER?.35:1,h=c[3]===SLAB_P?.5:c[3]===DOOR?2:c[3]===TORCH?.6:1;m.makeScale(t,h,t);m.setPosition(x+.5,y+h/2,z+.5);bpGhost.setMatrixAt(i,m)});bpGhost.instanceMatrix.needsUpdate=true}
function bpBegin(o,D){if(survival()){for(const[i,n]of D.need){takeItem(i,n);if(i===WBUCKET&&addItem(BUCKET,n)>0)spawnItem(BUCKET,n,P.p.x,P.p.y+1,P.p.z)}refreshHUD()}
  // 地板下面懸空的地方用泥土墊到地面，最多四格；石橋不墊
  if(D.n!=='石橋')for(const c of D.c)if(c[1]===-1){const[x,y,z]=bpAt(o,c);for(let k=(D.n==='水井'?2:1);k<=4&&!SOLID[getBlock(x,y-k,z)];k++)bpQ.push([x,y-k,z,DIRT])}
  for(const c of D.c){const[x,y,z]=bpAt(o,c);if(c[3]===AIR&&getBlock(x,y,z)===AIR)continue;let m=c[4]?bpSide(o,c[4]):c[5]??null;if(D.my)for(let i=0;i<bpFace(o);i++)m=edTurnMeta(c[3],m);bpQ.push([x,y,z,c[3],m??-1])}
  bpTotal=bpQ.length;bpSel=-1;bpHide();ST.bpN=(ST.bpN||0)+1;dirtySave=true;achieve('bp');if(ST.bpN>=6)achieve('bp6');toast('開工！'+D.n+'馬上就好')}
let bpTotal=0;
function bpPut(n){if(!bpQ.length)return;batch(()=>{for(let i=0;i<n&&bpQ.length;i++){const[x,y,z,b,s]=bpQ.shift(),k=MK(x,y,z);plants.delete(k);if(s>=0)meta.set(k,s);else meta.delete(k);setBlock(x,y,z,b);if(b!==AIR&&i%5===0)burst(x,y,z,b===WATER?GLASS:b,2)}});
  if(!bpQ.length){snd('levelup');toast('蓋好了！');dirtySave=true}else if(Math.random()<.5)snd('place')}
/* 使用藍圖：還沒選或對著天空就打開清單，選好後對著地面就開工 */
function useBlueprint(){if(mbpScan){mbpCorner();return}if(bpQ.length){toast('正在蓋，等一下');return}if(bpSel<0||sneaking()){setUI('bp');return}const o=bpSpot();if(!o){setUI('bp');return}const D=bpGet(bpSel),w=bpWhy(o,D);if(w){toast(w);snd('click');return}if(!bpHave(D.need)){toast('材料不夠');setUI('bp');return}bpBegin(o,D);swing()}
function tickBlueprint(dt){if(bpQ.length)bpPut(Math.max(1,Math.ceil(dt*bpTotal/2.5)));bpT-=dt;if(bpT>0)return;bpT=.12;const s=inv[slot];
  if(bpSel<0||!s||s.id!==BPRINT||dead||ui!==null){if(bpGhost)bpHide();return}const o=bpSpot();if(!o){if(bpGhost)bpHide();return}
  const k=[bpSel,o.x,o.y,o.z,o.f].join();if(k!==bpKey){bpKey=k;bpDraw(o,bpGet(bpSel))}bpMat.color.setHex(bpWhy(o,bpGet(bpSel))?0xff5a48:0x70c8ff)}
function renderBp(){const card=(D,i,pic,more)=>{const ok=bpHave(D.need);return`<div class="dish${ok?' ok':''}">${pic}<div class="dinfo"><b>${mbpEsc(D.n)}</b><small>${D.t}</small><div class="dneed">${D.need.map(([id,n])=>{const h=countItem(id);return`<span class="${h>=n||!survival()?'ok':''}"><img src="${iconURL(id,40)}" alt="">${iname(id)} ${survival()?Math.min(h,999)+'/':'×'}${n}</span>`}).join('')}</div>${more}</div><button type="button" data-bp="${i}">選用</button></div>`};
  $('#bplist').innerHTML=(mbpNote?`<p id="mbnote" role="status">${mbpEsc(mbpNote)}</p>`:'')+mbpTop()+(mbpForm==='name'?'':'<h3>內建設計</h3>'+BPD.map((D,i)=>card(D,i,`<img src="${iconURL(BPICON[i],48)}" alt="">`,'')).join('')+mbpList(card))}
const BPICON=[DOOR,LADDER,FARMLAND,COBBLE,WBUCKET,FENCE];
function bpPick(i){if(mbpScan)mbpStop();mbpForm=mbpNote='';mbpAsk=-1;bpSel=i;setUI(null,true);snd('pop');toast(bpHave(bpGet(i).need)?'對準地面看預覽，再按一次使用鍵就開工':'可以先看預覽，材料還不夠')}
{const box=document.createElement('div');box.id='bpbox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>建築藍圖</h2><button id="bpclose" type="button" aria-label="關閉">✕</button></div><div id="bplist"></div></div>';
  $('#letterbox').after(box);$('#bpclose').addEventListener('click',()=>setUI(null,true));box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.bp)bpPick(+b.dataset.bp);else if(b.dataset.m)mbpClick(b.dataset.m,+b.dataset.i)});
  // 存檔前先把還沒蓋完的部分蓋完，免得材料扣了房子卻少一半
  addEventListener('load',()=>{const sv=save;save=function(...a){if(bpQ.length&&ready)bpPut(1e9);return sv(...a)};const su=setUI;setUI=function(u,...r){if(u!=='bp'&&ui==='bp'){if(mbpForm==='name')mbpStop();mbpForm=mbpNote=''}if(u==='bp')renderBp();return su(u,...r)}})}
