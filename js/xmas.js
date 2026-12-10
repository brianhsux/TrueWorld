'use strict';
/* 聖誕樹：冬天到了，村莊廣場的角落會立起一棵掛滿彩色霓虹燈球、頂端有顆金星的聖誕樹，底下還堆著紅黃禮物盒。晚上站在樹下特別有氣氛 */
let xmT=0,xmGreet=false;
/* 現實日期：十二月進遊戲會顯示聖誕節倒數；12/24～12/26 聖誕老人會更常出現 */
function realXmas(){const d=new Date();return d.getMonth()===11&&d.getDate()>=24&&d.getDate()<=26}
function xmasGreet(){const d=new Date();if(d.getMonth()!==11)return;const n=25-d.getDate();
  if(n>0)toast('🎄 現實世界距離聖誕節還有 '+n+' 天！');else if(n===0){toast('🎅 聖誕快樂！今天聖誕老人會特別常出現喔',true);achieve('realxmas')}else if(d.getDate()>=31)toast('🎆 新年快樂！');}
function buildXmasTree(x,y,z){const S=(a,b,c,id)=>{const o=getBlock(a,b,c);if(o===AIR||isPlant(o))setBlock(a,b,c,id)};
  batch(()=>{for(let h=0;h<2;h++)S(x,y+h,z,LOG);const R=[3,3,2,2,2,1,1,1,0];
    for(let i=0;i<R.length;i++){const r=R[i],yy=y+2+i;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.abs(a)+Math.abs(c)>r+(r>1?1:0))continue;
        const edge=Math.abs(a)+Math.abs(c)>=r;S(x+a,yy,z+c,edge&&r>0&&hash(x+a,yy,z+c)<.22?NEON+((hash(a,yy,c)*5)|0):PINE)}}
    S(x,y+2+R.length,z,NEON+1);
    ST.xmg=ST.xmg||[];for(const[a,c,id]of[[2,1,RWOOL],[-2,0,RWOOL+1],[1,-2,RWOOL+2],[-1,2,RWOOL]])if(getBlock(x+a,y,z+c)===AIR||isPlant(getBlock(x+a,y,z+c))){S(x+a,y,z+c,id);ST.xmg.push(MK(x+a,y,z+c))}})}
/* 拆禮物：右鍵點樹下的禮物盒，會拆開得到隨機驚喜 */
const GIFTS=[[ICECREAM,3,'三支冰淇淋'],[DIAMOND,2,'兩顆鑽石'],[EMERALD,4,'四顆綠寶石'],[ROCKET,6,'一把煙火'],[CAKE,1,'一個蛋糕'],[NEON,4,'一盒霓虹燈'],[GOLD,3,'三塊金礦'],[SGLASS+2,8,'一疊彩色玻璃'],[NOTE,2,'兩個音符盒'],[DISCX,1,'一張聖誕唱片'],[DISCX,1,'一張聖誕唱片']];
function openGift(h){ST.xmg=ST.xmg||[];const k=MK(h.x,h.y,h.z),i=ST.xmg.indexOf(k);if(i<0)return false;ST.xmg.splice(i,1);
  const g=GIFTS[Math.random()*GIFTS.length|0];setBlock(h.x,h.y,h.z,AIR);spawnItem(g[0],g[1],h.x+.5,h.y+.6,h.z+.5,0,3,0);
  for(let j=0;j<3;j++)glowBurst(h.x+.5,h.y+.8,h.z+.5,[0xff4060,0xffd040,0x40a0ff][j],6,.6);snd('levelup');toast('🎁 拆開禮物：'+g[2]+'！');achieve('gift');dirtySave=true;swing();return true}
function tickXmas(dt){xmT-=dt;if(xmT>0)return;xmT=2;if(!xmGreet&&ready){xmGreet=true;setTimeout(xmasGreet,4000)}tickHats();if(season!==3||typeof villages==='undefined')return;ST.xmas=ST.xmas||{};
  for(const[key,c]of villages){const d=Math.hypot(c[0]-P.p.x,c[2]-P.p.z);if(d>60)continue;const xk=seed+':'+key,tx=Math.floor(c[0])+4,ty=Math.floor(c[1]),tz=Math.floor(c[2])+4;
    if(!ST.xmas[xk]){if(getBlock(tx,ty-1,tz)===AIR)continue;ST.xmas[xk]=1;dirtySave=true;buildXmasTree(tx,ty,tz)}
    else{const td=Math.hypot(tx+.5-P.p.x,tz+.5-P.p.z);if(daylight<.4&&td<6)achieve('xmas');
      if(daylight<.4&&td<40&&td>8&&Math.random()<.1&&!mobs.some(m=>m.type==='ginger'&&!m.dead))spawnMob('ginger',tx+1.5,ty+.05,tz+3.5)}}}
/* 冬天村民會戴上紅色的聖誕帽 */
const hatRed=new THREE.MeshLambertMaterial({color:0xd01e2a}),hatWh=new THREE.MeshLambertMaterial({color:0xf8f6f0});
function santaHat(){const g=new THREE.Group(),B=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b)};
  B(.5,.1,.5,hatWh,0,.53,0);B(.42,.18,.42,hatRed,0,.66,-.01);B(.3,.16,.3,hatRed,0,.8,-.05);B(.18,.14,.18,hatRed,0,.91,-.13);B(.13,.13,.13,hatWh,0,.94,-.26);return g}
function tickHats(){const on=season===3||realXmas();for(const m of mobs){if(m.type!=='villager'||!m.R||!m.R.head)continue;
    if(on&&!m.R.hat){m.R.hat=santaHat();m.R.head.add(m.R.hat)}else if(!on&&m.R.hat){m.R.head.remove(m.R.hat);m.R.hat=null}}}
