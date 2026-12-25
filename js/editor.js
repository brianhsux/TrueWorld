'use strict';
/* 建造魔杖（創造模式）：對兩個角各按一次使用鍵選出範圍，就能填滿、做空心、圍牆、換方塊、清空、複製貼上和旋轉，都可以復原。
   裝著東西的箱子、傳送門這類方塊不會被蓋掉；改動分幾幀做完，存檔前會先做完。復原紀錄只留在這次遊玩 */
const EDMAX=20000,EDLEN=64,EDUNDO=12;
let edA=null,edB=null,edClip=null,edPaste=false,edAir=false,edBlk=PLANKS,edFrom=null,edMore=false,edQ=[],edJob=null,edUn=[],edRe=[],edLast=0,edT=0,edTag='',edMsg='';
const EDBOX=new Set([CHEST,BARREL,DISP,TROUGH,AUTOC,MILLB,STALL,HOPPER]),EDFUR=new Set([FURNACE,FURNACE_LIT]),
  EDNEVER=new Set([BEDROCK,PORTAL,VPORTAL,EFRAME,EFRAME_F,SPAWNER,VCHEST,WAYST,BEACON,TOWNB,MUSEB,STALL,DEPOT,JUKEBOX,BREW,AUTOC,PHEAD,CAMPFIRE,BEENEST,COOKPOT]);
/* 可以拿來填的方塊：整塊的、半磚、玻璃這類，不含要靠旁邊支撐或有朝向的 */
const edBlocks=()=>PAL.filter(b=>isBlock(b)&&b!==AIR&&!EDNEVER.has(b)&&!EDBOX.has(b)&&!EDFUR.has(b)&&!isPlant(b)&&(!BL[b].shape||BL[b].shape==='slab'||BL[b].shape==='fence')&&b!==SUSSAND);
const edDim=()=>edA&&edB?{x0:Math.min(edA[0],edB[0]),x1:Math.max(edA[0],edB[0]),y0:Math.min(edA[1],edB[1]),y1:Math.max(edA[1],edB[1]),z0:Math.min(edA[2],edB[2]),z1:Math.max(edA[2],edB[2])}:null;
const edSize=r=>[r.x1-r.x0+1,r.z1-r.z0+1,r.y1-r.y0+1],edVol=r=>edSize(r).reduce((a,b)=>a*b,1);
function edEach(r,fn){for(let y=r.y0;y<=r.y1;y++)for(let z=r.z0;z<=r.z1;z++)for(let x=r.x0;x<=r.x1;x++)fn(x,y,z)}
/* 這個範圍現在能不能動；可以就回傳空字串 */
function edWhy(r){if(!r)return'先選好兩個角';const s=edSize(r);if(Math.max(...s)>EDLEN)return'一邊最多 '+EDLEN+' 格';if(edVol(r)>EDMAX)return'範圍太大了，最多 '+EDMAX+' 格';if(r.y0<1||r.y1>=thmH(r.x0>>4,r.z0>>4))return'太高或太低了';
  for(let x=r.x0>>4;x<=r.x1>>4;x++)for(let z=r.z0>>4;z<=r.z1>>4;z++)if(!loadedAt(x*CS,z*CS))return'那邊還沒載入，走近一點';return''}
/* 不能蓋掉的格子：特殊方塊、裝著東西或還沒打開過的箱子、被範圍切成一半的門、掛著裝飾的格子 */
function edLocked(x,y,z,b,r,deco){if(EDNEVER.has(b))return true;const k=MK(x,y,z);if(deco.has(k))return true;
  if(EDBOX.has(b)||EDFUR.has(b)){const c=(EDFUR.has(b)?furnaces:chests).get(k);if(c)return c.s.some(Boolean);const e=edits.get(K(x>>4,z>>4));return!(e&&e.has((x&15)+(z&15)*CS+y*CSCS))}
  return b===DOOR&&y+1>r.y1||b===DOOR_TOP&&y-1<r.y0}
/* 把一串 [x,y,z,方塊,朝向] 排進去做；記下原本的樣子才能復原 */
function edRun(name,L,r,undoing){const deco=new Set(decor.map(d=>MK(d.x,d.y,d.z)));let kept=0;const Q=[];
  for(const c of L){const[x,y,z,b,m]=c,o=getBlock(x,y,z),om=meta.get(MK(x,y,z));if(o===b&&om===m)continue;if(edLocked(x,y,z,o,r,deco)){kept++;continue}Q.push([x,y,z,b,m,o,om])}
  edQ=Q;edJob={name,n:Q.length,kept,rec:{w:edWorld(),name,r,L:Q.map(c=>[c[0],c[1],c[2],c[5],c[6]])},undoing};if(!Q.length){edJob=null;edTell(kept?'範圍裡都是不能動的東西':'沒有東西要改');return 0}return Q.length}
/* 只認種子：世界編號要等清單讀完才補上，中途會變；換世界時 newWorld 會清掉紀錄，切換世界則會重新載入 */
const edWorld=()=>String(seed);
function edTell(t){edMsg=t;if(ui==='ed')renderEd();else toast(t)}
function edPut(n){if(!edQ.length)return;const touched=[];batch(()=>{for(let i=0;i<n&&edQ.length;i++){const[x,y,z,b,m,o]=edQ.shift(),k=MK(x,y,z);plants.delete(k);if(isLiq(o))flowDist.delete(k);if(EDBOX.has(o))chests.delete(k);if(EDFUR.has(o))furnaces.delete(k);if(m==null)meta.delete(k);else meta.set(k,m);setBlock(x,y,z,b);if(b===DAYSEN)addDaySensor(x,y,z);if(!SOLID[b])touched.push([x,y,z])}});
  if(decor.length)for(const[x,y,z]of touched)decorSupport(x,y,z);
  if(edQ.length)return;const J=edJob;edJob=null;dirtySave=true;snd('place');
  if(J.undoing===1)edRe.push(J.rec);else{edUn.push(J.rec);if(edUn.length>EDUNDO)edUn.shift();if(!J.undoing)edRe=[]}
  // 自己被埋住就往上移到有空間的地方
  const px=Math.floor(P.p.x),pz=Math.floor(P.p.z);let y=Math.floor(P.p.y+.01);if(SOLID[getBlock(px,y,pz)]||SOLID[getBlock(px,y+1,pz)]){while(y<HX&&(SOLID[getBlock(px,y,pz)]||SOLID[getBlock(px,y+1,pz)]))y++;P.p.y=y+.01;P.v.y=0;P.fallY=null}
  edTell(J.name+'好了，改了 '+J.n+' 格'+(J.kept?'；有 '+J.kept+' 格不能動，留著沒改':''))}
/* 轉向 90 度（從上面看順時針）：每種方塊記朝向的方式不一樣 */
const EDFACE={0:4,4:1,1:5,5:0,2:2,3:3},EDSTAIR={0:2,2:1,1:3,3:0};
function edTurnMeta(b,m){const B=BL[b],s=B&&B.shape;if(m==null){if(s==='gate'||s==='park')return 1;if(b===ANVIL||b===GRIND)return 1;return m}
  if(b===DOOR)return m&~3|(m+1&3);if(s==='cannon')return m&~7|(m+2&7);if(s==='ladder'||s==='vine'||s==='logic'||s==='keypad'||s==='count'||s==='pinset'||s==='wheel'||s==='arcab'||s==='gasha'||s==='doll'||s==='socg'||s==='vnet'||s==='nmst'||s==='hurd'||s==='gbh'||s==='pstg'||s==='dmno'||s==='loom'||s==='pzoven'||s==='lhead'||s==='dsign'||s==='dtab'||s==='hoop'||s==='auct'||s==='wsl'||s==='tent'||s==='wmill'||s==='belt')return m&~3|(m+1&3);if(s==='trap')return m&~3|(m+3&3);if(s==='stair')return m&~3|EDSTAIR[m&3];if(s==='gate'||s==='park'||b===ANVIL||b===GRIND)return m^1;
  if(B&&(B.front!=null||b===PISTON||b===OBSV||b===DISP)||EDBOX.has(b)&&b!==HOPPER)return EDFACE[m]??m;return m}
function edTurn(){const c=edClip;if(!c)return;edClip={w:c.d,d:c.w,h:c.h,L:c.L.map(([x,y,z,b,m])=>[c.d-1-z,y,x,rodTurn(b),edTurnMeta(b,m)])};edTag=''}
function edCopy(r){const L=[];let n=0;edEach(r,(x,y,z)=>{let b=getBlock(x,y,z);if(EDNEVER.has(b)||b===DOOR&&(y===r.y1||getBlock(x,y+1,z)!==DOOR_TOP)||b===DOOR_TOP&&(y===r.y0||getBlock(x,y-1,z)!==DOOR))b=AIR;if(b)n++;L.push([x-r.x0,y-r.y0,z-r.z0,b,b?meta.get(MK(x,y,z)):undefined])});
  if(!n){edTell('範圍裡是空的');return 0}edClip={w:r.x1-r.x0+1,d:r.z1-r.z0+1,h:r.y1-r.y0+1,L};edTag='';return n}
/* 準心指到哪一格；對著天空就取前方五格 */
function edAim(){const h=ray(48);if(h)return h;const d=new THREE.Vector3();camera.getWorldDirection(d);return{x:Math.floor(camera.position.x+d.x*5),y:Math.floor(camera.position.y+d.y*5),z:Math.floor(camera.position.z+d.z*5),n:[0,0,0],b:0}}
function edSpot(){const h=edAim(),c=edClip,x=h.x+h.n[0],z=h.z+h.n[2],y=h.b&&isPlant(h.b)?h.y:h.y+Math.max(0,h.n[1]);const x0=x-(c.w>>1),z0=z-(c.d>>1);return{x0,y0:y,z0,x1:x0+c.w-1,y1:y+c.h-1,z1:z0+c.d-1}}
const edAt=(r,air)=>edClip.L.filter(c=>air||c[3]!==AIR).map(([x,y,z,b,m])=>[r.x0+x,r.y0+y,r.z0+z,b,m]);
/* 每個動作：回傳要改的格子 */
const EDOPS={
  fill:['填滿',(r,b)=>{const L=[];edEach(r,(x,y,z)=>L.push([x,y,z,b]));return L}],
  shell:['做空心',(r,b)=>{const L=[];edEach(r,(x,y,z)=>L.push([x,y,z,x===r.x0||x===r.x1||z===r.z0||z===r.z1||y===r.y0||y===r.y1?b:AIR]));return L}],
  wall:['圍牆',(r,b)=>{const L=[];edEach(r,(x,y,z)=>{if(x===r.x0||x===r.x1||z===r.z0||z===r.z1)L.push([x,y,z,b])});return L}],
  swap:['換方塊',(r,b)=>{const L=[];edEach(r,(x,y,z)=>{if(getBlock(x,y,z)===edFrom)L.push([x,y,z,b])});return L}],
  clear:['清空',r=>{const L=[];edEach(r,(x,y,z)=>L.push([x,y,z,AIR]));return L}]};
function edDo(a){if(edQ.length){edTell('還在做，等一下');return}edMsg='';const r=edDim();
  if(a==='undo'||a==='redo'){const S=a==='undo'?edUn:edRe,w=edWorld();while(S.length&&S[S.length-1].w!==w)S.pop();const e=S[S.length-1];if(!e){edTell(a==='undo'?'沒有可以復原的':'沒有可以重做的');return}const y=edWhy(e.r);if(y&&!/最多/.test(y)){edTell(y);return}S.pop();edRun(a==='undo'?'復原':'重做',e.L,e.r,a==='undo'?1:2);return}
  if(a==='again'){edA=edB=null;edPaste=false;setUI(null,true);toast('對著第一個角按使用鍵');return}
  if(a==='paste'){if(!edClip){edTell('先複製一個範圍');return}edPaste=true;edTag='';setUI(null,true);toast('對準要貼的地方，按使用鍵貼上');return}
  if(a==='stop'){edPaste=false;renderEd();return}if(a==='turn'){edTurn();edTell('轉了 90 度');return}if(a==='air'){edAir=!edAir;renderEd();return}
  const w=edWhy(r);if(w){edTell(w);return}
  if(a==='save'){const y=mbpWhy(r);if(y){edTell(y);return}mbpScan=true;mbpForm='name';mbpNote='';mbpNew=mbpFrom(r);setUI('bp');return}
  if(a==='copy'){const n=edCopy(r);if(n)edTell('複製了 '+n+' 格，按「貼上」放到別的地方');return}
  if(a==='swap'&&edFrom==null){edTell('先在「範圍裡有」點一種要換掉的方塊');return}
  const O=EDOPS[a];if(O)edRun(O[0],O[1](r,edBlk),r)}
/* 往外推或往內縮：上面、下面、四周 */
function edGrow(d,n){const r=edDim();if(!r)return;if(d==='up')r.y1=Math.max(r.y0,Math.min(thmH(Math.floor(P.p.x)>>4,Math.floor(P.p.z)>>4)-1,r.y1+n));else if(d==='down')r.y0=Math.min(r.y1,Math.max(1,r.y0-n));else{if(n<0&&(r.x1-r.x0<2||r.z1-r.z0<2))return;r.x0-=n;r.x1+=n;r.z0-=n;r.z1+=n}edA=[r.x0,r.y0,r.z0];edB=[r.x1,r.y1,r.z1];edTag='';edMsg='';renderEd()}
/* 使用鍵：第一下、第二下選角，之後打開選單；貼上時就貼 */
function useEditor(){if(survival()){toast('建造魔杖只有創造模式能用');return}if(inTower()){toast('塔裡不能放東西');return}const t=performance.now();if(t-edLast<250)return;edLast=t;swing();if(edQ.length){toast('還在做，等一下');return}
  if(sneaking()){setUI('ed');return}if(edPaste&&edClip){const r=edSpot(),w=edWhy(r);if(w){toast(w);snd('click');return}edRun('貼上',edAt(r,edAir),r);return}
  if(edA&&edB){setUI('ed');return}const h=edAim(),p=[h.x,Math.max(1,Math.min(thmH(Math.floor(P.p.x)>>4,Math.floor(P.p.z)>>4)-1,h.y)),h.z];snd('click');edTag='';if(!edA){edA=p;toast('第一個角選好了，再對著對角按一次');return}edB=p;const w=edWhy(edDim());if(w){edB=null;toast(w);return}setUI('ed')}
/* 畫面上的框和貼上預覽 */
const edBox=(()=>{const g=new THREE.Group(),b=new THREE.BoxGeometry(1,1,1),l=new THREE.LineSegments(new THREE.EdgesGeometry(b),new THREE.LineBasicMaterial({color:0xffd45a})),f=new THREE.Mesh(b,new THREE.MeshBasicMaterial({color:0xffd45a,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));g.add(l,f);g.visible=false;g.renderOrder=6;scene.add(g);return g})();
let edGhost=null;function edHide(){edBox.visible=false;edTag='';if(edGhost){scene.remove(edGhost);edGhost.dispose();edGhost=null}}
function edShow(r,ok){const s=edSize(r);edBox.visible=true;edBox.scale.set(s[0]+.02,s[2]+.02,s[1]+.02);edBox.position.set((r.x0+r.x1+1)/2,(r.y0+r.y1+1)/2,(r.z0+r.z1+1)/2);const c=ok?0xffd45a:0xff5a48;edBox.children[0].material.color.setHex(c);edBox.children[1].material.color.setHex(c)}
function edDraw(r){const L=edAt(r,false).slice(0,5000);if(edGhost){scene.remove(edGhost);edGhost.dispose()}edGhost=new THREE.InstancedMesh(bpGeo,bpMat,L.length);edGhost.frustumCulled=false;edGhost.renderOrder=6;const m=new THREE.Matrix4();L.forEach((c,i)=>{m.makeTranslation(c[0]+.5,c[1]+.5,c[2]+.5);edGhost.setMatrixAt(i,m)});scene.add(edGhost)}
function tickEditor(dt){if(edQ.length)edPut(1500);if((edT-=dt)>0)return;edT=.08;const s=inv[slot];if(!s||!(s.id===EDWAND&&!survival()||s.id===BPRINT&&mbpScan)||dead||ui!==null&&ui!=='ed'&&ui!=='bp'){if(edBox.visible)edHide();return}
  let r=edDim(),live=false;if(edPaste&&edClip){r=edSpot();live=true}else if(!edA||!edB){const h=edAim(),p=[h.x,h.y,h.z],a=edA||p;r={x0:Math.min(a[0],p[0]),x1:Math.max(a[0],p[0]),y0:Math.min(a[1],p[1]),y1:Math.max(a[1],p[1]),z0:Math.min(a[2],p[2]),z1:Math.max(a[2],p[2])}}
  const k=Object.values(r).join()+live;if(k===edTag)return;edTag=k;edShow(r,!edWhy(r));if(live)edDraw(r);else if(edGhost){scene.remove(edGhost);edGhost.dispose();edGhost=null}}
/* ---- 選單 ---- */
const edBtn=(a,ic,t,off)=>`<button type="button" data-a="${a}"${off?' disabled':''}><img src="${iconURL(ic,40)}" alt="">${t}</button>`,edChip=(k,id,t,on)=>`<button type="button" class="edc" data-${k}="${id}" aria-pressed="${on}" aria-label="${iname(id)}" title="${iname(id)}"><img src="${iconURL(id,40)}" alt="">${t}</button>`;
function edCount(r){const M=new Map();if(!edWhy(r))edEach(r,(x,y,z)=>{const b=getBlock(x,y,z);if(b!==AIR&&b!==DOOR_TOP)M.set(b,(M.get(b)||0)+1)});return[...M].sort((a,b)=>b[1]-a[1])}
function renderEd(){const r=edDim(),S=r&&edSize(r),C=r?edCount(r):[],w=r?edWhy(r):'',B=edBlocks(),hot=[...new Set([edBlk,...inv.slice(0,9).filter(s=>s&&B.includes(s.id)).map(s=>s.id)])];if(edFrom!=null&&!C.some(c=>c[0]===edFrom))edFrom=null;const step=(d,t)=>`<div class="eds"><span>${t}</span><button type="button" data-g="${d}" data-n="-1" aria-label="${t}縮小">−</button><button type="button" data-g="${d}" data-n="1" aria-label="${t}擴大">＋</button></div>`;
  $('#edinfo').textContent=edMsg||w||(r?`${S[0]} × ${S[1]}，高 ${S[2]}，共 ${edVol(r)} 格`:'還沒選範圍：關掉選單，對兩個角各按一次使用鍵');
  $('#edbody').innerHTML=(edPaste?`<h3>正在貼上</h3><div class="edacts">${edBtn('turn',COMPASS,'轉 90 度')}${edBtn('air',GLASS,edAir?'空格也貼：開':'空格也貼：關')}${edBtn('stop',DOOR,'結束貼上')}</div>`:'')+
    (r?`<h3>調整範圍</h3><div class="edsteps">${step('up','上面')}${step('down','下面')}${step('side','四周')}</div>`:'')+
    `<h3>用這種方塊：${iname(edBlk)}</h3><div class="edpick">${(edMore?B:hot).map(b=>edChip('b',b,'',b===edBlk)).join('')}<button type="button" class="edmore" data-a="more">${edMore?'收起來':'全部方塊'}</button></div>`+
    (C.length?`<h3>範圍裡有${edFrom!=null?'：要換掉'+iname(edFrom):'（點一種來換掉）'}</h3><div class="edpick">${C.slice(0,14).map(([b,n])=>edChip('f',b,'<b>'+n+'</b>',b===edFrom)).join('')}</div>`:'')+
    `<h3>動作</h3><div class="edacts">${edBtn('fill',edBlk,'填滿',!r)}${edBtn('shell',GLASS,'做空心',!r)}${edBtn('wall',FENCE,'圍牆',!r)}${edBtn('swap',DYE,'換方塊',!r||edFrom==null)}${edBtn('clear',BUCKET,'清空',!r)}${edBtn('copy',BPRINT,'複製',!r)}${edBtn('paste',FRAME,'貼上',!edClip)}${edBtn('save',BOOKI,'存成藍圖',!r)}${edBtn('undo',CLOCK,'復原',!edUn.length)}${edBtn('redo',ARROW,'重做',!edRe.length)}${edBtn('again',EDWAND,'重選範圍')}</div>`}
{const box=document.createElement('div');box.id='edbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>建造魔杖</h2><button id="edclose" type="button" aria-label="關閉">✕</button></div><div id="edinfo" role="status"></div><div id="edbody"></div></div>';$('#letterbox').after(box);$('#edclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null,true);return}const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,t=$('#edbody').scrollTop;if(d.a==='more'){edMore=!edMore;renderEd()}else if(d.a){snd('pop');edDo(d.a)}else if(d.g)edGrow(d.g,+d.n);else if(d.b){edBlk=+d.b;edMsg='';renderEd()}else if(d.f){edFrom=edFrom===+d.f?null:+d.f;edMsg='';renderEd()}else return;$('#edbody').scrollTop=t});
  addEventListener('load',()=>{const sv=save;save=function(...a){if(edQ.length&&ready)edPut(1e9);return sv(...a)};const su=setUI;setUI=function(u,...r){if(u==='ed'){edMsg='';renderEd()}return su(u,...r)};
    const f=tickFurn;tickFurn=function(dt){f(dt);tickEditor(dt)};const nw=newWorld;newWorld=function(...a){edQ=[];edJob=null;mbpStop();edPaste=false;edUn=[];edRe=[];edHide();return nw(...a)}})}
