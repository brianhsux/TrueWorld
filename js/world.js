'use strict';
/* 世界：地形生成、區塊資料、網格建構、串流載入 */
let dirtySave=false;
const BADL=[TERRA,TERRA,TERRA+1,TERRA,TERRA+2,TERRA+3,TERRA,TERRA+1,TERRA+1,TERRA+2,TERRA,TERRA+3,TERRA+3];
function column(x,z){
  const wt=ST.wt|0;if(wt===1||wt===2){if(!inNether(x)&&!inVoid(x)&&!inMagic(x))return wt===2?skwCol(x,z):{h:SEA+4,bio:'plains',temp:0,hills:0,hum:0}}
  const cont=fbm(N.a,x/420,z/420,3),hills=fbm(N.b,x/90,z/90,4);
  let m=clamp((fbm(N.c,x/300,z/300,3)-.08)*2.4,0,1);m*=m;
  let h=clamp(Math.floor(32+cont*16+hills*7+m*50),4,H-3);if(wt>2)h=wtH(h);
  const temp=fbm(N.d,x/700,z/700,2)*1.7,hum=fbm(N.e,x/520+300,z/520-170,2)*1.7;
  // 沼澤：潮濕的溫和地區把地形壓低到海平面附近
  const sw=temp>-.32&&temp<.32&&h>SEA-2&&h<60?clamp((hum-.3)*5,0,1)*clamp((60-h)/16,0,1)*clamp(Math.min(temp+.32,.32-temp)*8,0,1):0;
  if(sw>0){const pd=N.c.n2(x/13,z/13)+hills*.6;h=Math.round(h*(1-sw)+(SEA+(pd>.3?1:pd>-.05?0:-1))*sw)}
  let bio=h<=SEA+1&&sw<.5?'beach':h>=64?'mount':temp>.32?'desert':temp<-.32?'taiga':'plains';
  if(bio==='desert'&&hum<-.2){bio='badlands';const mz=fbm(N.b,x/70+40,z/70-90,3);if(mz>0&&h>SEA+1){const t=clamp((mz)*3,0,1);h=Math.min(63,Math.max(h,Math.round(h+t*26)>>2<<2))}}
  if(bio==='taiga'&&temp<-.55&&hum>.12)bio='icespike';
  if(bio==='plains'){if(sw>=.5)bio='swamp';else if(hum>.1&&temp>-.02)bio='jungle';else if(hum<-.3&&temp<-.05)bio='cherry'}
  if(h<=SEA-4)h-=trenchDrop(x,z,h);
  return{h,bio,temp,hills,hum}}
/* 草原裡的兩種景色：楓樹林和花海。舊世界裡蓋過東西的地方（每 128 格一塊，連同周圍一圈）維持原樣，名單記在 ST.mdo */
let mdoSrc=null,mdoSet=null;
function meadow(x,z){if(!ST.mdg){const S=new Set();for(const[k,m]of edits){if(!m.size)continue;const[a,b]=k.split(',').map(Number);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)S.add(((a>>3)+i)+','+((b>>3)+j))}ST.mdg=1;ST.mdo=[...S]}
  const L=ST.mdo||[];if(mdoSrc!==L){mdoSrc=L;mdoSet=new Set(L)}if(mdoSet.size&&mdoSet.has((x>>7)+','+(z>>7)))return'';if((ST.wt|0)===1)return'';
  const n=N.a.n2(x/210+70,z/210-40);return n>.38?'maple':n<-.38?'bloom':''}
const mapleLeaf=(x,z)=>MPL+(hash(x,61,z)*3|0);
const BLOOMN=[WFL,WFL+4,WFL+1,WFL+3,WFL+2,WFL+5];
const bloomAt=(x,z)=>hash(x,63,z)<.12?BLOOMN[hash(x,64,z)*6|0]:BLOOMN[clamp(Math.floor((N.e.n2(x/26+9,z/26)+.62)/1.24*6),0,5)];
function cave(x,y,z,h){
  if(y<2||(h>SEA+3?y>h:y>h-6))return false;
  const a=N.a.n3(x/32,y/20,z/32),b=N.b.n3(x/32+31,y/20,z/32);
  if(a*a+b*b<.0085)return true;
  return y<h-8&&N.c.n3(x/64,y/30,z/64)>.62}

const chunks=new Map(),edits=new Map();
function gen(cx,cz){
  const ch={cx,cz,H:thmH(cx,cz),top:0,data:null,hmap:new Uint16Array(CSCS),srcs:new Set(),m:null,wm:null,dirty:true};
  const d=ch.data=new Uint16Array(CSCS*ch.H),X0=cx*CS,Z0=cz*CS;
  if(inVoid(X0))voidFill(ch);else if(inMagic(X0))magicFill(ch);else if(inNether(X0)){netherFill(ch);netherDress(ch);fortress(ch)}else if(ST.wt===2)skwFill(ch);else{
  for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const wx=X0+x,wz=Z0+z,c=column(wx,wz),h=c.h;let top=GRASS,fill=DIRT;
    if(c.bio==='beach'||c.bio==='desert'){top=fill=SAND}
    else if(c.bio==='badlands'){top=fill=RSAND}
    else if(c.bio==='mount'){fill=STONE;top=h>72+c.hills*6?SNOW:STONE}
    else if(c.bio==='taiga'&&c.temp<-.62)top=SNOW;
    else if(c.bio==='icespike'){top=SNOW}
    for(let y=0;y<=h;y++){
      let b;
      if(y===0)b=BEDROCK;
      else if(y<h-3){b=STONE;const r=hash(wx,y,wz);if(r<.011&&y<74)b=COAL;else if(r<.0175&&y<56)b=IRON;else if(r<.0195&&y<26)b=GOLD;else if(r<.0203&&y<16)b=DIAORE;else if(r<.0225&&y<60&&c.bio==='mount')b=EMORE;else if(r>.0225&&r<.0275&&y<40)b=SALTORE;else if(r>.0275&&r<.0305&&y<22)b=CHORE;else if(r>.0305&&r<.0365&&y>20&&y<70)b=CUORE}
      else b=y<h?fill:top;
      if(c.bio==='badlands'&&y>SEA+2&&(y<h||h>SEA+9)&&y>=h-14)b=BADL[(y+(hash(wx>>4,y,wz>>4)<.1?1:0))%BADL.length];
      if(c.bio==='badlands'&&b===STONE&&y>h-20&&hash(wx,y,wz+7)<.012)b=GOLD;
      if(b!==BEDROCK&&cave(wx,y,wz,h))b=y<=10?LAVA:AIR;
      d[x+z*CS+y*CSCS]=b}
    for(let y=h+1;y<=SEA;y++)d[x+z*CS+y*CSCS]=y===SEA&&c.temp<-.45?ICE:WATER;
    // 海帶：較深的海底長出一長條
    if(h<SEA-4&&c.temp>-.45&&hash(wx,251,wz)<.09){const top=Math.min(SEA-1,h+2+Math.floor(hash(wx,252,wz)*(SEA-h-2)));for(let y=h+1;y<top;y++)d[x+z*CS+y*CSCS]=KELP}
    // 溫暖淺海的珊瑚礁
    if(h<SEA-2&&h>SEA-14&&c.temp>.12&&N.e.n2(wx/11,wz/11)>.05){const k=Math.floor(hash(wx>>2,17,wz>>2)*3);d[x+z*CS+h*CSCS]=CORAL+k;
      const r=hash(wx,18,wz);if(r<.3)d[x+z*CS+(h+1)*CSCS]=CFAN+Math.floor(hash(wx,19,wz)*3);else if(r<.42&&h+2<SEA){d[x+z*CS+(h+1)*CSCS]=CORAL+k;if(hash(wx,20,wz)<.5)d[x+z*CS+(h+2)*CSCS]=CFAN+k}}
    if(c.bio==='swamp'&&h<SEA&&hash(wx,13,wz)<.07)d[x+z*CS+(SEA+1)*CSCS]=LILY;
    const col=x+z*CS,surf=d[col+h*CSCS],up=col+(h+1)*CSCS;
    if(h>SEA&&h+1<H&&(surf===GRASS||surf===SAND||surf===RSAND)){
      const r1=hash(wx,11,wz);
      const md=surf===GRASS&&c.bio==='plains'?meadow(wx,wz):'';if(md==='bloom'&&r1<.46)d[up]=r1<.05?TALLGRASS:bloomAt(wx,wz);
      else if(md==='maple'&&r1<.06)d[up]=r1<.045?TALLGRASS:r1<.052?MUSH_R:WFL+3;
      else if(surf===GRASS&&c.bio==='jungle'&&N.d.n2(wx/16+50,wz/16)>.28&&r1<.3){const th=4+(hash(wx,21,wz)*9|0);for(let k=1;k<=th&&h+k<H-1;k++)d[col+(h+k)*CSCS]=BAMBOO}
      else if(surf===GRASS&&c.bio==='jungle'&&r1<.012)d[up]=MELON;
      else if(surf===GRASS&&r1<(c.bio==='plains'||c.bio==='jungle'?.09:c.bio==='cherry'?.06:.03))d[up]=TALLGRASS;
      else if(surf===GRASS&&c.bio==='cherry'&&r1<.075)d[up]=hash(wx,12,wz)<.6?FLOWER_R:FLOWER_B;
      else if(surf===GRASS&&c.bio==='swamp'&&r1<.06)d[up]=hash(wx,12,wz)<.5?MUSH_B:TALLGRASS;
      else if(surf===GRASS&&c.bio==='plains'&&r1<.11){const n=N.e.n2(wx/40,wz/40);d[up]=n<-.25?FLOWER_B:n<.2?FLOWER_R:FLOWER_Y}
      else if(surf===GRASS&&c.bio==='plains'&&r1<.1125)d[up]=PUMPKIN;
      else if(surf===GRASS&&c.bio==='taiga'&&r1<.045)d[up]=MUSH_B;
      else if(surf===GRASS&&c.bio==='taiga'&&r1<.08)d[up]=hash(wx,22,wz)<.6?BUSH_R:BUSH;
      // 甘蔗：水邊的沙地或草地
      else if(h===SEA+1&&r1<.2&&hash(wx,15,wz)<.35){let wet=false;for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]])if(column(wx+ax,wz+az).h<=SEA){wet=true;break}
        if(wet){const th=1+(hash(wx,16,wz)*3|0);for(let k=1;k<=th&&h+k<H;k++)d[col+(h+k)*CSCS]=CANE}}}
    // 鐘乳石洞：某些區域的洞穴換成滴水石，天花板垂鐘乳石、地上長石筍
    if(N.d.n2(wx/70+20,wz/70)>.32)for(let y=8;y<h-5;y++){const i=col+y*CSCS;if(d[i]!==AIR)continue;
      const bl=d[i-CSCS],ab=d[i+CSCS];if(bl===STONE)d[i-CSCS]=DSTONE;if(ab===STONE)d[i+CSCS]=DSTONE;
      const r2=hash(wx,y,wz+90);if((bl===STONE||bl===DSTONE)&&r2<.09)d[i]=DRIPU;else if((ab===STONE||ab===DSTONE)&&r2>.9&&d[i-CSCS]===AIR)d[i]=DRIPD}
    // 洞穴地面偶爾長蘑菇
    for(let y=12;y<h-4;y++)if(d[col+y*CSCS]===AIR&&d[col+(y-1)*CSCS]===STONE&&hash(wx,y,wz)<.012)d[col+y*CSCS]=hash(wx,y+1,wz)<.5?MUSH_R:MUSH_B}
  const put=(wx,y,wz,b,force)=>{const lx=wx-X0,lz=wz-Z0;if(lx<0||lz<0||lx>=CS||lz>=CS||y<1||y>=H)return;const i=lx+lz*CS+y*CSCS;if(force?TRANSP[d[i]]:d[i]===AIR)d[i]=b};
  for(let tz=-3;tz<CS+3;tz++)for(let tx=-3;tx<CS+3;tx++){
    const wx=X0+tx,wz=Z0+tz,r=hash(wx,7,wz);if(r>.075)continue;
    const c=column(wx,wz),h=c.h;if(h<=SEA+1||cave(wx,h,wz,h)||vstThin(wx,wz))continue;
    const fr=Math.max(0,N.e.n2(wx/160,wz/160)),hv=hash(wx,3,wz),tlog=treeLog(c.bio,wx,wz);
    if((c.bio==='swamp'||c.bio==='taiga')&&r<.0035){shroomShape(put,wx,h+1,wz,hv<.5,hv<.5?4+(hv*4|0):5+((hv-.5)*6|0));continue}
    const md=c.bio==='plains'&&r<.075?meadow(wx,wz):'';
    if(md==='maple'){if(r>=.014+fr*.02)continue;const th=5+(hv*3|0),lf=mapleLeaf(wx,wz);for(let y=1;y<=th;y++)put(wx,h+y,wz,MAPLE,1);
      for(let dy=th-2;dy<=th+2;dy++){const rad=[2.3,3.2,3.2,2.3,1.2][dy-th+2];for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){if(dx*dx+dz*dz>rad*rad||dx*dx+dz*dz>rad*rad-2.2&&hash(wx+dx,dy,wz+dz)<.3)continue;put(wx+dx,h+dy,wz+dz,hash(wx+dx,dy+9,wz+dz)<.12?MPL+(lf-MPL+1)%3:lf,0)}}continue}
    if(md==='bloom'&&r>=.0035)continue;
    if(c.bio==='plains'&&r<.004+fr*.07){
      const th=4+(hv*3|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,tlog,1);
      for(let dy=th-2;dy<=th+1;dy++){const rad=dy>=th?1:2;
        for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){
          if(rad===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&hash(wx+dx,dy,wz+dz)<.6)continue;
          if(dy===th+1&&Math.abs(dx)+Math.abs(dz)>1)continue;
          put(wx+dx,h+dy,wz+dz,LEAVES,0)}}
      // 蜂巢掛在樹幹旁
      if(hash(wx,77,wz)<.16){const ny=h+th-3,lx=wx+1-X0,lz=wz-Z0;if(lx>=0&&lx<CS&&lz>=0&&lz<CS&&ny>h&&d[lx+lz*CS+ny*CSCS]===AIR){d[lx+lz*CS+ny*CSCS]=BEENEST;meta.set(MK(wx+1,ny,wz),1);(ch.nests||(ch.nests=[])).push([wx+1,ny,wz])}}}
    else if(c.bio==='icespike'&&r<.008){const hg=5+(hv*16|0),br=hg>14?2.2:1.4;for(let y=0;y<=hg;y++){const rad=br*(1-y/(hg+1));
        for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(dx*dx+dz*dz<=rad*rad+.3)put(wx+dx,h+y,wz+dz,PICE,1)}}
    else if(c.bio==='taiga'&&r<.02+fr*.05){
      const th=6+(hv*4|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,tlog,1);
      for(let dy=2;dy<=th+1;dy++){const rad=dy===th+1?0:dy>=th-1?1:(th-dy)%2?1:2;
        for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(rad===2&&Math.abs(dx)===2&&Math.abs(dz)===2)continue;put(wx+dx,h+dy,wz+dz,PINE,0)}}}
    else if(c.bio==='jungle'&&r<.03+fr*.05){
      if(hv<.3){put(wx,h+1,wz,tlog,1);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(let dy=1;dy<=2;dy++)if(Math.abs(dx)+Math.abs(dz)+dy<4)put(wx+dx,h+dy,wz+dz,LEAVES,0)}
      else{const th=8+(hv*6|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,tlog,1);
        // 藤蔓：爬在樹幹側面，也從樹冠邊緣垂下來
        for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]]){if(hash(wx+ax,31,wz+az)<.55)for(let y=2+(hash(wx,32+ax,wz+az)*3|0);y<=th-3;y++)if(hash(wx+ax,y,wz+az+40)<.85)put(wx+ax,h+y,wz+az,VINE,0);
          if(hash(wx+ax,33,wz+az)<.6){const L=2+(hash(wx+ax,34,wz+az)*5|0);for(let k=0;k<L;k++)put(wx+ax*4,h+th-2-k,wz+az*4,VINE,0)}}
        for(let dy=th-2;dy<=th+1;dy++){const rad=dy===th+1?1:dy===th-2?2:3;
          for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dz*dz>rad*rad+1)continue;put(wx+dx,h+dy,wz+dz,LEAVES,0)}}}}
    else if(c.bio==='swamp'&&r<.012){const th=4+(hv*2|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,tlog,1);
      for(let dy=th-1;dy<=th;dy++){const rad=dy===th?2:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dz*dz>rad*rad)continue;put(wx+dx,h+dy,wz+dz,LEAVES,0);
        if(dy===th-1&&dx*dx+dz*dz>=rad*rad-2&&hash(wx+dx,9,wz+dz)<.4)put(wx+dx,h+dy-1,wz+dz,LEAVES,0)}}}
    else if(c.bio==='cherry'&&r<.016+fr*.03){const th=4+(hv*3|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,tlog,1);
      for(let dy=th-1;dy<=th+1;dy++){const rad=dy===th+1?2:3;for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){if(dx*dx+dz*dz>rad*rad+(dy===th?2:0))continue;if(dy===th-1&&dx*dx+dz*dz<3)continue;put(wx+dx,h+dy,wz+dz,PINKLEAF,0)}}}
    else if((c.bio==='desert'||c.bio==='badlands'&&h<=SEA+9)&&r<.006){const th=1+(hv*3|0);for(let y=1;y<=th;y++)put(wx,h+y,wz,CACTUS,1)}
  }
  geode(ch);dungeon(ch);village(ch);treasure(ch);temple(ch);stronghold(ch);shipwreck(ch);mineshaft(ch);skyIsland(ch);oceanRuin(ch);hotSpring(ch);treehouse(ch);igloo(ch);outpost(ch);sussand(ch);lushCave(ch);caveDress(ch);krakenGen(ch);volcano(ch);shroomIsle(ch);lighthouse(ch);witchHut(ch);windmill(ch);statue(ch);quicksand(ch);geyserGen(ch);arcRuin(ch);trialRoom(ch);mazeGen(ch);pzlGen(ch);frcGen(ch);qzlGen(ch)}
  const e=edits.get(K(cx,cz));if(e)for(const[i,b]of e)d[i]=b;
  for(let i=0;i<d.length;i++)if(d[i]){ch.top=i;if(LIGHT[d[i]])ch.srcs.add(i)}ch.top=ch.top/CSCS|0;
  for(let i=0;i<CSCS;i++){let hh=0;for(let y=ch.top;y>=0;y--)if(!TRANSP[d[i+y*CSCS]]){hh=y+1;break}ch.hmap[i]=hh}
  chunks.set(K(cx,cz),ch);return ch}
/* 地下遺跡：鵝卵石小房間，中間有怪物生成籠，牆邊放寶箱 */
const lootKeys=new Set();
function dungeon(ch){
  const cx=ch.cx,cz=ch.cz;if(hash(cx,99,cz)>=.11)return;
  const d=ch.data,X0=cx*CS,Z0=cz*CS,c=column(X0+8,Z0+8),top=Math.min(34,c.h-12);if(top<8)return;
  const fy=6+Math.floor(hash(cx,98,cz)*(top-6));
  for(let dy=0;dy<=5;dy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){
    const wall=dy===0||dy===5||Math.abs(dx)===4||Math.abs(dz)===4,x=8+dx,z=8+dz,y=fy+dy,i=x+z*CS+y*CSCS;
    // 牆外是空的就保留洞口，讓遺跡和洞穴相通
    if(wall&&dy>0&&dy<5&&d[i]===AIR&&hash(X0+x,y,Z0+z)<.5)continue;
    d[i]=wall?(hash(X0+x,y,Z0+z)<.45?MOSSY:COBBLE):AIR}
  d[8+8*CS+(fy+1)*CSCS]=SPAWNER;ch.spawner=[X0+8,fy+1,Z0+8];
  const n=1+(hash(cx,97,cz)<.5?1:0);
  for(let k=0;k<n;k++){const side=((hash(cx,96+k,cz)*4|0)+k*2)%4,off=Math.floor(hash(cx,90+k,cz)*5)-2;
    const[dx,dz,f]=[[-3,off,1],[3,off,0],[off,-3,5],[off,3,4]][side],x=8+dx,z=8+dz;
    d[x+z*CS+(fy+1)*CSCS]=CHEST;const key=MK(X0+x,fy+1,Z0+z);lootKeys.add(key);if(!meta.has(key))meta.set(key,f)}}
/* 第一次打開遺跡寶箱時放進戰利品 */
const LOOT=[[MAP,1,1,.3],[DISC0,1,1,.15],[DISC0+1,1,1,.15],[BREAD,1,3,.5],[IINGOT,1,4,.55],[GINGOT,1,3,.3],[DIAMOND,1,2,.15],[ARROW,4,12,.4],[STRING,1,4,.4],[COALI,2,8,.5],[BUCKET,1,1,.25],[APPLE,1,3,.35],[CARROT,1,4,.3],[POTATO,1,4,.3],[WHEATI,1,4,.3],[SEEDS,2,5,.3],[ROTTEN,1,4,.4],[OBSIDIAN,1,3,.12]];
function fillLoot(c){for(const[id,a,b,p]of LOOT)if(Math.random()<p){let i;do i=Math.random()*27|0;while(c.s[i]);c.s[i]={id,n:a+Math.floor(Math.random()*(b-a+1))}}}
function getBlock(x,y,z){if(y<0)return BEDROCK;if(y>=HX)return AIR;const ch=chunks.get(K(x>>4,z>>4));return ch&&y<ch.H?ch.data[(x&15)+(z&15)*CS+y*CSCS]:AIR}
/* 方塊附加資料（例如熔爐朝向），鍵為世界座標 */
const meta=new Map();
const MK=(x,y,z)=>x+','+y+','+z;
/* 薄片方塊（門、梯子）貼在哪一面：0 北(-z) 1 東(+x) 2 南(+z) 3 西(-x) */
/* 藤蔓的方向：往上找到貼著的方塊（樹幹、樹葉、牆壁）就朝那一面 */
function vineSide(x,y,z){const D=[[0,-1],[1,0],[0,1],[-1,0]];for(let k=0;k<14;k++){for(let s=0;s<4;s++){const b=getBlock(x+D[s][0],y+k,z+D[s][1]);if(b!==AIR&&b!==VINE&&b!==WATER&&!isPlant(b)&&(SOLID[b]||b===LEAVES||b===PINKLEAF))return s}if(getBlock(x,y+k+1,z)!==VINE)break}return 0}
function sideBox(s,t){return s===0?[0,0,0,1,1,t]:s===1?[1-t,0,0,1,1,1]:s===2?[0,0,1-t,1,1,1]:[0,0,0,t,1,1]}
function doorSide(x,y,z,b){const m=meta.get(MK(x,b===DOOR_TOP?y-1:y,z))|0;return(m&3)+((m&4)?1:0)&3}
/* 碰撞用外框（世界座標），沒有碰撞回傳 null */
function boxOf(x,y,z){const b=getBlock(x,y,z);
  if(b===DOOR||b===DOOR_TOP){const q=sideBox(doorSide(x,y,z,b),.1875);return[[x+q[0],y,z+q[2],x+q[3],y+1,z+q[5]]]}
  if(!SOLID[b])return null;if(SHAPED.has(BL[b].shape)||BL[b].shape==='slab'&&(meta.get(MK(x,y,z))&8))return shapeBoxes(x,y,z,b);return[[x,y,z,x+1,y+BH[b],z+1]]}
/* 軸向移動一小步，撞到就貼齊；回傳是否撞到 */
function collideMove(p,hw,h,a,d,onGround){
  p.setComponent(a,p.getComponent(a)+d);
  const x0=Math.floor(p.x-hw),x1=Math.floor(p.x+hw),y0=Math.floor(p.y)-1,y1=Math.floor(p.y+h-.01),z0=Math.floor(p.z-hw),z1=Math.floor(p.z+hw);
  let best=null;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const qs=boxOf(x,y,z);if(!qs)continue;for(const q of qs){
    if(q[0]>=p.x+hw-1e-6||q[3]<=p.x-hw+1e-6||q[1]>=p.y+h-1e-6||q[4]<=p.y+1e-6||q[2]>=p.z+hw-1e-6||q[5]<=p.z-hw+1e-6)continue;
    const v=a===0?(d>0?q[0]:q[3]):a===1?(d>0?q[1]:q[4]):(d>0?q[2]:q[5]);
    if(best===null||(d>0?v<best:v>best))best=v}}
  if(best===null)return false;
  if(a===0)p.x=d>0?best-hw-1e-3:best+hw+1e-3;
  else if(a===1){if(d>0)p.y=best-h-1e-3;else{p.y=best;if(onGround)onGround()}}
  else p.z=d>0?best-hw-1e-3:best+hw+1e-3;
  return true}
function setBlock(x,y,z,b){
  if(y<1||y>=HX)return false;const cx=x>>4,cz=z>>4,ch=chunks.get(K(cx,cz));if(!ch||y>=ch.H)return false;
  const lx=x&15,lz=z&15,i=lx+lz*CS+y*CSCS,old=ch.data[i];ch.data[i]=b;if(typeof obsNotify==='function')obsNotify(x,y,z);
  let e=edits.get(K(cx,cz));if(!e)edits.set(K(cx,cz),e=new Map());e.set(i,b);
  if(LIGHT[b])ch.srcs.add(i);else ch.srcs.delete(i);
  if(b&&y>ch.top)ch.top=y;let hh=0;for(let yy=ch.top;yy>=0;yy--)if(!TRANSP[ch.data[lx+lz*CS+yy*CSCS]]){hh=yy+1;break}const h0=ch.hmap[lx+lz*CS];ch.hmap[lx+lz*CS]=hh;
  // 光每走一格少一級：算出這一格最多有多亮（wide），鄰近區塊在這個距離內才需要重建
  let wide=Math.max(LIGHT[b],LIGHT[old]);
  if(!!TRANSP[b]!==!!TRANSP[old]||wide)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=chunks.get(K(cx+dx,cz+dz));if(!c||!c.srcs.size)continue;
    for(const j of c.srcs){const sx=c.cx*CS+j%CS,sz=c.cz*CS+(j/CS|0)%CS,sy=j/CSCS|0;const v=LIGHT[c.data[j]]-Math.abs(sx-x)-Math.abs(sz-z)-Math.abs(sy-y);if(v>wide)wide=v}}
  if(h0!==hh)wide=Math.max(wide,3);// 天光往旁邊散兩格，取樣的又是相鄰那格，所以最遠影響三格
  const re=[ch];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;
    if(((dx===-1&&lx!==0)||(dx===1&&lx!==15)||(dz===-1&&lz!==0)||(dz===1&&lz!==15))&&(dx<0?lx+1:dx>0?CS-lx:0)+(dz<0?lz+1:dz>0?CS-lz:0)>wide)continue;const c=chunks.get(K(cx+dx,cz+dz));if(c&&!c.dirty)re.push(c)}
  if(batchSet)for(const c of re)batchSet.add(c);else for(const c of re)build(c);dirtySave=true;return true}
/* 一次改很多方塊時只重建一次 */
let batchSet=null;function batch(fn){if(batchSet){fn();return}batchSet=new Set();try{fn()}finally{const s=batchSet;batchSet=null;for(const c of s)build(c)}}
/* 自己一直在動的東西（電路）：資料馬上改，畫面排隊重建，每一格最多花幾毫秒，才不會拖慢整個遊戲 */
const lateQ=new Set();function batchLate(fn){if(batchSet){fn();return}batchSet=lateQ;try{fn()}finally{batchSet=null}}
function flushLate(ms=4){if(!lateQ.size)return;const t=performance.now();for(const c of lateQ){lateQ.delete(c);if(chunks.get(K(c.cx,c.cz))===c&&!c.dirty)build(c);if(performance.now()-t>=ms)break}}

/* ---------- 網格建構（面剔除、環境光遮蔽、天空光與方塊光） ---------- */
const FD=[
 {n:[-1,0,0],c:[[0,1,0],[0,0,0],[0,1,1],[0,0,1]],uv:[[0,1],[0,0],[1,1],[1,0]],sh:.8},
 {n:[1,0,0],c:[[1,1,1],[1,0,1],[1,1,0],[1,0,0]],uv:[[0,1],[0,0],[1,1],[1,0]],sh:.8},
 {n:[0,-1,0],c:[[1,0,1],[0,0,1],[1,0,0],[0,0,0]],uv:[[1,0],[0,0],[1,1],[0,1]],sh:.58},
 {n:[0,1,0],c:[[0,1,1],[1,1,1],[0,1,0],[1,1,0]],uv:[[1,1],[0,1],[1,0],[0,0]],sh:1},
 {n:[0,0,-1],c:[[1,0,0],[0,0,0],[1,1,0],[0,1,0]],uv:[[0,0],[1,0],[0,1],[1,1]],sh:.7},
 {n:[0,0,1],c:[[0,0,1],[1,0,1],[0,1,1],[1,1,1]],uv:[[0,0],[1,0],[0,1],[1,1]],sh:.7}];
for(const f of FD){const a=[0,1,2].filter(i=>!f.n[i]);f.ao=f.c.map(c=>{const t1=[0,0,0],t2=[0,0,0];t1[a[0]]=c[a[0]]*2-1;t2[a[1]]=c[a[1]]*2-1;return[t1,t2,[t1[0]+t2[0],t1[1]+t2[1],t1[2]+t2[2]]]})}
const AOV=[.42,.62,.8,1];
const tex=new THREE.CanvasTexture(atlas);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
const matO=new THREE.ShaderMaterial({
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},day:{value:1},tint:{value:new THREE.Color(1,1,1)},nv:{value:0},amb:{value:.1},lampC:{value:new THREE.Color(1,.83,.62)},uT:{value:0},uWind:{value:0}}]),
  vertexShader:`uniform float uT;uniform float uWind;attribute float ao;attribute float sky;attribute float blk;varying vec2 vUv;varying float vA;varying float vS;varying float vB;
#include <fog_pars_vertex>
void main(){vUv=uv;vA=ao;vS=sky;vB=blk;vec3 pp=position;if(abs(ao-0.951)<0.0004&&uWind>0.0){vec4 wq=modelMatrix*vec4(position,1.0);float ph=wq.x*0.7+wq.z*0.9;pp.x+=(sin(uT*1.9+ph)+0.4*sin(uT*4.3+ph*2.1))*0.06*uWind;pp.z+=cos(uT*1.6+ph*1.3)*0.045*uWind;}vec4 mvPosition=modelViewMatrix*vec4(pp,1.0);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`uniform sampler2D map;uniform float day;uniform float nv;uniform float amb;uniform vec3 tint;uniform vec3 lampC;varying vec2 vUv;varying float vA;varying float vS;varying float vB;
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(map,vUv);if(t.a<0.5)discard;
vec3 l=max(tint*(vS*day),lampC*vB);l=max(l,vec3(0.72,0.8,0.86)*nv);l=max(l,vec3(0.86,0.93,1.0)*amb);
gl_FragColor=vB>1.5?vec4(t.rgb*1.1,1.0):vec4(t.rgb*vA*l,1.0);
#include <fog_fragment>
}`,fog:true});
matO.uniforms.map.value=tex;
const matW=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,transparent:true,opacity:.78,depthWrite:false,side:THREE.DoubleSide});

/* 方塊光：在區塊周圍 14 格範圍內做廣度優先擴散 */
const LFALL=[];for(let l=0;l<=15;l++)LFALL[l]=l?Math.pow(.78,14-l):0;
const LM=14,RW=CS+2*LM,LVOL=[RW*RW*H];let lbuf=new Uint8Array(LVOL[0]),lq=new Int32Array(LVOL[0]);
function blockLight(ch,ns,g){
  const X0=ch.cx*CS,Z0=ch.cz*CS,H=ch.H;let qh=0,qt=0,any=false;if(RW*RW*H>lbuf.length){lbuf=new Uint8Array(RW*RW*H);lq=new Int32Array(RW*RW*H)}
  for(const n of ns){if(!n||!n.srcs.size)continue;
    for(const i of n.srcs){const lx=i%CS,lz=(i/CS|0)%CS,y=i/CSCS|0,rx=n.cx*CS+lx-X0+LM,rz=n.cz*CS+lz-Z0+LM;
      if(rx<0||rz<0||rx>=RW||rz>=RW)continue;
      if(!any){lbuf.fill(0,0,RW*RW*H);any=true}if(y>=H)continue;
      const lv=LIGHT[n.data[i]],k=rx+rz*RW+y*RW*RW;if(lbuf[k]<lv){lbuf[k]=lv;lq[qt++]=k}}}
  if(!any)return null;
  const RR=RW*RW;
  while(qh<qt){const k=lq[qh++],lv=lbuf[k]-1;if(lv<=0)continue;
    const rx=k%RW,rz=(k/RW|0)%RW,y=k/RR|0;
    for(let f=0;f<6;f++){const n=FD[f].n,nx=rx+n[0],ny=y+n[1],nz=rz+n[2];
      if(nx<0||nz<0||ny<0||nx>=RW||nz>=RW||ny>=H)continue;const nk=nx+nz*RW+ny*RR;if(lbuf[nk]>=lv)continue;
      if(!TRANSP[g(nx-LM,ny,nz-LM)])continue;lbuf[nk]=lv;lq[qt++]=nk}}
  return(x,y,z)=>y<0||y>=H?0:lbuf[(x+LM)+(z+LM)*RW+y*RR]}

function build(ch){
  const H=ch.H,ns=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)ns.push(chunks.get(K(ch.cx+dx,ch.cz+dz)));
  const loc=(x,z)=>{let i=4;if(x<0){x+=CS;i--}else if(x>=CS){x-=CS;i++}if(z<0){z+=CS;i-=3}else if(z>=CS){z-=CS;i+=3}return[ns[i],x+z*CS]};
  const g=(x,y,z)=>{if(y<0)return BEDROCK;if(y>=H)return AIR;const[c,i]=loc(x,z);return c&&y<c.H?c.data[i+y*CSCS]:AIR};
  const hm=(x,z)=>{const[c,i]=loc(x,z);return c?c.hmap[i]:0};
  const bl=blockLight(ch,ns,g);
  const skyAt=(x,y,z)=>{if(y>=hm(x,z))return 1;
    if(y>=hm(x-1,z)||y>=hm(x+1,z)||y>=hm(x,z-1)||y>=hm(x,z+1))return .72;
    if(y>=hm(x-2,z)||y>=hm(x+2,z)||y>=hm(x,z-2)||y>=hm(x,z+2)||y>=hm(x-1,z-1)||y>=hm(x+1,z+1)||y>=hm(x-1,z+1)||y>=hm(x+1,z-1))return .48;
    return .22};
  const O={p:[],u:[],a:[],s:[],l:[],i:[]},W={p:[],n:[],u:[],c:[],i:[]},d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS;
  for(let y=0;y<=ch.top;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
    const b=d[x+z*CS+y*CSCS];if(!b)continue;
    if(b===TORCH){torchGeo(O,x,y,z);continue}
    const shp=BL[b].shape;if(shp==='rail'){railGeo(O,x,y,z,b,railShape(X0+x,y,Z0+z),skyAt(x,y,z),bl?LFALL[bl(x,y,z)]:0,b===DRAIL&&(meta.get(MK(X0+x,y,Z0+z))|0)&1);continue}
    if(shp==='portal'){const ax=meta.get(MK(X0+x,y,Z0+z))|0;boxGeo(O,x,y,z,72,ax?[.4,0,0,.6,1,1]:[0,0,.4,1,1,.6],1,1,ax);continue}
    if(SHAPED.has(shp)||shp==='slab'&&(meta.get(MK(X0+x,y,Z0+z))&8)){shapeGeo(O,x,y,z,b,X0+x,Z0+z,skyAt(x,y,z),bl?LFALL[bl(x,y,z)]:0);continue}
    if(shp==='cross'){crossGeo(O,x,y,z,b,skyAt(x,y,z),bl?LFALL[bl(x,y,z)]:0);continue}
    if(shp==='vine'){const s=vineSide(X0+x,y,Z0+z);boxGeo(O,x,y,z,FACES[b][0],sideBox(s,.04),skyAt(x,y,z),bl?LFALL[bl(x,y,z)]:0,s);continue}
    if(shp==='door'||shp==='ladder'){const s=shp==='door'?doorSide(X0+x,y,Z0+z,b):(meta.get(MK(X0+x,y,Z0+z))|0);
      boxGeo(O,x,y,z,FACES[b][0],sideBox(s,shp==='door'?.1875:.06),skyAt(x,y,z),bl?LFALL[bl(x,y,z)]:0,s);continue}
    if(b===LAVA){lavaGeo(O,x,y,z,g,skyAt);continue}
    const bh=BH[b];
    const w=b===WATER,sg=b>=SGLASS&&b<SGLASS+5,fc=FACES[b],wTop=w&&g(x,y+1,z)!==WATER;
    let front=-1;if(BL[b].front!=null){const m=meta.get(MK(X0+x,y,Z0+z));front=m==null?5:m}
    for(let f=0;f<6;f++){
      const F=FD[f],n=F.n,nx=x+n[0],ny=y+n[1],nz=z+n[2],nb=g(nx,ny,nz);
      if(w){if(nb!==AIR&&!isPlant(nb)||nb>=CFAN&&nb<CFAN+3||nb===KELP)continue}else if(sg){if(nb===b||!TRANSP[nb])continue}else if(!(bh<1&&f===3)){if(!TRANSP[nb])continue;if(nb===b&&(b===GLASS||(shp==='slab'&&f!==2)))continue}
      const U=UV[f===front?BL[b].front:fc[f===3?0:f===2?2:1]];
      if(w||sg){const base=W.p.length/3,lit=ny>=hm(nx,nz)?1:.55;
        for(let k=0;k<4;k++){const c=F.c[k];W.p.push(x+c[0],y+c[1]-(wTop&&c[1]?.12:0),z+c[2]);W.n.push(n[0],n[1],n[2]);
          W.u.push(U[0]+(U[2]-U[0])*F.uv[k][0],U[1]+(U[3]-U[1])*F.uv[k][1]);W.c.push(lit,lit,lit)}
        W.i.push(base,base+1,base+2,base+2,base+1,base+3);continue}
      const sk=skyAt(nx,ny,nz),lv=b>=NEON&&b<NEON+5||b===ICELAMP||b===MCRYST||b===MLAMP?2:bl?LFALL[bl(nx,ny,nz)]:0,base=O.p.length/3,ao=[3,3,3,3];
      for(let k=0;k<4;k++){
        const c=F.c[k];O.p.push(x+c[0],y+c[1]*bh,z+c[2]);
        O.u.push(U[0]+(U[2]-U[0])*F.uv[k][0],U[1]+(U[3]-U[1])*F.uv[k][1]*(f===2||f===3?1:bh));
        const o=F.ao[k],s1=AOQ[g(nx+o[0][0],ny+o[0][1],nz+o[0][2])],s2=AOQ[g(nx+o[1][0],ny+o[1][1],nz+o[1][2])],cr=AOQ[g(nx+o[2][0],ny+o[2][1],nz+o[2][2])];ao[k]=s1&&s2?0:3-s1-s2-cr;
        O.a.push(AOV[ao[k]]*F.sh);O.s.push(sk);O.l.push(lv)}
      if(ao[1]+ao[2]>ao[0]+ao[3])O.i.push(base,base+1,base+3,base,base+3,base+2);else O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
  dropMesh(ch.m);dropMesh(ch.wm);ch.m=mkMeshO(O,ch);ch.wm=mkMeshW(W,ch);if(ch.wm)ch.wm.renderOrder=1;ch.dirty=false}
function lavaGeo(O,x,y,z,g,skyAt){
  const U=UV[46],top=g(x,y+1,z)!==LAVA;
  for(let f=0;f<6;f++){const F=FD[f],n=F.n,nb=g(x+n[0],y+n[1],z+n[2]);if(nb===LAVA||(!TRANSP[nb]&&!(top&&f===3)))continue;
    const base=O.p.length/3;
    for(let k=0;k<4;k++){const c=F.c[k];O.p.push(x+c[0],y+c[1]-(top&&c[1]?.12:0),z+c[2]);
      O.u.push(U[0]+(U[2]-U[0])*F.uv[k][0],U[1]+(U[3]-U[1])*F.uv[k][1]);O.a.push(1);O.s.push(skyAt(x,y,z));O.l.push(1)}
    O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
function boxGeo(O,x,y,z,t,q,sk,lv,s){
  const U=UV[t];
  for(let f=0;f<6;f++){if((t===383||t===384)&&(s&1?f>1:f<4))continue;/* 聖誕襪只畫正反兩面 */const F=FD[f],base=O.p.length/3;
    for(let k=0;k<4;k++){const c=F.c[k];O.p.push(x+q[0]+c[0]*(q[3]-q[0]),y+q[1]+c[1]*(q[4]-q[1]),z+q[2]+c[2]*(q[5]-q[2]));
      let u=F.uv[k][0],v=F.uv[k][1];if(f===2||f===3){u=s&1?.5:u;v=s&1?v:.5}// 薄邊只取中間一條
      O.u.push(U[0]+(U[2]-U[0])*u,U[1]+(U[3]-U[1])*v);O.a.push(F.sh);O.s.push(sk);O.l.push(lv)}
    O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
function crossGeo(O,x,y,z,b,sk,lv){
  const U=UV[FACES[b][0]],Q=[[[0,0],[1,1]],[[1,1],[0,0]],[[0,1],[1,0]],[[1,0],[0,1]]];
  for(const[[ax,az],[bx,bz]]of Q){const base=O.p.length/3;
    const pts=[[ax,0,az,0,0],[bx,0,bz,1,0],[ax,1,az,0,1],[bx,1,bz,1,1]];
    for(const[px,py,pz,u,v]of pts){O.p.push(x+.15+px*.7,y+py*.9,z+.15+pz*.7);O.u.push(U[0]+(U[2]-U[0])*u,U[1]+(U[3]-U[1])*v);O.a.push(py?.951:.95);O.s.push(sk);O.l.push(lv)}
    O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
function torchGeo(O,x,y,z){
  const U=UV[28],tw=(U[2]-U[0]),th=(U[3]-U[1]);
  for(let f=0;f<6;f++){if(f===2)continue;const F=FD[f],base=O.p.length/3;
    for(let k=0;k<4;k++){const c=F.c[k];O.p.push(x+7/16+c[0]*2/16,y+c[1]*10/16,z+7/16+c[2]*2/16);
      const uu=F.uv[k][0],vv=F.uv[k][1];
      if(f===3)O.u.push(U[0]+tw*(7+uu*2)/16,U[1]+th*(8+vv*2)/16);else O.u.push(U[0]+tw*(7+uu*2)/16,U[1]+th*(vv*10)/16);
      O.a.push(1);O.s.push(1);O.l.push(1)}
    O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
function mkMeshO(T,ch){
  if(!T.i.length)return null;const ge=new THREE.BufferGeometry();
  ge.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(T.u,2));
  ge.setAttribute('ao',new THREE.Float32BufferAttribute(T.a,1));ge.setAttribute('sky',new THREE.Float32BufferAttribute(T.s,1));ge.setAttribute('blk',new THREE.Float32BufferAttribute(T.l,1));
  ge.setIndex(T.i);ge.computeBoundingSphere();return place(new THREE.Mesh(ge,matO),ch)}
function mkMeshW(T,ch){
  if(!T.i.length)return null;const ge=new THREE.BufferGeometry();
  ge.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(T.n,3));
  ge.setAttribute('uv',new THREE.Float32BufferAttribute(T.u,2));ge.setAttribute('color',new THREE.Float32BufferAttribute(T.c,3));
  ge.setIndex(T.i);ge.computeBoundingSphere();return place(new THREE.Mesh(ge,matW),ch)}
function place(m,ch){m.position.set(ch.cx*CS,0,ch.cz*CS);m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);return m}
function dropMesh(m){if(m){scene.remove(m);m.geometry.dispose()}}

/* ---------- 區塊串流 ---------- */
let R=8,todo=[],tkey='',pending=0,total=1,uf=0,ready=false;
function stream(){
  const pcx=Math.floor(P.p.x)>>4,pcz=Math.floor(P.p.z)>>4,k=pcx+','+pcz+','+R;
  if(k!==tkey){tkey=k;todo=[];for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const d=Math.hypot(dx,dz);if(d<=R+.5)todo.push({x:pcx+dx,z:pcz+dz,d})}todo.sort((a,b)=>a.d-b.d);total=todo.length}
  const t0=performance.now(),budget=ui?14:7;let pend=0;
  for(const t of todo){const ch=chunks.get(K(t.x,t.z));if(ch&&!ch.dirty)continue;pend++;
    if(performance.now()-t0>budget)continue;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(!chunks.has(K(t.x+dx,t.z+dz)))gen(t.x+dx,t.z+dz);
    build(chunks.get(K(t.x,t.z)));pend--}
  pending=pend;
  if(++uf%90===0)for(const[key,ch]of chunks)if(Math.abs(ch.cx-pcx)>R+3||Math.abs(ch.cz-pcz)>R+3){dropMesh(ch.m);dropMesh(ch.wm);chunks.delete(key)}
  const here=chunks.get(K(pcx,pcz));
  if(!ready&&here&&!here.dirty){ready=true;unstick()}}
function clearWorld(){for(const ch of chunks.values()){dropMesh(ch.m);dropMesh(ch.wm)}chunks.clear();edits.clear();meta.clear();furnaces.clear();chests.clear();plants.clear();lootKeys.clear();villages.clear();vState.clear();flowDist.clear();flowQ.length=0;lavaQ.length=0;ready=false;tkey=''}
