'use strict';
/* 馬：平原上的野馬。空手右鍵騎上去，多試幾次會被馴服；騎乘時 W/搖桿前進，跳躍鍵跳，靜止時按跳躍下馬 */
/* 可以騎的生物：馬和駱駝 */
const RIDE=new Set(['horse','camel','unicorn']),rideH=mb=>mb.D.rideH||(mb.type==='camel'?1.55:.95);
function mountHorse(mb){if(P.riding||dead)return;if(mb.type==='camel'&&!mb.owned){mb.owned=true;mb.D=Object.assign({},mb.D,{name:'你的駱駝'});toast('駱駝很溫順，乖乖讓你騎上去了');achieve('camel');dirtySave=true}P.riding=mb;mb.isRide=true;P.fly=false;mb.tryT=mb.owned?0:1+Math.random()*2;snd('place');syncHorse(mb);
  if(!mb.owned)toast('野馬不太高興…抓緊！')}
function feedHorse(mb,s){const f=(mb.type==='camel'?{[CACTUS]:[4,0],[WHEATI]:[2,0]}:{[APPLE]:[3,.2],[WHEATI]:[2,.1],[SUGAR]:[1,.05],[MELONS]:[2,.1],[CARROT]:[3,.15]})[s.id];if(!f)return false;
  if(mb.hp>=mb.D.hp&&mb.owned){toast('馬吃飽了');return true}
  mb.hp=Math.min(mb.D.hp,mb.hp+f[0]);mb.tameP=(mb.tameP||.2)+f[1];useSelected(1);snd('eat');swing();burst(mb.p.x-.5,mb.p.y+1.4,mb.p.z-.5,FLOWER_R,4,.6);return true}
function syncHorse(mb){mb.px=mb.p.x;mb.py=mb.p.y+.25;mb.pz=mb.p.z}
// 騎乘中的馬：接管移動，回傳 [face,want]
function rideSteer(mb,dt){const fw=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,-1,1),st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
  mb.yaw=P.yaw+Math.PI;const cam=mb.type==='camel';let want=fw>0?fw*(P.sprint||keys.ControlLeft?(cam?7:10):(cam?5:7.5)):fw*2.5;if(mb.type==='unicorn')want*=1.4;if(mb.D.rideV)want*=mb.D.rideV;if(cam&&mb.boostT>performance.now())want=17;
  // 野馬會亂跑，然後把人甩下來
  if(!mb.owned){mb.tryT-=dt;mb.yaw+=Math.sin(performance.now()/180)*.6;want=4;
    if(mb.tryT<=0){if(Math.random()<(mb.tameP||.2)){mb.owned=true;mb.D=Object.assign({},mb.D,{name:mb.type==='unicorn'?'你的獨角獸':'你的馬'});burst(mb.p.x-.5,mb.p.y+1.4,mb.p.z-.5,FLOWER_R,12,1.2);toast('馴服了一匹馬！');achieve('horse');dirtySave=true}
      else{mb.tameP=(mb.tameP||.2)+.15;dismount();P.v.set((Math.random()-.5)*6,6,(Math.random()-.5)*6);toast('被甩下來了，再試一次！')}}}
  if(st&&mb.owned)mb.yaw-=0;// 側向鍵保留給視角，不轉馬頭
  return[mb.yaw,want]}
function horseJump(mb){if(mb.type==='camel'){if(mb.ground&&!(mb.dashT>performance.now())){mb.dashT=performance.now()+2500;mb.boostT=performance.now()+700;mb.v.y=4.5;snd('jump');return true}return mb.dashT>performance.now()}
  if(mb.ground&&mb.owned){mb.v.y=9.5;return true}return false}
function rideSync(){const mb=P.riding;if(!mb||!mb.D||!RIDE.has(mb.type))return;
  if(mb.dead||!mobs.includes(mb)){P.riding=null;return}
  syncHorse(mb);P.p.set(mb.p.x,mb.p.y+rideH(mb),mb.p.z);P.v.set(0,0,0);P.fallY=null;P.water=false}
function ridingHorse(){return P.riding&&RIDE.has(P.riding.type)}
