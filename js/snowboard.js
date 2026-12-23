'use strict';
/* 滑雪板：穿在腳上，在雪地和冰上滑。速度用能量算：往下滑會加速，往上爬會減速，所以要找長長的雪坡。
   面向哪裡就往哪裡滑，往後推是煞車。爬上小丘再衝出去會飛起來；空中左右推是轉體，再按一次跳是空翻，蹲下是抓板。
   落地對準方向才算分，歪掉會摔倒。停下來就結算，最佳成績存在 ST.snb */
const SNBG=22,SNBMX=20,snbCalm=matchMedia('(prefers-reduced-motion:reduce)');
let snb=null,snbY=null,snbLean=0,snbFl=0,snbMesh=null,snbEl=null,snbKey='',snbSnd=0,snbUp=9;
const snbOn=()=>!!(armor[3]&&armor[3].id===SNBD)&&!P.riding&&!P.fly&&!dead&&!P.water&&!P.ladder&&!P.broom&&!P.drg&&!P.gliding,snbRec=()=>ST.snb&&typeof ST.snb==='object'?ST.snb:(ST.snb={b:0,s:0,v:0});
/* 腳下的方塊；踩在邊緣時中間是空的，就看四個角 */
const snbUnder=()=>{const y=Math.floor(P.p.y-.05),b=getBlock(Math.floor(P.p.x),y,Math.floor(P.p.z));if(SOLID[b])return b;let r=b;for(const u of[-.2999,.2999])for(const v of[-.2999,.2999]){const c=getBlock(Math.floor(P.p.x+u),y,Math.floor(P.p.z+v));if(SLICK.has(c))return c;if(SOLID[c])r=c}return r},snbSnow=()=>P.ground&&SLICK.has(snbUnder()),snbWrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const snbAim=()=>P.yaw+Math.PI; // atan2(vx,vz) 的角度：面向的方向
/* 水平速度；回傳 true 表示已經處理 */
function snbV(dt,fw){const v=P.v,s=Math.hypot(v.x,v.z);
  if(!P.ground){return!!(snb&&snb.air)}
  if(!snbSnow()){const k=Math.min(1,dt*(s>5?2.5:7)),q=fw>0?2.4:fw<0?-1.6:0;v.x+=(-Math.sin(P.yaw)*q-v.x)*k;v.z+=(-Math.cos(P.yaw)*q-v.z)*k;return true}
  const st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;let h=s>.4?Math.atan2(v.x,v.z):snbAim(),n=s,t=0;const off=snbWrap(snbAim()-h);if(snb&&snb.sw&&Math.abs(off)<1.05)snb.sw=false;
  if(!(snb&&snb.sw)){const d=snbWrap(snbAim()-st*.75-h);t=clamp(d,-dt*2.7,dt*2.7);h+=t;n*=1-Math.abs(t)*.05}else if(st){t=-st*dt*1.4;h+=t}
  if(dt>0)snbLean+=(clamp(t/dt*n*.02,-.5,.5)-snbLean)*Math.min(1,dt*6);
  n-=(n*.09+.35)*dt;if(fw<-.3)n-=9*dt;else if(fw>.3&&n<(P.sprint?7:5))n+=6*dt;n=clamp(n,0,SNBMX);v.x=Math.sin(h)*n;v.z=Math.cos(h)*n;return true}
/* 高度變化換成速度 */
function snbE(dh){const s=Math.hypot(P.v.x,P.v.z);if(s<.3)return;const n=Math.sqrt(Math.max(1.5,s*s+(dh>0?dh*SNBG:dh*SNBG*1.1))),k=Math.min(SNBMX,n)/s;P.v.x*=k;P.v.z*=k}
function snbPhys(dt,f){const on=snbOn();if(!on){f(dt);return}const g=snbSnow(),y0=P.p.y,x0=P.p.x,z0=P.p.z,vx=P.v.x,vz=P.v.z,jump=g&&keys.Space&&!P.spaceHeld;
  if(!g&&P.ground||!P.ground&&!(snb&&snb.air)){f(dt);return}f(dt);if(!snbOn())return;snbUp+=dt;
  if(g){const sp=Math.hypot(P.v.x,P.v.z);
    if(jump&&P.v.y>5){P.v.y=8.9+Math.min(2.6,sp*.15);return}
    // 撞到一格高的雪：直接滑上去
    const bx=Math.abs(vx)>.6&&Math.abs(P.v.x)<.01,bz=Math.abs(vz)>.6&&Math.abs(P.v.z)<.01;
    if((bx||bz)&&P.v.y<=0){const q=P.p.clone();P.p.set(x0,y0,z0);const L=Math.max(.35,Math.hypot(vx,vz)*dt),h=Math.hypot(vx,vz);if(!collideMove(P.p,.3,1.8,1,1.02,null)&&!collideMove(P.p,.3,1.8,0,vx/h*L,null)&&!collideMove(P.p,.3,1.8,2,vz/h*L,null)){P.v.set(vx,0,vz);snbE(-1);snbUp=0;P.ground=true;P.fallY=P.p.y;collideMove(P.p,.3,1.8,1,-.2,()=>{P.ground=true})}else P.p.copy(q)}
    else if((!P.ground||!SOLID[snbUnder()])&&P.v.y<=0){
      // 前面往下掉：剛爬上小丘就飛出去，一般的坡就貼著滑下去
      if(snbUp<.45&&sp>6.5){P.v.y=clamp(sp*.72,5.5,10.5);P.ground=false;return}const y1=P.p.y;let hit=false;collideMove(P.p,.3,1.8,1,-1.15,()=>{hit=true});if(hit&&SLICK.has(snbUnder())){P.ground=true;P.v.y=0;P.fallY=P.p.y}else P.p.y=y1}
    const d=y0-P.p.y;if(d>.02)snbE(d);else if(d<-.02&&d>-.9)snbE(d)}}
const snbSay=(t,n)=>{const G=snb;G.c=G.ct>0?Math.min(8,G.c+1):0;G.ct=4.5;const k=1+Math.min(2,G.c*.25);G.p+=n*k;G.m=t+(G.c?'　連招 ×'+k:'');G.mt=2.2;snd('xp');glowBurst(P.p.x,P.p.y+.2,P.p.z,0xe8f6ff,8+Math.min(20,n/6|0),1.6)};
function snbLand(){const G=snb,t=G.at;G.air=false;const off=Math.hypot(P.v.x,P.v.z)>2?Math.abs(snbWrap(snbAim()-Math.atan2(P.v.x,P.v.z))):0;
  if(G.fd&&G.ft<.78||off>1.05&&off<2.1&&t>.45){G.fd=0;G.c=0;G.ct=0;P.v.x*=.2;P.v.z*=.2;G.m='摔倒了';G.mt=2;camShake=Math.max(camShake,.25);snd('hurt');for(let i=0;i<3;i++)glowBurst(P.p.x,P.p.y+.3,P.p.z,0xffffff,8,2.4);return}
  const T=[];let n=0,h=Math.floor((Math.abs(G.spin)+.4)/Math.PI);const F=G.fn+(G.fd?1:0),S=snbRec();if(t>.35){if(h>0){n+=h*h*8+12;T.push('轉體 '+h*180);if(h>(S.s||0))S.s=h}if(F){n+=F*55+(F-1)*35;T.push((F>1?F+' 圈':'')+(G.fk<0?'後空翻':'前空翻'));achieve('flip')}if(G.gr>.25){n+=Math.min(70,15+G.gr*40);T.push('抓板')}if(t>1.1){n+=t*12;if(!T.length)T.push('大跳躍')}}G.fd=0;G.sw=off>=2.1;if(n)snbSay(T.join('＋'),n);if(T.length>=2)achieve('snbcom');if(t>.5&&ac)try{noiseHit(.22,500,.12,1)}catch(e){}}
/* 空中再按一次跳：空翻 */
function snbFlip(){const G=snb;if(!G||!G.air||G.at<.08||G.at>1.3&&canGlide())return false;if(G.fd&&G.ft<1)return true;if(G.fd)G.fn++;G.fd=G.fk=keys.KeyS||joy.y>.4?-1:1;G.ft=0;snd('glide');return true}
function snbEnd(){const G=snb;snb=null;if(!G)return;const p=Math.round(G.p),S=snbRec();if(G.v>(S.v||0))S.v=G.v;if(p<20)return;dirtySave=true;if(p>=100)achieve('snb');if(p>=1000)achieve('snb1k');const o=S.b||0;if(p>o){S.b=p;toast('滑雪 '+p+' 分'+(o?'，新紀錄！':''),!!o)}else toast('滑雪 '+p+' 分（最好 '+o+'）')}
function snbBoard(){if(!snbMesh){snbMesh=new THREE.Group();const m=c=>new THREE.MeshLambertMaterial({color:c}),b=(w,h,d,x,y,z,c,r)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));q.position.set(x,y,z);if(r)q.rotation.x=r;snbMesh.add(q)};b(.36,.045,1.3,0,.04,0,0x2f7fd0);b(.36,.045,.26,0,.09,-.75,0xf0b030,.42);b(.36,.045,.26,0,.09,.75,0xf0b030,-.42);b(.3,.05,.12,0,.075,-.3,0x23262e);b(.3,.05,.12,0,.075,.3,0x23262e);b(.1,.05,.5,0,.066,0,0xf4f4f4);snbMesh.rotation.order='YXZ';scene.add(snbMesh)}return snbMesh}
function snbHud(){const G=snb,vis=!!G&&(G.p>=3||G.air)&&ui===null&&!dead;if(!snbEl){if(!vis)return;snbEl=document.createElement('div');snbEl.id='snbhud';snbEl.innerHTML='<b>滑雪</b><span></span>';hudCards().prepend(snbEl)}snbEl.hidden=!vis;if(!vis)return;const S=snbRec(),t=Math.round(G.p)+' 分・時速 '+Math.round(Math.hypot(P.v.x,P.v.z)*3.6)+'\n'+(G.mt>0?G.m:G.sw?'倒滑中':S.b?'最好 '+S.b+' 分':'找一條長長的雪坡');if(t!==snbKey){snbKey=t;snbEl.lastChild.textContent=t}}
function tickSnb(dt){const on=snbOn(),s=Math.hypot(P.v.x,P.v.z),snow=on&&snbSnow();if(!on||s<.2)snbLean*=Math.max(0,1-dt*6);
  if(!on){if(snb)snbEnd()}else if(!snb&&snow&&s>2.5)snb={p:0,air:false,at:0,spin:0,yaw:P.yaw,fd:0,ft:0,fn:0,fk:1,gr:0,c:0,ct:0,m:'',mt:0,q:0,off:0,sw:false,v:0};
  const G=snb;if(G){G.mt-=dt;if(!G.air)G.ct-=dt;G.v=Math.max(G.v,Math.round(s*3.6));if(G.v>=62)achieve('snbv');
    if(!P.ground&&on){if(!G.air){G.air=true;G.at=G.spin=G.gr=G.fn=G.fd=0;G.yaw=P.yaw}G.at+=dt;const st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;if(Math.abs(st)>.3)P.yaw-=st*dt*9;const d=snbWrap(P.yaw-G.yaw);G.spin+=d*(document.body.classList.contains('touch')&&Math.abs(st)<=.3?1.5:1);G.yaw=P.yaw;if(sneaking())G.gr+=dt;if(G.fd){G.ft+=dt/.62;if(G.ft>=1){G.fn++;G.fd=0;G.ft=0}}P.windS=1;if(G.at>6)snbEnd()}
    else{if(G.air)snbLand();if(snow){G.off=0;if(s>2)G.p+=s*dt*.35;G.q=s<1?G.q+dt:0;if(G.q>1.2)snbEnd()}else{G.off+=dt;if(G.off>.9)snbEnd()}}}
  if(snow&&s>2.5){const cv=Math.abs(snbLean);if(Math.random()<dt*(4+s+cv*60))glowBurst(P.p.x+(Math.random()-.5)*.4,P.p.y+.08,P.p.z+(Math.random()-.5)*.4,0xffffff,1,.7+cv*3);if((snbSnd-=dt*s)<=0){snbSnd=3.2;if(ac)try{noiseHit(.24,700+s*70+Math.random()*200,.02+Math.min(.05,s*.003)+cv*.05,.5)}catch(e){}}}
  // 板子：第一人稱往下看也看得到
  const vis=on&&!inWeb()&&(snow||!!snb&&snb.air);if(vis||snbMesh){const m=snbBoard();m.visible=vis;if(vis){const h=s>.5?Math.atan2(P.v.x,P.v.z):snbAim(),a=G&&G.air?snbAim():h,cy=snbY==null?P.p.y:snbY;m.position.set(P.p.x,cy+.01,P.p.z);m.rotation.set(G&&G.fd?G.fd*G.ft*6.283:0,a+Math.PI,-snbLean*.7)}}
  snbHud()}
/* 鏡頭：一格一格的高低變平順，轉彎時傾斜，空翻時翻一圈 */
function snbCam(dt){if(!snbOn()||!snbSnow()&&!snb){snbY=null;return}const y=P.p.y;if(snbY==null||Math.abs(snbY-y)>2.2)snbY=y;snbY+=(y-snbY)*Math.min(1,dt*(P.ground?11:30));camera.position.y+=snbY-y;if(snbCalm.matches)return;camera.rotation.z+=snbLean*.28;const G=snb;if(G&&G.fd){const t=Math.min(1,G.ft);camera.rotation.x-=G.fd*6.283*t*t*(3-2*t)}}
addEventListener('load',()=>{const iv=iskV;iskV=function(dt,wx,wz,fw,ice){return snbOn()?snbV(dt,fw)||iv(dt,wx,wz,fw,ice):iv(dt,wx,wz,fw,ice)};const ph=physics;physics=function(dt){snbPhys(dt,ph)};const aj=airJump;airJump=function(){return snbOn()&&snb&&snb.air&&snbFlip()||aj()};const au=autoJumpOn;autoJumpOn=function(){return snbOn()&&!!snb?false:au()};const tf=tickFurn;tickFurn=function(dt){tf(dt);tickSnb(dt)};const nw=newWorld;newWorld=function(...a){snb=null;snbY=null;snbLean=0;return nw(...a)}});
