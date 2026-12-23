'use strict';
/* 村莊的地方風格：草原（木板紅磚頂）、沙漠（砂岩平頂）、針葉林（松木石磚頂）、櫻花林（白牆櫻花木頂）、楓樹林（楓木）、花海（白樺木）。
   每座村莊固定有兩到四間房子、鐵匠鋪、圖書館或鐘樓、市集或花園、兩塊田。舊世界動過的大區（128 格）維持原本的樣子，名單記在 ST.vlo */
let vstSrc=null,vstSet=null;
function vstOld(rx,rz){if(!ST.vlg){const S=new Set();for(const[k,m]of edits){if(!m.size)continue;const[a,b]=k.split(',').map(Number);S.add(Math.floor(a/8)+','+Math.floor(b/8))}ST.vlg=1;ST.vlo=[...S]}const L=ST.vlo||[];if(vstSrc!==L){vstSrc=L;vstSet=new Set(L)}return vstSet.has(rx+','+rz)}
const vstW=k=>({log:BXWB[k],wall:BXWB[k]+1,fence:BXWB[k]+4}); // 樹種：原木、木板、柵欄
const VST={plains:{log:LOG,wall:PLANKS,fence:FENCE,roof:BRICK,path:COBBLE,trim:PLANKS},
  desert:{log:CSAND,wall:SANDSTONE,fence:FENCE,roof:SANDSTONE,path:SANDSTONE,trim:BXSL+2,flat:1},
  taiga:{...vstW(1),roof:SBRICK,path:COBBLE,trim:BXWB[1]+1},cherry:{...vstW(2),wall:CALCITE,roof:BXWB[2]+1,path:CALCITE,trim:BXWB[2]},
  maple:{...vstW(4),roof:BRICK,path:COBBLE,trim:BXWB[4]},bloom:{...vstW(0),roof:BXCO+8,path:COBBLE,trim:BXWB[0]+1}};
const VSTROOF=new Set([LEAVES,PINE,PINKLEAF,PLANKS,BRICK,SBRICK,CALCITE,WOOL,RWOOL,RWOOL+1,RWOOL+2,RWOOL+3,BXCO+8,BXSL+2,BOOKSH,...BXWB.map(i=>i+1),...BXWB]);
const vstBio=(x,z,c=column(x,z))=>c.bio==='plains'?meadow(x,z)||'plains':c.bio==='desert'||c.bio==='taiga'||c.bio==='cherry'?c.bio:'';
/* 八塊地各蓋什麼：先固定清單，再依村莊洗牌 */
function vstPlan(v){const h=k=>hash(v[0],k,v[1]),L=['house','cottage','house','farm','farm','smith',h(71)<.5?'lib':'tower',h(72)<.5?'market':'garden'];for(let i=7;i>0;i--){const j=h(80+i)*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L}
/* 村莊裡少長一點樹，才不會把房子蓋住；蓋東西的地方附近完全不長 */
const vstNew=(cx,cz)=>!!villageAt(cx,cz)&&!vstOld(Math.floor(cx/8),Math.floor(cz/8));
/* 別的建築（風車、石像、哨塔…）已經佔走的地方就不蓋村莊 */
function vstTaken(vx,vz){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=vx+a,z=vz+b;if(stChunk(x,z)!=null||wmChunk(x,z)!=null||hutChunk(x,z)!=null||postChunk(x,z)||treeChunk(x,z)||iglooChunk(x,z)||arcChunk(x,z)||gyChunk(x,z))return true}return false}
function vstThin(x,z){const cx=x>>4,cz=z>>4;if(!vstNew(cx,cz))return false;const a=x&15,b=z&15;return a>0&&a<15&&b>0&&b<15||hash(x,78,z)<.5}
const VSTP=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
function vstBuild(ch,v){const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,dx=v[0]-ch.cx,dz=v[1]-ch.cz,c=column(X0+8,Z0+8),y0=c.h;if(y0<=SEA+1||y0>H-14)return;
  const S=VST[vstBio(v[0]*16+8,v[1]*16+8)]||VST.plains,top=c.bio==='desert'?SAND:c.bio==='taiga'&&c.temp<-.62?SNOW:GRASS,kind=dx||dz?vstPlan(v)[VSTP.findIndex(q=>q[0]===-dx&&q[1]===-dz)]:'well';
  const set=(lx,y,lz,b)=>{if(lx>=0&&lz>=0&&lx<CS&&lz<CS&&y>0&&y<H)d[lx+lz*CS+y*CSCS]=b},get=(lx,y,lz)=>d[lx+lz*CS+y*CSCS];
  // 換成「正面朝村子中央」的座標：u 左右、w 前後（正的是門口）
  const f=dx>0?1:dx<0?3:dz>0?2:0,T=(u,w)=>f===2?[8+u,8+w]:f===0?[8-u,8-w]:f===1?[8+w,8-u]:[8-w,8+u],FACE=[4,1,5,0][f],DR=q=>(f+q)&3;
  const put=(u,k,w,b,m)=>{const[lx,lz]=T(u,w);set(lx,y0+k,lz,b);if(m!=null){const K0=MK(X0+lx,y0+k,Z0+lz);if(!meta.has(K0))meta.set(K0,m)}},fill=(u0,u1,k0,k1,w0,w1,b)=>{for(let u=u0;u<=u1;u++)for(let k=k0;k<=k1;k++)for(let w=w0;w<=w1;w++)put(u,k,w,b)};
  const pad=r=>{for(let lz=8-r;lz<=8+r;lz++)for(let lx=8-r;lx<=8+r;lx++){for(let y=y0-1;y>y0-14;y--){const b=get(lx,y,lz);if(SOLID[b]&&b!==LEAVES)break;set(lx,y,lz,c.bio==='desert'?SAND:DIRT)}set(lx,y0,lz,top);for(let y=y0+1;y<Math.min(H,y0+14);y++)set(lx,y,lz,AIR)}};
  const road=(lx,lz)=>{for(let y=Math.min(H-2,y0+8);y>y0-8;y--){const b=get(lx,y,lz);if(b===GRASS||b===DIRT||b===SAND||b===SNOW){set(lx,y,lz,S.path);if(isPlant(get(lx,y+1,lz)))set(lx,y+1,lz,AIR);return}if(SOLID[b]&&b!==LEAVES&&b!==PINE&&!isLog(b)&&!isMapleLeaf(b)&&b!==PINKLEAF)return}};
  const loot=(u,w)=>{put(u,1,w,CHEST,FACE);const[lx,lz]=T(u,w);lootKeys.add(MK(X0+lx,y0+1,Z0+lz))},door=(u,w)=>{put(u,1,w,DOOR,f);put(u,2,w,DOOR_TOP)},lamp=(u,w)=>{put(u,1,w,S.fence);put(u,2,w,S.fence);put(u,3,w,TORCH)};
  if(!dx&&!dz){pad(6);villages.set(K(ch.cx,ch.cz),[X0+8.5,y0+1,Z0+8.5]);
    for(let lz=6;lz<=10;lz++)for(let lx=6;lx<=10;lx++){const e=lx===6||lx===10||lz===6||lz===10;for(let y=y0-3;y<=y0;y++)set(lx,y,lz,e||y===y0-3?S.path:WATER);set(lx,y0+4,lz,S.roof===BRICK?S.wall:S.roof)}
    for(const[lx,lz]of[[6,6],[6,10],[10,6],[10,10]])for(let y=1;y<=3;y++)set(lx,y0+y,lz,S.log);set(8,y0+5,8,TORCH);set(8,y0+3,8,BELL);
    for(let k=0;k<16;k++)if(k<6||k>10){road(k,8);road(8,k)}for(const[a,b]of[[3,3],[13,13],[3,13],[13,3]]){set(a,y0+1,b,S.fence);set(a,y0+2,b,S.fence);set(a,y0+3,b,TORCH)}return}
  pad(5);for(let w=5;w<=8;w++){const[lx,lz]=T(0,w);if(lx>=0&&lz>=0&&lx<CS&&lz<CS)road(lx,lz)}
  const hs=hash(ch.cx,59,ch.cz),[u0]=[0];
  /* 屋頂：平頂（沙漠）加一圈矮邊；其他是人字頂，兩側牆往上補滿 */
  const roof=(a,w0,w1,k)=>{if(S.flat){fill(-a,a,k,k,w0,w1,S.roof);for(let u=-a;u<=a;u++){put(u,k+1,w0,S.trim);put(u,k+1,w1,S.trim)}for(let w=w0;w<=w1;w++){put(-a,k+1,w,S.trim);put(a,k+1,w,S.trim)}return}
    for(let i=0;i<=a+1;i++){const u=a+1-i;for(let w=w0-1;w<=w1+1;w++){const e=w<w0||w>w1;put(u,k+i,w,e?S.trim:S.roof);put(-u,k+i,w,e?S.trim:S.roof)}for(let q=-u+1;q<u;q++){put(q,k+i,w0,S.wall);put(q,k+i,w1,S.wall)}}};
  const shell=(a,w0,w1,h,floor=S.path)=>{fill(-a,a,0,0,w0,w1,floor);for(let u=-a;u<=a;u++)for(let w=w0;w<=w1;w++){const e=Math.abs(u)===a,g=w===w0||w===w1;if(e||g)for(let k=1;k<=h;k++)put(u,k,w,e&&g?S.log:S.wall)}};
  if(kind==='house'){shell(3,-3,3,3);roof(3,-3,3,4);for(const[u,w]of[[-3,0],[3,0],[0,-3],[-2,3],[2,3]])put(u,2,w,GLASS);door(0,3);put(-2,1,-2,BED);put(2,1,-2,CRAFT);put(-2,1,2,TORCH);hs<.45?loot(2,1):put(2,1,1,FURNACE,FACE);if(hs>.7)put(0,1,-2,BOOKSH);if(c.bio!=='desert')for(const u of[-2,2])put(u,1,4,hs<.5?FLOWER_R:FLOWER_Y)}
  else if(kind==='cottage'){shell(4,-3,2,3,S.wall);roof(4,-3,2,4);for(const[u,w]of[[-4,-1],[4,-1],[-2,-3],[2,-3],[-2,2],[2,2]])put(u,2,w,GLASS);door(0,2);put(-3,1,-2,BED);put(3,1,-2,BED);put(0,1,-2,CHEST,FACE);{const[lx,lz]=T(0,-2);if(hs<.5)lootKeys.add(MK(X0+lx,y0+1,Z0+lz))}put(-3,1,1,CRAFT);put(3,1,1,TORCH);lamp(-4,4);if(c.bio!=='desert')for(let u=1;u<5;u++)put(u,1,3,u%2?FLOWER_R:TALLGRASS)}
  else if(kind==='smith'){fill(-3,3,0,0,-3,3,COBBLE);for(let u=-3;u<=3;u++)for(let w=-3;w<=0;w++)if(Math.abs(u)===3||w===-3||w===0)for(let k=1;k<=3;k++)put(u,k,w,Math.abs(u)===3&&(w===-3||w===0)?S.log:S.flat?SANDSTONE:COBBLE);for(const u of[-3,3])for(let k=1;k<=3;k++)put(u,k,3,S.log);S.flat?roof(3,-3,3,4):(fill(-4,4,4,4,-4,4,S.roof),fill(-2,2,5,5,-3,3,S.roof),fill(-2,2,4,4,-2,2,S.wall));
    door(0,0);put(-2,1,-2,BED);loot(2,-2);put(2,1,-1,CRAFT);put(-2,1,-1,TORCH);put(-2,1,1,FURNACE,FACE);put(-2,2,1,S.flat?SANDSTONE:COBBLE);put(2,1,1,FURNACE,FACE);put(2,1,3,ANVIL);put(-2,1,3,GRIND);put(3,1,2,CAUL);put(1,3,1,LANTERN)}
  else if(kind==='lib'){shell(3,-3,3,4);roof(3,-3,3,5);for(const u of[-3,3])for(const w of[-1,1])for(let k=2;k<=3;k++)put(u,k,w,GLASS);for(const u of[-2,2])for(let k=2;k<=3;k++)put(u,k,3,GLASS);door(0,3);fill(-2,2,1,3,-2,-2,BOOKSH);put(-2,1,0,BOOKSH);put(2,1,0,BOOKSH);put(0,1,-1,SLAB_P);put(0,4,0,LANTERN);put(2,1,2,BED);loot(-2,2)}
  else if(kind==='tower'){shell(2,-2,2,9);for(let k=1;k<=8;k++){put(0,k,-1,LADDER,DR(2))}for(const k of[4,7])for(const[u,w]of[[-2,0],[2,0],[0,2]])put(u,k,w,GLASS);door(0,2);fill(-2,2,9,9,-2,2,S.wall);put(0,9,-1,LADDER,DR(2));
    for(const u of[-2,2])for(const w of[-2,2]){put(u,10,w,S.log);put(u,11,w,S.log)}fill(-2,2,12,12,-2,2,S.roof);fill(-1,1,13,13,-1,1,S.roof);put(0,11,0,BELL);put(1,10,1,TORCH);put(1,1,-1,CHEST,FACE);const[lx,lz]=T(1,-1);lootKeys.add(MK(X0+lx,y0+1,Z0+lz))}
  else if(kind==='market'){fill(-4,4,0,0,-4,4,S.path);const col=[RWOOL,RWOOL+1,RWOOL+2,RWOOL+3];[[-3,-3],[1,-3],[-3,1],[1,1]].forEach(([a,b],i)=>{for(const[p,q]of[[0,0],[2,0],[0,2],[2,2]]){put(a+p,1,b+q,S.fence);put(a+p,2,b+q,S.fence)}for(let p=0;p<3;p++)for(let q=0;q<3;q++)put(a+p,3,b+q,p===1?WOOL:col[i]);put(a+1,1,b+(i<2?2:0),[MELON,BARREL,PUMPKIN,BOOKSH][i]);put(a+1,1,b+1,[BARREL,COOKPOT,BARREL,CRAFT][i],FACE)});put(0,1,0,S.fence);put(0,2,0,TORCH)}
  else if(kind==='garden'){for(let u=-4;u<=4;u++)for(let w=-4;w<=4;w++){const e=Math.max(Math.abs(u),Math.abs(w)),r=hash(X0+u,73,Z0+w);if(e===2||!u&&e>1||!w&&e>1)put(u,0,w,S.path);else if(e>2&&top===SNOW){if(r<.14)put(u,1,w,BUSH_R)}else if(e>2&&c.bio!=='desert'&&r<.55)put(u,1,w,r<.12?TALLGRASS:WFL+(r*97%6|0));else if(e>2&&r<.12)put(u,1,w,CACTUS)}fill(-1,1,0,0,-1,1,S.path);put(0,1,0,FOUNTAIN);for(const u of[-2,2])for(const w of[-2,2])put(u,1,w,S.fence===FENCE?SLAB_P:S.fence);for(const[u,w]of[[-4,-4],[4,-4],[-4,4],[4,4]])lamp(u,w)}
  else{for(let u=-4;u<=4;u++)for(let w=-4;w<=4;w++){const[lx,lz]=T(u,w);if(Math.abs(u)===4||Math.abs(w)===4){put(u,0,w,S.log);continue}if(!u){put(u,0,w,WATER);continue}put(u,0,w,FARMLAND);const wx=X0+lx,wz=Z0+lz,k=CROPS[(hash(X0+(u>0?1:0),7,Z0+(w>0?1:0))*CROPS.length)|0],b=k+Math.min(3,hash(wx,y0,wz)*5|0);put(u,1,w,b);if(!cropRipe(b))plants.set(MK(wx,y0+1,wz),1)}put(4,1,4,COMPOSTER);lamp(-4,-4);lamp(4,-4)}}
/* 走訪過哪幾種村莊 */
const VSTN={plains:'草原',desert:'沙漠',taiga:'針葉林',cherry:'櫻花林',maple:'楓樹林',bloom:'花海'};
function vstVisit(c){if(!survival())return;const k=vstBio(Math.floor(c[0]),Math.floor(c[2]));if(!k)return;const S=ST.vst&&typeof ST.vst==='object'?ST.vst:(ST.vst={});if(S[k])return;S[k]=1;dirtySave=true;const n=Object.keys(S).length;toast('來到'+VSTN[k]+'的村莊（'+n+'／6 種）',true);if(n>=3)achieve('vst3');if(n>=6)achieve('vst6')}
