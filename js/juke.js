'use strict';
/* 唱片機：放入唱片就播放程式產生的旋律，音量隨距離衰減 */
const jukes=new Map(),jukeT=new Map();
const DISCS=[
  {name:'晨光',root:262,scale:[0,2,4,7,9,12,14,16],tempo:.32,wave:'triangle',bass:'sine',col:[240,200,60]},
  {name:'洞穴',root:147,scale:[0,3,5,7,10,12,15],tempo:.55,wave:'sine',bass:'triangle',col:[90,170,230]},
  {name:'慶典',root:330,scale:[0,2,4,5,7,9,11,12],tempo:.2,wave:'square',bass:'triangle',col:[230,80,110]},
  // 聖誕唱片：固定旋律（傳統曲 Jingle Bells），-1 為休止；chord 是每四拍的低音
  {name:'聖誕',root:262,tempo:.22,wave:'triangle',bass:'sine',col:[200,40,50],seq:[4,4,4,-1,4,4,4,-1,4,7,0,2,4,-1,-1,-1,5,5,5,5,5,4,4,4,4,2,2,4,2,-1,7,-1,4,4,4,-1,4,4,4,-1,4,7,0,2,4,-1,-1,-1,5,5,5,5,5,4,4,4,7,7,5,2,0,-1,-1,-1],chord:[0,0,0,0,5,0,7,7,0,0,0,0,5,0,7,0]}];
function discOf(id){return id===DISCX?DISCS[3]:DISCS[id-DISC0]}
function isDisc(id){return id>=DISC0&&id<DISC0+3||id===DISCX}
function useJuke(h,s){const key=MK(h.x,h.y,h.z),cur=jukes.get(key);
  if(cur){jukes.delete(key);jukeT.delete(key);spawnItem(cur,1,h.x+.5,h.y+1.2,h.z+.5);toast('取出唱片');dirtySave=true;swing();return true}
  if(s&&isDisc(s.id)){jukes.set(key,s.id);jukeT.set(key,{t:0,i:0,n:0});if(survival())useSelected(1);refreshHUD();toast('正在播放：'+discOf(s.id).name);achieve('juke');dirtySave=true;swing();return true}
  toast('拿唱片右鍵放進唱片機');return true}
function jukeBroken(key,x,y,z){const d=jukes.get(key);if(d){spawnItem(d,1,x+.5,y+1,z+.5);jukes.delete(key);jukeT.delete(key)}}
function jnote(f,t,len,type,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g).connect(outNode());o.start(t);o.stop(t+len+.05)}
function tickJukes(dt){if(!jukes.size)return;
  for(const[key,id]of jukes){const[x,y,z]=key.split(',').map(Number);if(getBlock(x,y,z)!==JUKEBOX){jukes.delete(key);jukeT.delete(key);continue}
    const d=Math.hypot(x+.5-P.p.x,y+.5-P.p.y,z+.5-P.p.z),st=jukeT.get(key)||{t:0,i:0,n:0};jukeT.set(key,st);
    if(d<24)musicT=Math.max(musicT,6);
    st.t-=dt;if(st.t>0)continue;const D=discOf(id);st.t=D.tempo;
    if(Math.random()<.35)glowBurst(x+.5,y+1.1,z+.5,(D.col[0]<<16)|(D.col[1]<<8)|D.col[2],1,.5);
    if(!ac||ac.state!=='running'||d>28)continue;const v=.07*Math.max(0,1-d/28);
    // 旋律：在音階上隨機走動，每四拍一個低音
    const t=ac.currentTime+.02;
    if(D.seq){const q=D.seq[st.n%D.seq.length];if(q>=0)jnote(D.root*Math.pow(2,q/12),t,D.tempo*1.8,D.wave,v);if(st.n%4===0)jnote(D.root/2*Math.pow(2,D.chord[(st.n/4|0)%D.chord.length]/12),t,D.tempo*3.5,D.bass,v*.8);if(st.n%8===0)jnote(2637,t,.08,'sine',v*.25);st.n++;continue}
    st.i=clamp(st.i+((Math.random()*5|0)-2),0,D.scale.length-1);
    if(Math.random()<.85)jnote(D.root*Math.pow(2,D.scale[st.i]/12),t,D.tempo*1.6,D.wave,D.wave==='square'?v*.35:v);
    if(st.n%4===0)jnote(D.root/2*Math.pow(2,D.scale[(st.n/4|0)%3*2]/12),t,D.tempo*3.5,D.bass,v*.8);st.n++}}
