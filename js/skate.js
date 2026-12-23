'use strict';
/* 溜冰：穿上冰刀鞋在冰上滑，會保留速度、跟著方向轉彎，往後推就煞車；在別的地面走得比較慢。
   滑起來之後開始計分：滑行距離、左右交替的大弧線、跳起來轉圈。停下來或離開冰面就結算，最佳成績存在 ST.isk */
const ISK_ICE=new Set([ICE,PICE]),ISKN=150;
let isk=null,iskAir=0,iskSpin=0,iskYaw=0,iskMesh=null,iskI=0,iskEl=null,iskKey='',iskSnd=0,iskPrev=null,iskAge=null,iskAT=0,iskFoot=0;
const iskOn=()=>!!(armor[3]&&armor[3].id===SKATE);
/* 代替一般的水平加減速；wx、wz 是想去的方向，回傳 true 表示已經處理 */
function iskV(dt,wx,wz,fw,onIce){if(!iskOn()||P.fly||P.water||P.broom||P.drg||P.ladder)return false;const v=P.v,s=Math.hypot(v.x,v.z),w=Math.hypot(wx,wz);
  if(!P.ground){if(iskAir<=0)return false;/* 空中保留衝力，只能稍微修正 */const k=Math.min(1,dt*.5);if(w){v.x+=(wx*1.6-v.x)*k;v.z+=(wz*1.6-v.z)*k}return true}
  if(!onIce){iskAir=0;const k=Math.min(1,dt*9);v.x+=(wx*.62-v.x)*k;v.z+=(wz*.62-v.z)*k;return true}
  iskAir=1;const mx=P.sprint?12.5:9;if(!w){const k=Math.max(0,1-dt*.22);v.x*=k;v.z*=k;return true}
  const ux=wx/w,uz=wz/w,al=s>.3?(v.x*ux+v.z*uz)/s:1;
  if(al<-.55){const k=Math.max(0,1-dt*2.6);v.x*=k;v.z*=k;if(s<1.2){v.x+=ux*dt*5;v.z+=uz*dt*5}return true}
  // 轉彎：把速度的方向轉過去，只損失一點點
  let n=s;if(s>.3){const a=Math.atan2(v.x,v.z),b=Math.atan2(ux,uz);let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const t=clamp(d,-dt*2.9,dt*2.9);n*=1-Math.abs(t)*.05;const c=a+t;v.x=Math.sin(c)*n;v.z=Math.cos(c)*n}
  const acc=(n<mx?(1-n/mx)*9+.6:-2)*dt*Math.max(.2,al),q=Math.max(0,Math.min(Math.max(mx,n),n+acc));if(n>.3){v.x*=q/n;v.z*=q/n}else{v.x+=ux*dt*6;v.z+=uz*dt*6}return true}
const iskSt=()=>ST.isk&&typeof ST.isk==='object'?ST.isk:(ST.isk={b:0,s:0});
function iskAdd(n,t){isk.p+=n;if(t){isk.m=t;isk.mt=1.6}}
function iskEnd(){const G=isk;isk=null;if(!G)return;const p=Math.round(G.p),S=iskSt();if(p<15)return;if(p>=60)achieve('skate');if(p>=400)achieve('skate2');if(p>S.b){const o=S.b;S.b=p;dirtySave=true;toast('溜冰 '+p+' 分'+(o?'，新紀錄！':''),!!o)}else toast('溜冰 '+p+' 分（最好 '+S.b+'）')}
/* 冰上的刀痕：一條條細長的白線，慢慢變細消失 */
function iskMark(x,y,z,px,pz){if(!iskMesh){const g=new THREE.BufferGeometry(),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ISKN*12),3).setUsage(THREE.DynamicDrawUsage));for(let i=0;i<ISKN;i++)ix.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3);g.setIndex(ix);iskMesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));iskMesh.frustumCulled=false;scene.add(iskMesh);iskAge=Array.from({length:ISKN},()=>null)}
  iskAge[iskI]={a:[px,pz],b:[x,z],y,t:20};iskI=(iskI+1)%ISKN}
function iskDraw(){const A=iskMesh.geometry.attributes.position,a=A.array;let any=false;for(let i=0;i<ISKN;i++){const m=iskAge[i],o=i*12;if(!m||m.t<=0){a.fill(0,o,o+12);continue}any=true;const dx=m.b[0]-m.a[0],dz=m.b[1]-m.a[1],l=Math.hypot(dx,dz)||1,w=.028*Math.min(1,m.t/12),nx=-dz/l*w,nz=dx/l*w;a.set([m.a[0]+nx,m.y,m.a[1]+nz,m.a[0]-nx,m.y,m.a[1]-nz,m.b[0]+nx,m.y,m.b[1]+nz,m.b[0]-nx,m.y,m.b[1]-nz],o)}A.needsUpdate=true;iskMesh.visible=any}
function iskHud(){const vis=!!isk&&isk.p>=5&&ui===null&&!dead;if(!iskEl){if(!vis)return;iskEl=document.createElement('div');iskEl.id='iskhud';iskEl.innerHTML='<b></b><span></span>';hudCards().prepend(iskEl)}iskEl.hidden=!vis;if(!vis)return;const p=Math.round(isk.p),t=isk.mt>0?isk.m:iskSt().b?'最好 '+iskSt().b:'滑遠一點、左右過彎',k=p+t;if(k===iskKey)return;iskKey=k;iskEl.firstChild.textContent='溜冰';iskEl.lastChild.textContent=p+' 分・'+t}
function tickSkate(dt){const on=iskOn()&&!P.riding&&!P.fly&&!dead&&!P.water,by=Math.floor(P.p.y-.05),ice=on&&P.ground&&ISK_ICE.has(getBlock(Math.floor(P.p.x),by,Math.floor(P.p.z))),s=Math.hypot(P.v.x,P.v.z);
  let dy=((P.yaw-iskYaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;iskYaw=P.yaw;
  if(!on){if(isk)iskEnd();iskPrev=null;iskAir=0}
  if(ice&&!isk&&s>3.5)isk={p:0,q:0,m:'',mt:0,h:Math.atan2(P.v.x,P.v.z),c:0,side:0,off:0,n:0};
  if(isk){const G=isk;G.mt-=dt;
    if(ice){// 落地：每轉半圈算一次
      if(G.air){const n=Math.floor((Math.abs(G.spin)+.35)/Math.PI);if(n>0&&G.at>.2){iskAdd(n*n*12+8,n>=2?'空中轉 '+n*180+' 度！':'空中轉身');snd('xp');glowBurst(P.p.x,P.p.y+.2,P.p.z,0xd0f0ff,6+n*5,1);if(n>=2){achieve('spin');iskSt().s=Math.max(iskSt().s||0,n);dirtySave=true}}G.air=false}
      G.off=0;if(s>2)iskAdd(s*dt*.5);const h=Math.atan2(P.v.x,P.v.z);let d=((h-G.h+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;G.h=h;if(s>4){if(Math.sign(d)!==Math.sign(G.c)&&Math.abs(d)>.002)G.c=0;G.c+=d;if(Math.abs(G.c)>1&&Math.sign(G.c)!==G.side){G.side=Math.sign(G.c);G.n++;if(G.n>1)iskAdd(Math.min(20,4+G.n*2),'連續過彎 ×'+(G.n-1))}}
      G.q=s<1.2?G.q+dt:0;if(G.q>1.2)iskEnd()}
    else if(!P.ground&&!P.water){if(!G.air){G.air=true;G.spin=0;G.at=0;if(P.v.y>6&&s>5)P.v.y+=1.6}G.at+=dt;G.spin+=dy*(document.body.classList.contains('touch')?1.6:1);/* 觸控滑一下轉不了那麼多 */if(G.at>4)iskEnd()}
    else{G.off+=dt;G.n=0;if(G.off>.8)iskEnd()}}
  if(ice&&s>1){iskSnd-=dt*s;if(iskSnd<=0){iskSnd=5.5;iskFoot^=1;if(ac)try{noiseHit(.16,2600+Math.random()*900,.035+Math.min(.05,s*.004),1.4)}catch(e){}}
    const cx=Math.cos(P.yaw)*.12,cz=-Math.sin(P.yaw)*.12,q=iskPrev;if(!q)iskPrev=[P.p.x,P.p.z];else{const d=Math.hypot(P.p.x-q[0],P.p.z-q[1]);if(d>4)iskPrev=null;else if(d>.45){if(gfxQ>0){const k=iskFoot?1:-1;iskMark(P.p.x+cx*k,by+1.014,P.p.z+cz*k,q[0]+cx*k,q[1]+cz*k)}iskPrev=[P.p.x,P.p.z]}}}else iskPrev=null;
  if(iskMesh&&(iskAT-=dt)<=0){iskAT=.12;for(const m of iskAge)if(m)m.t-=.12;iskDraw()}iskHud()}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickSkate(dt)};const nw=newWorld;newWorld=function(...a){isk=null;iskAir=0;if(iskAge)iskAge.fill(null);return nw(...a)}});
