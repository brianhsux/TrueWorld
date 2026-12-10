'use strict';
/* 煉藥鍋：用水桶裝滿（下雨時放在露天也會慢慢積水），再用玻璃瓶一次舀一瓶水；身上著火時跳進有水的鍋子可以滅火 */
const cauls=new Map();let caulT=0;
function addCauldron(x,y,z){cauls.set(MK(x,y,z),[x,y,z])}
function caulLv(x,y,z){return (meta.get(MK(x,y,z))|0)&3}
function setCaulLv(x,y,z,lv){meta.set(MK(x,y,z),lv);setBlock(x,y,z,CAUL);dirtySave=true}
function swapHeld(id){const s=inv[slot];if(!survival()){return}if(s.n>1){s.n--;if(addItem(id,1)>0)spawnItem(id,1,P.p.x,P.p.y+1,P.p.z)}else inv[slot]={id,n:1};refreshHUD()}
function useCauldron(h){const s=inv[slot],lv=caulLv(h.x,h.y,h.z);addCauldron(h.x,h.y,h.z);
  if(s&&s.id===WBUCKET&&lv<3){setCaulLv(h.x,h.y,h.z,3);swapHeld(BUCKET);snd('splash');swing();return true}
  if(s&&s.id===BUCKET&&lv===3){setCaulLv(h.x,h.y,h.z,0);swapHeld(WBUCKET);snd('splash');swing();return true}
  if(s&&s.id===BOTTLE&&lv>0){setCaulLv(h.x,h.y,h.z,lv-1);swapHeld(WBOTTLE);snd('splash');swing();achieve('caul');return true}
  if(s&&s.id===WBOTTLE&&lv<3){setCaulLv(h.x,h.y,h.z,lv+1);swapHeld(BOTTLE);snd('splash');swing();return true}
  toast(lv?'煉藥鍋裡有 '+lv+'/3 的水':'煉藥鍋是空的，用水桶裝水');return true}
function tickCauldrons(dt){
  const fx=Math.floor(P.p.x),fy=Math.floor(P.p.y+.05),fz=Math.floor(P.p.z);
  if(P.fire>0&&getBlock(fx,fy,fz)===CAUL&&caulLv(fx,fy,fz)>0){P.fire=0;setCaulLv(fx,fy,fz,caulLv(fx,fy,fz)-1);snd('splash');toast('💦 呼，火滅了')}
  caulT-=dt;if(caulT>0)return;caulT=4;if(rainAmt<.5)return;
  for(const[k,[x,y,z]]of cauls){if(!chunks.has(K(x>>4,z>>4)))continue;if(getBlock(x,y,z)!==CAUL){cauls.delete(k);continue}
    const lv=caulLv(x,y,z);if(lv<3&&Math.random()<.15){let open=true;for(let yy=y+1;yy<y+40&&yy<H;yy++)if(getBlock(x,yy,z)!==AIR){open=false;break}if(open)setCaulLv(x,y,z,lv+1)}}}
