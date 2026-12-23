'use strict';
/* 足球：拿著足球使用會把球放到腳前，走過去就能帶球，看著球點一下輕踢、按住蓄力再放開用力踢。
   放開那一刻看哪裡就踢向哪裡，踢出去的一秒內轉視角會變成香蕉球。球門自己是一格方塊，畫出來有五格寬；
   守門員的強度存在 meta 第 2–3 位（0 普通起跳：簡單、普通、高手、不要守門員）。在球門正面五格外射門會計分，五球一輪。
   ST.ftb={b:[沒有,簡單,普通,高手 的最好成績],n:進球總數,d:上次領獎那天} */
const FTR=.2,FTW=2.5,FTH=2.5,FTLV=['沒有守門員','簡單','普通','高手'],FTSP=[0,1.5,2.7,3.9],FTRE=[0,.42,.28,.16],FTER=[0,.8,.4,.18],FTDV=[0,.2,.35,.5],ftbM=new Map();
let ftb=null,ftbG=null,ftbPw=-1,ftbEl=null,ftbBar=null,ftbKey='',ftbT=0,ftbLast=null,ftbGeo=null,ftbMat=null,ftbNet=0;
const ftbSt=()=>{const S=ST.ftb&&typeof ST.ftb==='object'?ST.ftb:(ST.ftb={b:[0,0,0,0],n:0,d:0});if(!Array.isArray(S.b))S.b=[0,0,0,0];return S},ftbLv=m=>[1,2,3,0][m>>2&3];
const ftbParts=()=>[[.1,0,.1,.9,.06,.9,372]];
/* ---- 模型 ---- */
function ftbBallMesh(){if(!ftbGeo){const g=new THREE.SphereGeometry(FTR,18,14).toNonIndexed(),p=g.attributes.position,c=[],f=(1+Math.sqrt(5))/2,D=[];for(const a of[-1,1])for(const b of[-f,f])D.push([0,a,b],[a,b,0],[b,0,a]);const l=Math.hypot(1,f);for(let i=0;i<p.count;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=p.getX(i+k);y+=p.getY(i+k);z+=p.getZ(i+k)}const n=Math.hypot(x,y,z),q=Math.max(...D.map(d=>(d[0]*x+d[1]*y+d[2]*z)/n/l)),v=q>.93?.09:.96;for(let k=0;k<3;k++)c.push(v,v,v)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));ftbGeo=g;ftbMat=new THREE.MeshLambertMaterial({vertexColors:true})}return new THREE.Mesh(ftbGeo,ftbMat)}
function ftbGoalMesh(){const G=new THREE.Group(),w=mat(0xf4f4f0),r=.07,W=FTW+r;for(const s of[-1,1]){boxM(.14,FTH+.14,.14,w,s*W,FTH/2+.07,.4,G);boxM(.08,.08,1.4,w,s*W,.04,-.3,G)}boxM(W*2+.14,.14,.14,w,0,FTH+.07,.4,G);boxM(W*2,.08,.08,w,0,.04,-1,G);
  const v=[],L=(...a)=>v.push(...a);for(let i=0;i<=12;i++){const x=-W+i*W/6;L(x,FTH,.4,x,FTH,-.4,x,FTH,-.4,x,0,-1)}for(let i=0;i<=6;i++){const t=i/6,y=FTH*(1-t),z=-.4-.6*t;L(-W,y,z,W,y,z);for(const s of[-W,W])L(s,y,.4,s,y,z)}L(-W,FTH,0,W,FTH,0);for(const s of[-W,W])for(const z of[0,-.4])L(s,0,z,s,FTH,z);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55})));return G}
function ftbKeeper(lv){const G=new THREE.Group(),a=mat([0,0x58b04a,0xf0902c,0xd84a3c][lv]),b=mat(0xc89a62),d=mat(0x2c3048),g=mat(0xfafafa),k=mat(0x201814);boxM(.5,.62,.28,a,0,.98,0,G);boxM(.38,.36,.34,b,0,1.48,0,G);for(const s of[-1,1]){boxM(.2,.66,.22,d,s*.14,.33,0,G);const p=new THREE.Group();p.position.set(s*.32,1.2,0);p.rotation.z=s*.9;boxM(.15,.5,.17,a,0,-.2,0,p);boxM(.22,.22,.22,g,0,-.5,.02,p);G.add(p);boxM(.06,.07,.02,k,s*.09,1.52,.18,G)}boxM(.42,.08,.4,a,0,1.68,.03,G);return G}
function ftbFree(g){scene.remove(g);g.traverse(o=>{if(o.geometry&&o.geometry!==ftbGeo)o.geometry.dispose();if(o.material&&o.material!==ftbMat)o.material.dispose()})}
/* ---- 球門 ---- */
const ftbLoc=(M,p)=>({d:(p.x-M.x-.5)*M.ox+(p.z-M.z-.5)*M.oz,a:(p.x-M.x-.5)*M.sx+(p.z-M.z-.5)*M.sz});
function ftbGet(x,y,z){const k=MK(x,y,z),m=meta.get(k)|0;let M=ftbM.get(k);if(M&&M.m!==m){ftbDrop(M);M=null}if(!M){const A=bwlAxes(m);M={k,m,x,y,z,...A,lv:ftbLv(m),R:[],ka:0,kv:0,dv:0,ds:1,j:0,er:0};M.g=ftbGoalMesh();M.g.position.set(x+.5,y,z+.5);M.g.rotation.y=Math.atan2(A.ox,A.oz);if(M.lv){M.K=ftbKeeper(M.lv);M.K.position.z=.78;M.g.add(M.K)}scene.add(M.g);ftbM.set(k,M)}return M}
function ftbDrop(M){ftbFree(M.g);ftbM.delete(M.k);if(ftbG===M)ftbG=null;if(ftb){if(ftb.sh&&ftb.sh.M===M)ftb.sh=null;if(ftb.in===M)ftb.in=null}}
function ftbUse(h){const k=MK(h.x,h.y,h.z),m=meta.get(k)|0,n=m&3|((m>>2)+1&3)<<2;meta.set(k,n);setBlock(h.x,h.y,h.z,SOCG);dirtySave=true;ftbGet(h.x,h.y,h.z);snd('click');toast(ftbLv(n)?'守門員：'+FTLV[ftbLv(n)]:'沒有守門員')}
/* ---- 球 ---- */
function ftbPut(x,y,z){if(!ftb){const m=ftbBallMesh();scene.add(m);ftb={m,p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion(),cur:0,cd:0,yaw:0,sh:null,in:null,back:0,o:null}}ftb.p.set(x,y,z);ftb.v.set(0,0,0);ftb.sh=null;ftb.in=null;ftb.back=0;return ftb}
function ftbTake(){if(!ftb)return;scene.remove(ftb.m);ftb=null;ftbPw=-1}
function ftbThrow(){const x=P.p.x-Math.sin(P.yaw)*1.1,z=P.p.z-Math.cos(P.yaw)*1.1,ok=!boxOf(Math.floor(x),Math.floor(P.p.y+.3),Math.floor(z));ftbPut(ok?x:P.p.x,P.p.y+.35,ok?z:P.p.z);swing();snd('pop');if(!ftbSt().n)toast('走過去帶球，看著球按住再放開就能射門')}
/* 有沒有看著球；dir 是觸控點的方向 */
function ftbAim(dir){if(!ftb||Math.hypot(ftb.p.x-P.p.x,ftb.p.z-P.p.z)>3.2||Math.abs(ftb.p.y-P.p.y)>2.2)return false;const f=dir||camera.getWorldDirection(new THREE.Vector3()),c=ftb.p.clone();c.y+=FTR;c.sub(camera.position);const t=c.dot(f);return t>0&&c.addScaledVector(f,-t).length()<(touchMode?.62:.45)}
function ftbShoot(pw,pitch){const B=ftb,s=8+16*pw,e=clamp(pitch,.03,.95),y=P.yaw;B.v.set(-Math.sin(y)*Math.cos(e)*s,Math.sin(e)*s,-Math.cos(y)*Math.cos(e)*s);B.cur=1;B.cd=.35;B.yaw=y;B.in=null;B.back=0;B.o=B.p.clone();B.sh=null;swing();buzz(pw>.6?25:10);if(ac)try{noiseHit(.07,200+pw*160,.2+pw*.25,1.5)}catch(e){}
  let b=null,bd=32;for(const M of ftbM.values()){const q=ftbLoc(M,B.p),vd=B.v.x*M.ox+B.v.z*M.oz,l=Math.hypot(B.v.x,B.v.z);if(q.d<5||q.d>30||Math.abs(q.a)>q.d+3||vd>-l*.5||Math.abs(B.p.y-M.y)>4)continue;if(q.d<bd){bd=q.d;b=M}}
  if(b){if(ftbG!==b){ftbG=b;b.R=[]}if(b.R.length>=5)b.R=[];B.sh={M:b,t:0,d:bd};b.er=(Math.random()*2-1)*FTER[b.lv];b.dv=0;b.j=0}ftbTell(b?1:0)}
function ftbTell(r){if(copLive&&ftb)copSend({k:'fb',p:ftb.p.toArray(),v:ftb.v.toArray(),r})}
function ftbGot(m){if(!copXYZ(m.p)||!copXYZ(m.v)||Math.hypot(...m.v)>40)return;if(m.r===2){toast(copP.n+'：進球！');return}if(Math.hypot(m.p[0]-P.p.x,m.p[2]-P.p.z)>60)return;ftbPut(...m.p);ftb.v.fromArray(m.v);ftb.cd=.3}
function ftbTap(){if(!ftb||!ftbAim())return false;if(sneaking()){ftbTake();snd('pop');toast('把球收起來了')}else ftbShoot(.4,.13);return true}
/* 蓄力：看著球按住，可以再把視線抬起來瞄準 */
function ftbHold(dt){if(!ftb||ui||dead){ftbPw=-1;return false}if(breaking){if(ftbPw<0){if(!ftbAim())return false;ftbPw=0}ftbPw=Math.min(1,ftbPw+dt/.9);return true}if(ftbPw<0)return false;const p=ftbPw;ftbPw=-1;if(ftb.p.distanceTo(P.p)<3.6)ftbShoot(p<.12?.4:p,p<.12?.13:P.pitch+.13);return true}
/* ---- 結果 ---- */
function ftbEnd(r){const B=ftb,s=B.sh;if(!s)return;const M=s.M,S=ftbSt();B.sh=null;B.back=1.7;M.R.push(r==='goal'?1:0);let t=r==='goal'?'進球！':r==='save'?'被守門員擋下來了':r==='post'?'打中門框':'沒進';
  if(r==='goal'){S.n=(S.n|0)+1;snd('level');achieve('ftb');if(s.d>=20)achieve('ftbf');for(let i=0;i<4;i++)glowBurst(B.p.x,B.p.y+.4+i*.3,B.p.z,[0xffd040,0x70e0ff,0xff7090,0x90f070][i],6,2);ftbTell(2)}
  if(M.R.length===5){const n=M.R.reduce((a,b)=>a+b,0),o=S.b[M.lv]|0,day=(ST.days||0)+1;S.b[M.lv]=Math.max(o,n);t+='　這一輪 '+n+' / 5'+(n>o&&o?'，新紀錄':'');if(M.lv===3&&n===5)achieve('ftb5');if(survival()&&!copGuest()&&M.lv&&n>=3&&S.d!==day){S.d=day;const l=addItem(EMERALD,M.lv);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);t+='，得到綠寶石 ×'+M.lv;refreshHUD()}}dirtySave=true;toast(t,r==='goal')}
const ftbDing=()=>{if(ac)try{tone(980,760,.35,'triangle',.13)}catch(e){}};
/* ---- 每一格 ---- */
function ftbStep(dt){const B=ftb,p=B.p,v=B.v;B.cd-=dt;if(B.cur>0){B.cur-=dt;const w=clamp(Math.atan2(Math.sin(P.yaw-B.yaw),Math.cos(P.yaw-B.yaw)),-.4,.4),s=Math.hypot(v.x,v.z);if(s>4&&Math.abs(w)>.03){const rx=v.z/s,rz=-v.x/s,k=w*24*dt;v.x+=rx*k;v.z+=rz*k}}
  const n=Math.max(1,Math.ceil(v.length()*dt/.12)),h=dt/n;let gr=false;for(let i=0;i<n;i++){v.y-=17*h;const L=[...ftbM.values()].map(M=>[M,ftbLoc(M,p).d]);
    if(collideMove(p,FTR,FTR*2,0,v.x*h,()=>{}))v.x*=-.6;if(collideMove(p,FTR,FTR*2,2,v.z*h,()=>{}))v.z*=-.6;const vy=v.y;if(collideMove(p,FTR,FTR*2,1,v.y*h,()=>{})){if(vy<0)gr=true;v.y=Math.abs(vy)>1.6?-vy*.58:0;if(vy<-4&&ac)try{noiseHit(.04,300,.12,1.5)}catch(e){}}
    for(const[M,pd]of L){const q=ftbLoc(M,p),y=p.y-M.y+FTR;if(y<-.5||y>4||Math.abs(q.a)>4||Math.abs(q.d)>4)continue;let vd=v.x*M.ox+v.z*M.oz,va=v.x*M.sx+v.z*M.sz,ch=false;
      if(B.in===M){if(q.d<-.72){q.d=-.72;vd*=-.12;va*=.4;ch=true}if(Math.abs(q.a)>FTW-.22){q.a=Math.sign(q.a)*(FTW-.22);va*=-.12;ch=true}if(y>FTH-.22&&v.y>0){v.y=0}if(q.d>.7)B.in=null}
      else if(M.lv&&pd>.98&&q.d<=.98&&vd<0&&Math.abs(q.a-M.ka)<.35+FTDV[M.lv]*M.dv+FTR&&y<1.85+M.j*.4){q.d=1;vd=-vd*.3+1.5;va+=(q.a-M.ka)*6;v.y=Math.max(v.y,2);ch=true;if(ac)try{noiseHit(.08,420,.3,1.5)}catch(e){}if(B.sh&&B.sh.M===M)ftbEnd('save')}
      else if(pd>.4&&q.d<=.4&&vd<0&&Math.abs(q.a)<FTW+.3&&y<FTH+.3){if(Math.abs(q.a)>FTW-.14||y>FTH-.14){q.d=.42;vd*=-.6;if(Math.abs(q.a)>FTW-.14)va+=Math.sign(q.a)*(Math.abs(q.a)>FTW+.07?3:-3);else v.y+=y>FTH+.07?3:-3;ch=true;ftbDing();buzz(20);if(B.sh&&B.sh.M===M)B.sh.post=1}else{B.in=M;vd*=.45;va*=.45;v.y*=.5;ch=true;if(B.sh&&B.sh.M===M)ftbEnd('goal')}}
      else if(pd<-1.05&&q.d>=-1.05&&vd>0&&Math.abs(q.a)<FTW&&y<FTH){q.d=-1.08;vd*=-.3;ch=true}
      if(ch){p.x=M.x+.5+M.ox*q.d+M.sx*q.a;p.z=M.z+.5+M.oz*q.d+M.sz*q.a;v.x=M.ox*vd+M.sx*va;v.z=M.oz*vd+M.sz*va}}
    const b=getBlock(Math.floor(p.x),Math.floor(p.y+.1),Math.floor(p.z));if(b===LAVA){burst(p.x-.5,p.y,p.z-.5,b,8,1);ftbTake();toast('球燒掉了，再用一次足球就有新的');return}if(b===WATER){v.y+=34*h;v.multiplyScalar(1-2.4*h)}}
  const s=Math.hypot(v.x,v.z),f=((gr||Math.abs(v.y)<.5)?(GLROLL.get(getBlock(Math.floor(p.x),Math.floor(p.y-.05),Math.floor(p.z)))||1.2)*.9:.35)*dt;if(s>f){v.x*=(s-f)/s;v.z*=(s-f)/s}else v.x=v.z=0;
  // 帶球：人或動物碰到就往前推
  if(B.cd<=0&&B.back<=0){const push=(x,y,z,vx,vz,r)=>{const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz),u=Math.hypot(vx,vz);if(l>r||p.y>y+1.2||p.y<y-.6)return false;const k=l>.01?1/l:0;if(u>.4){v.x=vx*1.12+dx*k*1.4;v.z=vz*1.12+dz*k*1.4}else{v.x+=dx*k*3*dt*10;v.z+=dz*k*3*dt*10}return true};
    if(ftbLast&&!P.riding&&!P.fly){const vx=(P.p.x-ftbLast.x)/dt,vz=(P.p.z-ftbLast.z)/dt;if(Math.hypot(vx,vz)<14&&push(P.p.x,P.p.y,P.p.z,vx,vz,.62)&&(ftbNet-=dt)<=0){ftbNet=.15;ftbTell(0)}}for(const m of mobs)if(!m.dead&&Math.abs(m.p.x-p.x)<1.2&&Math.abs(m.p.z-p.z)<1.2&&push(m.p.x,m.p.y,m.p.z,0,0,m.D.w/2+.2)){v.x*=1.5;v.z*=1.5;B.cd=.3;break}}
  const w=Math.hypot(v.x,v.z);if(w>.02)B.q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(v.z/w,0,-v.x/w),w*dt/FTR));B.m.position.set(p.x,p.y+FTR,p.z);B.m.quaternion.copy(B.q);
  if(B.sh){const S=B.sh,q=ftbLoc(S.M,p);S.t+=dt;if(S.t>5||w<.4&&S.t>.4||q.d<.2||S.t>.6&&(v.x*S.M.ox+v.z*S.M.oz)>.5)ftbEnd(S.post?'post':'miss')}
  if(B.back>0&&(B.back-=dt)<=0&&B.o){ftbPut(B.o.x,B.o.y+.1,B.o.z);snd('pop')}
  else if(p.distanceTo(P.p)>60||p.y<-5)ftbTake()}
function ftbKeep(M,dt){if(!M.K)return;const B=ftb;let to=0,sp=1.2;M.dv=Math.max(0,M.dv-dt*.8);M.j=Math.max(0,M.j-dt*1.5);if(B&&!B.in){const q=ftbLoc(M,B.p),vd=B.v.x*M.ox+B.v.z*M.oz,va=B.v.x*M.sx+B.v.z*M.sz;if(q.d>0&&q.d<30){to=clamp(q.a*.16,-.8,.8);if(vd<-3&&q.d>.98&&1-B.cur>FTRE[M.lv]&&Math.abs(q.a)<12){const t=(q.d-.98)/-vd;to=q.a+va*t+M.er;sp=FTSP[M.lv];if(Math.abs(to)>FTW+1.2)to=clamp(to,-.8,.8);if(t<.4&&Math.abs(to-M.ka)>.3&&Math.abs(to)<FTW+.5){M.dv=Math.min(1,M.dv+dt*8);M.ds=Math.sign(to-M.ka)}const y=B.p.y-M.y+B.v.y*t-8.5*t*t;if(t<.3&&y>1.6)M.j=Math.min(1,M.j+dt*9)}}}
  to=clamp(to,-1.95,1.95);const d=clamp(to-M.ka,-sp*dt,sp*dt);M.ka+=d;M.t=(M.t||0)+Math.abs(d)*9;M.K.position.set(M.ka+M.ds*M.dv*.25,M.j*.4+M.dv*.15+Math.abs(Math.sin(M.t))*.05,.78);M.K.rotation.z=-M.ds*M.dv*1.05}
function ftbHud(){const M=ftbG,vis=!!M&&!!ftb&&ui===null&&!dead;if(!ftbEl){if(!vis)return;ftbEl=document.createElement('div');ftbEl.id='ftbhud';ftbEl.innerHTML='<b></b><span></span>';hudCards().prepend(ftbEl)}ftbEl.hidden=!vis;if(!vis)return;const k=M.k+M.lv+M.R.join();if(k===ftbKey)return;ftbKey=k;ftbEl.firstChild.textContent='足球・'+FTLV[M.lv];ftbEl.lastChild.innerHTML=Array.from({length:5},(_,i)=>`<i class="${M.R[i]===1?'y':M.R[i]===0?'n':''}"></i>`).join('')+`<em>最好 ${ftbSt().b[M.lv]|0} / 5</em>`;ftbEl.setAttribute('aria-label','射了 '+M.R.length+' 球，進 '+M.R.reduce((a,b)=>a+b,0)+' 球')}
function tickFtb(dt){dt=Math.min(dt,.05);if((ftbT-=dt)<=0){ftbT=.8;let n=0;for(const[x,y,z]of rcL[SOCG])if(n<6&&getBlock(x,y,z)===SOCG&&Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)<56){n++;ftbGet(x,y,z)}for(const M of[...ftbM.values()])if(getBlock(M.x,M.y,M.z)!==SOCG||Math.hypot(M.x-P.p.x,M.y-P.p.y,M.z-P.p.z)>64)ftbDrop(M)}
  for(const M of ftbM.values())ftbKeep(M,dt);if(ftb&&dt>0)ftbStep(dt);if(!ftbLast)ftbLast=new THREE.Vector3();ftbLast.copy(P.p);
  if(ftbPw>=0||ftbBar){if(!ftbBar){ftbBar=document.createElement('div');ftbBar.id='ftbbar';ftbBar.innerHTML='<i></i>';document.body.appendChild(ftbBar)}ftbBar.hidden=ftbPw<0;if(ftbPw>=0)ftbBar.firstChild.style.width=Math.round(ftbPw*100)+'%'}ftbHud()}
function ftbReset(){for(const M of[...ftbM.values()])ftbDrop(M);ftbTake();ftbG=null;ftbLast=null}
rcL[SOCG]=[];
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickFtb(dt)};const nw=newWorld;newWorld=function(...a){ftbReset();return nw(...a)};const tm=tickMining;tickMining=function(dt){if(ftbHold(dt)){stopMining();attackCool=Math.max(0,attackCool-dt);return}return tm(dt)};const ta=tapAt;tapAt=function(x,y){if(ftb&&!dead&&!ui&&!sneaking()&&ftbAim(screenDir(x,y))){ftbShoot(.4,.13);return}return ta(x,y)}});
