'use strict';
/* 農牧自動化：
   水邊的作物長得比較快（田地周圍四格內有水）；灑水器讓四格內的作物長得更快，冬天也照樣長；
   收割機每隔幾秒收一株成熟的作物並重新種下，收成放進緊鄰的箱子；飼料槽放進飼料，附近的動物會自己來吃並生寶寶；
   鐮刀對著作物使用，一次收成 5×5 並重新種下 */
const FARMR=4;let rcScan=0,rcT=0,rcFeed=0,rcFx=0;const rcL={[SPRINK]:[],[HARV]:[],[TROUGH]:[],[GTR]:[],[GTN]:[],[DRAIL]:[],[PKW]:[],[PKC]:[],[PKS]:[],[BELT]:[],[RDTX]:[],[RDRX]:[],[STARPJ]:[],[KEYPAD]:[],[COUNTR]:[],[PINSET]:[],[FWBOX]:[]};
function rcScanNow(){for(const k in rcL)rcL[k].length=0;const a=Math.floor(P.p.x)>>4,b=Math.floor(P.p.z)>>4;
  for(let cx=a-4;cx<=a+4;cx++)for(let cz=b-4;cz<=b+4;cz++){const e=edits.get(K(cx,cz));if(e)for(const[i,v]of e)if(rcL[v])rcL[v].push([cx*CS+i%CS,Math.floor(i/CSCS),cz*CS+Math.floor(i/CS)%CS])}}
const sprinkled=(x,y,z)=>rcL[SPRINK].some(s=>Math.abs(s[0]-x)<=FARMR&&Math.abs(s[2]-z)<=FARMR&&Math.abs(s[1]-y)<=2&&getBlock(s[0],s[1],s[2])===SPRINK);
/* 田地旁有沒有水；作物每秒都會問，所以記住結果 20 秒 */
const wetMemo=new Map();
function nearWater(x,y,z){const k=MK(x,y,z),m=wetMemo.get(k),n=performance.now();if(m&&n-m[1]<20000)return m[0];let w=false;for(let a=-FARMR;a<=FARMR&&!w;a++)for(let b=-FARMR;b<=FARMR;b++)if(getBlock(x+a,y-1,z+b)===WATER){w=true;break}if(wetMemo.size>4000)wetMemo.clear();wetMemo.set(k,[w,n]);return w}
/* 作物這一秒會不會長一階 */
function cropGrows(x,y,z){const s=sprinkled(x,y,z);if(season===3&&!s&&Math.random()<.7)return false;return Math.random()<(1+rainAmt)*(s?2.4:nearWater(x,y,z)?1.6:1)/22}
/* 收成一株並重新種下；種子或果實扣掉一個當作種下去的 */
const SEEDOF={[WHEAT0]:SEEDS,[CARROT0]:CARROT,[POTATO0]:POTATO,[TOMATO0]:TOMATO,[CORN0]:CORN};
function reap(x,y,z){const b=getBlock(x,y,z);if(!cropRipe(b))return null;const c=cropBase(b),r=drops(b).map(d=>[...d]);const s=r.find(d=>d[0]===SEEDOF[c]);if(s)s[1]--;setBlock(x,y,z,c);plants.set(MK(x,y,z),1);burst(x,y,z,b,5,.7);return r.filter(d=>d[1]>0)}
const chestNear=(x,y,z)=>{for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0],[0,1,0]]){const q=getBlock(x+a,y+b,z+c);if(q===CHEST||q===BARREL)return MK(x+a,y+b,z+c)}return null};
function harvestOne(x,y,z){for(let r=1;r<=FARMR;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;for(let h=1;h>=-1;h--){const L=reap(x+a,y+h,z+b);if(!L)continue;
    const k=chestNear(x,y,z),c=k&&getChest(k);for(const[id,n]of L){const l=c?putInto(c,id,n):n;if(l>0)spawnItem(id,l,x+.5,y+1.2,z+.5,0,2,0)}if(c&&curChest===c)renderInv();glowBurst(x+a+.5,y+h+.6,z+b+.5,0xffd860,4,.8);dirtySave=true;achieve('harvm');return true}}return false}
/* 飼料槽：八格內同種動物少於八隻時，餵飽兩隻讓牠們生寶寶 */
function troughFeed(x,y,z){const c=chests.get(MK(x,y,z));if(!c||!c.s.some(Boolean))return false;const near=mobs.filter(m=>!m.dead&&BREED[m.type]&&Math.hypot(m.p.x-x-.5,m.p.z-z-.5)<8&&Math.abs(m.p.y-y)<3);
  for(const t of new Set(near.map(m=>m.type))){const L=near.filter(m=>m.type===t),f=L.filter(m=>!m.baby&&!(m.loveCD>0)&&!(m.love>0));if(L.length>=8||f.length<2)continue;const want=BREED[t],ok=s=>s&&(s.id===want||want===FISH&&FISHY.has(s.id));if(c.s.reduce((a,s)=>a+(ok(s)?s.n:0),0)<2)continue;
    for(const m of f.slice(0,2)){const i=c.s.findIndex(ok);if(--c.s[i].n<=0)c.s[i]=null;m.love=30;burst(m.p.x-.5,m.p.y+m.D.h,m.p.z-.5,FLOWER_R,6,.8)}if(curChest===c)renderInv();dirtySave=true;achieve('trough');return true}return false}
function tickRanch(dt){if(!ready)return;rcScan-=dt;if(rcScan<=0){rcScan=3;rcScanNow()}
  rcT-=dt;if(rcT<=0){rcT=3;for(const[x,y,z]of rcL[HARV])if(getBlock(x,y,z)===HARV)harvestOne(x,y,z)}
  rcFeed-=dt;if(rcFeed<=0){rcFeed=6;for(const[x,y,z]of rcL[TROUGH])if(getBlock(x,y,z)===TROUGH)troughFeed(x,y,z)}
  rcFx-=dt;if(rcFx<=0){rcFx=.12;for(const[x,y,z]of rcL[SPRINK])if(Math.hypot(x-P.p.x,z-P.p.z)<24){const a=performance.now()/260+x;for(const o of[0,Math.PI]){const r=.6+Math.random()*3.2;glowBurst(x+.5+Math.cos(a+o)*r,y+.9-r*.12,z+.5+Math.sin(a+o)*r,0x8fd8ff,1,.35)}}}}
/* 鐮刀 */
function useScythe(h){if(!isCrop(h.b)){toast('對著成熟的作物使用');return}let n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=reap(h.x+a,h.y,h.z+b);if(!L)continue;n++;ST.harvN=(ST.harvN||0)+1;for(const[id,c]of L)spawnItem(id,c+(Math.random()<tal('crop')*.15?1:0),h.x+a+.5,h.y+.4,h.z+b+.5)}
  swing();if(!n){toast('還沒成熟');return}snd('break');wearTool();P.exh+=.02*n;dirtySave=true;achieve('scythe');if(n>=20)achieve('scythe20')}
