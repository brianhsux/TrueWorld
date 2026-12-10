'use strict';
/* 洞穴回聲：在地底的大洞窟裡，所有聲音（腳步、挖掘、怪物叫聲）都會帶著逐漸淡去的回音。空間越大回音越明顯 */
let echoFx=null,echoScan=0,echoAmt=0,echoTarget=0;
function buildEcho(){const o=outNode(),send=ac.createGain(),dl=ac.createDelay(1),fb=ac.createGain(),lp=ac.createBiquadFilter();
  send.gain.value=0;dl.delayTime.value=.3;fb.gain.value=.42;lp.type='lowpass';lp.frequency.value=1800;
  o.connect(send);send.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(ac.destination);echoFx={send,dl,ctx:ac}}
function caveSize(){const x=Math.floor(P.p.x),y=Math.floor(P.p.y+1.6),z=Math.floor(P.p.z);if(y>=SEA-4||inNether(P.p.x)||inVoid(P.p.x))return 0;
  let roof=false;for(let k=1;k<30;k++)if(SOLID[getBlock(x,y+k,z)]){roof=true;break}if(!roof)return 0;
  let tot=0;for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[.7,0,.7],[-.7,0,.7],[.7,0,-.7],[-.7,0,-.7]]){let d=1;for(;d<16;d++)if(SOLID[getBlock(Math.floor(x+.5+a*d),Math.floor(y+.5+b*d),Math.floor(z+.5+c*d))])break;if(d>=7)tot++}
  return tot}
function tickEcho(dt){if(!ac)return;try{if(!echoFx||echoFx.ctx!==ac)buildEcho()}catch(e){echoFx=null;return}echoScan-=dt;
  if(echoScan<=0){echoScan=1;const s=caveSize();echoTarget=s<4?0:Math.min(.55,(s-3)*.1);if(s>=5)achieve('echo');echoFx.dl.delayTime.setTargetAtTime(.2+s*.04,ac.currentTime,.5)}
  echoAmt+=(echoTarget-echoAmt)*Math.min(1,dt*1.5);echoFx.send.gain.value=echoAmt}
