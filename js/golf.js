'use strict';
/* 迷你高爾夫：放一個發球台和一個球洞就是一洞。拿球桿對發球台使用會放球，走到球旁邊再使用：第一下開始集力，第二下打出去，抬頭看就會打高。
   球滾多遠看地面：草皮順、沙子慢、冰很滑、黏液方塊會彈。成績記在 ST.glf={b:{球洞座標:最少桿},n:打完幾次,d:上次領獎那天} */
const GLR=.11,GLNEAR=4.2,GLROLL=new Map([[GTURF,1.25],[GRASS,2.4],[ICE,.35],[PICE,.35],[SAND,8],[RSAND,8],[SNOW,5],[SOULS,9],[FARMLAND,7],[WOOL,3.5]]);
let glf=null,glfEl=null,glfKey='',glfPw=null;const glfGeo=new THREE.SphereGeometry(GLR,12,9),glfMat=new THREE.MeshLambertMaterial({color:0xffffff}),glfDots=[];
const glfSt=()=>ST.glf&&typeof ST.glf==='object'?ST.glf:(ST.glf={b:{},n:0,d:0});
const glfPar=d=>clamp(Math.round(d/14)+1,2,6),glfName=(n,p)=>n===1?'一桿進洞':n<=p-2?'老鷹':n===p-1?'小鳥':n===p?'標準桿':'多 '+(n-p)+' 桿';
/* 附近的球洞：離得近、又在面前的優先 */
function glfHole(x,y,z){const R=64;let b=null,bs=1e9;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(const c of chunks.values()){const X=c.cx*CS,Z=c.cz*CS;if(X>x+R||X+CS<x-R||Z>z+R||Z+CS<z-R||c.dirty)continue;const y0=Math.max(1,y-24),y1=Math.min(H-1,y+24);for(let i=y0*CSCS;i<(y1+1)*CSCS;i++){if(c.data[i]!==GHOLE)continue;const q=[X+i%CS,i/CSCS|0,Z+(i/CS|0)%CS],dx=q[0]-x,dz=q[2]-z,d=Math.hypot(dx,dz);if(d<2||d>R)continue;const s=d*(1.6-(dx*fx+dz*fz)/d);if(s<bs){bs=s;b=q}}}return b}
function glfStart(h){const q=glfHole(h.x,h.y,h.z);if(!q){toast('64 格內沒有球洞，先放一個球洞');return}glfEnd();const m=new THREE.Mesh(glfGeo,glfMat);scene.add(m);const p=new THREE.Vector3(h.x+.5,h.y+1.005,h.z+.5),d=Math.hypot(q[0]-h.x,q[2]-h.z);glf={h:q,k:q.join(),tee:[h.x,h.y,h.z],p,v:new THREE.Vector3(),m,rest:true,safe:p.clone(),n:0,par:glfPar(d),d,t:0,done:0};snd('pop');swing();toast('標準 '+glf.par+' 桿，離洞 '+Math.round(d)+' 格')}
function glfEnd(){if(glf)scene.remove(glf.m);glf=null;glfPw=null}
/* 拿球桿按使用 */
function glfUse(h){if(h&&h.b===GTEE){glfStart(h);return true}const G=glf;if(!G||G.done){toast('對著發球台使用，就會放一顆球');return true}if(!G.rest)return true;if(P.p.distanceTo(G.p)>GLNEAR){glfPw=null;toast('走到球旁邊再打');return true}
  if(!glfPw){glfPw={t:0,rel:false};snd('pop');return true}if(!glfPw.rel)return true;glfHit(glfPow());return true}
const glfPow=()=>glfPw?.5-.5*Math.cos(glfPw.t*3.4):0;
function glfHit(pw){const G=glf,s=2.2+pw*19,up=clamp(P.pitch,0,1.1),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);G.safe.copy(G.p);G.v.set(fx*s*Math.cos(up),up>.08?s*Math.sin(up):0,fz*s*Math.cos(up));G.rest=false;G.t=0;G.n++;glfPw=null;swing();if(ac)try{tone(900,420,.09,'triangle',.12+pw*.1);noiseHit(.04,3500,.15,3)}catch(e){}buzz(12)}
function glfPenalty(t){const G=glf;G.n++;G.p.copy(G.safe);G.v.set(0,0,0);G.rest=true;toast(t+'，加一桿')}
function glfStep(dt){const G=glf,p=G.p,v=G.v;G.t+=dt;const steps=Math.max(1,Math.ceil(v.length()*dt/.12)),q=dt/steps;
  for(let i=0;i<steps;i++){v.y-=22*q;let g=false;if(collideMove(p,GLR,GLR*2,0,v.x*q,()=>{})){v.x*=-.62;glfTick(Math.abs(v.x))}if(collideMove(p,GLR,GLR*2,2,v.z*q,()=>{})){v.z*=-.62;glfTick(Math.abs(v.z))}
    const vy=v.y;if(collideMove(p,GLR,GLR*2,1,v.y*q,()=>{g=true})){const b=getBlock(Math.floor(p.x),Math.floor(p.y-.05),Math.floor(p.z)),e=b===SLIMEBLK?.92:.42;v.y=vy<0&&-vy*e>1.1?-vy*e:0;if(vy<-3)glfTick(-vy)}
    const bx=Math.floor(p.x),by=Math.floor(p.y-.05),bz=Math.floor(p.z),b=getBlock(bx,by,bz),in0=getBlock(bx,Math.floor(p.y+GLR),bz);
    if(in0===WATER||in0===LAVA||p.y<1){burst(p.x-.5,p.y,p.z-.5,WATER,8,1);snd('splash');glfPenalty(in0===LAVA?'掉進岩漿':'掉進水裡');return}
    if(g){if(b===BELT){const w=(meta.get(MK(bx,by,bz))|0)&3;v.x+=(GDIR[w][0]*3-v.x)*Math.min(1,q*4);v.z+=(GDIR[w][1]*3-v.z)*Math.min(1,q*4)}
      const s=Math.hypot(v.x,v.z),f=(GLROLL.get(b)||2)*q;if(s<=f||s<.06&&b!==BELT){v.x=v.z=0}else{const k=(s-f)/s*(1-.4*q);v.x*=k;v.z*=k}
      // 太快會從洞口飛過去
      if(b===GHOLE&&Math.hypot(p.x-bx-.5,p.z-bz-.5)<.3&&s<7.5&&bx===G.h[0]&&by===G.h[1]&&bz===G.h[2]){glfIn();return}
      if(!v.x&&!v.z&&!v.y&&b!==BELT){G.rest=true;G.t=0;return}}}
  if(p.distanceTo(P.p)>90||G.t>25)glfPenalty('球不見了')}
function glfTick(s){if(s>1.2&&ac&&glf.p.distanceTo(P.p)<30)try{noiseHit(.04,2200,Math.min(.12,s*.012),3)}catch(e){}}
function glfIn(){const G=glf,S=glfSt(),was=S.b[G.k];G.done=1.4;G.v.set(0,0,0);G.p.set(G.h[0]+.5,G.h[1]+1,G.h[2]+.5);S.n++;if(!was||G.n<was)S.b[G.k]=G.n;const K9=Object.keys(S.b);if(K9.length>80)delete S.b[K9[0]];dirtySave=true;let t=glfName(G.n,G.par)+'！'+(G.n===1?'':G.n+' 桿進洞')+(was&&G.n<was?'，新紀錄':'');
  snd('level');glowBurst(G.p.x,G.p.y+.6,G.p.z,0xffe070,G.n===1?40:18,2);achieve('golf');if(G.n===1&&G.d>=10)achieve('golf1');if(K9.length>=9)achieve('golf9');const day=(ST.days||0)+1;if(survival()&&G.n<=G.par&&G.d>=8&&S.d!==day){S.d=day;const n=G.n===1?3:G.n<G.par?2:1,l=addItem(EMERALD,n);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);t+='，得到綠寶石 ×'+n;refreshHUD()}toast(t,true)}
/* 瞄準的虛線：只在拿著球桿、球停好、人在旁邊時出現 */
function glfAim(on){if(!on){for(const d of glfDots)d.visible=false;return}const G=glf,up=clamp(P.pitch,0,1.1),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),pw=glfPw?glfPow():.35;while(glfDots.length<8){const d=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),new THREE.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.9}));scene.add(d);glfDots.push(d)}
  glfDots.forEach((d,i)=>{const s=(i+1)*(.22+pw*.5);d.visible=true;d.position.set(G.p.x+fx*s*Math.cos(up),G.p.y+GLR+(up>.08?s*Math.sin(up):0),G.p.z+fz*s*Math.cos(up));d.material.opacity=.95-i*.09})}
function glfHud(){const G=glf,held=inv[slot]&&inv[slot].id===GCLUB,vis=!!G&&ui===null&&!dead;if(!glfEl){if(!vis)return;glfEl=document.createElement('div');glfEl.id='glfhud';glfEl.innerHTML='<b></b><span></span>';hudCards().prepend(glfEl);const p=document.createElement('div');p.id='glfpw';p.hidden=true;p.innerHTML='<u></u>';document.body.appendChild(p)}
  glfEl.hidden=!vis;const p=$('#glfpw');p.hidden=!vis||!glfPw||!held;if(!p.hidden)p.firstChild.style.width=(glfPow()*100).toFixed(1)+'%';if(!vis)return;const d=Math.round(Math.hypot(G.p.x-G.h[0]-.5,G.p.z-G.h[2]-.5)),b=glfSt().b[G.k],k=G.n+'|'+d+'|'+G.par+'|'+b+'|'+G.rest;if(k===glfKey)return;glfKey=k;glfEl.firstChild.textContent='高爾夫・第 '+(G.n+(G.rest&&!G.done?1:0))+' 桿';glfEl.lastChild.textContent='標準 '+G.par+(b?'・最好 '+b:'')+'・離洞 '+d+' 格'}
function tickGolf(dt){const G=glf;if(G){if(glfPw){glfPw.t+=dt;if(mouseHeld!==2)glfPw.rel=true;if(!inv[slot]||inv[slot].id!==GCLUB||P.p.distanceTo(G.p)>GLNEAR+.6||ui!==null)glfPw=null}
    if(G.done){G.done-=dt;G.m.scale.setScalar(clamp(G.done/1.4,.01,1));if(G.done<=0){glfEnd();glfHud();glfAim(false);return}}
    else if(!loadedAt(Math.floor(G.p.x),Math.floor(G.p.z))||P.p.distanceTo(G.p)>96){glfEnd();toast('離球太遠，這一局結束了')}
    else if(getBlock(...G.h)!==GHOLE){glfEnd();toast('球洞不見了，這一局結束了')}else if(!G.rest)glfStep(Math.min(dt,.05));else if(!boxOf(Math.floor(G.p.x),Math.floor(G.p.y-.05),Math.floor(G.p.z)))G.rest=false;
    if(glf)glf.m.position.set(glf.p.x,glf.p.y+GLR-(glf.done?(1.4-glf.done)*.25:0),glf.p.z)}
  glfAim(!!(glf&&glf.rest&&!glf.done&&ui===null&&inv[slot]&&inv[slot].id===GCLUB&&P.p.distanceTo(glf.p)<=GLNEAR));glfHud()}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickGolf(dt)};const nw=newWorld;newWorld=function(...a){glfEnd();return nw(...a)}});
