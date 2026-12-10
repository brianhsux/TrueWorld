'use strict';
/* 血月：偶爾某個夜晚月亮會變紅，怪物多一倍、來得更快，打倒牠們經驗也加倍。撐到天亮就算贏 */
let bloodMoon=false,wasNight=false,bmDeaths=0;const BLOODC=new THREE.Color(0x5a0808);
function tickBloodMoon(){const night=daylight<.3;
  if(night&&!wasNight&&!inNether(P.p.x)&&!inVoid(P.p.x)&&survival()&&diff>0&&ST.days>=2&&Math.random()<1/6)startBloodMoon();
  if(!night&&wasNight&&bloodMoon){bloodMoon=false;moon.material.color.setHex(0xdfe6f5);
    if(ST.deaths===bmDeaths&&!dead){achieve('bloodmoon');toast('天亮了，你撐過了血月！',true)}else toast('血月退去了')}
  wasNight=night}
function startBloodMoon(){bloodMoon=true;bmDeaths=ST.deaths;moon.material.color.setHex(0xff3a2a);camShake=.25;toast('血月升起了…今晚怪物會特別多',true);
  if(ac)try{tone(70,40,1.6,'sawtooth',.08);tone(105,60,1.6,'sine',.06)}catch(e){}}
