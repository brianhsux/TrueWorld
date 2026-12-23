'use strict';
/* 村莊：世界切成 8×8 區塊的大區，每區最多一座村莊（3×3 區塊：中央水井，周圍房子與農田） */
const vCache=new Map(),villages=new Map(),vState=new Map();
let vCacheOf='';
function villageAt(cx,cz){
  const vw=seed+'|'+(ST.wt|0)+'|'+(ST.vlg|0);if(vCacheOf!==vw){vCache.clear();vCacheOf=vw} // 換世界就重算
  const rx=Math.floor(cx/8),rz=Math.floor(cz/8),rk=K(rx,rz);let v=vCache.get(rk);
  if(v===undefined){v=null;
    if(hash(rx,55,rz)<.6){const vx=rx*8+2+(hash(rx,56,rz)*4|0),vz=rz*8+2+(hash(rx,57,rz)*4|0),c=column(vx*16+8,vz*16+8);
      if(c.bio==='plains'||c.bio==='desert'||(c.bio==='taiga'||c.bio==='cherry')&&!vstOld(rx,rz)){let lo=99,hi=0,ok=true;
        // 3×3 區塊都要夠平坦，不能有山地或水邊
        for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++)for(const[ox,oz]of[[8,8],[3,3],[13,13],[3,13],[13,3]]){const q=column((vx+a)*16+ox,(vz+b)*16+oz);
          if(q.bio==='mount'||q.h<=SEA+1){ok=false;break}lo=Math.min(lo,q.h);hi=Math.max(hi,q.h)}
        if(ok&&hi-lo<=5&&hi<H-14&&(vstOld(rx,rz)||!vstTaken(vx,vz)))v=[vx,vz]}}
    vCache.set(rk,v)}
  return v&&Math.abs(cx-v[0])<=1&&Math.abs(cz-v[1])<=1?v:null}
function village(ch){
  const v=villageAt(ch.cx,ch.cz);if(!v)return;
  if(!vstOld(Math.floor(ch.cx/8),Math.floor(ch.cz/8))){vstBuild(ch,v);return}
  const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,dx=v[0]-ch.cx,dz=v[1]-ch.cz,c=column(X0+8,Z0+8),y0=c.h;
  if(y0<=SEA+1||y0>H-14)return;
  const top=c.bio==='desert'?SAND:GRASS;
  const set=(lx,y,lz,b)=>{if(lx>=0&&lz>=0&&lx<CS&&lz<CS&&y>0&&y<H)d[lx+lz*CS+y*CSCS]=b};
  const get=(lx,y,lz)=>d[lx+lz*CS+y*CSCS];
  const W=(lx,y,lz)=>MK(X0+lx,y,Z0+lz);
  // 整地：中央一塊鋪平，底下補土、上面清空
  const pad=(a,b)=>{for(let lz=a;lz<=b;lz++)for(let lx=a;lx<=b;lx++){
    for(let y=y0-1;y>y0-14;y--){if(SOLID[get(lx,y,lz)]&&get(lx,y,lz)!==LEAVES)break;set(lx,y,lz,DIRT)}
    set(lx,y0,lz,top);for(let y=y0+1;y<y0+12;y++)set(lx,y,lz,AIR)}};
  // 小路：鋪在每一格自己的地表上
  const path=(lx,lz)=>{for(let y=Math.min(H-2,y0+8);y>y0-8;y--){const b=get(lx,y,lz);
    if(b===GRASS||b===DIRT||b===SAND||b===SNOW){set(lx,y,lz,COBBLE);if(isPlant(get(lx,y+1,lz)))set(lx,y+1,lz,AIR);return}
    if(SOLID[b]&&b!==LEAVES&&b!==PINE)return}};
  if(!dx&&!dz){/* 水井 */
    pad(2,13);villages.set(K(ch.cx,ch.cz),[X0+8.5,y0+1,Z0+8.5]);
    for(let lz=6;lz<=10;lz++)for(let lx=6;lx<=10;lx++){const edge=lx===6||lx===10||lz===6||lz===10;
      for(let y=y0-3;y<=y0;y++)set(lx,y,lz,edge||y===y0-3?COBBLE:WATER);set(lx,y0+4,lz,PLANKS)}
    for(const[lx,lz]of[[6,6],[6,10],[10,6],[10,10]])for(let y=1;y<=3;y++)set(lx,y0+y,lz,LOG);
    set(8,y0+5,8,TORCH);set(8,y0+3,8,BELL);
    for(let k=0;k<16;k++)if(k<6||k>10){path(k,8);path(8,k)}
    return}
  pad(3,13);
  const door=dx?(dx>0?[11,8,1]:[5,8,3]):(dz>0?[8,11,2]:[8,5,0]);
  // 門口往村莊中心鋪路
  if(dx>0)for(let k=12;k<16;k++)path(k,8);else if(dx<0)for(let k=0;k<5;k++)path(k,8);
  else if(dz>0)for(let k=12;k<16;k++)path(8,k);else for(let k=0;k<5;k++)path(8,k);
  if(hash(ch.cx,58,ch.cz)<.62){/* 房子 */
    for(let lz=5;lz<=11;lz++)for(let lx=5;lx<=11;lx++){const ex=lx===5||lx===11,ez=lz===5||lz===11;
      set(lx,y0,lz,COBBLE);if(ex||ez)for(let y=1;y<=3;y++)set(lx,y0+y,lz,ex&&ez?LOG:PLANKS)}
    for(let k=0;k<3;k++)for(let lz=5+k-1;lz<=11-k+1;lz++)for(let lx=5+k-1;lx<=11-k+1;lx++)set(lx,y0+4+k,lz,k===2?PLANKS:BRICK);
    // 窗戶開在沒有門的牆上
    for(const[lx,lz]of[[5,8],[11,8],[8,5],[8,11]])if(lx!==door[0]||lz!==door[1])set(lx,y0+2,lz,GLASS);
    set(door[0],y0+1,door[1],DOOR);set(door[0],y0+2,door[1],DOOR_TOP);const dk=W(door[0],y0+1,door[1]);if(!meta.has(dk))meta.set(dk,door[2]);
    const hs=hash(ch.cx,59,ch.cz);
    set(6,y0+1,6,CRAFT);set(10,y0+1,10,BED);set(6,y0+1,10,TORCH);
    if(hs<.5){set(10,y0+1,6,CHEST);const ck=W(10,y0+1,6);lootKeys.add(ck);if(!meta.has(ck))meta.set(ck,dx||dz>0?0:5)}
    else set(10,y0+1,6,FURNACE)}
  else{/* 農田：中間一條水道 */
    for(let lz=4;lz<=12;lz++)for(let lx=4;lx<=12;lx++){const edge=lx===4||lx===12||lz===4||lz===12;
      if(edge){set(lx,y0,lz,LOG);continue}
      if(lz===8){set(lx,y0,lz,WATER);continue}
      set(lx,y0,lz,FARMLAND);const st=hash(X0+lx,y0,Z0+lz)*5|0,kind=CROPS[(hash(X0+(lx>>2),7,Z0)*5)|0],b=kind+Math.min(3,st);set(lx,y0+1,lz,b);
      if(!cropRipe(b))plants.set(W(lx,y0+1,lz),1)}}}

/* ---------- 村民 ---------- */
const PROF={
  farmer:{name:'農夫',col:0x8a5a2b,trades:[[[WHEATI,20],[EMERALD,1]],[[EMERALD,1],[BREAD,4]],[[EMERALD,1],[APPLE,4]],[[EMERALD,1],[PORK_C,3]],[[EMERALD,3],[HOE+2,1]],[[EMERALD,1],[SEEDS,8]],[[CARROT,15],[EMERALD,1]],[[EMERALD,1],[BPOTATO,5]],[[EMERALD,1],[TOMATO,4]],[[EMERALD,1],[CORN,4]],[[EMERALD,4],[FSAP+1,1]],[[EMERALD,4],[FSAP+2,1]],[[EMERALD,4],[FSAP+3,1]]]},
  smith:{name:'鐵匠',col:0x3a3a40,trades:[[[COALI,15],[EMERALD,1]],[[IINGOT,4],[EMERALD,1]],[[EMERALD,3],[IPICK,1]],[[EMERALD,4],[ISWORD,1]],[[EMERALD,6],[ARMOR+1,1]],[[EMERALD,8],[DIAMOND,1]],[[EMERALD,6],[PEARL,1]]]},
  fletcher:{name:'弓箭手',col:0xd6ccb0,trades:[[[STICK,24],[EMERALD,1]],[[STRING,10],[EMERALD,1]],[[EMERALD,1],[ARROW,12]],[[EMERALD,2],[BOW,1]],[[EMERALD,1],[TORCH,10]],[[ROTTEN,24],[EMERALD,1]],[[EMERALD,5],[MAP,1]],[[EMERALD,3],[COMPASS,1]],[[EMERALD,8],[DISC0,1]],[[EMERALD,5],[RAIDS,1]]]},
  fisher:{name:'漁夫',col:0x3a6a8a,trades:[[[FISH,8],[EMERALD,1]],[[EMERALD,2],[FROD,1]],[[F_CARP,6],[EMERALD,1]],[[F_SALMON,3],[EMERALD,2]],[[F_CLOWN,3],[EMERALD,3]],[[F_TUNA,1],[EMERALD,3]],[[F_EEL,1],[EMERALD,5]],[[F_GOLD,1],[EMERALD,16]],[[EMERALD,1],[KELP,6]]]}};
const PROFS=Object.keys(PROF);
function spawnVillager(x,y,z,home){const mb=spawnMob('villager',x,y,z);mb.prof=PROFS[Math.random()*PROFS.length|0];mb.home=home;frnIdentity(mb,home);mb.R.mats[0].color.setHex(PROF[mb.prof].col);return mb}
let villT=0;
function tickVillages(dt){
  villT-=dt;if(villT>0)return;villT=2;
  for(const[key,c]of villages){const dist=Math.hypot(c[0]-P.p.x,c[2]-P.p.z);if(dist>56)continue;
    if(dist<20){achieve('village');vstVisit(c)}
    const[cx,cz]=key.split(',').map(Number);if(!loadedAt(Math.floor(c[0]),Math.floor(c[2])))continue;
    let st=vState.get(key);if(!st){st={n:0,t:0};vState.set(key,st)}
    const here=mobs.filter(m=>m.type==='villager'&&!m.dead&&Math.hypot(m.p.x-c[0],m.p.z-c[2])<40).length;
    st.t-=2;if(here>=4||(st.n>=4&&st.t>0))continue;
    // 在村莊範圍內找一塊空地
    for(let tries=0;tries<10;tries++){const x=Math.floor(c[0]+(Math.random()-.5)*30),z=Math.floor(c[2]+(Math.random()-.5)*30);
      for(let y=Math.floor(c[1])+6;y>c[1]-8;y--){if(SOLID[getBlock(x,y-1,z)]&&getBlock(x,y,z)===AIR&&getBlock(x,y+1,z)===AIR){
        if(!VSTROOF.has(getBlock(x,y-1,z))){spawnVillager(x+.5,y+.05,z+.5,c);st.n++;st.t=90;tries=99}break}}}}}

/* ---------- 交易介面 ---------- */
let curTrade=null;
function countItem(id){let n=0;for(const s of inv)if(s&&asId(s.id,id))n+=s.n;return n}
function takeItem(id,n){for(const eq of[false,true])for(let i=35;i>=0&&n>0;i--){const s=inv[i];if(s&&(eq?asId(s.id,id):s.id===id)){const t=Math.min(s.n,n);s.n-=t;n-=t;if(s.n<=0)inv[i]=null}}}
/* 每筆交易：[[付出的物品, 數量], [得到的物品, 數量]] */
function canTrade(t){return countItem(t[0][0])>=tradeCost(t)}
function openTrade(mb){if(!PROF[mb.prof])return;curTrade=mb;openInv(2);$('#invtitle').textContent=mb.prof==='trader'?'流浪商人':mb.prof==='wizard'?'秘境法師':mb.prof==='elf'?'精靈':vllName(mb)+'（'+PROF[mb.prof].name+'）';mobSound(mb,1)}
function renderTrade(){
  const box=$('#tradebox');box.hidden=!curTrade;if(!curTrade)return;
  const ic=s=>`<span class="ti">${stackHTML(mkStack(s[0],s[1]),40).replace(/<img/,'<img title="'+iname(s[0])+'"')}${s[1]>1?'':''}</span>`;
  const h=(PROFS.includes(curTrade.prof)&&survival()?repBar():'')+frnRow()+questRow()+PROF[curTrade.prof].trades.map((t,i)=>repLocked(t)?`<div class="trow no lock">${ic([t[0][0],tradeCost(t)])}<b>→</b>${ic(t[1])}<small><strong>${iname(t[1][0])}</strong><em>聲望到「${REPRANK[t[2]][1]}」才賣</em></small></div>`:`<div class="trow${canTrade(t)?'':' no'}" data-i="${i}">${ic([t[0][0],tradeCost(t)])}<b>→</b>${ic(t[1])}<small><strong>${iname(t[1][0])}${t[1][1]>1?' ×'+t[1][1]:''}</strong><em>要 ${iname(t[0][0])} ×${tradeCost(t)}（有 ${countItem(t[0][0])}）</em></small></div>`).join('');
  if(box._h!==h)$('#trows').innerHTML=box._h=h}
function doTrade(i){
  if(!curTrade)return;const t=PROF[curTrade.prof].trades[i];if(repLocked(t))return;
  if(!canTrade(t)&&survival()){toast('材料不夠：需要 '+iname(t[0][0])+' ×'+tradeCost(t));return}
  if(survival())takeItem(t[0][0],tradeCost(t));
  const s=mkStack(t[1][0],t[1][1]),l=addItem(s.id,s.n,s.d);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d);
  ST.tradeN=(ST.tradeN||0)+1;snd('craft');achieve('trade');addXP(2);if(PROFS.includes(curTrade.prof))addRep(1);frnTrade(curTrade);renderInv()}
