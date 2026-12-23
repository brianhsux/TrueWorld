'use strict';
/* 村莊聲望：所有村莊共用一個分數 ST.rep。交易 +1、委託 +5、守住村莊 +30；打村民 -6、打死 -25。
   聲望越高，村民會拿出更稀有的東西（交易的第三欄是需要的等級），貴賓以上買東西打八折，朋友以上每天第一次拜訪會收到小禮物。
   村莊裡多了一種職業：學者 */
const REPRANK=[[0,'陌生人'],[20,'朋友'],[60,'好友'],[140,'貴賓'],[280,'榮譽村民']];
const repRank=()=>{let r=0;while(r<4&&(ST.rep||0)>=REPRANK[r+1][0])r++;return r};
function addRep(n,quiet){if(!survival()&&n>0)return;const a=repRank();ST.rep=Math.max(0,(ST.rep||0)+n);const b=repRank();dirtySave=true;
  if(b>a){snd('levelup');toast('村莊聲望提升：'+REPRANK[b][1]+'！村民願意賣你更多東西了',true);achieve('rep1');if(b>=3)achieve('rep3');if(b>=4)achieve('rep4')}
  else if(b<a&&!quiet)toast('村莊聲望下降：'+REPRANK[b][1])}
PROF.scholar={name:'學者',col:0x3a4a8a,trades:[[[PAPER,20],[EMERALD,1]],[[BOOKI,3],[EMERALD,2]],[[EMERALD,1],[GLASS,8]],[[EMERALD,2],[LANTERN,2]],[[EMERALD,3],[CLOCK,1]],[[EMERALD,5],[BOOKSH,3]],[[EMERALD,3],[NAMETAG,1]]]};PROFS.push('scholar');
/* 各職業的進階交易，第三欄是需要的聲望等級 */
Object.entries({
  farmer:[[[EMERALD,2],[BONEMEAL,12],1],[[EMERALD,3],[HONEY,2],1],[[EMERALD,5],[FURN0+4,1],2],[[EMERALD,10],[POUCH,1],3]],
  smith:[[[EMERALD,8],[SHIELD,1],1],[[EMERALD,12],[WHISTLE,1],2],[[EMERALD,14],[BARD,1],2],[[EMERALD,18],[DTOOL,1],3],[[EMERALD,30],[TCORE,1],4]],
  fletcher:[[[EMERALD,3],[SPYGLASS,1],1],[[EMERALD,4],[WINDB,6],2],[[EMERALD,12],[TKEY,1],2],[[EMERALD,10],[GLIDER,1],3]],
  fisher:[[[EMERALD,3],[BOAT,1],1],[[EMERALD,8],[FURN0+6,1],2],[[EMERALD,14],[TIDE,1],3],[[EMERALD,26],[TRIDENT,1],4]],
  scholar:[[[EMERALD,6],[BPRINT,1],1],[[EMERALD,7],[XCOMP,1],1],[[EMERALD,2],[BOUNTY,1]],[[EMERALD,5],[PO_NIGHT,2],1],[[EMERALD,10],[FURN0+5,1],2],[[EMERALD,12],[RKEY,1],3],[[EMERALD,24],[STAMU,1],4]]}).forEach(([k,L])=>PROF[k].trades.push(...L));
const repLocked=t=>survival()&&(t[2]||0)>repRank();
const REPGIFT=[[BREAD,3],[APPLE,4],[TORCH,8],[ARROW,8],[HONEY,1],[EMERALD,1],[PIE,2],[PO_HEAL,1]];
function repBar(){const r=repRank(),v=ST.rep||0,lo=REPRANK[r][0],hi=r<4?REPRANK[r+1][0]:lo;return`<div class="repbar"><b>村莊聲望：${REPRANK[r][1]}</b><small>${r<4?'再 '+(hi-v)+' 點升為'+REPRANK[r+1][1]:'最高等級'}</small><i><u style="width:${r<4?((v-lo)/(hi-lo)*100).toFixed(0):100}%"></u></i></div>`}
{const o=openTrade;openTrade=function(mb){o(mb);$('#trows').scrollTop=0;if(!PROFS.includes(mb.prof)||!survival())return;const r=repRank(),day=ST.days||0;if(r<1||(ST.repGift||0)===day+1)return;ST.repGift=day+1;dirtySave=true;
    const n=r>=3?2:1,L=[...REPGIFT],got=[];for(let i=0;i<n;i++){const[id,c]=L.splice(Math.random()*L.length|0,1)[0];const l=addItem(id,c);if(l>0)spawnItem(id,l,P.p.x,P.p.y+1,P.p.z);got.push(iname(id)+'×'+c)}renderInv();toast('村民送你'+got.join('、'));achieve('repgift')};
  const h=hurtMob;hurtMob=function(mb,n,from,...r){const v0=mb.type==='villager'&&!mb.dead&&from===P.p,was=mb.dead,v=h(mb,n,from,...r);if(v0&&survival()&&PROFS.includes(mb.prof))addRep(mb.dead&&!was?-25:-6);return v}}
