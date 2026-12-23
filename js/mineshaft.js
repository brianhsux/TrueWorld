'use strict';
/* 廢棄礦坑：每 6×6 區塊有一半機率在地底挖出十字形隧道，木樑支撐、鋪著舊鐵軌，偶爾有寶箱 */
function mineCenter(rx,rz){if(hash(rx,161,rz)>=.5)return null;return{cx:rx*6+1+Math.floor(hash(rx,162,rz)*4),cz:rz*6+1+Math.floor(hash(rx,163,rz)*4),y:14+Math.floor(hash(rx,164,rz)*14)}}
function mineshaft(ch){const rx=Math.floor(ch.cx/6),rz=Math.floor(ch.cz/6),m=mineCenter(rx,rz);if(!m)return;
  const ax=ch.cz===m.cz&&Math.abs(ch.cx-m.cx)<=3,az=ch.cx===m.cx&&Math.abs(ch.cz-m.cz)<=3;if(!ax&&!az)return;
  const d=ch.data,X0=ch.cx*CS,Z0=ch.cz*CS,y0=m.y,G=(x,y,z)=>d[x+z*CS+y*CSCS],
    // 頂上是海、而且海床不夠厚的地方不挖（海溝），不然坑道會懸在水裡
    wm=new Int8Array(CSCS),wet=(x,z)=>{const i=x+z*CS;if(!wm[i]){const h=column(X0+x,Z0+z).h;wm[i]=h<=SEA&&h<y0+5?1:-1}return wm[i]>0},
    S=(x,y,z,b)=>{if(G(x,y,z)!==BEDROCK&&!wet(x,z))d[x+z*CS+y*CSCS]=b};
  const tunnel=(along)=>{for(let a=0;a<CS;a++)for(let w=7;w<=9;w++){const[x,z]=along?[a,w]:[w,a];
      for(let y=y0;y<=y0+2;y++)S(x,y,z,hash(X0+x,y+31,Z0+z)<.05?COBWEB:AIR);const f=G(x,y0-1,z);if(!SOLID[f]||f===LAVA||f===WATER)S(x,y0-1,z,PLANKS)}
    for(let a=0;a<CS;a++){const[x,z]=along?[a,8]:[8,a];if(hash(X0+x,y0,Z0+z)<.75)S(x,y0,z,RAIL)}
    // 支撐木樑：每 4 格一組
    for(let a=1;a<CS;a+=4){if(hash(X0+a,y0+9,Z0+a)<.15)continue;for(const w of[7,9]){const[x,z]=along?[a,w]:[w,a];S(x,y0,z,FENCE);S(x,y0+1,z,FENCE)}
      for(let w=7;w<=9;w++){const[x,z]=along?[a,w]:[w,a];S(x,y0+2,z,PLANKS)}}
    // 寶箱
    if(hash(X0,y0+3,Z0)<.35){const a=2+Math.floor(hash(X0,y0+4,Z0)*12),w=hash(X0,y0+5,Z0)<.5?7:9,[x,z]=along?[a,w]:[w,a];
      if(G(x,y0,z)!==FENCE){S(x,y0,z,CHEST);const k=MK(X0+x,y0,Z0+z);lootKeys.add(k);if(!meta.has(k))meta.set(k,along?(w===7?0:5):(w===7?3:1))}}};
  if(ax)tunnel(true);if(az)tunnel(false)}
