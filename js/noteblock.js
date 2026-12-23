'use strict';
/* 音符盒：右鍵會把音調往上調半音並彈出聲音（共 25 個音，超過再從頭開始）；用電路通電時也會發聲。底下墊的方塊會改變音色：石頭是低音、沙子是小鼓、玻璃是響板、金塊是鐘聲，其他是鋼琴 */
function noteVoice(x,y,z){const b=getBlock(x,y-1,z);if(b===STONE||b===COBBLE||b===SBRICK||b===DSTONE)return'bass';if(b===SAND||b===RSAND)return'snare';if(b===GLASS)return'click';if(b===GOLD)return'bell';if(b===WOOL||b===PLANKS||WOODOF[b]||b===LOG)return'guitar';return'piano'}
function playNote(x,y,z){const m=(meta.get(MK(x,y,z))|0)%25,f=185*Math.pow(2,m/12),v=noteVoice(x,y,z),d=Math.hypot(x+.5-P.p.x,y+.5-P.p.y,z+.5-P.p.z),g=Math.max(0,1-d/32);
  if(ac&&g>0)try{if(v==='bass')tone(f/2,f/2,.5,'triangle',.18*g);else if(v==='snare')noiseHit(.12,3000,.25*g,2);else if(v==='click')noiseHit(.05,6000,.25*g,3);else if(v==='bell'){tone(f*2,f*2,1.2,'sine',.12*g);tone(f*4,f*4,.6,'sine',.04*g)}
    else if(v==='guitar'){tone(f,f,.5,'sawtooth',.05*g);tone(f*2,f*2,.25,'triangle',.04*g)}else{tone(f,f,.7,'triangle',.14*g);tone(f*2,f*2,.3,'sine',.04*g)}}catch(e){}
  const c=new THREE.Color().setHSL(m/25,.9,.6);glowBurst(x+.5,y+1.2,z+.5,c.getHex(),4,.4);if(d<8)achieve('note')}
function useNote(h){const k=MK(h.x,h.y,h.z);meta.set(k,((meta.get(k)|0)+1)%25);dirtySave=true;playNote(h.x,h.y,h.z);swing();const NM=['升F','G','升G','A','升A','B','C','升C','D','升D','E','F'];toast('音調：'+NM[(meta.get(k)|0)%12]+(meta.get(k)>=12?'（高）':''));return true}
function noteUpdate(x,y,z){const k='n'+MK(x,y,z),on=powered(x,y,z),was=!!pwrMem.get(k);if(on===was)return;pwrMem.set(k,on);if(on)playNote(x,y,z)}
