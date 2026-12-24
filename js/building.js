/* 活板門：meta 0-3 朝向、4 打開、8 裝在上半格 */
function trapBox(m){const t=.1875;if(!(m&4))return m&8?[0,1-t,0,1,1,1]:[0,0,0,1,t,1];const f=m&3;return f===0?[0,0,0,1,1,t]:f===1?[1-t,0,0,1,1,1]:f===2?[0,0,1-t,1,1,1]:[0,0,0,t,1,1]}
'use strict';
/* 建築方塊：階梯、柵欄、柵欄門的網格與碰撞 */
// 每個面的貼圖座標對應哪個軸（從 FD 推算，讓局部方塊的貼圖跟整塊對齊）
const FUV=FD.map(F=>[0,1].map(j=>{for(let i=0;i<3;i++){if(F.n[i])continue;
  if(F.c.every((c,k)=>F.uv[k][j]===c[i]))return[i,false];if(F.c.every((c,k)=>F.uv[k][j]===1-c[i]))return[i,true]}return[0,false]}));
function partGeo(O,x,y,z,fc,q,sk,lv){
  for(let f=0;f<6;f++){const F=FD[f],U=UV[fc[f===3?0:f===2?2:1]],M=FUV[f],base=O.p.length/3;
    for(let k=0;k<4;k++){const c=F.c[k],L=[q[0]+c[0]*(q[3]-q[0]),q[1]+c[1]*(q[4]-q[1]),q[2]+c[2]*(q[5]-q[2])];
      O.p.push(x+L[0],y+L[1],z+L[2]);
      const u=M[0][1]?1-L[M[0][0]]:L[M[0][0]],v0=L[M[1][0]]-(M[1][0]===1&&q[4]>1&&q[4]-q[1]<=1?q[1]:0),v=M[1][1]?1-v0:v0;
      O.u.push(U[0]+(U[2]-U[0])*u,U[1]+(U[3]-U[1])*v);O.a.push(F.sh);O.s.push(sk);O.l.push(lv)}
    O.i.push(base,base+1,base+2,base+2,base+1,base+3)}}
const STAIRTOP=[[.5,.5,0,1,1,1],[0,.5,0,.5,1,1],[0,.5,.5,1,1,1],[0,.5,0,1,1,.5]];
const fenceLink=b=>FENCEY.has(BL[b]&&BL[b].shape)||(SOLID[b]&&AOQ[b]),FENCEY=new Set(['fence','gate','wall']),paneLink=b=>BL[b]&&BL[b].shape==='pane'||b===GLASS||b>=SGLASS&&b<SGLASS+5||(SOLID[b]&&AOQ[b]),SIDE4=[[1,0],[-1,0],[0,1],[0,-1]];
/* 階梯：meta 0-3 是往上的方向（+x −x +z −z），+4 倒著放。背後或前面接著轉向的階梯時，自動變成外角或內角 */
const stairAt=(x,y,z)=>{const b=getBlock(x,y,z);return BL[b]&&BL[b].shape==='stair'?(meta.get(MK(x,y,z))|0)&7:-1};
function stairTop(x,y,z,m){const f=m&3,h=m&4,[fx,fz]=SIDE4[f],A=STAIRTOP[f],and=(a,b)=>a.map((v,i)=>i<3?Math.max(v,b[i]):Math.min(v,b[i])),turn=q=>q>=0&&(q&4)===h&&(q&3)>>1!==f>>1,same=k=>{const[a,c]=SIDE4[k];return stairAt(x+a,y,z+c)===m};
  const b=stairAt(x+fx,y,z+fz);if(turn(b)&&!same((b&3)^1))return[and(A,STAIRTOP[b&3])];
  const c=stairAt(x-fx,y,z-fz);if(turn(c)&&!same(c&3))return[A,and(STAIRTOP[f^1],STAIRTOP[c&3])];return[A]}
const flipY=q=>[q[0],1-q[4],q[2],q[3],1-q[1],q[5]],stairBox=(x,y,z,m)=>{const r=[[0,0,0,1,.5,1],...stairTop(x,y,z,m&7)];return m&4?r.map(flipY):r};
const swapXZ=q=>[q[2],q[1],q[0],q[5],q[4],q[3]];
// 形狀的網格方塊（0～1 局部座標）
function shapeParts(wx,y,wz,b){const sh=BL[b].shape,m=meta.get(MK(wx,y,wz))|0;
  if(sh==='stair')return stairBox(wx,y,wz,m);
  if(sh==='slab')return[m&8?[0,.5,0,1,1,1]:[0,0,0,1,.5,1]];
  if(sh==='wall'){const L=SIDE4.map(([a,c])=>fenceLink(getBlock(wx+a,y,wz+c))),st=L[0]&&L[1]&&!L[2]&&!L[3]||L[2]&&L[3]&&!L[0]&&!L[1],up=getBlock(wx,y+1,wz),r=st&&!up?[]:[[.25,0,.25,.75,1,.75]],h=up&&SOLID[up]?1:.8125,e=r.length?.25:.5;if(L[0])r.push([1-e,0,.3125,1,h,.6875]);if(L[1])r.push([0,0,.3125,e,h,.6875]);if(L[2])r.push([.3125,0,1-e,.6875,h,1]);if(L[3])r.push([.3125,0,0,.6875,h,e]);return r}
  if(sh==='pane'){const L=SIDE4.map(([a,c])=>paneLink(getBlock(wx+a,y,wz+c)));if(L[0]&&L[1]&&!L[2]&&!L[3])return[[0,0,.4375,1,1,.5625]];if(L[2]&&L[3]&&!L[0]&&!L[1])return[[.4375,0,0,.5625,1,1]];const r=[[.4375,0,.4375,.5625,1,.5625]];if(L[0])r.push([.5625,0,.4375,1,1,.5625]);if(L[1])r.push([0,0,.4375,.4375,1,.5625]);if(L[2])r.push([.4375,0,.5625,.5625,1,1]);if(L[3])r.push([.4375,0,0,.5625,1,.4375]);return r}
  if(sh==='fence'){const r=[[.375,0,.375,.625,1,.625]];
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!fenceLink(getBlock(wx+dx,y,wz+dz)))continue;
      for(const[y0,y1]of[[.375,.5625],[.75,.9375]]){const q=dx?[dx>0?.625:0,y0,.4375,dx>0?1:.375,y1,.5625]:[.4375,y0,dz>0?.625:0,.5625,y1,dz>0?1:.375];r.push(q)}}
    return r}
  if(sh==='gate'){let r=[[0,.3125,.4375,.125,1,.5625],[.875,.3125,.4375,1,1,.5625]];
    if(m&2)r.push([0,.375,.5625,.125,.5625,1],[0,.75,.5625,.125,.9375,1],[.875,.375,.5625,1,.5625,1],[.875,.75,.5625,1,.9375,1]);
    else r.push([.125,.375,.4375,.875,.5625,.5625],[.125,.75,.4375,.875,.9375,.5625],[.4375,.5625,.4375,.5625,.75,.5625]);
    return m&1?r.map(swapXZ):r}
  if(sh==='wire'){const r=[[.36,0,.36,.64,.03,.64]],cn=b2=>isWire(b2)||CIRC.has(b2)&&!isWire(b2)&&b2!==DOOR_TOP;
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){let c=false;for(const dy of[0,1,-1]){const nb=getBlock(wx+dx,y+dy,wz+dz);if(dy===0?cn(nb)&&(!isGate(nb)||!!((meta.get(MK(wx+dx,y,wz+dz))|0)&1)===!!dx):isWire(nb))c=true}
      if(c)r.push(dx?[dx>0?.64:0,0,.42,dx>0?1:.36,.03,.58]:[.42,0,dz>0?.64:0,.58,.03,dz>0?1:.36]);
      if(isWire(getBlock(wx+dx,y+1,wz+dz)))r.push(dx?[dx>0?.96:0,0,.42,dx>0?1:.04,1.03,.58]:[.42,0,dz>0?.96:0,.58,1.03,dz>0?1:.04])}
    return r}
  if(sh==='lever'){const cb=BL[COBBLE].faces[0],pl=BL[LOG].faces[1],on=m&1;return[[.3,0,.25,.7,.14,.75,cb],on?[.45,.1,.55,.55,.62,.65,pl]:[.45,.1,.35,.55,.62,.45,pl]]}
  if(sh==='logic'){const on=m&16,L=318,D=317,b0=getBlock(wx,y,wz),r=[[0,0,0,1,.125,1,316],[.44,.125,.3,.56,.16,.8,on?L:D],[.34,.125,.34,.66,.16,.42,on?L:D],[.4,.125,.08,.6,.5,.26,on?L:D]];
    if(b0===GTN)r.push([.18,.125,.72,.82,.32,.88,on?D:L]);else{const q=.46+(m>>2&3)*.13;r.push([.4,.125,q-.07,.6,.5,q+.09,on?L:D])}
    return r.map(q=>{for(let k=m&3;k>0;k--)q=[1-q[5],q[1],q[0],1-q[2],q[4],q[3],q[6]];return q})}
  if(sh==='bgtab')return[[.04,.6,.04,.96,.7,.96,332],[.14,.7,.14,.86,.74,.86],...[[.08,.08],[.78,.08],[.08,.78],[.78,.78]].map(([a,b])=>[a,0,b,a+.14,.6,b+.14,332])];
  if(sh==='ghole')return[[0,0,0,1,1,1],[.47,1,.47,.53,2.7,.53,350],[.53,2.15,.485,1.05,2.65,.515,351]];
  if(sh==='radio'){const c=(m&1?364:372)+(m>>1&7),r=[[.1,0,.1,.9,.4,.9,362],[.2,.4,.55,.5,.5,.82,c]];return b===RDTX?r.concat([[.66,.4,.24,.74,.86,.32,363],[.62,.84,.2,.78,.98,.36,c]]):r.concat([[.66,.4,.24,.74,.72,.32,363],[.42,.66,.14,.98,.72,.42,363],[.42,.72,.38,.98,.98,.44,363],[.66,.72,.22,.74,.86,.3,c]])}
  if(sh==='cannon')return cnParts(m);if(sh==='gift')return gftParts(m);if(sh==='starpj')return csjParts(m);if(sh==='pinset')return bwlParts(m);if(sh==='fwbox')return fwkParts(m);if(sh==='wheel'||sh==='wmill')return pwgParts(m,sh);if(sh==='mill')return pwgMill();if(sh==='arcab')return arcParts(m);if(sh==='gasha')return gshParts(m);if(sh==='doll')return dolParts(m);if(sh==='socg')return ftbParts();if(sh==='hoop')return bkbParts();if(sh==='auct')return aucParts(m);if(sh==='nmst')return nmkParts();if(sh==='pstg')return pssParts(m);if(sh==='bnce')return bncParts(wx,y,wz);if(sh==='dmno')return[];if(sh==='tcap')return tcapParts(m);if(sh==='brz')return brzParts(b===BRZ1);if(sh==='loom')return loomParts(m);if(sh==='wrug')return[];if(sh==='zpst')return zpstParts();if(sh==='klnw')return klnwParts();if(sh==='vase')return vaseParts();if(sh==='gbh')return gbhParts();if(sh==='hurd')return hurdParts();if(sh==='hjud')return hjudParts();if(sh==='vnet')return vbyParts();if(sh==='tent')return cgoParts(m);if(sh==='lpad')return[[0,0,0,1,.0625,1]];if(sh==='wsl')return wslParts(wx,y,wz,m);if(sh==='pzoven')return pzaParts(m);if(sh==='lpost')return slpPost();if(sh==='dsign')return dinSignParts(m);if(sh==='dtab')return dinTabParts();if(sh==='lhead')return slpHead(m,b===LHEAD+1);if(sh==='keypad')return kypParts(m);if(sh==='count')return kycParts(m);
  if(sh==='belt'){const L=[[0,0,0,1,1,1,327]];for(const o of[.06,.54])for(let k=0;k<4;k++)for(const s of k?[-1,1]:[0])L.push([.44+s*k*.1,1,o+k*.08,.56+s*k*.1,1.02,o+k*.08+.13,331]);return L.map(q=>{for(let k=m&3;k>0;k--)q=[1-q[5],q[1],q[0],1-q[2],q[4],q[3],q[6]];return q})}
  if(sh==='button')return[[.34,0,.38,.66,m&1?.05:.12,.62]];
  if(sh==='plate')return[[.06,0,.06,.94,m&1?.03:.06,.94]];
  if(sh==='hopper'){const t=BL[HOPPER].faces[1],tp=BL[HOPPER].faces[0];return[[0,.62,0,1,1,.125,t],[0,.62,.875,1,1,1,t],[0,.62,.125,.125,1,.875,t],[.875,.62,.125,1,1,.875,t],[.125,.62,.125,.875,.68,.875,tp],[.25,.25,.25,.75,.62,.75,t],[.375,0,.375,.625,.25,.625,t]]}
  if(sh==='trap')return[trapBox(m)];
  if(sh==='carpet')return[[0,0,0,1,.0625,1]];if(sh==='park')return[[.1,0,.1,.9,.14,.9,326]];
  if(sh==='phead')return pheadParts(m);
  if(sh==='dsen')return[[0,0,0,1,.375,1]];
  if(sh==='chime'){const w=BL[PLANKS].faces[0];return[[.15,.9,.15,.85,1,.85,w],[.47,.82,.47,.53,.9,.53,w],[.2,.42,.46,.28,.86,.54],[.36,.3,.22,.44,.86,.3],[.56,.5,.7,.64,.86,.78],[.72,.36,.46,.8,.86,.54],[.46,.2,.46,.54,.6,.54],[.44,.12,.44,.56,.18,.56,w]]}
  if(sh==='tegg'){const P4=[[.3,.3],[.68,.62],[.62,.25],[.28,.7]];return P4.slice(0,(m&3)+1).map(([a,b])=>[a-.12,0,b-.12,a+.12,.3,b+.12])}
  if(sh==='caul'){const r=[[0,0,0,1,.25,1],[0,.25,0,.125,1,1],[.875,.25,0,1,1,1],[.125,.25,0,.875,1,.125],[.125,.25,.875,.875,1,1]];if(m&3)r.push([.125,.25,.125,.875,.25+(m&3)*.22,.875,BL[WATER].faces[0]]);return r}
  if(sh==='grind'){const w=BL[GRIND].faces[1],st=BL[GRIND].faces[0];return m&1?[[.25,.18,.12,.75,.88,.88,st],[.05,0,.38,.2,.6,.62,w],[.8,0,.38,.95,.6,.62,w],[.2,.45,.45,.25,.6,.55,w],[.75,.45,.45,.8,.6,.55,w]]:[[.12,.18,.25,.88,.88,.75,st],[.38,0,.05,.62,.6,.2,w],[.38,0,.8,.62,.6,.95,w],[.45,.45,.2,.55,.6,.25,w],[.45,.45,.75,.55,.6,.8,w]]}
  if(sh==='candle'){const n=b-CANDLE+1,P4=[[.44,.44,.42],[.26,.56,.32],[.6,.6,.36],[.58,.26,.28]],o=[];for(let i=0;i<n;i++){const[a,c,h]=P4[n===1?0:i];o.push([a,0,c,a+.12,h,c+.12],[a+.04,h,c+.04,a+.08,h+.1,c+.08,182])}return o}
  if(sh==='rod')return[[.44,0,.44,.56,.82,.56],[.39,.82,.39,.61,1,.61]];
  if(sh==='scaff'){const t=BL[SCAFF].faces[0],r=[[0,.875,0,1,1,1,t]];for(const[a,c]of[[0,0],[.875,0],[0,.875],[.875,.875]])r.push([a,0,c,a+.125,.875,c+.125,t]);return r}
  if(sh==='drip'){const up=b===DRIPU,R=[[.28,0,.28,.72,.4,.72],[.36,.4,.36,.64,.72,.64],[.44,.72,.44,.56,1,.56]];return up?R:R.map(q=>[q[0],1-q[4],q[2],q[3],1-q[1],q[5]])}
  if(sh==='pot')return potParts(m);
  if(sh==='jar'){const lid=BL[FJAR].faces[0];return[[.28,0,.28,.72,.62,.72],[.34,.62,.34,.66,.72,.66,lid]]}
  if(sh==='anvil'){const r=[[.12,0,.12,.88,.22,.88],[.3,.22,.32,.7,.6,.68],[0,.6,.2,1,1,.8]];return m&1?r.map(swapXZ):r}
  if(sh==='pole'){const lf=BL[LEAVES].faces[0],r=[[.38,0,.38,.62,1,.62]];if(hash(wx,y,wz)<.45&&getBlock(wx,y+1,wz)!==BAMBOO)r.push([.1,.7,.45,.9,.72,.55,lf]);else if(hash(wx,y+3,wz)<.3)r.push([.45,.5,.1,.55,.52,.9,lf]);return r}
  if(sh==='compost'){const pl=BL[COMPOSTER].faces[1],fl=147,lv=Math.min(7,m),r=[[0,0,0,1,.125,1,pl],[0,0,0,.125,1,1,pl],[.875,0,0,1,1,1,pl],[.125,0,0,.875,1,.125,pl],[.125,0,.875,.875,1,1,pl]];
    if(lv)r.push([.125,.125,.125,.875,.125+lv*.11,.875,fl]);return r}
  if(sh==='bell'){const lg=BL[LOG].faces[1];return[[.25,.18,.25,.75,.72,.75],[.19,.1,.19,.81,.22,.81],[.45,.72,.45,.55,1,.55,lg]]}
  if(sh==='lantern'){const o=m&1?.38:0,cap=BL[LANTERN].faces[0],ch=BL[CHAIN].faces[0],r=[[.31,o,.31,.69,o+.44,.69],[.375,o+.44,.375,.625,o+.53,.625,cap]];
    if(m&1)r.push([.46,o+.53,.46,.54,1,.54,cap]);return r}
  if(sh==='camp'){const lg=BL[LOG].faces[1],fi=BL[LAVA].faces[0];return[[0,0,.15,1,.22,.38,lg],[0,0,.62,1,.22,.85,lg],[.15,.2,0,.38,.42,1,lg],[.62,.2,0,.85,.42,1,lg],[.38,.05,.38,.62,.55,.62,fi]]}
  return[[0,0,0,1,1,1]]}
// 碰撞方塊（世界座標）；柵欄與關著的門高 1.5，跳不過去
function shapeBoxes(x,y,z,b){const sh=BL[b].shape,m=meta.get(MK(x,y,z))|0;let r;
  if(sh==='stair')r=stairBox(x,y,z,m);
  else if(sh==='slab')r=[m&8?[0,.5,0,1,1,1]:[0,0,0,1,.5,1]];
  else if(sh==='wall')r=shapeParts(x,y,z,b).map(q=>[q[0],0,q[2],q[3],1.5,q[5]]);
  else if(sh==='pane')r=shapeParts(x,y,z,b);
  else if(sh==='fence'){r=[[.375,0,.375,.625,1.5,.625]];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(fenceLink(getBlock(x+dx,y,z+dz)))r.push(dx?[dx>0?.625:0,0,.375,dx>0?1:.375,1.5,.625]:[.375,0,dz>0?.625:0,.625,1.5,dz>0?1:.375])}
  else if(sh==='camp')r=[[0,0,0,1,.45,1]];
  else if(sh==='trap')r=[trapBox(m)];
  else if(sh==='carpet')r=[[0,0,0,1,.0625,1]];else if(sh==='bgtab')r=[[.04,0,.04,.96,.72,.96]];else if(sh==='count')r=[[.04,0,.04,.96,.9,.96]];else if(sh==='gasha')r=[[.1,0,.1,.9,1,.9]];else if(sh==='dsign')r=m&1?[[.24,0,.08,.6,1,.92]]:[[.08,0,.24,.92,1,.6]];else if(sh==='dtab')r=[[.04,0,.04,.96,.76,.96]];else if(sh==='lpost'||sh==='lhead')r=[[.38,0,.38,.62,1,.62]];else if(sh==='pzoven')r=[[0,0,0,1,1,1]];else if(sh==='loom')r=[[.06,0,.06,.94,1,.94]];else if(sh==='wrug')r=[[0,0,0,1,.0625,1]];else if(sh==='brz')r=[[.1,0,.1,.9,.76,.9]];else if(sh==='tcap')r=[[.18,0,.18,.82,.8,.82]];else if(sh==='dmno')r=[[.08,0,.08,.92,.6,.92]];else if(sh==='bnce')r=[[0,0,0,1,1,1]];else if(sh==='zpst')r=[[.25,0,.25,.75,2.75,.75]];else if(sh==='klnw')r=[[.06,0,.06,.94,.56,.94]];else if(sh==='vase')r=[[.2,0,.2,.8,.8,.8]];else if(sh==='pstg')r=[[0,0,0,1,1.6,1]];else if(sh==='gbh')r=(m&1)?[[.03,0,-.25,.97,1.25,1.25]]:[[-.25,0,.03,1.25,1.25,.97]];else if(sh==='hurd')r=(m&1)?[[.35,0,-.5,.65,1.1,1.5]]:[[-.5,0,.35,1.5,1.1,.65]];else if(sh==='hjud')r=[[.25,0,.25,.75,1.9,.75]];else if(sh==='nmst')r=[[.05,0,.05,.95,.95,.95]];else if(sh==='vnet')r=[[.2,0,.2,.8,.6,.8]];else if(sh==='tent')r=[[.05,0,.05,.95,.5,.95]];else if(sh==='lpad')r=[[0,0,0,1,.0625,1]];else if(sh==='wsl')r=wslBox(x,y,z,m);else if(sh==='auct')r=[[.06,0,.06,.94,1,.94]];else if(sh==='hoop')r=[[.2,0,.2,.8,.14,.8]];else if(sh==='socg')r=[[.1,0,.1,.9,.06,.9]];else if(sh==='doll')r=[[.1,0,.1,.9,.85,.9]];else if(sh==='arcab')r=[[.08,0,.08,.92,1,.92]];else if(sh==='wheel')r=[[.25,.0,.0,.75,.8,1]];else if(sh==='wmill')r=[[.2,0,.05,.8,.75,.95]];else if(sh==='mill')r=[[.06,0,.06,.94,.84,.94]];else if(sh==='fwbox')r=[[.06,0,.06,.94,.8,.94]];else if(sh==='pinset')r=[[.02,0,.02,.98,1,.98]];else if(sh==='starpj')r=[[.2,0,.2,.8,.86,.8]];else if(sh==='gift')r=[[.09,0,.09,.91,.74,.91]];else if(sh==='cannon')r=[[.08,0,.08,.92,.8,.92]];else if(sh==='radio')r=[[.1,0,.1,.9,.4,.9]];else if(sh==='park')r=[[.1,0,.1,.9,.14,.9]];
  else if(sh==='grind')r=[[.05,0,.05,.95,.88,.95]];
  else if(sh==='dsen')r=[[0,0,0,1,.375,1]];
  else if(sh==='chime')r=[[.15,.12,.15,.85,1,.85]];
  else if(sh==='tegg')r=[[.15,0,.15,.85,.3,.85]];
  else if(sh==='caul')r=[[0,0,0,1,.25,1],[0,.25,0,.125,1,1],[.875,.25,0,1,1,1],[.125,.25,0,.875,1,.125],[.125,.25,.875,.875,1,1]];
  else if(sh==='phead')r=pheadParts(m).map(q=>q.slice(0,6));
  else if(sh==='candle')r=[[.25,0,.25,.75,.45,.75]];
  else if(sh==='rod')r=[[.4,0,.4,.6,1,.6]];
  else if(sh==='drip')r=[[.3,0,.3,.7,1,.7]];
  else if(sh==='pot')r=[[.31,0,.31,.69,.375,.69]];
  else if(sh==='jar')r=[[.28,0,.28,.72,.72,.72]];
  else if(sh==='pole')r=[[.38,0,.38,.62,1,.62]];
  else if(sh==='bell')r=[[.19,.1,.19,.81,1,.81]];
  else if(sh==='lantern'){const o=m&1?.38:0;r=[[.31,o,.31,.69,o+.53,.69]]}
  else if(sh==='gate'){if(m&2)return[];r=[[0,0,.375,1,1.5,.625]];if(m&1)r=r.map(swapXZ)}
  else r=[[0,0,0,1,1,1]];
  return r.map(q=>[x+q[0],y+q[1],z+q[2],x+q[3],y+q[4],z+q[5]])}
function shapeGeo(O,x,y,z,b,wx,wz,sk,lv){for(const q of shapeParts(wx,y,wz,b))partGeo(O,x,y,z,q.length>6?[q[6],q[6],q[6]]:FACES[b],q,b===WIRE_ON?1:sk,b===WIRE_ON?1:lv)}
const SHAPED=new Set(['wall','pane','stair','fence','gate','wire','lever','bgtab','ghole','radio','cannon','gift','starpj','pinset','fwbox','wheel','wmill','mill','arcab','gasha','doll','socg','pzoven','lpost','lhead','dsign','dtab','hoop','auct','wsl','lpad','tent','vnet','nmst','hurd','hjud','gbh','pstg','klnw','vase','zpst','bnce','dmno','tcap','loom','wrug','brz','keypad','count','belt','park','logic','button','plate','camp','lantern','bell','compost','pole','anvil','jar','pot','drip','scaff','rod','hopper','candle','trap','carpet','phead','grind','dsen','caul','tegg','chime']);
// 放置時決定朝向
function shapeMeta(id,h){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),alongX=Math.abs(fx)>Math.abs(fz);
  const top=h.n[1]===-1||h.n[1]===0&&h.hy>.5;if(BL[id].shape==='stair')return(alongX?(fx>0?0:1):(fz>0?2:3))|(top?4:0);if(BL[id].shape==='slab')return top?8:0;
  if(BL[id].shape==='wsl')return wslLook();if(BL[id].shape==='tent')return(wslLook()+2)&3;if(BL[id].shape==='gate'||BL[id].shape==='park')return alongX?1:0;if(BL[id].shape==='gift')return Math.random()*6|0;if(BL[id].shape==='cannon')return(alongX?(fx>0?2:6):(fz<0?0:4))|8;if(BL[id].shape==='logic'||BL[id].shape==='count'||BL[id].shape==='pinset'||BL[id].shape==='wheel'||BL[id].shape==='arcab'||BL[id].shape==='gasha'||BL[id].shape==='doll'||BL[id].shape==='socg'||BL[id].shape==='vnet'||BL[id].shape==='nmst'||BL[id].shape==='hurd'||BL[id].shape==='dmno'||BL[id].shape==='loom'||BL[id].shape==='gbh'||BL[id].shape==='pstg'||BL[id].shape==='pzoven'||BL[id].shape==='lhead'||BL[id].shape==='dsign'||BL[id].shape==='dtab'||BL[id].shape==='hoop'||BL[id].shape==='auct'||BL[id].shape==='wmill'||BL[id].shape==='belt')return alongX?(fx>0?1:3):(fz<0?0:2);return null}
const SLAB_FULL={[SLAB_P]:PLANKS,[SLAB_C]:COBBLE,[SLAB_S]:STONE,...Object.fromEntries(BXM.sl.map((m,k)=>[BXSL+k,m]))};
