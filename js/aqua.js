'use strict';
/* 水族箱：左右相連、面向同一條軸線的會合成一個大水槽（最多六格），魚可以游來游去。
   資料放在每一格的 text：「魚,魚,魚|底砂|關燈|最後餵的那天」，沒改過的部分省略，所以以前只有一條魚的存檔照樣能讀。
   餵過飼料之後，隔天同一個水槽裡有兩條同種的魚就可能生一條小的 */
const AQUN=4,AQUMAX=6,AQUSAND=[['白沙',0xe0cc98],['黑石',0x3c3f4a],['珊瑚',0xf09a8a]];
const aquIs=d=>d.type==='furn'&&(d.seed|0)===6;
const aquGet=d=>{const q=String(d.text||'').split('|');return{f:q[0].split(',').map(Number).filter(i=>FISHY.has(i)).slice(0,AQUN),s:Math.min(2,Math.max(0,q[1]|0)),off:q[2]==='1',fed:q[3]?+q[3]:-9}};
const aquPut=(d,a)=>{d.text=[a.f.join(','),a.s||'',a.off?1:'',a.fed>-9?a.fed:''].join('|').replace(/\|+$/,'');d.fish=a.f.length>0;dirtySave=true};
/* 一個水槽有哪幾格，由左到右；軸線由擺放方向決定 */
const aquAx=d=>(d.rot&1)?[0,1]:[1,0];
function aquRun(d){const[ax,az]=aquAx(d),at=k=>decor.find(q=>aquIs(q)&&q.x===d.x+ax*k&&q.y===d.y&&q.z===d.z+az*k&&(q.rot&1)===(d.rot&1));let a=0;while(a>-40&&at(a-1))a--;const L=[];for(let k=a;k<a+80;k++){const q=at(k);if(!q)break;L.push(q)}const i=Math.floor(L.indexOf(d)/AQUMAX)*AQUMAX;return L.slice(i,i+AQUMAX)}
/* 立體的魚：身體、背鰭、尾巴，顏色照物品 */
const AQUG=new Map(),aquMat=new THREE.MeshLambertMaterial({vertexColors:true}),aquLit=new THREE.MeshBasicMaterial({vertexColors:true,color:0xd0d4dc}),aquGlass=new THREE.MeshBasicMaterial({color:0x58b4ec,transparent:true,opacity:.34,depthWrite:false});
function aquGeo(id){let g=AQUG.get(id);if(g)return g;const I=IT[id],c1=(I.col||[120,160,190]).map(v=>v/255),c2=I.c2?I.c2.map(v=>v/255):c1.map(v=>v*.72),long=id===F_EEL?1.7:1,fat=id===F_PUFF?1.5:id===F_EEL?.55:1,p=[],n=[],c=[];
  const B=(w,h,d,x,y,z,k)=>{const b=new THREE.BoxGeometry(w,h,d).toNonIndexed(),P0=b.attributes.position.array,N0=b.attributes.normal.array;for(let i=0;i<P0.length;i+=3){p.push(P0[i]+x,P0[i+1]+y,P0[i+2]+z);n.push(N0[i],N0[i+1],N0[i+2]);c.push(...k)}b.dispose()};
  const L=.24*long,H=.12*fat;B(L,H,.07*fat,0,0,0,c1);B(L*.3,H*1.02,.075*fat,I.pat==='line'?0:-L*.12,0,0,c2);B(.05,H*.7,.05*fat,L/2+.02,0,0,c1);B(L*.4,.04,.02,-.01,H/2+.015,0,c2);B(.06,.05,.02,-L/2-.02,0,0,c1);B(.05,H*1.05,.02,-L/2-.06,0,0,c2);for(const s of[-1,1])B(.02,.02,.01,L/2-.01,H*.15,s*.037*fat,[.05,.05,.08]);
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));AQUG.set(id,g);return g}
/* 水槽外殼：相連的那一側不畫柱子 */
function aquMesh(d,B){const a=aquGet(d),R=aquRun(d),i=R.indexOf(d),D=0x7a5230,E=0x4a3422,flip=d.rot===2||d.rot===1?-1:1,W=x=>x*flip,wide=(l,r)=>[1-(l?.01:0)-(r?.01:0),((l?.01:0)-(r?.01:0))/2],lone=!R.length||i<0,lE=lone||i===0,rE=lone||i===R.length-1,[w,o]=wide(lE,rE);d.jn=[lE,rE,a.s,a.off].join();d.fish=a.f.length>0;
  B(w,.34,.6,W(o),0,0,D);{const q=B(w,.5,.56,W(o),.36,0,0x4aa0d8,'glass');if(!a.off)q.material=aquGlass}B(w,.06,.52,W(o),.35,0,a.off?AQUSAND[a.s][1]:new THREE.Color(AQUSAND[a.s][1]).multiplyScalar(.6).getHex(),a.off?'':'glow');B(w,.05,.6,W(o),.86,0,E);if(!a.off)B(w*.9,.015,.12,W(o),.845,0,0xf2fbff,'glow');
  for(const z of[-.28,.28]){if(lE)B(.04,.5,.04,W(-.47),.36,z,E);if(rE)B(.04,.5,.04,W(.47),.36,z,E)}
  const k=(Math.abs(d.x*7+d.z*13))%3;if(k!==1){B(.05,.26,.05,-.32,.4,-.14,0x3f9a4a);B(.05,.18,.05,-.24,.4,-.05,0x54b85a);B(.05,.32,.05,-.38,.4,-.02,0x2f8440)}if(k!==0)B(.16,.1,.14,.3,.4,-.12,0x8a8a90);if(a.s===2){B(.07,.2,.07,.1,.4,-.16,0xe8607a);B(.16,.05,.05,.1,.5,-.16,0xe8607a)}if(k===1){B(.2,.14,.16,-.1,.4,-.12,0xb08a50);B(.1,.08,.17,-.1,.4,-.115,0x2a1c10)}}
/* 每幀：附近的水槽才有魚。aquL：[{k 資料的指紋,R 各格,F:[{m,u 沿水槽的位置,y,w 深淺,v 速度,h 目標}]}] */
let aquL=[],aquT=0;
const aquKill=q=>{for(const f of q.F)scene.remove(f.m)};
function aquScan(){const seen=new Set(),L=[];for(const d of decor){if(!aquIs(d)||seen.has(d)||Math.hypot(d.x-P.p.x,d.z-P.p.z)>36)continue;const R=aquRun(d);if(!R.length)continue;R.forEach(q=>seen.add(q));
    R.forEach((q,i)=>{const a=aquGet(q);if(q.jn!==[i===0,i===R.length-1,a.s,a.off].join())aquDraw(q)});
    const k=R.map(q=>[q.x,q.y,q.z,aquGet(q).f.join('+')].join()).join(';')+R[0].rot%2,o=aquL.find(q=>q.k===k);if(o){o.R=R;L.push(o);continue}
    const F=[];R.forEach((q,i)=>{for(const id of aquGet(q).f){const m=new THREE.Mesh(aquGeo(id),aquMat);scene.add(m);F.push({id,m,u:i+.2+Math.random()*.6,y:.5+Math.random()*.24,w:(Math.random()-.5)*.3,v:.12+Math.random()*.16,h:Math.random()*R.length,ty:.6,tw:0,s:1,yaw:0})}});L.push({k,R,F})}
  for(const q of aquL)if(!L.includes(q))aquKill(q);aquL=L}
function aquDraw(d){scene.remove(d.m);d.m.traverse(o=>{if(o.geometry)o.geometry.dispose()});decorMesh(d)}
function tickAqua(dt){if((aquT-=dt)<=0){aquT=.5;aquScan();if(!copGuest())aquBreed()}
  const t=performance.now()/1000;for(const q of aquL){const o=q.R[0],[ax,az]=aquAx(o),n=q.R.length,lit=!aquGet(o).off;for(const f of q.F){let d=f.h-f.u;if(Math.abs(d)<.08||Math.random()<dt*.08){f.h=.22+Math.random()*(n-.44);f.ty=.5+Math.random()*.27;f.tw=(Math.random()-.5)*.32;d=f.h-f.u}
      f.m.material=lit?aquLit:aquMat;const s=d>0?1:-1;f.s+=(s-f.s)*Math.min(1,dt*4);f.u=clamp(f.u+f.s*f.v*dt*(q.fast>0?2.6:1),.2,n-.2);f.y+=(f.ty-f.y)*dt*.8;f.w+=(f.tw-f.w)*dt*.6;
      f.m.position.set(o.x+(ax?f.u:.5+f.w),o.y+f.y,o.z+(az?f.u:.5+f.w));const want=(s>0?0:Math.PI)+(az?-Math.PI/2:0);let e=((want-f.yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;f.yaw+=e*Math.min(1,dt*5);f.m.rotation.y=f.yaw+Math.sin(t*7*f.v*4+f.u*9)*.13}if(q.fast>0)q.fast-=dt}}
function aquLights(){for(const q of aquL)q.R.forEach((d,i)=>{if(i%2===0&&!aquGet(d).off)dlAdd(d.x+.5,d.y+.9,d.z+.5,0x9adcff,7,.32)})}
/* 隔天有機會生小魚 */
function aquBreed(){const day=ST.days||0;for(const q of aquL){const d=q.R.find(d=>{const a=aquGet(d);return a.fed>-9&&a.fed<day});if(!d)continue;const all=q.R.flatMap(e=>aquGet(e).f),n={};for(const e of q.R){const a=aquGet(e);if(a.fed<day)a.fed=-9;aquPut(e,a)}for(const i of all)n[i]=(n[i]||0)+1;
    const two=Object.keys(n).map(Number).filter(i=>n[i]>1&&Math.random()<(i===F_GOLD?.1:.5)),room=q.R.find(e=>aquGet(e).f.length<AQUN);if(two.length&&room){const i=two[Math.random()*two.length|0],a=aquGet(room);a.f.push(i);aquPut(room,a);toast('水族箱裡多了一條小'+iname(i)+'！',true);achieve('aqubaby')}aquT=0;return}}
/* 放、拿、餵 */
function aquAdd(R,id){const d=R.find(e=>aquGet(e).f.length<AQUN);if(!d)return false;const a=aquGet(d);a.f.push(id);aquPut(d,a);achieve('aquarium');const kinds=new Set(decor.filter(aquIs).flatMap(e=>aquGet(e).f));if(kinds.size>=6)achieve('aqu6');if(R.length>=4&&R.every(e=>aquGet(e).f.length))achieve('aqubig');aquT=0;return true}
function aquTake(R,id){const d=R.find(e=>aquGet(e).f.includes(id));if(!d)return;const a=aquGet(d);a.f.splice(a.f.indexOf(id),1);aquPut(d,a);if(survival()&&addItem(id,1)>0)spawnItem(id,1,d.px,d.py+1,d.pz);aquT=0}
function aquFeed(R){const day=ST.days||0;if(aquGet(R[0]).fed===day)return'今天餵過了';if(survival()&&!countItem(SEEDS))return'要有種子當飼料';if(survival())takeItem(SEEDS,1);for(const e of R){const a=aquGet(e);a.fed=day;aquPut(e,a)}const q=aquL.find(q=>q.R.includes(R[0]));if(q)q.fast=6;for(const e of R)glowBurst(e.x+.5,e.y+.95,e.z+.5,0xf0d080,3,.4);return'大家都來吃了，明天說不定會有小魚'}
let aquCur=null,aquMsg='';
function aquUse(d){const R=aquRun(d),s=inv[slot];if(s&&FISHY.has(s.id)){if(!aquAdd(R,s.id)){toast('這個水族箱滿了，旁邊再接一格');return}if(survival())useSelected(1);refreshHUD();swing();snd('splash');return}
  if(s&&s.id===SEEDS&&R.some(e=>aquGet(e).f.length)){toast(aquFeed(R));refreshHUD();swing();snd('splash');return}aquCur=d;aquMsg='';setUI('aqu')}
const aquCount=L=>{const n=new Map();for(const i of L)n.set(i,(n.get(i)||0)+1);return[...n]};
function renderAqua(){if(!aquCur||!decor.includes(aquCur))return;const R=aquRun(aquCur),A=R.map(aquGet),L=A.flatMap(a=>a.f),have=[...FISHY].filter(i=>countItem(i)),full=L.length>=R.length*AQUN,b=(a,t,dis)=>`<button type="button" data-a="${a}"${dis?' disabled':''}>${t}</button>`;
  $('#aqubody').innerHTML=(aquMsg?`<p role="status">${aquMsg}</p>`:'')+`<div class="mtb">${b('feed','餵飼料',!L.length)}${b('sand','底砂：'+AQUSAND[A[0].s][0])}${b('lamp',A[0].off?'開燈':'關燈')}</div>`
    +`<h3>水裡的魚　${L.length}/${R.length*AQUN}</h3>${L.length?`<div class="aqg">${aquCount(L).map(([i,n])=>vlDish(i,iname(i)+(n>1?' × '+n:''),n>1?'餵了飼料可能生小魚':'再放一條就能繁殖',b('o'+i,'撈起來'))).join('')}</div>`:'<p>還沒有魚。釣到的魚都能放進來；水族箱左右相接，就會變成一個大水槽。</p>'}`
    +(have.length?`<h3>身上的魚</h3><div class="aqg">${have.map(i=>vlDish(i,iname(i),'有 '+countItem(i)+' 條',b('i'+i,'放進去',full))).join('')}</div>`:'')}
function aquAct(a){if(!aquCur||!decor.includes(aquCur))return;const R=aquRun(aquCur),i=+a.slice(1);aquMsg='';if(a==='feed')aquMsg=aquFeed(R);else if(a==='sand'||a==='lamp'){const q=aquGet(R[0]),s=(q.s+1)%3,off=!q.off;for(const e of R){const w=aquGet(e);if(a==='sand')w.s=s;else w.off=off;aquPut(e,w);aquDraw(e)}aquT=0}
  else if(a[0]==='o')aquTake(R,i);else if(a[0]==='i'&&countItem(i)&&aquAdd(R,i)&&survival())takeItem(i,1);refreshHUD()}
{const box=document.createElement('div');box.id='aqubox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>水族箱</h2><button id="aquclose" type="button" aria-label="關閉">✕</button></div><div id="aqubody"></div></div>';$('#letterbox').after(box);$('#aquclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null,true);return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;snd('pop');aquAct(b.dataset.a);const B=$('#aqubody'),y=B.scrollTop;renderAqua();B.scrollTop=y});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='aqu')renderAqua();return su(u,...r)};const tf=tickFurn;tickFurn=function(dt){tf(dt);tickAqua(dt)};const fl=furnLights;furnLights=function(){fl();aquLights()}})}
