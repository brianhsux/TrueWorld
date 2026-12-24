'use strict';
/* 自製藍圖：拿著藍圖框選自己蓋的房子，存成設計，到哪個世界都能用材料重蓋；每份設計可以轉成一段「設計碼」傳給別人。
   設計存在這台裝置上（localStorage 的 mybp），不跟著世界走。格式：{n 名稱,w,d,h 大小,base 最底層埋在地裡是 -1,L:[[x,y,z,方塊,朝向]]}，北方朝上、正面朝南 */
const MBPMAX=20,MBPLEN=24,MBPDROP=new Set([LAVA,TALLGRASS,COBWEB,TEGG,GLOWVINE,EFRAME,EFRAME_F,SPIKE,BFIRE,TRIAL,PHEAD]),MBPAS={[FURNACE_LIT]:FURNACE,[WIRE_ON]:WIRE,[LAMP_ON]:LAMP,[SUSSAND]:SAND};
let mbpScan=false,mbpNew=null,mbpForm='',mbpNote='',mbpAsk=-1,mbpShare='';const mbpPics=new Map();
const mbpEsc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mbpName=s=>[...String(s).replace(/\s+/g,' ').trim()].slice(0,12).join('')||'我的設計';
/* 這種方塊放進設計裡會變成什麼；不能重蓋的（特殊方塊、作物、岩漿）變成空的 */
function mbpBlk(b){b=MBPAS[b]??b;if(b===AIR||b===DOOR_TOP||b===WATER||b===FARMLAND)return b;return!BL[b]||BL[b].hidden||EDNEVER.has(b)||MBPDROP.has(b)||isCrop(b)?AIR:b}
/* 只留下朝向；花盆裡的花、堆肥桶的進度這類內容不跟著走，免得憑空變出東西 */
function mbpMeta(b,m){if(m==null)return undefined;const s=BL[b].shape;if(s==='logic')return m&15;if(s==='radio')return m&14;if(s==='cannon'||s==='starpj'||s==='fwbox'||s==='doll'||s==='socg'||s==='vnet'||s==='nmst'||s==='hurd'||s==='gbh'||s==='pstg'||s==='vase'||s==='wrug')return m;if(s==='gift')return m&7;if(s==='keypad'||s==='count'||s==='pinset'||s==='wheel'||s==='arcab'||s==='gasha'||s==='pzoven'||s==='lhead'||s==='dsign'||s==='dtab'||s==='hoop'||s==='auct'||s==='wsl'||s==='tent'||s==='wmill')return m&3;return b===DOOR||['ladder','vine','stair','slab','trap','gate','park','belt','lantern'].includes(s)||BL[b].front!=null||[PISTON,OBSV,DISP,ANVIL,GRIND,NOTE,CHEST,BARREL].includes(b)?m:undefined}
const mbpTurn=c=>({...c,w:c.d,d:c.w,L:c.L.map(([x,y,z,b,m])=>[c.d-1-z,y,x,b,edTurnMeta(b,m)])});
/* 把框起來的範圍變成設計；玩家面對的那一側當正面 */
function mbpFrom(r){let L=[],skip=0,n=0;edEach(r,(x,y,z)=>{const o=getBlock(x,y,z);let b=mbpBlk(o);if(b===DOOR&&(y===r.y1||getBlock(x,y+1,z)!==DOOR_TOP)||b===DOOR_TOP&&(y===r.y0||getBlock(x,y-1,z)!==DOOR))b=AIR;if(b!==o&&b===AIR)skip++;if(b)n++;L.push([x-r.x0,y-r.y0,z-r.z0,b,b?mbpMeta(b,meta.get(MK(x,y,z))):undefined])});
  // 範圍外面一圈在最底層幾乎都是實心的，代表最底層是埋在地裡的地板
  let a=0,b=0,c=0;edEach({x0:r.x0-1,x1:r.x1+1,y0:r.y0,y1:r.y0,z0:r.z0-1,z1:r.z1+1},(x,y,z)=>{if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return;c++;if(SOLID[getBlock(x,y,z)])a++;if(SOLID[getBlock(x,y+1,z)])b++});const base=a>c*.6&&b<c*.5?-1:0;
  if(base)L=L.map(q=>q[1]===0&&[GRASS,DIRT,SAND,STONE,SNOW].includes(q[3])?(n--,null):q).filter(Boolean);
  let D={n:'我的設計',w:r.x1-r.x0+1,d:r.z1-r.z0+1,h:r.y1-r.y0+1,base,L};const t=4-(Math.round(-P.yaw/(Math.PI/2))&3)&3;for(let i=0;i<t;i++)D=mbpTurn(D);return{D,skip,n}}
const mbpWhy=r=>{const s=edSize(r);return Math.max(...s)>MBPLEN?'設計一邊最多 '+MBPLEN+' 格':edWhy(r)};
/* 轉成藍圖用的樣子（和內建設計同一種格式，多一欄朝向） */
function mbpUse(D){const need=new Map();for(const[,,,b]of D.L){const id=b===WATER?WBUCKET:b===FARMLAND?DIRT:b===DOOR_TOP?0:b;if(id)need.set(id,b===WATER?1:(need.get(id)||0)+1)}
  return{n:D.n,t:`${D.w} × ${D.d}，高 ${D.h}`,c:D.L.map(([x,y,z,b,m])=>[x-(D.w>>1),y+D.base,D.d-1-z,b,null,m]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]),need:[...need].sort((a,b)=>b[1]-a[1]),my:D}}
/* ---- 設計碼 ---- */
const mbpSum=s=>{let h=7;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return(h>>>0).toString(36)};
function mbpCode(D){const pal=[],ix=new Map(),runs=[];const G=new Map(D.L.map(c=>[c[0]+c[2]*D.w+c[1]*D.w*D.d,c]));for(let i=0;i<D.w*D.d*D.h;i++){const c=G.get(i),k=c?c[3]+(c[4]!=null?'_'+c[4]:''):'x';if(!ix.has(k)){ix.set(k,pal.length);pal.push(k)}const v=ix.get(k),l=runs[runs.length-1];if(l&&l[0]===v)l[1]++;else runs.push([v,1])}
  const s=[encodeURIComponent(D.n),D.w,D.d,D.h,D.base,pal.join(','),runs.map(([v,n])=>v.toString(36)+(n>1?'.'+n.toString(36):'')).join(',')].join('|');return'TW1-'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'.'+mbpSum(s)}
/* 讀設計碼；壞掉、太大或含有不認識的方塊就回傳 null */
function mbpRead(t){try{const m=/TW1-([\w-]+)\.([a-z0-9]+)/.exec(String(t).replace(/\s+/g,''));if(!m||m[1].length>200000)return null;const s=atob(m[1].replace(/-/g,'+').replace(/_/g,'/'));if(mbpSum(s)!==m[2])return null;const q=s.split('|');if(q.length!==7)return null;
  const[w,d,h,base]=q.slice(1,5).map(Number);if(![w,d,h].every(v=>Number.isInteger(v)&&v>0&&v<=MBPLEN)||base!==0&&base!==-1)return null;
  const pal=q[5].split(',').map(k=>{if(k==='x')return null;const[b,a]=k.split('_').map(Number);if(!Number.isInteger(b)||b<0||b&&!isBlock(b)||mbpBlk(b)!==b||a!=null&&!(Number.isInteger(a)&&a>=0&&a<32))throw 0;return[b,b?mbpMeta(b,a):undefined]}),L=[];let i=0;
  for(const u of q[6].split(',')){const[v,n]=u.split('.').map(e=>parseInt(e,36)),p=pal[v];if(p===undefined)return null;for(let k=0;k<(n||1);k++,i++){if(i>=w*d*h)return null;if(p)L.push([i%w,i/(w*d)|0,(i/w|0)%d,p[0],p[1]])}}
  return i===w*d*h&&L.some(c=>c[3])?{n:mbpName(decodeURIComponent(q[0])),w,d,h,base,L}:null}catch(_){return null}}
/* ---- 存放 ---- */
let mbpAll=(()=>{try{return JSON.parse(localStorage.getItem('mybp')||'[]').map(mbpRead).filter(Boolean)}catch(_){return[]}})(),mbpUsed=mbpAll.map(mbpUse);
function mbpStore(){mbpUsed=mbpAll.map(mbpUse);try{localStorage.setItem('mybp',JSON.stringify(mbpAll.map(mbpCode)));return true}catch(_){toast('裝置空間不夠，設計沒有存起來');return false}}
function mbpAdd(D){if(mbpAll.length>=MBPMAX){mbpNote='最多存 '+MBPMAX+' 份，先刪掉一些';return false}mbpAll.push(D);mbpStore();achieve('mybp');return true}
const bpGet=i=>i<BPD.length?BPD[i]:mbpUsed[i-BPD.length];
/* ---- 縮圖：等角畫出整棟 ---- */
function mbpPic(D){const key=mbpCode(D);if(mbpPics.has(key))return mbpPics.get(key);const S=144,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;const G=new Map(D.L.map(q=>[MK(q[0],q[1],q[2]),q[3]])),at=(x,y,z)=>G.get(MK(x,y,z))||AIR,full=b=>b&&!BL[b].shape&&!TRANSP[b];
  const u=Math.min(S/(D.w+D.d),S/((D.w+D.d)/2+D.h)),ox=(S-(D.w+D.d)*u)/2,H0=((D.w+D.d)/2+D.h)*u,oy=(S-H0)/2+D.h*u+D.d*u/2;
  const f=(t,a,dark)=>{c.setTransform(...a);c.drawImage(atlas,(t%AW)*16,(t/AW|0)*16,16,16,0,0,16.6,16.6);if(dark){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(0,0,0,${dark})`;c.fillRect(0,0,16.6,16.6);c.globalCompositeOperation='source-over'}};
  // z 是南北（大的在南、靠近看的人），x 是東西
  for(let y=0;y<D.h;y++)for(let z=0;z<D.d;z++)for(let x=0;x<D.w;x++){const b=at(x,y,z);if(!b||full(at(x,y+1,z))&&full(at(x,y,z+1))&&full(at(x+1,y,z)))continue;const F=FACES[b],sh=BL[b].shape,k=u/16,q=D.d-1-z,X=ox+(x+q)*u,Y=oy+(x-q)*u/2-(y+1)*u,fl=sh==='slab'||sh==='carpet'?.5:0;
    if(isPlant(b)||['ladder','door','vine','fence','gate','lantern'].includes(sh)){f(F[0],[k,k/2,0,k,X+u*.3,Y-u*.1],0);continue}
    f(F[0],[k,-k/2,k,k/2,X,Y+fl*u],0);const s=BL[b].front??F[1];f(s,[k,k/2,0,k*(1-fl),X,Y+fl*u],.18);f(F[1],[k,-k/2,0,k*(1-fl),X+u,Y+u/2+fl*u],.38)}
  c.setTransform(1,0,0,1,0,0);const r=cv.toDataURL();mbpPics.set(key,r);return r}
/* ---- 框選 ---- */
function mbpStart(){if(inTower()){toast('塔裡不能掃描');return}mbpScan=true;edA=edB=null;edPaste=false;edTag='';bpSel=-1;bpHide();setUI(null,true);toast('對著建築的一個角按使用鍵，再對著斜對角按一次')}
function mbpCorner(){if(performance.now()-edLast<250)return;edLast=performance.now();swing();snd('click');if(sneaking()){mbpStop();toast('不掃描了');return}const h=edAim(),p=[h.x,Math.max(1,Math.min(H-1,h.y)),h.z];edTag='';if(!edA){edA=p;toast('再對著斜對角按一次；高度不夠等一下可以調');return}
  edB=p;const w=mbpWhy(edDim());if(w){edB=null;toast(w);return}mbpForm='name';mbpFit();setUI('bp')}
/* 自動往上長到沒有東西為止，玩家不用爬到屋頂上選 */
function mbpFit(){const r=edDim();for(let y=r.y1+1;y<H-1&&y-r.y0<MBPLEN;y++){let any=false;edEach({...r,y0:y,y1:y},(a,b,c)=>{const o=getBlock(a,b,c);if(o&&!BPNAT.has(o)&&!isPlant(o))any=true});if(!any)break;r.y1=y}edA=[r.x0,r.y0,r.z0];edB=[r.x1,r.y1,r.z1];edTag='';mbpNew=mbpFrom(edDim())}
function mbpStop(){mbpScan=false;mbpNew=null;mbpForm='';edA=edB=null;edTag=''}
function mbpGrow(n){const r=edDim();r.y1=Math.max(r.y0,Math.min(H-1,r.y0+MBPLEN-1,r.y1+n));edB=[r.x1,r.y1,r.z1];edA=[r.x0,r.y0,r.z0];edTag='';const nm=mbpNew.D.n;mbpNew=mbpFrom(edDim());mbpNew.D.n=nm}
/* ---- 藍圖面板多出來的部分 ---- */
function mbpTop(){if(mbpForm==='name'&&mbpNew){const{D,skip,n}=mbpNew;return`<div class="mbf"><img class="mbp" src="${mbpPic(D)}" alt="設計的樣子"><div><p>${D.w} × ${D.d}，高 ${D.h}，${n} 個方塊${skip?`；有 ${skip} 格不能重蓋，會留空`:''}</p><div class="mbr"><span>高度</span><button type="button" data-m="low">−</button><button type="button" data-m="high">＋</button></div><input id="mbname" maxlength="12" value="${mbpEsc(D.n)}" aria-label="設計名稱" autocomplete="off" enterkeyhint="done"><div class="mbr"><button type="button" data-m="save"${n?'':' disabled'}>存起來</button><button type="button" data-m="cancel">不要了</button></div></div></div>`}
  if(mbpForm==='code')return`<div class="mbf"><textarea id="mbcode" rows="3" placeholder="把設計碼貼在這裡" aria-label="設計碼" autocomplete="off" spellcheck="false"></textarea><div class="mbr"><button type="button" data-m="load">加入</button><button type="button" data-m="cancel">取消</button></div></div>`;
  if(mbpForm==='share')return`<div class="mbf"><textarea id="mbcode" rows="3" readonly aria-label="設計碼">${mbpShare}</textarea><div class="mbr"><button type="button" data-m="cancel">好了</button></div></div>`;
  return`<div class="mbr mbtop"><button type="button" data-m="scan">掃描我的建築</button><button type="button" data-m="code">貼上設計碼</button></div>`}
function mbpList(card){return`<h3>我的設計</h3>`+(mbpUsed.map((D,i)=>card(D,i+BPD.length,`<img class="mbp" src="${mbpPic(D.my)}" alt="">`,`<div class="mbr"><button type="button" data-m="share" data-i="${i}">設計碼</button><button type="button" data-m="del" data-i="${i}">${mbpAsk===i?'確定刪除':'刪除'}</button></div>`)).join('')||'<p class="mbno">還沒有。按「掃描我的建築」，框選自己蓋的東西就能存一份。</p>')}
function mbpClick(m,i){mbpNote='';if(m!=='del')mbpAsk=-1;
  if(m==='scan'){mbpStart();return}if(m==='code')mbpForm='code';else if(m==='cancel'){if(mbpScan)mbpStop();mbpForm=''}
  else if(m==='low'||m==='high'){mbpNew.D.n=$('#mbname').value;mbpGrow(m==='low'?-1:1)}
  else if(m==='save'){const D=mbpNew.D;D.n=mbpName($('#mbname').value);if(mbpAdd(D)){mbpStop();mbpNote='「'+D.n+'」存好了，在下面的我的設計裡'}}
  else if(m==='load'){const D=mbpRead($('#mbcode').value);if(!D)mbpNote='這段設計碼不對，可能沒有複製完整';else if(mbpAdd(D)){mbpForm='';mbpNote='加入了「'+D.n+'」'}else return renderBp();if(!D){const v=$('#mbcode').value;renderBp();$('#mbcode').value=v;return}}
  else if(m==='share'){mbpShare=mbpCode(mbpAll[i]);mbpForm='share';mbpNote='把這段設計碼傳給別人，對方在藍圖裡按「貼上設計碼」就能用';renderBp();const t=$('#mbcode');t.select();if(navigator.clipboard)navigator.clipboard.writeText(mbpShare).then(()=>{mbpNote='設計碼複製好了，傳給別人就能用';const e=$('#mbnote');if(e)e.textContent=mbpNote},()=>{});$('#bplist').scrollTop=0;return}
  else if(m==='del'){if(mbpAsk!==i){mbpAsk=i}else{mbpAsk=-1;const D=mbpAll.splice(i,1)[0];bpSel=-1;mbpStore();mbpNote='刪掉了「'+D.n+'」'}}
  const t=$('#bplist').scrollTop;renderBp();if(m!=='code')$('#bplist').scrollTop=m==='del'?t:0}
$('#bpbox').addEventListener('keydown',e=>{if(!e.target.matches('input,textarea'))return;if(e.code==='Escape'||e.code==='Enter'&&e.target.id==='mbname'){e.preventDefault();e.target.blur()}e.stopPropagation()});
