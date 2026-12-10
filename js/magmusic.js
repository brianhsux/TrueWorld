'use strict';
/* 秘境音樂：在魔法秘境裡，背景音樂換成利底亞音階的水晶鐘聲琶音，每個音都帶著兩次漸弱的回聲，聽起來空靈一點。
   夜晚音高降低、節奏放慢；巫妖或天空守衛者出現時改成低沉的小調 */
const LYD=[0,2,4,6,7,9,11,12,14,16,18,19],MINOR=[0,2,3,7,8,12,14,15];
function bell(f,delay,v){const t=ac.currentTime+delay;for(const[k,dv,dt]of[[1,1,0],[1,.35,.38],[1,.14,.76]]){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain();
    o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.76;const tt=t+dt,vv=v*dv*.04*musicVol;
    g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(vv,tt+.01);g.gain.exponentialRampToValueAtTime(.0003,tt+2.4);
    const g2=ac.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2).connect(g);g.connect(outNode());o.start(tt);o2.start(tt);o.stop(tt+2.5);o2.stop(tt+2.5)}}
function magicPhrase(){const boss=(typeof lich!=='undefined'&&lich)||(typeof warden!=='undefined'&&warden),night=daylight<.3,sc=boss?MINOR:LYD,root=boss?130:night?220:294,n=5+(Math.random()*5|0);
  let t=0,i=Math.random()*4|0;for(let k=0;k<n;k++){i=Math.max(0,Math.min(sc.length-1,i+(Math.random()*5|0)-2));bell(root*Math.pow(2,sc[i]/12),t,boss?1.2:1);t+=(night?.55:.38)+Math.random()*.3}
  if(!boss&&Math.random()<.5)pad(root/2,0,t+1.5)}
