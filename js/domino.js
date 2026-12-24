'use strict';
/* 骨牌（DMNO）：一格三張，會自己跟隔壁的接成一線、轉彎、分岔，也能上下一格。
   點一下就從那一頭推倒，一張接一張倒到底；再點一下整串站起來。倒下的骨牌會通電，所以可以拿來開燈、放煙火；旁邊通電也會把骨牌推倒。
   meta：0–1 方向（GDIR 的順序）、3 倒的方向（順著或逆著排列）、4 已經倒下、5–7 顏色。兩人同玩只傳「從哪裡推」，兩邊各自算 */
const DMNC=[0xf4f0e6,0xe85a4c,0xf6c23c,0x56b868,0x4c94e0,0xb478dc,0x3c3c48,0xf39ac0],DMNN=['白','紅','黃','綠','藍','紫','黑','粉'],DMND=.07,DMNMX=900,DMNA=1.3;
let dmnI=null,dmnT=0,dmnClk=0,dmnQ=[],dmnRun=null,dmnMute=false,dmnSnd=0,dmnV=[];const dmnF=new Map();
const dmnSt=()=>ST.dmn&&typeof ST.dmn==='object'?ST.dmn:(ST.dmn={b:0,c:0}),dmnM=(x,y,z)=>getBlock(x,y,z)===DMNO?meta.get(MK(x,y,z))|0:-1;
/* 四個方向各自接到哪一格：同高優先，再來是低一格、高一格 */
function dmnNb(x,y,z){const r=[];for(let f=0;f<4;f++){const[a,c]=GDIR[f];let q=null;for(const d of[0,-1,1])if(getBlock(x+a,y+d,z+c)===DMNO){q=[x+a,y+d,z+c];break}r.push(q)}return r}
/* 這一格的骨牌從哪一邊排到哪一邊 */
function dmnAB(n,m){const L=[0,1,2,3].filter(f=>n[f]);if(L.length===1)return[(L[0]+2)&3,L[0]];if(L.length===2)return L;if(L.length===3){const o=L.find(f=>L.includes((f+2)&3));return[o,(o+2)&3]}return[(m+2)&3,m&3]}
function dmnPose(A,B,i){const t=(i+.5)/3,a=GDIR[A],b=GDIR[B];if(((A+2)&3)===B)return[b[0]*(t-.5),b[1]*(t-.5),b[0],b[1]];const u=(1-t)*(1-t)*.5,v=t*t*.5,dx=-a[0]*(1-t)+b[0]*t,dz=-a[1]*(1-t)+b[1]*t,l=Math.hypot(dx,dz)||1;return[a[0]*u+b[0]*v,a[1]*u+b[1]*v,dx/l,dz/l]}
function dmnMake(){const g=new THREE.BoxGeometry(.52,.66,.085);g.translate(0,.33,0);g.clearGroups();g.addGroup(0,24,0);g.addGroup(24,12,1);const c=document.createElement('canvas');c.width=64;c.height=80;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,64,80);q.strokeStyle='rgba(0,0,0,.28)';q.lineWidth=4;q.strokeRect(2,2,60,76);q.fillStyle='rgba(0,0,0,.55)';q.fillRect(12,38,40,4);for(const[x,y]of[[20,20],[44,20],[20,52],[32,60],[44,68]]){q.beginPath();q.arc(x,y,5.4,0,7);q.fill()}const t=new THREE.CanvasTexture(c);dmnI=new THREE.InstancedMesh(g,[new THREE.MeshLambertMaterial({color:0xffffff}),new THREE.MeshLambertMaterial({map:t})],DMNMX*3);dmnI.setColorAt(0,new THREE.Color());/* 顏色陣列照當時的 count 開，要先做 */dmnI.count=0;dmnI.frustumCulled=false;scene.add(dmnI)}
const dmnX=new THREE.Matrix4(),dmnY=new THREE.Vector3(),dmnZ=new THREE.Vector3(),dmnU=new THREE.Vector3(),dmnCo=new THREE.Color();
/* 往 (dx,dz) 倒 a 弧度；s 是 1 順著、-1 逆著 */
function dmnPut(i,v,k,a,s){const p=v.P[k],dx=p[2]*s,dz=p[3]*s,c=Math.cos(a),n=Math.sin(a);dmnZ.set(dx*c,-n,dz*c);dmnU.set(dx*n,c,dz*n);dmnY.crossVectors(dmnU,dmnZ);dmnX.makeBasis(dmnY,dmnU,dmnZ);dmnX.setPosition(v.x+.5+p[0]+dx*.042*(1-c),v.y+.004+n*.042,v.z+.5+p[1]+dz*.042*(1-c));dmnI.setMatrixAt(i,dmnX)}
/* 重新整理附近的骨牌 */
function dmnBuild(){const L=[];for(const q of rcL[DMNO]){const d=Math.hypot(q[0]-P.p.x,q[1]-P.p.y,q[2]-P.p.z);if(d<56)L.push([d,q])}if(!L.length&&!dmnI)return;if(!dmnI)dmnMake();if(L.length>DMNMX){L.sort((a,b)=>a[0]-b[0]);L.length=DMNMX}dmnV=[];const S=new Set();for(const[,[x,y,z]]of L){const m=dmnM(x,y,z),k=MK(x,y,z);if(m<0||S.has(k))continue;S.add(k);const n=dmnNb(x,y,z),[A,B]=dmnAB(n,m),i=dmnV.length*3,v={k,x,y,z,m,i,P:[0,1,2].map(j=>dmnPose(A,B,j)),e:[!n[A],!n[B]]};dmnV.push(v);dmnCo.setHex(DMNC[m>>5&7]);for(let j=0;j<3;j++)dmnI.setColorAt(i+j,dmnCo);dmnDraw(v)}dmnI.count=dmnV.length*3;dmnI.instanceColor.needsUpdate=dmnI.instanceMatrix.needsUpdate=true}
function dmnDraw(v){const f=dmnF.get(v.k),on=!!(v.m&16)||!!f,s=v.m&8?-1:1;for(let j=0;j<3;j++){const o=s>0?j:2-j,A=o===2&&v.e[s>0?1:0]?1.5:DMNA;let a=on?A:0;if(f){const t=dmnClk-f.t-(f.up?0:o*DMND);a=f.up?A*Math.max(0,1-t/.35):t<=0?0:A*Math.min(1,(t/.24)**2)}dmnPut(v.i+j,v,j,a,s)}}
/* ---- 倒下 ---- */
const dmnCirc=(x,y,z)=>N6.some(([a,b,c])=>{const q=getBlock(x+a,y+b,z+c);return q!==DMNO&&CIRC.has(q)});
function dmnPush(x,y,z,s,tell){const m=dmnM(x,y,z);if(m<0||m&16)return false;dmnQ.push({x,y,z,s,t:dmnClk});if(!dmnRun)dmnRun={n:0,x,z};if(tell&&copLive)copSend({k:'dm',a:[x,y,z],s,o:0});return true}
function dmnFall(q){const{x,y,z,s}=q,m=dmnM(x,y,z);if(m<0||m&16||!loadedAt(x,z))return;const n=dmnNb(x,y,z),[A]=dmnAB(n,m),k=MK(x,y,z);meta.set(k,m&~24|16|(s===A||n.filter(Boolean).length>2&&s!==((A+2)&3)?0:8));dmnF.set(k,{t:q.t});dirtySave=true;if(dmnRun)dmnRun.n++;for(let f=0;f<4;f++)if(n[f]&&f!==s)dmnQ.push({x:n[f][0],y:n[f][1],z:n[f][2],s:(f+2)&3,t:q.t+DMND*3});const v=dmnV.find(e=>e.k===k);if(v)v.m=meta.get(k);if(!copGuest()&&dmnCirc(x,y,z))recompute(x,y,z)}
/* 電路叫的：旁邊有別的東西通電就倒 */
function dmnDev(x,y,z){if(dmnMute||copGuest())return;const m=dmnM(x,y,z);if(m<0||m&16)return;for(let i=0;i<6;i++){const[a,b,c]=N6[i],X=x+a,Y=y+b,Z=z+c,q=getBlock(X,Y,Z);if(q!==DMNO&&(q===WIRE_ON||srcOn(X,Y,Z,x,y,z))){const f=GDIR.findIndex(g=>g[0]===a&&g[1]===c&&!b);dmnPush(x,y,z,f<0?(m+2)&3:f,true);return}}if(kypNear(x,y,z)||pwgOn.size>0&&pwgNear(x,y,z))dmnPush(x,y,z,(m+2)&3,true)}
/* 整串站起來 */
function dmnStand(x,y,z,tell){const S=new Set([MK(x,y,z)]),Q=[[x,y,z]],E=[];let n=0;while(Q.length&&S.size<4000){const q=Q.pop(),k=MK(...q),m=dmnM(...q);if(m&16){n++;meta.set(k,m&~16);dmnF.set(k,{t:dmnClk,up:1});if(dmnCirc(...q))E.push(q)}for(const e of dmnNb(...q))if(e&&!S.has(MK(...e))){S.add(MK(...e));Q.push(e)}}dmnQ=dmnQ.filter(q=>!S.has(MK(q.x,q.y,q.z)));dmnRun=null;dmnT=0;if(n){dirtySave=true;if(!copGuest()){dmnMute=true;for(const q of E)recompute(...q);dmnMute=false}}if(tell&&copLive)copSend({k:'dm',a:[x,y,z],s:0,o:1});return n}
function dmnColor(x,y,z,c,tell){const m=dmnM(x,y,z);if(m<0)return;meta.set(MK(x,y,z),m&31|c<<5);dirtySave=true;dmnT=0;if(tell&&copLive)copSend({k:'dm',a:[x,y,z],s:c,o:2})}
function dmnGot(m){if(!copXYZ(m.a)||!m.a.every(Number.isInteger)||!Number.isInteger(m.s)||m.s<0||m.s>7)return;if(m.o===0)dmnPush(...m.a,m.s&3,false);else if(m.o===1)dmnStand(...m.a,false);else if(m.o===2)dmnColor(...m.a,m.s,false)}
function dmnUse(h,s){const{x,y,z}=h,m=dmnM(x,y,z),S=dmnSt();if(sneaking()||s&&s.id>=DYE&&s.id<DYE+5){const c=sneaking()?((m>>5&7)+1)%8:[1,2,4,3,6][s.id-DYE];S.c=c;dmnColor(x,y,z,c,true);snd('click');toast(DMNN[c]+'色，接下來放的也是這個顏色');return}
  if(m&16||dmnF.has(MK(x,y,z))){const n=dmnStand(x,y,z,true);snd('place');toast('站起來了，'+n*3+' 張');return}const[A,B]=dmnAB(dmnNb(x,y,z),m),d=f=>(P.p.x-x-.5)*GDIR[f][0]+(P.p.z-z-.5)*GDIR[f][1];dmnPush(x,y,z,d(A)>=d(B)?A:B,true);snd('click')}
/* 放下去之後補上顏色 */
function dmnPlaced(x,y,z){const k=MK(x,y,z),c=dmnSt().c|0;meta.set(k,(meta.get(k)|0)&3|c<<5);dmnT=0;if(c&&copLive)copSend({k:'dm',a:[x,y,z],s:c,o:2})}
function dmnTick(dt){dmnClk+=dt;dmnSnd-=dt;let g=0;if(dmnQ.length){dmnQ.sort((a,b)=>a.t-b.t);while(dmnQ.length&&dmnQ[0].t<=dmnClk&&g++<400){const q=dmnQ.shift();dmnFall(q);if(ac&&dmnSnd<=0&&Math.hypot(q.x-P.p.x,q.z-P.p.z)<30){dmnSnd=.045;try{noiseHit(.035,1700+Math.random()*1300,.06,3)}catch(e){}}}}
  if(dmnRun&&!dmnQ.length){const n=dmnRun.n*3,S=dmnSt();dmnRun=null;if(n){achieve('dmn');if(n>=150)achieve('dmn150');if(n>=900)achieve('dmn900');const b=n>(S.b||0),o=S.b;if(b){S.b=n;dirtySave=true}if(n>=12)toast('倒了 '+n+' 張'+(b&&o?'，新紀錄！':''),b&&o>0)}}
  if((dmnT-=dt)<=0){dmnT=.7;dmnBuild()}if(dmnF.size){for(const v of dmnV){const f=dmnF.get(v.k);if(f){v.m=meta.get(v.k)|0;dmnDraw(v)}}for(const[k,f]of[...dmnF])if(dmnClk-f.t>.6){dmnF.delete(k)}if(dmnI)dmnI.instanceMatrix.needsUpdate=true}}
rcL[DMNO]=[];
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);dmnTick(dt)};const bb=breakBlock;breakBlock=function(h,...a){const r=bb(h,...a);if(h.b===DMNO)dmnT=0;if(h.b===VASE)clwTk=0;return r};const nw=newWorld;newWorld=function(...a){dmnQ=[];dmnRun=null;dmnF.clear();dmnV=[];dmnT=0;if(dmnI)dmnI.count=0;return nw(...a)}});
