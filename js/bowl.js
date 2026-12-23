'use strict';
/* 保齡球：放一台球瓶機，前面會自動擺好十支球瓶。拿保齡球站在 7 格以外使用就會丟出去，出手後轉視角可以讓球轉彎。
   球和球瓶都在機器自己的座標裡算（d 往球道的距離、a 左右），撞擊照重量分配速度，倒下的球瓶會帶倒旁邊的。
   計分照正式規則：十格，全倒加後兩球、補中加後一球。成績在 ST.bwl={b:最高分,n:打完幾局,s:全倒次數,d:上次領獎那天} */
const BWR=.22,BWPR=.12,BWMIN=7,BWMAX=30,bwlM=new Map();let bwl=null,bwlBall=null,bwlEl=null,bwlKey='',bwlScanT=0,bwlJit=.012,bwlGeo=null,bwlMat=null,bwlBG=null,bwlBM=null;
const bwlSt=()=>ST.bwl&&typeof ST.bwl==='object'?ST.bwl:(ST.bwl={b:0,n:0,s:0,d:0});
const bwlParts=m=>kyRot([[.04,0,.04,.96,.92,.93,362],[.02,.92,.02,.98,1,.98,9],[.1,.12,.93,.9,.84,.97,390]],m&3);
/* 十支球瓶，瓶距照真的比例 */
function bwlRack(){const L=[];for(let i=0;i<4;i++)for(let j=0;j<=i;j++)L.push({d:3-i*.537,a:(j-i/2)*.62,vd:0,va:0,up:true,f:0,r:0,gone:false});return L}
/* 一局的計分：fr 各格累計、f 現在第幾格（0–9）、b 這格的第幾球、left 還站著幾支、done */
function bwlCalc(R){const fr=[];let i=0,t=0;for(let f=0;f<9;f++){const a=R[i],b=R[i+1];if(a===undefined)return{fr,t,f,b:0,left:10,done:false};if(a===10){t+=10+(b||0)+(R[i+2]||0);fr.push(t);i++;continue}if(b===undefined)return{fr,t:t+a,f,b:1,left:10-a,done:false};t+=a+b+(a+b===10?R[i+2]||0:0);fr.push(t);i+=2}
  const q=R.slice(i,i+3),x=q[0]===10||q[0]+q[1]===10,n=q.length;t+=q.reduce((a,b)=>a+b,0);const done=n>=(x?3:2);if(done)fr.push(t);return{fr,t,f:9,b:n,done,left:n===0?10:n===1?(q[0]===10?10:10-q[0]):q[0]===10?(q[1]===10?10:10-q[1]):10}}
/* 機器座標：o 往球道的方向、s 右手邊 */
function bwlAxes(m){const[x,z]=GDIR[m&3];return{ox:-x,oz:-z,sx:-z,sz:x}}
function bwlPinMesh(){if(!bwlGeo){const V=[[0,0],[.075,0],[.115,.12],[.12,.2],[.1,.32],[.055,.44],[.05,.5],[.07,.57],[.06,.63],[0,.66]].map(p=>new THREE.Vector2(p[0],p[1]));bwlGeo=new THREE.LatheGeometry(V,10);const p=bwlGeo.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i);y>.4&&y<.54?c.push(.85,.12,.12):c.push(.97,.96,.92)}bwlGeo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));bwlMat=new THREE.MeshLambertMaterial({vertexColors:true})}return new THREE.Mesh(bwlGeo,bwlMat)}
function bwlGet(x,y,z){const k=MK(x,y,z);let M=bwlM.get(k);if(!M){M={k,x,y,z,...bwlAxes(meta.get(k)|0),pins:bwlRack(),ms:[],R:null,st:'',t:0};for(let i=0;i<10;i++){const m=bwlPinMesh();scene.add(m);M.ms.push(m)}bwlM.set(k,M);bwlDraw(M)}return M}
function bwlDrop(M){for(const m of M.ms)scene.remove(m);bwlM.delete(M.k);if(bwl===M)bwl=null}
function bwlDraw(M){M.pins.forEach((q,i)=>{const m=M.ms[i];m.visible=!q.gone;m.position.set(M.x+.5+M.ox*q.d+M.sx*q.a,M.y+.01+q.f*.1,M.z+.5+M.oz*q.d+M.sz*q.a);if(q.f>0){const wx=M.ox*Math.cos(q.r)+M.sx*Math.sin(q.r),wz=M.oz*Math.cos(q.r)+M.sz*Math.sin(q.r);m.quaternion.setFromAxisAngle(new THREE.Vector3(wz,0,-wx),q.f*Math.PI/2)}else m.quaternion.identity()})}
const bwlLocal=(M,x,z)=>({d:(x-M.x-.5)*M.ox+(z-M.z-.5)*M.oz,a:(x-M.x-.5)*M.sx+(z-M.z-.5)*M.sz});
/* 瓶子前面要有平地 */
function bwlClear(M){for(let d=1;d<=4;d++)for(let a=-1;a<=1;a++){const x=M.x+M.ox*d+M.sx*a,z=M.z+M.oz*d+M.sz*a;if(!SOLID[getBlock(x,M.y-1,z)]||boxOf(x,M.y,z))return false}return true}
function bwlStart(M){if(!bwlClear(M)){toast('球瓶機前面要留 3 格寬、4 格長的平地');return false}bwl=M;M.R=[];M.pins=bwlRack();M.st='';bwlDraw(M);snd('pop');toast('保齡球開始！站在 '+BWMIN+' 格以外丟球');return true}
function bwlUse(h){const M=bwlGet(h.x,h.y,h.z);if(bwl===M&&M.R.length&&M.st)return;bwlStart(M);swing()}
/* 找正前方的球道 */
function bwlFind(){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let b=null,bd=1e9,near=false;for(const[x,y,z]of rcL[PINSET]){if(getBlock(x,y,z)!==PINSET||Math.abs(P.p.y-y)>2.5)continue;const A=bwlAxes(meta.get(MK(x,y,z))|0),q=bwlLocal({x,z,...A},P.p.x,P.p.z);if(q.d<.5||q.d>BWMAX||Math.abs(q.a)>4||fx*A.ox+fz*A.oz>-.6)continue;if(q.d<BWMIN){near=true;continue}if(q.d<bd){bd=q.d;b=[x,y,z]}}return b||(near?'near':null)}
function bwlThrow(){if(bwlBall)return true;rcScanNow();const w=bwlFind();if(w==='near'){toast('太近了，退到 '+BWMIN+' 格以外再丟');return true}let M=null;if(w){M=bwlGet(...w);if(M.st)return true;if(bwl!==M||!M.R||bwlCalc(M.R).done)if(!bwlStart(M))return true}
  const j=(Math.random()-.5)*2*bwlJit,yw=P.yaw+j,fx=-Math.sin(yw),fz=-Math.cos(yw);if(!bwlBG){bwlBG=new THREE.SphereGeometry(BWR,14,11);bwlBM=new THREE.MeshLambertMaterial({map:tileTex(391)})}
  const m=new THREE.Mesh(bwlBG,bwlBM);scene.add(m);bwlBall={m,M,p:new THREE.Vector3(P.p.x+fx*.55,P.p.y+.35,P.p.z+fz*.55),v:new THREE.Vector3(fx*11.5,0,fz*11.5),yaw:P.yaw,t:0,q:0};if(M)M.st='roll';swing();buzz(12);if(ac)try{noiseHit(.12,260,.3,1)}catch(e){}return true}
function bwlHitSnd(s){if(ac)try{noiseHit(.05,1500,Math.min(.3,.06+s*.04),2.2);tone(620+Math.random()*260,300,.07,'triangle',Math.min(.14,.03+s*.02))}catch(e){}}
function bwlKnock(q){if(!q.up)return;q.up=false;q.r=Math.atan2(q.va,q.vd)}
/* 兩個圓互撞：回傳撞擊速度 */
function bwlBump(A,B,mA,mB,R){const dd=B.d-A.d,da=B.a-A.a,l=Math.hypot(dd,da);if(l>=R||l<1e-6)return 0;const nd=dd/l,na=da/l,v=(A.vd-B.vd)*nd+(A.va-B.va)*na;const o=R-l;if(mA<9){A.d-=nd*o*.5;A.a-=na*o*.5}B.d+=nd*o*.5;B.a+=na*o*.5;if(v<=0)return 0;const J=1.55*v/(1/mA+1/mB);A.vd-=J/mA*nd;A.va-=J/mA*na;B.vd+=J/mB*nd;B.va+=J/mB*na;return v}
/* 球瓶和球：小步走 */
function bwlStep(M,dt,ball){const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;let mv=false;for(let s=0;s<n;s++){
    if(ball){ball.d+=ball.vd*h;ball.a+=ball.va*h;for(const q of M.pins)if(!q.gone&&(q.up||q.f<.7)){const v=bwlBump(ball,q,9.5,1.55,BWR+BWPR);if(v>.3){bwlKnock(q);bwlHitSnd(v)}}}
    for(let i=0;i<10;i++){const q=M.pins[i];if(q.gone)continue;const sp=Math.hypot(q.vd,q.va);if(sp>.02){q.d+=q.vd*h;q.a+=q.va*h;const k=Math.max(0,1-(q.up?6:2.4)*h-(.8*h)/sp);q.vd*=k;q.va*=k;mv=true;if(q.d<.75&&q.vd<0){q.vd*=-.3}if(Math.abs(q.a)>1.4&&q.a*q.va>0){q.va*=-.35}}
      for(let j=i+1;j<10;j++){const p=M.pins[j];if(p.gone||!q.up&&!p.up&&q.f>.8&&p.f>.8)continue;const R=(q.up?BWPR:.19)+(p.up?BWPR:.19),v=bwlBump(q,p,1.55,1.55,R);if(v>.45){bwlKnock(q);bwlKnock(p);if(v>1)bwlHitSnd(v*.4)}}
      if(!q.up&&q.f<1){q.f=Math.min(1,q.f+h*4.2);mv=true}}}return mv}
function bwlCount(M){const c0=bwlCalc(M.R),n=c0.left-M.pins.filter(q=>q.up&&!q.gone).length,f0=c0.f;M.R.push(n);const c=bwlCalc(M.R),S=bwlSt(),strike=c0.left===10&&n===10,spare=!strike&&n===c0.left;let t=strike?'全倒！':spare?'補中！':n?n+' 瓶':'沒打到';
  if(strike){S.s=(S.s||0)+1;achieve('bwls');const L=M.R.slice(-3);if(L.length===3&&L.every(v=>v===10))achieve('bwl3')}if(strike||spare){snd('level');for(let i=0;i<5;i++)glowBurst(M.x+.5+M.ox*2.2,M.y+1+i*.25,M.z+.5+M.oz*2.2,strike?0xffd040:0x70e0ff,6,2)}
  // 換一格就重擺，同一格就把倒的收走
  if(c.left===10||c.done)M.pins=bwlRack();else for(const q of M.pins){if(!q.up)q.gone=true;q.vd=q.va=0}M.st='';dirtySave=true;
  if(c.done){const was=S.b||0;S.n=(S.n||0)+1;S.b=Math.max(was,c.t);achieve('bwl');if(c.t>=150)achieve('bwl150');t+='　打完了，總分 '+c.t+(c.t>was&&was?'，新紀錄':'');const day=(ST.days||0)+1;if(survival()&&c.t>=80&&S.d!==day){S.d=day;const g=c.t>=180?3:c.t>=130?2:1,l=addItem(EMERALD,g);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);t+='，得到綠寶石 ×'+g;refreshHUD()}M.end=8}
  toast(t,strike||c.done);bwlDraw(M);if(copLive)copSend({k:'bw',p:[M.x,M.y,M.z],t:strike?1:spare?2:0,n,s:c.t,d:c.done?1:0,u:M.pins.reduce((a,q,i)=>a|(q.up&&!q.gone?1<<i:0),0)})}
/* 朋友打的那一球：球瓶擺成一樣，說一聲結果 */
function bwlGot(m){if(!copXYZ(m.p)||!copNum(m.n,0,10)||!copNum(m.s,0,300)||!copNum(m.u,0,1023)||getBlock(...m.p)!==PINSET)return;const M=bwlGet(...m.p);if(M.st)return;M.pins=bwlRack();M.pins.forEach((q,i)=>{if(!(m.u>>i&1))q.gone=true});bwlDraw(M);snd('break');toast(copP.n+(m.t===1?'：全倒！':m.t===2?'：補中！':'：'+(m.n|0)+' 瓶')+(m.d?'　總分 '+(m.s|0):''))}
function bwlBallStep(dt){const B=bwlBall,p=B.p,v=B.v;B.t+=dt;
  // 出手後一秒多，轉視角會讓球轉彎
  if(B.t<1.3){const w=clamp(Math.atan2(Math.sin(P.yaw-B.yaw),Math.cos(P.yaw-B.yaw)),-.35,.35),s=Math.hypot(v.x,v.z);if(s>1&&Math.abs(w)>.02){const rx=v.z/s,rz=-v.x/s,k=w*13*dt;v.x+=rx*k;v.z+=rz*k}}
  const st=Math.max(1,Math.ceil(v.length()*dt/.1)),h=dt/st;let L=null;for(let i=0;i<st;i++){v.y-=22*h;const M=B.M;let in0=false;if(M){const q=bwlLocal(M,p.x,p.z);if(q.d<4.2&&q.d>.2&&Math.abs(q.a)<2&&Math.abs(p.y-M.y)<.8){L={d:q.d,a:q.a,vd:v.x*M.ox+v.z*M.oz,va:v.x*M.sx+v.z*M.sz};bwlStep(M,h,L);in0=true;v.x=M.ox*L.vd+M.sx*L.va;v.z=M.oz*L.vd+M.sz*L.va;if(L.d<.85){B.t=99;break}}}
    if(collideMove(p,BWR,BWR*2,0,v.x*h,()=>{}))v.x*=-.3;if(collideMove(p,BWR,BWR*2,2,v.z*h,()=>{}))v.z*=-.3;const vy=v.y;if(collideMove(p,BWR,BWR*2,1,v.y*h,()=>{}))v.y=vy<-3?-vy*.18:0;const s=Math.hypot(v.x,v.z),f=(GLROLL.get(getBlock(Math.floor(p.x),Math.floor(p.y-.05),Math.floor(p.z)))||.9)*.35*h;if(s>f){v.x*=(s-f)/s;v.z*=(s-f)/s}else v.x=v.z=0;const b=getBlock(Math.floor(p.x),Math.floor(p.y+.1),Math.floor(p.z));if(b===WATER||b===LAVA){burst(p.x-.5,p.y,p.z-.5,b,8,1);snd('splash');B.t=99;break}}
  B.q+=v.length()*dt;B.m.position.set(p.x,p.y+BWR,p.z);B.m.rotation.set(-B.q/BWR,Math.atan2(-v.x,-v.z),0,'YXZ');if(B.t>7||Math.hypot(v.x,v.z)<.25&&B.t>.3||p.distanceTo(P.p)>50){scene.remove(B.m);bwlBall=null;if(B.M){B.M.st='settle';B.M.t=0}}}
function bwlHud(){const M=bwl,vis=!!M&&ui===null&&!dead;if(!bwlEl){if(!vis)return;bwlEl=document.createElement('div');bwlEl.id='bwlhud';bwlEl.innerHTML='<b></b><span></span>';hudCards().prepend(bwlEl)}bwlEl.hidden=!vis;if(!vis)return;const c=bwlCalc(M.R),k=M.R.join()+c.done+M.k;if(k===bwlKey)return;bwlKey=k;const last=M.R.slice(-3).map(v=>v===10?'全倒':v).join('・');bwlEl.firstChild.textContent='保齡球'+(bwlSt().b?'・最高 '+bwlSt().b:'');bwlEl.lastChild.textContent=c.done?'總分 '+c.t:'第 '+(c.f+1)+' 格第 '+(c.b+1)+' 球・剩 '+c.left+' 瓶・'+c.t+' 分'}
function tickBowl(dt){dt=Math.min(dt,.05);if((bwlScanT-=dt)<=0){bwlScanT=1;let n=0;for(const[x,y,z]of rcL[PINSET])if(n<4&&getBlock(x,y,z)===PINSET&&Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)<40){n++;bwlGet(x,y,z)}for(const M of[...bwlM.values()]){const far=Math.hypot(M.x-P.p.x,M.y-P.p.y,M.z-P.p.z)>48;if(far||getBlock(M.x,M.y,M.z)!==PINSET){if(bwl===M)toast(far?'離球道太遠，這一局結束了':'球瓶機不見了，這一局結束了');bwlDrop(M)}}}
  if(bwlBall)bwlBallStep(dt);for(const M of bwlM.values()){if(M.st==='settle'){M.t+=dt;if(!bwlStep(M,dt,null)&&M.t>.7||M.t>3.5)bwlCount(M)}if(M.st)bwlDraw(M);if(M.end&&(M.end-=dt)<=0){M.end=0;if(bwl===M&&bwlCalc(M.R).done)bwl=null}}bwlHud()}
function bwlReset(){for(const M of[...bwlM.values()])bwlDrop(M);if(bwlBall)scene.remove(bwlBall.m);bwlBall=null;bwl=null}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickBowl(dt)};const nw=newWorld;newWorld=function(...a){bwlReset();return nw(...a)}});
