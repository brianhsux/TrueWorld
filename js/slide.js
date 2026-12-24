'use strict';
/* 滑水道：放一塊之後，拿著滑水道對它一直使用，就會從尾端自動往下接；看別的方向就轉彎，蹲下是接平的。
   meta：低兩位是水流的方向（KYF 的順序），第三位以上是顏色。坡是「後面高一格的那塊同方向流過來」時自動變的，轉角是從側面流進來時變的。
   走上去就會坐下開始滑，靠自己的速度前進，不走一般的碰撞；滑到底會飛出去，掉進水裡濺起水花。紀錄在 ST.wsl={n:次數,l:最長滑幾格,f:飛出去最遠} */
const WSLT=[420,418,419,420,421,422],WSLN=300;let wsl=null,wslFl=null,wslSnd=0,wslT=0,wslCd=0;rcL[WSLD]=[];
const wslSt=()=>ST.wsl&&typeof ST.wsl==='object'?ST.wsl:(ST.wsl={n:0,l:0,f:0}),wslM=(x,y,z)=>getBlock(x,y,z)===WSLD?meta.get(MK(x,y,z))|0:-1,wslYaw=d=>Math.atan2(-KYF[d][0],-KYF[d][1]);
/* 這一塊從哪個方向流進來：[流入方向, 是不是坡, 有沒有上游] */
function wslIn(x,y,z,m){const d=m&3,[a,c]=KYF[d];let q=wslM(x-a,y+1,z-c);if(q>=0&&(q&3)===d)return[d,true,true];q=wslM(x-a,y,z-c);if(q>=0&&(q&3)===d)return[d,false,true];for(const s of[d+1&3,d+3&3]){const[e,f]=KYF[s];q=wslM(x-e,y,z-f);if(q>=0&&(q&3)===s)return[s,false,true]}return[d,false,false]}
function wslNext(x,y,z,d){const[a,c]=KYF[d];let q=wslM(x+a,y,z+c);if(q>=0&&(q&3)!==(d+2&3))return[x+a,y,z+c];q=wslM(x+a,y-1,z+c);return q>=0&&(q&3)===d?[x+a,y-1,z+c]:null}
function wslParts(x,y,z,m){const T=WSLT[m>>2]||420,[f,s]=wslIn(x,y,z,m),r=[];
  if(s){for(let k=0;k<8;k++){const a=k/8,b=a+.125,h=1.3-(k+.5)/8;r.push([0,h-.24,a,1,h,b,T],[.1,h,a,.9,h+.05,b,417],[0,h-.2,a,.1,h+.42,b,T],[.9,h-.2,a,1,h+.42,b,T])}return kyRot(r,m&3)}
  const o=(f-m)&3;r.push([0,.08,0,1,.3,1,T],[o===3?0:.1,.3,o?.1:0,o===1?1:.9,.35,1,417]);if(o!==3)r.push([0,.1,0,.1,.72,1,T]);if(o!==1)r.push([.9,.1,0,1,.72,1,T]);
  if(o){r.push([0,.1,0,1,.72,.1,T]);const e=o===1?[.1,.24]:[.76,.9],g=o===1?[.1,.17]:[.83,.9];r.push([e[0],.3,.1,e[1],.62,.17,T],[g[0],.3,.17,g[1],.62,.24,T]);r.push(o===1?[.9,.1,.9,1,.72,1,T]:[0,.1,.9,.1,.72,1,T])}return kyRot(r,m&3)}
/* 站在上面用的碰撞：只有底，沒有牆，才走得上去 */
function wslBox(x,y,z,m){const s=wslIn(x,y,z,m)[1];return s?kyRot([0,1,2,3].map(k=>[0,0,k/4,1,1.3-(k+.5)/4,(k+1)/4]),m&3):[[0,0,0,1,.3,1]]}
/* ---- 自動往下接 ---- */
function wslTail(x,y,z){const S=new Set();for(let i=0;i<WSLN;i++){const k=MK(x,y,z);if(S.has(k))return null;S.add(k);const n=wslNext(x,y,z,wslM(x,y,z)&3);if(!n)return[x,y,z];[x,y,z]=n}return[x,y,z]}
const wslLook=()=>{const a=-Math.sin(P.yaw),c=-Math.cos(P.yaw);return Math.abs(a)>Math.abs(c)?a>0?3:1:c>0?0:2},wslFree=(x,y,z)=>{const b=getBlock(x,y,z);return y>0&&y<H-1&&loadedAt(x,z)&&(b===AIR||isPlant(b))};
function wslExtend(h){const t=wslTail(h.x,h.y,h.z);if(!t){toast('這條滑水道繞成一圈了');return false}const[x,y,z]=t,m=wslM(x,y,z),d=m&3,[a,c]=KYF[d];if(Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)>40){toast('尾端太遠了，走近一點再接');return false}
  let L=wslLook();if(L===(d+2&3))L=d;const X=x+a,Z=z+c;let Y=y;if(!wslFree(X,y,Z)){toast(getBlock(X,y,Z)===WATER?'接到水裡了，可以滑了':'前面擋住了，接不下去');return false}if(L===d&&!sneaking()&&wslFree(X,y-1,Z))Y=y-1;
  if(Math.abs(X+.5-P.p.x)<.8&&Math.abs(Z+.5-P.p.z)<.8&&Y<P.p.y+1.8&&Y+1>P.p.y){toast('你站在要接的地方，往旁邊站一點');return false}
  meta.set(MK(X,Y,Z),m&~3|L);if(!setBlock(X,Y,Z,WSLD))return false;ST.placed++;setBlock(x,y,z,WSLD);snd('place');useSelected(1);refreshHUD();return true}
/* 染料：整條一起換色 */
function wslPaint(h,k){const Q=[[h.x,h.y,h.z]],S=new Set();let n=0;while(Q.length&&S.size<WSLN*2){const[x,y,z]=Q.pop(),K=MK(x,y,z),m=wslM(x,y,z);if(m<0||S.has(K))continue;S.add(K);if(m>>2!==k+1){meta.set(K,m&3|k+1<<2);n++}for(const[a,c]of KYF)for(const b of[-1,0,1])Q.push([x+a,y+b,z+c])}if(!n){toast('已經是這個顏色了');return}batch(()=>{for(const K of S){const[x,y,z]=K.split(',').map(Number);setBlock(x,y,z,WSLD)}});useSelected(1);refreshHUD();snd('pop')}
function wslUse(h){const s=inv[slot];if(s&&s.id===WSLD){wslExtend(h);return}if(s&&s.id>=DYE&&s.id<DYE+5){wslPaint(h,s.id-DYE);return}wslGo(h.x,h.y,h.z,true)}
/* ---- 滑 ---- */
function wslGo(x,y,z,tap){const m=wslM(x,y,z);if(m<0||P.riding||P.fly||dead)return false;const v=Math.hypot(P.v.x,P.v.z),I=wslIn(x,y,z,m),f=KYF[I[0]];let t=0;if(!tap)t=clamp((P.p.x-x-.5)*f[0]+(P.p.z-z-.5)*f[1]+.5,0,.95);if(P.gliding)P.gliding=false;wsl={x,y,z,d:m&3,f:I[0],s:I[1],t,v:Math.max(2.5,Math.min(v,12)),n:0,top:0,y0:P.p.y};wslFl=null;const S=wslSt();S.n++;dirtySave=true;if(tap)P.yaw=wslYaw(I[0]);snd('splash');achieve('wsl');return true}
function wslOut(vx,vy,vz){const r=wsl;wsl=null;wslCd=.5;P.p.y=Math.max(P.p.y,r.y+.36);unstick();P.v.set(vx,vy,vz);P.ground=false;P.fallY=P.p.y;P.spaceHeld=true;const S=wslSt(),n=Math.round(r.n);wslFl={x:P.p.x,z:P.p.z,n,t:0,best:n>S.l&&S.l>0};if(n>S.l){S.l=n;dirtySave=true}if(n>=50)achieve('wsl50')}
function wslRide(dt){const r=wsl;if(!r)return false;if(dead||P.riding||P.fly){wsl=null;return false}if(getBlock(r.x,r.y,r.z)!==WSLD){wslOut(0,0,0);return false}
  const D=KYF[r.d];if(keys.Space&&!P.spaceHeld){wslOut(D[0]*r.v*.5,6,D[1]*r.v*.5);return false}P.spaceHeld=!!keys.Space;
  const fw=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,-1,1);r.v+=((r.s?9.5:0)+fw*1.2-.12*r.v-.02*r.v*r.v+(r.v<4.5?2.6:0))*dt;r.v=clamp(r.v,1.2,24);r.top=Math.max(r.top,r.v);let left=r.v*dt,g=0;
  while(left>0&&g++<8){const len=r.s?1.414:r.f!==r.d?.8:1,go=Math.min(left,(1-r.t)*len),dt2=go/len;r.t+=dt2;left-=go;r.n+=go;if(r.f!==r.d)P.yaw+=plnA(wslYaw(r.d)-wslYaw(r.f))*dt2;if(r.t<.9999)break;const E=KYF[r.d],X=r.x+E[0],Z=r.z+E[1];if(!loadedAt(X,Z)){r.t=.99;break}const q=wslNext(r.x,r.y,r.z,r.d);wslPos(r,1);if(!q){wslOut(E[0]*r.v,r.s?1:2.8,E[1]*r.v);return true}const m=wslM(...q);r.s=q[1]<r.y;r.f=r.d;[r.x,r.y,r.z]=q;r.d=m&3;r.t=0;if(!r.s&&r.f!==r.d&&r.v>9)r.v*=.97}
  wslPos(r,r.t);P.v.set(0,0,0);P.fallY=null;P.ground=true;P.water=false;const u=Math.random();if(u<dt*r.v*2.2)glowBurst(P.p.x+(Math.random()-.5)*.6,r.py+.15,P.p.z+(Math.random()-.5)*.6,u<dt*r.v?0xffffff:0x9fdcff,1,1.4);if((wslSnd-=dt*r.v)<=0){wslSnd=3;if(ac)try{noiseHit(.22,900+r.v*60,.035+r.v*.002,1.5)}catch(e){}}return true}
/* 在這一塊裡走到 t 的位置；轉角走弧線 */
function wslPos(r,t){const F=KYF[r.f],D=KYF[r.d],cx=r.x+.5,cz=r.z+.5;let x,z;if(r.f===r.d){x=cx+D[0]*(t-.5);z=cz+D[1]*(t-.5)}else{const a=(1-t)*(1-t),b=t*t;x=cx-F[0]*.5*a+D[0]*.5*b;z=cz-F[1]*.5*a+D[1]*.5*b}r.py=r.y+.36+(r.s?1-t:0);P.p.set(x,r.py-(camOn()?0:.45),z)}
/* 飛出去之後：空中保持速度，落地或落水時算距離 */
function wslAir(dt){const f=wslFl;if(!f)return;f.t+=dt;if(!P.ground&&!P.water&&!P.fly&&!P.riding&&!dead&&f.t<8)return;wslFl=null;if(dead||P.fly||P.riding||f.n<3)return;const d=Math.hypot(P.p.x-f.x,P.p.z-f.z),S=wslSt(),b=d>S.f+.05;if(b){S.f=Math.round(d*10)/10;dirtySave=true}if(P.water){for(const c of[0xffffff,0x6fc4f4])glowBurst(P.p.x,P.p.y+.8,P.p.z,c,22,5.5);glowBurst(P.p.x,P.p.y+1,P.p.z,0xbfe8ff,30,4);snd('splash');camShake=Math.max(camShake,.12);if(d>=8)achieve('wslf')}toast((P.water?'撲通！':'')+'滑了 '+f.n+' 格'+(d>=1.5?'，飛出去 '+d.toFixed(1)+' 格':'')+(f.best||b&&d>=3?'，新紀錄！':''),f.best||b&&d>=3)}
function wslCheck(){if(wslCd>0||wsl||P.riding||P.fly||P.gliding||!P.ground||dead||ui!==null&&ui!=='chat'||sneaking())return;const s=inv[slot];if(s&&s.id===WSLD)return;const x=Math.floor(P.p.x),y=Math.floor(P.p.y+.01),z=Math.floor(P.p.z);for(const Y of[y,y-1]){const m=wslM(x,Y,z);if(m<0||P.p.y>Y+1.35)continue;const I=wslIn(x,Y,z,m),n=wslNext(x,Y,z,m&3);if(!I[1]&&(!n||Math.hypot(P.v.x,P.v.z)<1.2))return;wslGo(x,Y,z);return}}
function wslCam(){if(!wsl||snbCalm.matches)return;const r=wsl;if(r.f!==r.d)camera.rotation.z+=Math.sign(plnA(wslYaw(r.d)-wslYaw(r.f)))*Math.sin(r.t*Math.PI)*Math.min(.16,r.v*.012)}
addEventListener('load',()=>{const ph=physics;physics=function(dt){wslCd=Math.max(0,wslCd-dt);if(wslRide(dt))return;ph(dt);wslAir(dt);wslCheck()};const iv=iskV;iskV=function(dt,wx,wz,fw,ice){if(wslFl&&!P.ground&&!P.water){const k=Math.max(0,1-dt*.25);P.v.x*=k;P.v.z*=k;P.v.x+=wx*dt*.8;P.v.z+=wz*dt*.8;return true}return iv(dt,wx,wz,fw,ice)};
  const pc=plnCam;plnCam=function(){pc();wslCam()};const nw=newWorld;newWorld=function(...a){wsl=wslFl=null;return nw(...a)};
  const tf=tickFurn;tickFurn=function(dt){tf(dt);if((wslT-=dt)>0)return;wslT=.35;const L=rcL[WSLD];if(!L.length)return;for(let i=0;i<3;i++){const q=L[Math.random()*L.length|0],m=wslM(...q);if(m<0||Math.hypot(q[0]-P.p.x,q[1]-P.p.y,q[2]-P.p.z)>26||wslNext(...q,m&3))continue;const D=KYF[m&3];glowBurst(q[0]+.5+D[0]*.6,q[1]+.3,q[2]+.5+D[1]*.6,Math.random()<.5?0xffffff:0x9fdcff,2,.9)}}});
