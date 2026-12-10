'use strict';
/* 雞蛋、牛奶與蛋糕：母雞會下蛋，玻璃瓶可以擠牛奶，三者加糖和小麥做成蛋糕 */
function tickHens(dt){if(!survival())return;for(const mb of mobs){if(mb.type!=='chicken'||mb.baby>0||mb.dead)continue;
  if(mb.eggT==null)mb.eggT=120+Math.random()*240;mb.eggT-=dt;
  if(mb.eggT<=0){mb.eggT=240+Math.random()*240;spawnItem(EGG,1,mb.p.x,mb.p.y+.3,mb.p.z);if(mb.p.distanceTo(P.p)<12)snd('pop')}}}
function useEgg(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position;throwBall(o.x+d.x*.4,o.y+d.y*.4-.1,o.z+d.z*.4,d.x*20,d.y*20+1.5,d.z*20,'player','egg');
  if(survival())useSelected(1);refreshHUD();swing();snd('pop')}
// 蛋落地：八分之一的機會孵出小雞
function eggLand(p){burst(p.x-.5,p.y-.5,p.z-.5,CALCITE,5,.6);if(Math.random()<.125){const b=spawnMob('chicken',p.x,Math.floor(p.y)+.2,p.z);if(b){b.baby=300;b.R.root.scale.setScalar(.5);toast('孵出了一隻小雞！')}}}
function milkCow(mb,s){if(!s||s.id!==BOTTLE||mb.baby>0)return false;useSelected(1);if(addItem(MILK,1)>0)spawnItem(MILK,1,P.p.x,P.p.y+1,P.p.z);refreshHUD();swing();snd('splash');return true}
function drinkMilk(){P.fx={};fxKey='';P.fire=0;snd('eat');if(survival()){useSelected(1);if(addItem(BOTTLE,1)>0)spawnItem(BOTTLE,1,P.p.x,P.p.y+1,P.p.z)}refreshHUD();statsDirty=true;toast('喝了牛奶，身上的藥水效果都消失了')}
// 蛋糕：一次吃一塊，共六塊
function eatCake(h){if(survival()){if(P.food>=20){toast('現在不餓');return}P.food=Math.min(20,P.food+2);P.sat=Math.min(P.food,P.sat+.4);statsDirty=true}
  const k=MK(h.x,h.y,h.z),n=(meta.get(k)|0)+1;snd('eat');burst(h.x,h.y+.3,h.z,CAKE,4,.5);achieve('cake');
  if(n>=6){meta.delete(k);setBlock(h.x,h.y,h.z,AIR)}else{meta.set(k,n);toast('蛋糕還剩 '+(6-n)+' 塊')}}
