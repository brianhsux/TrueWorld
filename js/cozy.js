'use strict';
/* 舒適的家：玩家在密閉、有門、有燈的房間裡時，看裡面擺了幾種東西來算舒適度（1 到 3 顆星）。
   待在裡面會自己回血、餓得慢；待滿一陣子再出門會「精神飽滿」：走路快一點、經驗多一點。
   用玩家頭部那一格往外擴散找房間，超過 420 格或碰到天空就不算 */
const COZY=[['簡單的小屋',7,120],['溫馨的家',4.5,240],['夢想中的家',3,420]],COZN=[4,8,12],COZMAX=420;
const COZT=[['bed','床'],['window','玻璃窗'],['chest','箱子'],['work','工作台'],['stove','熔爐'],['carpet','地毯'],['shelf','書架'],['cook','料理鍋'],['fire','壁爐'],['plant','盆栽'],['juke','唱片機'],['paint','掛畫'],['frame','展示框'],['banner','旗幟'],['f0','椅子'],['f1','沙發'],['f2','桌子'],['f3','落地燈'],['f5','鋼琴'],['f6','水族箱']];
const COZB=new Map([[BED,'bed'],[GLASS,'window'],[CHEST,'chest'],[BARREL,'chest'],[CRAFT,'work'],[FURNACE,'stove'],[FURNACE_LIT,'stove'],[BOOKSH,'shelf'],[COOKPOT,'cook'],[FIREPL,'fire'],[BRZ0,'fire'],[BRZ1,'fire'],[CAMPFIRE,'fire'],[FPOT,'plant'],[JUKEBOX,'juke']]);for(let k=0;k<6;k++)COZB.set(CARPET+k,'carpet');
const cozWall=b=>SOLID[b]||b===DOOR||b===DOOR_TOP||BL[b]&&BL[b].shape==='gate'||b===TRAPD;let cozy=null,cozT=0,cozIn=0,cozHeal=0,cozOut=0,cozSaid='';
/* 回傳 {lv, have:Set, miss:[名稱]}；不是房間就回傳 null */
function cozyScan(px=P.p.x,py=P.p.y,pz=P.p.z){const s=[Math.floor(px),Math.floor(py+1.2),Math.floor(pz)];if(cozWall(getBlock(...s)))return null;let y=s[1];while(y<s[1]+12&&!cozWall(getBlock(s[0],y,s[2])))y++;if(y>=s[1]+12)return null;
  const seen=new Set([MK(...s)]),Q=[s],have=new Set(),box=[s[0],s[1],s[2],s[0],s[1],s[2]];let door=0,light=0;
  while(Q.length){const c=Q.pop();for(let i=0;i<3;i++){box[i]=Math.min(box[i],c[i]);box[i+3]=Math.max(box[i+3],c[i])}const me=getBlock(...c);if(me===WATER||me===LAVA)return null;if(LIGHT[me]>5)light=1;if(COZB.has(me))have.add(COZB.get(me));
    for(const[a,b,d]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const x=c[0]+a,yy=c[1]+b,z=c[2]+d,k=MK(x,yy,z),q=getBlock(x,yy,z);if(COZB.has(q))have.add(COZB.get(q));if(LIGHT[q]>5)light=1;if(cozWall(q)){if(q===DOOR||q===DOOR_TOP)door=1;continue}if(seen.has(k))continue;seen.add(k);if(seen.size>COZMAX)return null;Q.push([x,yy,z])}}
  for(const d of decor){if(d.x<box[0]||d.x>box[3]||d.y<box[1]-1||d.y>box[4]||d.z<box[2]||d.z>box[5]||!seen.has(MK(d.x,d.y,d.z)))continue;if(d.type==='furn'){if(d.seed===3){if(d.text!=='0')light=1}if(d.seed===4)have.add('plant');else have.add('f'+(d.seed|0))}else if(d.type==='painting')have.add('paint');else if(d.type==='frame'||d.type==='banner')have.add(d.type)}
  if(seen.size<8||!door||!light)return null;const n=have.size,lv=n>=COZN[2]?3:n>=COZN[1]?2:n>=COZN[0]?1:0;return{lv,n,have,miss:COZT.filter(q=>!have.has(q[0])).map(q=>q[1])}}
function cozyTell(){const c=cozy,next=COZN[c.lv]-c.n,key=c.lv+'|'+(next>0?c.miss[0]:'');if(key===cozSaid)return;cozSaid=key;toast((c.lv?COZY[c.lv-1][0]+' '+'★'.repeat(c.lv)+'☆'.repeat(3-c.lv):'還差一點就是舒適的家')+(c.lv<3?'　再加 '+next+' 種：'+c.miss.slice(0,3).join('、')+'…':''),c.lv>0)}
function tickCozy(dt){if(!survival()||dead){cozy=null;cozIn=0;return}cozT-=dt;if(cozT<=0){cozT=2;const was=cozy;cozy=inTower()||P.riding&&!P.riding.seat||mazeIn()||frcIn()||qzlIn()?null:cozyScan();
    if(cozy){cozOut=0;if(cozy.n>=2)cozyTell();if(cozy.lv){achieve('cozy1');if(cozy.lv>=3)achieve('cozy3');if(cozy.lv>(ST.cozy||0)){ST.cozy=cozy.lv;dirtySave=true}}}
    // 出門才開始算精神飽滿；進出門口的一兩秒不算
    else if(was&&was.lv&&cozIn>=20){P.fx.rested=Math.max(P.fx.rested||0,COZY[was.lv-1][2]);toast('在家休息過，精神飽滿！')}
    if(!cozy){cozIn=0;if((cozOut+=2)>60)cozSaid=''}}
  if(!cozy||!cozy.lv)return;cozIn+=dt;P.exh=Math.max(0,P.exh-dt*.01);if(P.hp<20&&P.food>4&&(cozHeal+=dt)>=COZY[cozy.lv-1][1]){cozHeal=0;P.hp=Math.min(20,P.hp+1);statsDirty=true}}
{const t=tickFurn;tickFurn=function(dt){t(dt);tickCozy(dt)};const x=addXP;addXP=function(n){return x(n>0&&fxOn('rested')?n*1.1:n)};
  // 在舒適的家裡睡醒，直接精神飽滿
  const s=sleepIn;sleepIn=function(...a){s(...a);if(ui==='sleep'){const c=cozyScan(a[0]+.5,a[1]+.2,a[2]+.5);if(c&&c.lv)setTimeout(()=>{P.fx.rested=Math.max(P.fx.rested||0,COZY[c.lv-1][2]*1.5);P.hp=Math.min(20,P.hp+c.lv*3);statsDirty=true},1600)}}}
