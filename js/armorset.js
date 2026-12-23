'use strict';
/* 套裝效果：四個部位穿齊同一套盔甲就有專屬能力（法師長袍的在 robe.js）。星之翼可以當作星界套裝的胸甲 */
const ASETS=[['leather',LARMOR,'皮革套裝','走路和跑步快 8%'],['iron',ARMOR,'鐵套裝','怪物造成的傷害再少 12%'],['gold',ARMOR+4,'金套裝','得到的經驗多 30%'],
  ['diamond',DARMOR,'鑽石套裝','每 20 秒會完全擋下一次怪物的攻擊'],['star',SARM,'星界套裝','空中可以再跳一次，而且不會摔傷']];
let aset='',asetT=0,asetCD=0;
function whichSet(){for(const[k,b]of ASETS)if(armor.every((a,i)=>a&&(a.id===b+i||k==='star'&&i===1&&a.id===VWING)))return k;return''}
const setOn=k=>aset===k&&survival();
function tickArmorSet(dt){if(P.ground||P.water||P.ladder)P.dj=0;asetT-=dt;if(asetT>0)return;asetT=.3;const k=whichSet();if(k===aset)return;aset=k;if(!k||!survival())return;const S=ASETS.find(s=>s[0]===k);toast(S[2]+'：'+S[3],true);snd('levelup');achieve('aset');if(k==='star')achieve('starset');
  const L=ST.sets||(ST.sets={});L[k]=1;dirtySave=true;if(Object.keys(L).length>=ASETS.length)achieve('asetall')}
/* 二段跳：接在 physics() 判斷空中跳躍的地方，回傳 true 表示這次按鍵已經用掉 */
function airJump(){if(!setOn('star')||P.dj||P.gliding)return false;P.dj=1;P.v.y=9.2;P.fallY=P.p.y;snd('glide');glowBurst(P.p.x,P.p.y+.1,P.p.z,0xb9a4ff,14,1.6);return true}
{const ah=armorHit;armorHit=function(n){if(n>0&&setOn('diamond')&&performance.now()>asetCD){asetCD=performance.now()+20000;snd('anvil');glowBurst(P.p.x,P.p.y+1.1,P.p.z,0x6ee6e6,26,2.6);return 0}const v=ah(n);return v>1&&setOn('iron')?Math.max(1,Math.round(v*.88)):v};
  const dm=damage;damage=function(n,why){if(why&&why.startsWith('從高處摔')&&setOn('star'))return;return dm(n,why)};
  const ax=addXP;addXP=function(n){return ax(setOn('gold')&&n>0?n*1.3:n)};
  // 升級類的配方會把材料上的附魔帶到成品
  for(const r of RECIPES)if([VBLADE,VWING].includes(r.out)||r.out>=SARM&&r.out<SARM+4)r.up=1;
  const rm=repairMat;repairMat=function(id){return id>=SARM&&id<SARM+4?VSHD:rm(id)}}
