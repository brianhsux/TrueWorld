'use strict';
/* 噴泉：用石磚和水桶做成的噴泉頭，放下去就會一直往上噴出水花，四散落下，還有潺潺的水聲。拿來點綴廣場和花園 */
let ftScan=0,ftList=[],ftSndT=0;
const ftPts=(()=>{const N=500,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0x9ad4ff,size:.16,transparent:true,opacity:.85,depthWrite:false});const p=new THREE.Points(geo,m);p.frustumCulled=false;scene.add(p);
  for(let i=0;i<N;i++)pos[i*3+1]=-999;return{p,pos,N,vel:new Float32Array(N*3),life:new Float32Array(N),floor:new Float32Array(N)}})();
function tickFountains(dt){ftScan-=dt;if(ftScan<=0){ftScan=2;ftList=[];const x0=Math.floor(P.p.x),y0=Math.floor(P.p.y),z0=Math.floor(P.p.z);
    for(let x=x0-14;x<=x0+14&&ftList.length<6;x++)for(let z=z0-14;z<=z0+14&&ftList.length<6;z++)for(let y=Math.max(1,y0-6);y<=Math.min(H-2,y0+8);y++)if(getBlock(x,y,z)===FOUNTAIN&&!SOLID[getBlock(x,y+1,z)]){ftList.push([x,y,z]);break}}
  const S=ftPts;let any=ftList.length>0;
  for(let i=0;i<S.N;i++){S.life[i]-=dt;if(S.life[i]<=0){if(!any){S.pos[i*3+1]=-999;S.life[i]=.2;continue}const f=ftList[i%ftList.length],a=Math.random()*6.28,sp=.6+Math.random()*1.1;
      S.pos[i*3]=f[0]+.5;S.pos[i*3+1]=f[1]+1.05;S.pos[i*3+2]=f[2]+.5;S.vel[i*3]=Math.cos(a)*sp;S.vel[i*3+1]=6.5+Math.random()*1.5;S.vel[i*3+2]=Math.sin(a)*sp;S.life[i]=1.6+Math.random()*.6;S.floor[i]=f[1]+.6}
    S.vel[i*3+1]-=14*dt;S.pos[i*3]+=S.vel[i*3]*dt;S.pos[i*3+1]+=S.vel[i*3+1]*dt;S.pos[i*3+2]+=S.vel[i*3+2]*dt;if(S.pos[i*3+1]<S.floor[i])S.life[i]=0}
  S.p.geometry.attributes.position.needsUpdate=true;
  if(any&&ac){ftSndT-=dt;if(ftSndT<=0){ftSndT=.35;const f=ftList[0],d=Math.hypot(f[0]+.5-P.p.x,f[1]-P.p.y,f[2]+.5-P.p.z);if(d<12)try{noiseHit(.4,2600,.03*(1-d/12),.6)}catch(e){}if(d<5)achieve('fountain')}}}
/* 許願池：拿著綠寶石或金錠對噴泉右鍵，把它丟進水裡許個願，就會得到一個隨機的祝福 */
const FWISHES=[['regen',30,'💖 願望實現：一股暖流讓你慢慢恢復生命'],['speed',90,'💨 願望實現：腳步變得好輕快'],['night',180,'🌙 願望實現：黑暗中也看得一清二楚'],['breath',120,'🫧 願望實現：可以在水裡憋氣好久'],['jump',90,'🐇 願望實現：跳得好高'],['fire',120,'🔥 願望實現：火焰傷不了你'],['reach',120,'🦀 願望實現：手好像變長了']];
let ftWishCD=0;
function useWell(h){const s=inv[slot];if(!s||(s.id!==EMERALD&&s.id!==GINGOT))return false;if(performance.now()<ftWishCD){toast('水面還在晃動…等一下再許願吧');return true}ftWishCD=performance.now()+4000;
  if(survival()){s.n--;if(s.n<=0)inv[slot]=null}refreshHUD();swing();snd('splash');glowBurst(h.x+.5,h.y+1.3,h.z+.5,0xffe680,18,1.6);
  setTimeout(()=>{const r=Math.random();if(r<.12){const g=[[DIAMOND,1],[EMERALD,3],[GINGOT,4],[GLOWDUST,6]][Math.random()*4|0];spawnItem(g[0],g[1],h.x+.5,h.y+1.6,h.z+.5);toast('🍀 好運！噴泉把寶物噴了出來');snd('levelup')}
    else if(r<.2){toast('……什麼事也沒發生，大概是願望太貪心了')}else{const w=FWISHES[Math.random()*FWISHES.length|0];P.fx[w[0]]=Math.max(P.fx[w[0]]||0,w[1]);fxKey='';toast(w[2]);snd('xp')}achieve('wish')},700);return true}
