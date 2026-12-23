'use strict';
/* 電路：電石粉做的導線把拉桿、按鈕、壓力板的訊號傳到燈、門、炸藥桶 */
const SRC=new Set([LEVER,BUTTON,PLATE,DAYSEN,TARGET,OBSV]),CIRC=new Set([OBSV,DISP,TARGET,DAYSEN,WIRE,WIRE_ON,LEVER,BUTTON,PLATE,LAMP,LAMP_ON,TNT,DOOR,DOOR_TOP,PISTON,NOTE]);
const isWire=b=>b===WIRE||b===WIRE_ON;
const srcOn=(x,y,z)=>{const b=getBlock(x,y,z);if(b===OBSV)return obsOn.has(MK(x,y,z));return SRC.has(b)&&(meta.get(MK(x,y,z))|0)&1};
const N6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
// 導線相連：同一層四方向，加上斜上斜下一格（可以沿著台階爬）
function wireNbrs(x,y,z){const r=[];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])for(const dy of[0,1,-1]){const b=getBlock(x+dx,y+dy,z+dz);if(isWire(b)){r.push([x+dx,y+dy,z+dz]);if(dy===0)break}}return r}
function powered(x,y,z){for(const[dx,dy,dz]of N6){const b=getBlock(x+dx,y+dy,z+dz);if(b===WIRE_ON||srcOn(x+dx,y+dy,z+dz))return true}return false}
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
      for(const[a,b,c]of net){for(const[dx,dy,dz]of N6)if(srcOn(a+dx,b+dy,c+dz)){on=true;break}if(on)break}
      for(const[a,b,c]of net){const want=on?WIRE_ON:WIRE;if(getBlock(a,b,c)!==want)setBlock(a,b,c,want);
        for(const[dx,dy,dz]of N6)touch.set(MK(a+dx,b+dy,c+dz),[a+dx,b+dy,c+dz])}}
    for(const[dx,dy,dz]of[[0,0,0],...N6]){touch.set(MK(x+dx,y+dy,z+dz),[x+dx,y+dy,z+dz]);for(const[ex,ey,ez]of N6)touch.set(MK(x+dx+ex,y+dy+ey,z+dz+ez),[x+dx+ex,y+dy+ey,z+dz+ez])}
    for(const[,p]of touch)device(...p)})}
function device(x,y,z){const b=getBlock(x,y,z);
  if(b===LAMP||b===LAMP_ON){const want=powered(x,y,z)?LAMP_ON:LAMP;if(b!==want)setBlock(x,y,z,want)}
  else if(b===TNT){if(powered(x,y,z))igniteTNT(x,y,z)}
  else if(b===PISTON)pistonUpdate(x,y,z)
  else if(b===DISP)dispUpdate(x,y,z)
  else if(b===NOTE)noteUpdate(x,y,z)
  else if(b===DOOR||b===DOOR_TOP){const by=b===DOOR?y:y-1;if(getBlock(x,by,z)!==DOOR)return;const k=MK(x,by,z),m=meta.get(k)|0,on=powered(x,by,z)||powered(x,by+1,z),cur=!!(m&4);
    // 只在通電狀態改變時動作，手動開關仍然有效
    const pk='p'+k,was=!!pwrMem.get(pk);if(on===was)return;pwrMem.set(pk,on);if(on!==cur){meta.set(k,m^4);setBlock(x,by,z,DOOR);setBlock(x,by+1,z,DOOR_TOP);snd(on?'place':'dig')}}}
const pwrMem=new Map();
function setSrc(x,y,z,on){const k=MK(x,y,z),m=meta.get(k)|0;if(!!(m&1)===on)return;meta.set(k,on?m|1:m&~1);setBlock(x,y,z,getBlock(x,y,z));recompute(x,y,z);dirtySave=true}
/* 按鈕過一秒彈回；壓力板偵測上面的玩家與生物 */
const btnT=new Map(),plateOn=new Set();let plateT=0;
function pressButton(x,y,z){setSrc(x,y,z,true);btnT.set(MK(x,y,z),1.2);snd('click')}
function tickCircuit(dt){
  for(const[k,t]of btnT){const r=t-dt;if(r>0){btnT.set(k,r);continue}btnT.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===BUTTON){setSrc(x,y,z,false);snd('click')}}
  plateT-=dt;if(plateT>0)return;plateT=.1;
  const now=new Set(),ents=[P.p,...(copHost()&&copP?[copP.p]:[]),...mobs.filter(m=>!m.dead).map(m=>m.p)];
  for(const p of ents){const x=Math.floor(p.x),y=Math.floor(p.y+.05),z=Math.floor(p.z);if(getBlock(x,y,z)===PLATE)now.add(MK(x,y,z))}
  for(const k of now)if(!plateOn.has(k)){plateOn.add(k);const[x,y,z]=k.split(',').map(Number);setSrc(x,y,z,true);snd('click')}
  for(const k of[...plateOn])if(!now.has(k)){plateOn.delete(k);const[x,y,z]=k.split(',').map(Number);if(getBlock(x,y,z)===PLATE)setSrc(x,y,z,false)}}
