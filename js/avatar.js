'use strict';
/* 第三人稱視角與角色外觀。遊戲裡所有的準心、攻擊、挖掘都照舊用眼睛的位置計算，
   只有在真正畫圖的那一刻才把鏡頭移到背後或正面，畫完就移回去，所以不影響玩法。camV：0 第一人稱、1 背後、2 正面 */
const LKC={s:['膚色',['#f6d3b3','#e0a87c','#d8a37a','#a86f48','#7a4a2c','#8fc98a']],h:['頭髮',['#2a1c14','#5a3820','#a8662c','#e0b850','#c8ccd4','#c04a5a','#5a7ae0']],t:['上衣',['#3f8f8a','#c0453c','#4a68c8','#e0a030','#5a9a48','#8a58b8','#e8e4da','#3a3c46']],p:['褲子',['#3c4a78','#5a4632','#4a4c54','#7a3a3a','#3a6a4a','#c8b890']]};
let camV=(()=>{const v=+localStorage.getItem('camv');return v===1||v===2?v:0})(),look=(()=>{const d={s:2,h:1,t:0,p:0};try{const o=JSON.parse(localStorage.getItem('look')||'{}');for(const k in d)if(LKC[k][1][o[k]])d[k]=o[k]}catch(e){}return d})();
let av=null,avPh=0,avX=0,avZ=0,avY=0;const avQ=new THREE.Quaternion(),avP=new THREE.Vector3(),avD=new THREE.Vector3(),avE=new THREE.Vector3(),avT=new THREE.Vector3();
const lkCol=k=>LKC[k][1][look[k]],camOn=()=>camV>0&&started&&!dead&&!inSub()&&!spying()&&!ecoOn()&&ui!=='menu';
const lkFace=x=>{px8(x,lkCol('s'),[[0,0,8,8]]);px8(x,lkCol('h'),[[0,0,8,2],[0,2],[7,2]]);px8(x,'#fff',[[1,3],[6,3]]);px8(x,'#2a3a5a',[[2,3],[5,3]]);px8(x,'rgba(0,0,0,.18)',[[3,4,2,1]]);px8(x,'#8a4a3c',[[3,6,2,1]])};
function avBuild(){if(av)scene.remove(av.root);const root=new THREE.Group(),body=new THREE.Group(),mats=[],M=c=>{const m=mat(c);mats.push(m);return m},sk=M(lkCol('s')),hr=M(lkCol('h')),sh=M(lkCol('t')),pt=M(lkCol('p')),bt=M(0x4a3626);root.add(body);
  const piv=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);body.add(g);return g};curMats=mats;const A=[[],[],[],[]],am=[0,1,2,3].map(()=>M(0xffffff)),arm=(k,w,h,d,x,y,z,p)=>{const m=boxM(w,h,d,am[k],x,y,z,p);m.visible=false;A[k].push(m)};
  boxM(.5,.7,.26,sh,0,1.08,0,body);boxM(.51,.07,.27,bt,0,.76,0,body);arm(1,.56,.62,.32,0,1.13,0,body);
  const legs=[],arms=[];for(const s of[-1,1]){const l=piv(s*.13,.74);boxM(.23,.6,.24,pt,0,-.3,0,l);boxM(.24,.15,.27,bt,0,-.66,.01,l);arm(2,.27,.46,.28,0,-.24,0,l);arm(3,.28,.24,.31,0,-.62,.01,l);legs.push(l);
    const a=piv(s*.35,1.38);boxM(.19,.34,.22,sh,0,-.13,0,a);boxM(.17,.36,.2,sk,0,-.47,0,a);arm(1,.25,.26,.28,0,-.06,0,a);arms.push(a)}
  const head=piv(0,1.43),fd={face:faceTex(lkFace)};headM(.44,.44,.42,fd,sk,0,.23,0,head);boxM(.47,.13,.45,hr,0,.42,-.01,head);boxM(.47,.34,.12,hr,0,.27,-.18,head);arm(0,.52,.28,.5,0,.39,0,head);
  const hold=new THREE.Group();hold.position.set(0,-.62,.1);arms[0].add(hold);const wing=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.08,1.36,-.17);body.add(g);const m=boxM(.95,.55,.04,M(0xd8c8a0),s*.48,-.2,0,g);m.userData.m=m.material;return g});scene.add(root);
  av={root,body,mats,legs,arms,head,A,am,hold,hid:-1,obj:null,wing}}
/* 右手的東西：方塊用小方塊，其他用圖示 */
function avHold(){const s=inv[slot],id=s?s.id:0;if(id===av.hid)return;av.hid=id;if(av.obj){av.hold.remove(av.obj);if(av.obj.userData.own)av.obj.geometry.dispose();av.obj.material.dispose()}av.obj=null;if(!id)return;
  let o;if(isBlock(id)&&!isPlant(id)){o=new THREE.Mesh(blockGeo(id),new THREE.MeshBasicMaterial({map:tex,alphaTest:.5}));o.scale.setScalar(1.1);o.rotation.y=.6}
  else{o=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:isBlock(id)?tileTex(FACES[id][0]):itemTex(id),alphaTest:.5,side:THREE.DoubleSide}));o.userData.own=1;o.rotation.set(0,-Math.PI/2-.9,0);o.position.set(-.18,.2,.14)}av.obj=o;av.hold.add(o)}
function avPose(dt){if(!av)avBuild();avHold();const B=av.body,sp=Math.hypot(P.p.x-avX,P.p.z-avZ)/Math.max(dt,.001);avX=P.p.x;avZ=P.p.z;const hr=ridingHorse()||P.drg,ride=!!P.riding||P.drg||!!wsl,gl=P.gliding,sw=P.water&&!P.ground&&!ride,flat=gl||sw,mv=clamp(sp/4.4,0,1.5);avPh+=dt*(sw?6:9)*Math.min(1.5,mv+(sw?.3:0));
  const want=P.yaw+Math.PI,df=((want-avY+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;avY+=df*Math.min(1,dt*14);av.root.rotation.y=avY;const seat=P.drg?drgOff-.25:ride?(hr?-.4:-.36):0;av.root.position.set(P.p.x,P.p.y+seat,P.p.z);
  const S=Math.sin(avPh)*.75*Math.min(1,mv),lie=flat?Math.PI/2-(gl?P.pitch:P.pitch*.5)-.12:0;B.rotation.x+=(lie-B.rotation.x)*Math.min(1,dt*9);B.position.y=flat?.55:0;B.position.z=flat?-.6:0;
  if(ride){const lz=hr?.62:.2,lx=hr?-.75:-1.4;av.legs[0].rotation.set(lx,0,-lz);av.legs[1].rotation.set(lx,0,lz);av.arms[0].rotation.set(-.7,0,0);av.arms[1].rotation.set(-.7,0,0)}
  else if(gl){av.legs.forEach((l,i)=>l.rotation.set(.05,0,(i?1:-1)*.06));av.arms.forEach((a,i)=>a.rotation.set(0,0,(i?1:-1)*1.25))}
  else{av.legs[0].rotation.set(S,0,0);av.legs[1].rotation.set(-S,0,0);av.arms[0].rotation.set((sw?-1.6:0)-S*.8-(av.obj?.35:0),0,-.05);av.arms[1].rotation.set((sw?-1.6:0)+S*.8,0,.05)}
  if(blocking())av.arms[0].rotation.set(-1.2,.5,0);else if(swingT>0)av.arms[0].rotation.x=-.4-Math.sin((1-swingT/.28)*Math.PI)*1.5;av.head.rotation.x=flat?-lie*.6:-P.pitch*.7;
  for(let k=0;k<4;k++){const a=armor[k],it=a&&IT[a.id],wg=a&&(a.id===GLIDER||a.id===VWING),on=!!it&&!wg;for(const m of av.A[k])m.visible=on;if(on){const c=it.col||[190,190,200];av.am[k].color.setRGB(c[0]/255,c[1]/255,c[2]/255)}}
  const w=armor[1],wo=w&&(w.id===GLIDER||w.id===VWING);av.wing.forEach((g,i)=>{g.visible=!!wo;const s=i?1:-1;g.rotation.set(0,gl?0:-s*1.25,gl?s*.08:-s*.5);if(wo)g.children[0].material.color.setHex(w.id===VWING?0xb9a4ff:0xd8c8a0)});
  const red=P.hurtT>0,br=Math.max(.35,nightDay()+(1-nightDay())*daylight);for(const m of av.mats)m.emissive.setRGB(red?.55:0,0,0);if(av.obj)av.obj.material.color.setScalar(br)}
/* 把鏡頭移開，執行 fn，再移回來。被牆擋住就靠近一點，太近就維持第一人稱 */
function withCam(fn){if(!camOn())return fn(false);const c=camera,tall=c.aspect<1,R=(P.drg?6.4:P.riding?4.6:3.7)*(tall?1.3:1),up=camV===2?.1:tall?.34:.16; // 直拿手機畫面窄，角色會擋住前面，拉遠也拉高
  avP.copy(c.position);avQ.copy(c.quaternion);c.getWorldDirection(avD);const f=camV===2?1:-1;avE.set(P.p.x,P.p.y+1.62,P.p.z);let d=0;
  for(let t=.15;t<=R;t+=.15){avT.copy(avE).addScaledVector(avD,f*t);avT.y+=t*up;if(SOLID[getBlock(Math.floor(avT.x),Math.floor(avT.y),Math.floor(avT.z))]||SOLID[getBlock(Math.floor(avT.x),Math.floor(avT.y-.2),Math.floor(avT.z))])break;d=t}
  d-=.2;if(d<.9)return fn(false);c.position.copy(avE).addScaledVector(avD,f*d);c.position.y+=d*up;
  // 背後視角對準原本準心看著的地方，準心才不會偏掉
  if(camV===2)c.lookAt(avE.x,avE.y-.25,avE.z);else{const h=ray(9),t=h?h.t:12;avT.copy(avP).addScaledVector(avD,Math.max(1.5,t));c.lookAt(avT)}
  c.updateMatrixWorld();try{return fn(true)}finally{c.position.copy(avP);c.quaternion.copy(avQ);c.updateMatrixWorld()}}
let avL=0;
{const rf=renderFrame;renderFrame=function(){const now=performance.now(),dt=Math.min(.1,(now-avL)/1000);avL=now;const hv=hand.visible;withCam(on=>{document.body.classList.toggle('camfront',on&&camV===2);if(on){avPose(dt);av.root.visible=true;hand.visible=false}else if(av)av.root.visible=false;rf()});hand.visible=hv}}
// 傷害數字和血條是用鏡頭換算位置的，要用同一個鏡頭
{const a=tickDmgNum,b=tickMobBars;tickDmgNum=function(dt){withCam(()=>a(dt))};tickMobBars=function(dt){withCam(()=>b(dt))}}
function setCam(v,q){camV=v;localStorage.setItem('camv',v);$('#camv').value=v;if(!q)toast(['第一人稱','背後視角','正面視角'][v]);if(v)achieve('camera3')}
addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&started&&ui===null&&!dead)setCam((camV+1)%3)});
/* 角色外觀面板 */
function drawLook(){const c=$('#lkpic'),x=c.getContext('2d'),R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};x.clearRect(0,0,16,32);R(lkCol('t'),4,8,8,11);R(lkCol('t'),1,8,3,6);R(lkCol('t'),12,8,3,6);R(lkCol('s'),1,14,3,6);R(lkCol('s'),12,14,3,6);R(lkCol('p'),4,20,4,10);R(lkCol('p'),8,20,4,10);R('#4a3626',4,19,8,1);R('#4a3626',4,29,8,3);R('rgba(0,0,0,.25)',8,20,.5,12);x.save();x.translate(4,0);lkFace(x);x.restore()}
function renderLook(){drawLook();$('#lklist').innerHTML=Object.entries(LKC).map(([k,[n,L]])=>`<div class="lkrow"><b>${n}</b><div>${L.map((c,i)=>`<button type="button" data-lk="${k}${i}" aria-label="${n} ${i+1}" aria-pressed="${look[k]===i}" style="--c:${c}"></button>`).join('')}</div></div>`).join('')}
{const box=document.createElement('div');box.id='lookbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>角色外觀</h2><button id="lookclose" type="button" aria-label="關閉">✕</button></div><div class="lkwrap"><canvas id="lkpic" width="16" height="32"></canvas><div id="lklist"></div></div></div>';$('#letterbox').after(box);$('#lookclose').addEventListener('click',()=>setUI(started?null:'menu',true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(started?null:'menu');return}const b=e.target.closest('[data-lk]');if(!b)return;const k=b.dataset.lk[0];look[k]=+b.dataset.lk.slice(1);localStorage.setItem('look',JSON.stringify(look));SKIN.set(lkCol('s'));if(av)avBuild();snd('click');renderLook()});
  SKIN.set(lkCol('s'));const set=document.querySelector('.set'),a=document.createElement('label'),b=document.createElement('label');a.innerHTML='視角<select id="camv"><option value="0">第一人稱</option><option value="1">背後</option><option value="2">正面</option></select>';b.className='lkset';b.innerHTML='<span>角色外觀</span><button type="button" id="lookopen" class="btn2">更換</button>';set.append(a,b);
  $('#camv').value=camV;$('#camv').addEventListener('change',()=>setCam(+$('#camv').value,true));$('#lookopen').addEventListener('click',()=>setUI('look'));
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='look')renderLook();return su(u,...r)}})}
