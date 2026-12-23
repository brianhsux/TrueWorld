'use strict';
/* 活塞：通電時把正前方一整排方塊（最多 12 個）往前推一格，斷電時縮回。推不動的方塊（基岩、黑曜石、箱子等）會擋住它 */
const UNPUSH=new Set([LPOST,LHEAD,LHEAD+1,KEYPAD,COUNTR,CANNON,GIFTB,BEDROCK,OBSIDIAN,CHEST,FURNACE,FURNACE_LIT,SPAWNER,PORTAL,PHEAD,PISTON,ENCHANT,BEACON,VCHEST,DOOR,DOOR_TOP,EFRAME,EFRAME_F,VPORTAL,BED,LAVA,ANVIL,JUKEBOX,BREW,HOPPER,AUTOC,MILLB,WWHEEL,WMILL,STALL,DEPOT,PKW,PKC,PKS]);
function pistonDir(x,y,z){const m=meta.get(MK(x,y,z));return FD[m==null?5:m].n}
function pistonUpdate(x,y,z){const[dx,dy,dz]=pistonDir(x,y,z),fx=x+dx,fy=y+dy,fz=z+dz,out=getBlock(fx,fy,fz)===PHEAD,on=powered(x,y,z);
  if(on&&!out){const line=[];let cx=fx,cy=fy,cz=fz;
    for(;;){const b=getBlock(cx,cy,cz);if(b===AIR||b===WATER)break;if(UNPUSH.has(b)||cy<=0||cy>=H-1)return;if(BL[b].solid===0){line.push([cx,cy,cz,b,true]);break}
      line.push([cx,cy,cz,b,false]);if(line.length>12)return;cx+=dx;cy+=dy;cz+=dz}
    batch(()=>{for(let i=line.length-1;i>=0;i--){const[a,b,c,id,brk]=line[i];const k=MK(a,b,c),m=meta.get(k);
        if(brk){setBlock(a,b,c,AIR);meta.delete(k);for(const[d,n]of drops(id))spawnItem(d,n,a+.5,b+.5,c+.5);continue}
        setBlock(a+dx,b+dy,c+dz,id);if(m!=null)meta.set(MK(a+dx,b+dy,c+dz),m);else meta.delete(MK(a+dx,b+dy,c+dz));meta.delete(k)}
      meta.set(MK(fx,fy,fz),meta.get(MK(x,y,z))??5);setBlock(fx,fy,fz,PHEAD)});snd('dig');if(line.length)achieve('piston')}
  else if(!on&&out){setBlock(fx,fy,fz,AIR);meta.delete(MK(fx,fy,fz));snd('place')}}
/* 活塞頭的形狀：朝外那面是一片木板，中間一根桿子連回活塞 */
function pheadParts(m){const n=FD[m==null?5:m].n,t=BL[PHEAD].faces[0],r=BL[LOG].faces[1],P=[],R=[];
  for(let i=0;i<3;i++){const v=n[i];if(v>0){P.push(.75,1);R.push(0,.75)}else if(v<0){P.push(0,.25);R.push(.25,1)}else{P.push(0,1);R.push(.375,.625)}}
  return[[P[0],P[2],P[4],P[1],P[3],P[5],t],[R[0],R[2],R[4],R[1],R[3],R[5],r]]}
