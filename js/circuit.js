'use strict';
/* 電路：電石粉做的導線把拉桿、按鈕、壓力板的訊號傳到燈、門、炸藥桶 */
const SRC=new Set([LEVER,BUTTON,PLATE,DAYSEN,TARGET,OBSV,GTR,GTN,DRAIL,RDRX,KEYPAD,COUNTR,WWHEEL,WMILL,DMNO]),CIRC=new Set([DMNO,WWHEEL,WMILL,MILLB,FWBOX,KEYPAD,COUNTR,CANNON,BELT,RDTX,RDRX,GTR,GTN,DRAIL,OBSV,DISP,TARGET,DAYSEN,WIRE,WIRE_ON,LEVER,BUTTON,PLATE,LAMP,LAMP_ON,TNT,DOOR,DOOR_TOP,PISTON,NOTE]);
const isWire=b=>b===WIRE||b===WIRE_ON;
/* 中繼器和反相器的 meta：0–1 輸出方向（北東南西），2–3 延遲段數，4 正在輸出。只從前面送出訊號，只從後面收 */
const GDIR=[[0,-1],[1,0],[0,1],[-1,0]],GDELAY=[.2,.5,1,2],isGate=b=>b===GTR||b===GTN,gateQ=new Map();
/* tx,tz 是誰在問：邏輯元件只對前面那一格有電 */
const srcOn=(x,y,z,tx,ty,tz)=>{const b=getBlock(x,y,z);if(b===KEYPAD||b===WWHEEL||b===WMILL||b===DMNO)return!!((meta.get(MK(x,y,z))|0)&16);if(isGate(b)||b===COUNTR){const m=meta.get(MK(x,y,z))|0,d=GDIR[m&3];return!!(m&16)&&ty===y&&tx===x+d[0]&&tz===z+d[1]}if(b===OBSV)return obsOn.has(MK(x,y,z));return SRC.has(b)&&(meta.get(MK(x,y,z))|0)&1};
const N6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
// 導線相連：同一層四方向，加上斜上斜下一格（可以沿著台階爬）
function wireNbrs(x,y,z){const r=[];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])for(const dy of[0,1,-1]){const b=getBlock(x+dx,y+dy,z+dz);if(isWire(b)){r.push([x+dx,y+dy,z+dz]);if(dy===0)break}}return r}
function powered(x,y,z){for(const[dx,dy,dz]of N6){const b=getBlock(x+dx,y+dy,z+dz);if(b===WIRE_ON||srcOn(x+dx,y+dy,z+dz,x,y,z))return true}return kypNear(x,y,z)||pwgOn.size>0&&pwgNear(x,y,z)}
/* 某格附近有變化時，重新計算相連的導線網路與旁邊的裝置 */
function recompute(x,y,z){
  const seen=new Set(),nets=[];
  const starts=[[x,y,z],...N6.map(([a,b,c])=>[x+a,y+b,z+c])];
  for(const[a,b,c]of starts)for(const[dx,dy,dz]of[[0,0,0],...N6]){const px=a+dx,py=b+dy,pz=c+dz,k=MK(px,py,pz);if(seen.has(k)||!isWire(getBlock(px,py,pz)))continue;
    const net=[],st=[[px,py,pz]];seen.add(k);
    while(st.length&&net.length<400){const p=st.pop();net.push(p);for(const q of wireNbrs(...p)){const kk=MK(...q);if(!seen.has(kk)){seen.add(kk);st.push(q)}}}
    nets.push(net)}
  const touch=new Map();
  batch(()=>{for(const net of nets){let on=false;
      for(const[a,b,c]of net){for(const[dx,dy,dz]of N6)if(srcOn(a+dx,b+dy,c+dz,a,b,c)){on=true;break}if(on||(on=kypNear(a,b,c)||pwgOn.size>0&&pwgNear(a,b,c)))break}
      for(const[a,b,c]of net){const want=on?WIRE_ON:WIRE;if(getBlock(a,b,c)!==want)setBlock(a,b,c,want);
        for(const[dx,dy,dz]of N6)touch.set(MK(a+dx,b+dy,c+dz),[a+dx,b+dy,c+dz])}}
    for(const[dx,dy,dz]of[[0,0,0],...N6]){touch.set(MK(x+dx,y+dy,z+dz),[x+dx,y+dy,z+dz]);for(const[ex,ey,ez]of N6)touch.set(MK(x+dx+ex,y+dy+ey,z+dz+ez),[x+dx+ex,y+dy+ey,z+dz+ez])}
    for(const[,p]of touch)device(...p)})}
function device(x,y,z){const b=getBlock(x,y,z);
  if(b===LAMP||b===LAMP_ON){const want=powered(x,y,z)?LAMP_ON:LAMP;if(b!==want)setBlock(x,y,z,want)}
  else if(isGate(b))gateUpdate(x,y,z,b)
  else if(b===DMNO)dmnDev(x,y,z)
  else if(b===RDTX)rdTx(x,y,z)
  else if(b===TNT){if(powered(x,y,z))igniteTNT(x,y,z)}
  else if(b===PISTON)pistonUpdate(x,y,z)
  else if(b===DISP)dispUpdate(x,y,z)
  else if(b===COUNTR)kycPow(x,y,z)
  else if(b===CANNON)cnPow(x,y,z)
  else if(b===FWBOX)fwkPow(x,y,z)
  else if(b===NOTE)noteUpdate(x,y,z)
  else if(b===DOOR||b===DOOR_TOP){const by=b===DOOR?y:y-1;if(getBlock(x,by,z)!==DOOR)return;const k=MK(x,by,z),m=meta.get(k)|0,on=powered(x,by,z)||powered(x,by+1,z),cur=!!(m&4);
    // 只在通電狀態改變時動作，手動開關仍然有效
    const pk='p'+k,was=!!pwrMem.get(pk);if(on===was)return;pwrMem.set(pk,on);if(on!==cur){meta.set(k,m^4);setBlock(x,by,z,DOOR);setBlock(x,by+1,z,DOOR_TOP);snd(on?'place':'dig')}}}
const pwrMem=new Map();
function setSrc(x,y,z,on){const k=MK(x,y,z),m=meta.get(k)|0;if(!!(m&1)===on)return;meta.set(k,on?m|1:m&~1);setBlock(x,y,z,getBlock(x,y,z));recompute(x,y,z);dirtySave=true}
function gateUpdate(x,y,z,b){const k=MK(x,y,z);if(gateQ.has(k))return;const m=meta.get(k)|0,d=GDIR[m&3],bx=x-d[0],bz=z-d[1],want=(getBlock(bx,y,bz)===WIRE_ON||!!srcOn(bx,y,bz,x,y,z))!==(b===GTN);
  if(want!==!!(m&16))gateQ.set(k,[b===GTN?.2:GDELAY[m>>2&3],want,x,y,z])}
/* 時間到才換狀態；換完再看一次輸入，所以比延遲還短的訊號也會完整送出去 */
const gateFlip=new Map();let gateClk=0;
function tickGates(dt){gateClk+=dt;for(const[k,q]of[...gateQ]){q[0]-=dt;if(q[0]>0)continue;gateQ.delete(k);const[,want,x,y,z]=q,b=getBlock(x,y,z);if(!isGate(b))continue;const m=meta.get(k)|0;meta.set(k,want?m|16:m&~16);setBlock(x,y,z,b);recompute(x,y,z);dirtySave=true;if(b===GTN){/* 兩秒內連續切換六次，就是自己在閃了 */const f=gateFlip.get(k)||[0,0],n=gateClk-f[1]<2?f[0]+1:1;gateFlip.set(k,[n,gateClk]);if(n>=6)achieve('logic')}}
  // 重新載入或貼上藍圖之後，計時沒了：定期檢查附近的元件
  gateScan-=dt;if(gateScan<=0){gateScan=2;for(const b of[GTR,GTN])for(const[x,y,z]of rcL[b]||[])if(getBlock(x,y,z)===b)gateUpdate(x,y,z,b)}}
let gateScan=0;
function turnGate(h){const k=MK(h.x,h.y,h.z),m=meta.get(k)|0,n=m&~12|m+4&12;meta.set(k,n);setBlock(h.x,h.y,h.z,GTR);snd('click');swing();toast('中繼器：延遲 '+GDELAY[n>>2&3]+' 秒');dirtySave=true}
/* 偵測鐵軌：礦車或火車壓在上面就通電，離開後再維持半秒 */
const drOn=new Map();
function tickDrail(dt){const hit=(x,y,z)=>{x=Math.floor(x);y=Math.floor(y+.1);z=Math.floor(z);for(const q of[y,y-1])if(getBlock(x,q,z)===DRAIL){const k=MK(x,q,z);if(!drOn.has(k)){setSrc(x,q,z,true);snd('click');achieve('drail')}drOn.set(k,.5);return}};
  const go=(o,x,y,z)=>{const l=o.drp;if(l&&Math.hypot(l[0]-x,l[2]-z)<4)hit((x+l[0])/2,(y+l[1])/2,(z+l[2])/2);hit(x,y,z);o.drp=[x,y,z]};
  for(const c of carts)if(!c.boat&&!c.decor)go(c,c.px,c.py,c.pz);
  for(const G of trnGfx.values())for(const c of G.cars)go(c,c.px,c.py,c.pz);
  for(const[k,t]of drOn){if(t-dt>0){drOn.set(k,t-dt);continue}drOn.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===DRAIL)setSrc(x,y,z,false)}
  // 讀檔時車已經不在的，把電關掉
  drScan-=dt;if(drScan<=0){drScan=2;for(const[x,y,z]of rcL[DRAIL]||[]){const k=MK(x,y,z);if((meta.get(k)|0)&1&&!drOn.has(k))drOn.set(k,.5)}}}
let drScan=0;
/* 按鈕過一秒彈回；壓力板偵測上面的玩家與生物 */
const btnT=new Map(),plateOn=new Set();let plateT=0;
function pressButton(x,y,z){setSrc(x,y,z,true);btnT.set(MK(x,y,z),1.2);snd('click')}
function tickCircuit(dt){batchLate(()=>{tickGates(dt);tickDrail(dt);tickPlates(dt)});flushLate()}
function tickPlates(dt){
  for(const[k,t]of btnT){const r=t-dt;if(r>0){btnT.set(k,r);continue}btnT.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===BUTTON){setSrc(x,y,z,false);snd('click')}}
  plateT-=dt;if(plateT>0)return;plateT=.1;
  const now=new Set(),ents=[P.p,...(copHost()&&copP?[copP.p]:[]),...mobs.filter(m=>!m.dead).map(m=>m.p)];
  for(const p of ents){const x=Math.floor(p.x),y=Math.floor(p.y+.05),z=Math.floor(p.z);if(getBlock(x,y,z)===PLATE)now.add(MK(x,y,z))}
  for(const k of now)if(!plateOn.has(k)){plateOn.add(k);const[x,y,z]=k.split(',').map(Number);setSrc(x,y,z,true);snd('click')}
  for(const k of[...plateOn])if(!now.has(k)){plateOn.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===PLATE)setSrc(x,y,z,false)}}
