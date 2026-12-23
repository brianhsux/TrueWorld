'use strict';
/* 水車、風力機和電動石磨。
   水車：九宮格大小的輪子，水從一側沖下來（左右兩側的水差兩格以上）就會轉；一直泡在水裡不會轉。
   風力機：前面和頭頂要空曠，越高風越大，下雨更大；電會沿著下面的柱子（柵欄、原木、圍牆）傳到底。
   兩種都能穿過背後那一面牆供電。meta：0–1 正面方向，16 正在發電。
   石磨：通電就磨，材料放在 chests 的同一個位置，成品送進旁邊的箱子 */
rcL[WWHEEL]=[];rcL[WMILL]=[];rcL[MILLB]=[];
const pwgOn=new Set(),pwgM=new Map(),pwgIs=b=>b===WWHEEL||b===WMILL,pwgAx=m=>{const f=KYF[m&3];return{f,r:[f[1],-f[0]]}};let pwgT=0,pwgS=0;
/* 水車的力矩：正負是轉的方向；擋住的話回傳是哪一種方塊 */
function pwgWater(x,y,z,m){const{r}=pwgAx(m);let L=0,R=0,n=0;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){if(!u&&!v)continue;const b=getBlock(x+r[0]*u,y+v,z+r[1]*u);if(b===WATER){n++;if(u<0)L++;else if(u>0)R++}else if(SOLID[b])return{w:0,b}}return{w:Math.abs(L-R)>=2?clamp((L-R)/3,-1,1):0,n}}
/* 風力 0–1.3；前面五格寬、頭頂十格內有東西擋住就沒有風 */
function pwgWind(x,y,z,m){if(inNether(x))return{w:0,no:1};const{f,r}=pwgAx(m);for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){if(Math.abs(u)+Math.abs(v)===4)continue;const b=getBlock(x+f[0]+r[0]*u,y+v,z+f[1]+r[1]*u);if(SOLID[b])return{w:0,b}}for(let k=1;k<=10;k++){const b=getBlock(x,y+k,z);if(SOLID[b])return{w:0,b}}
  return{w:clamp(.2+clamp((y-34)/34,0,.75)+rainAmt*.4+Math.sin(((ST.days||0)+time)*5.1)*.12,0,1.3)}}
const pwgLook=(b,x,y,z,m)=>b===WWHEEL?pwgWater(x,y,z,m):pwgWind(x,y,z,m);
const pwgPole=b=>isLog(b)||!!BL[b]&&['fence','wall','pole'].includes(BL[b].shape);
const pwgBase=(x,y,z)=>{let k=0;while(k<40&&pwgPole(getBlock(x,y-k-1,z)))k++;return y-k};
/* 隔著背後的牆、或在柱子旁邊，有沒有正在發電的 */
function pwgNear(x,y,z){for(const k of pwgOn){const[a,b,c]=k.split(',').map(Number),d=Math.abs(a-x)+Math.abs(c-z);if(d>2||y>b+1)continue;const t=getBlock(a,b,c);if(!pwgIs(t))continue;const f=KYF[(meta.get(k)|0)&3];if(SOLID[getBlock(a-f[0],b,c-f[1])]&&Math.abs(a-f[0]-x)+Math.abs(b-y)+Math.abs(c-f[1]-z)===1)return true;if(t===WMILL&&d<=1){const l=pwgBase(a,b,c);if(l<b&&(d===1?y>=l:y===l-1))return true}}return false}
function pwgFlip(x,y,z,b,on){const k=MK(x,y,z),m=meta.get(k)|0,f=KYF[m&3];on?pwgOn.add(k):pwgOn.delete(k);if(!!(m&16)===on)return;meta.set(k,on?m|16:m&~16);setBlock(x,y,z,b);recompute(x,y,z);recompute(x-f[0],y,z-f[1]);if(b===WMILL)for(let q=pwgBase(x,y,z);q<y;q++)recompute(x,q,z);dirtySave=true;if(on&&Math.hypot(x-P.p.x,z-P.p.z)<24)achieve('pwg')}
function pwgBroken(k,h){const f=KYF[(meta.get(k)|0)&3],x=h.x,y=h.y,z=h.z,l=h.b===WMILL?pwgBase(x,y,z):y;if(!pwgOn.delete(k))return;setTimeout(()=>batch(()=>{recompute(x-f[0],y,z-f[1]);for(let q=l;q<y;q++)recompute(x,q,z)}),0)}
function pwgScan(){batch(()=>{for(const b of[WWHEEL,WMILL])for(const[x,y,z]of rcL[b]){if(getBlock(x,y,z)!==b)continue;const k=MK(x,y,z),m=meta.get(k)|0,q=pwgLook(b,x,y,z,m),was=!!(m&16);const o=pwgM.get(k);if(o)o.w=q.w;if(copGuest()){was?pwgOn.add(k):pwgOn.delete(k);continue}pwgFlip(x,y,z,b,b===WWHEEL?q.w!==0:q.w>(was?.42:.5))}})}
/* ---- 會轉的輪子 ---- */
const pwgWood=new THREE.MeshLambertMaterial({vertexColors:true});let pwgG=null,pwgG2=null,pwgG3=null;
function pwgGeo(L){const P0=[],N0=[],C0=[],I0=[],c=new THREE.Color();for(const[w,h,d,x,y,z,a,col]of L){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);g.rotateZ(a);const n=P0.length/3,p=g.attributes.position,q=g.attributes.normal;c.setHex(col);for(let i=0;i<p.count;i++){P0.push(p.getX(i),p.getY(i),p.getZ(i));N0.push(q.getX(i),q.getY(i),q.getZ(i));C0.push(c.r,c.g,c.b)}for(const i of g.index.array)I0.push(n+i);g.dispose()}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N0,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));G.setIndex(I0);return G}
function pwgMake(b){if(!pwgG){const A=[],B=[[.34,.34,.5,0,0,0,0,0x4a3422]];for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const z of[-.36,.36]){A.push([.13,1.24,.1,0,.7,z,a,0x7a5632],[1.1,.15,.1,0,1.2,z,a+Math.PI/8,i%2?0x8a6238:0x7e5a34])}A.push([.12,.5,.8,0,1.18,0,a,0x9a7244])}A.push([.4,.4,.9,0,0,0,0,0x4a3422]);for(let i=0;i<4;i++){const a=i*Math.PI/2;B.push([.12,2.4,.1,0,1.2,0,a,0x6a4a2a],[.66,1.75,.05,.36,1.45,.03,a,i%2?0xf4ecd8:0xd8564a])}pwgG=pwgGeo(A);pwgG2=pwgGeo(B);pwgG3=new THREE.CylinderGeometry(.36,.36,.2,10)}
  const M=new THREE.Mesh(b===WWHEEL?pwgG:pwgG2,pwgWood);if(b===MILLB){M.geometry=pwgG3;M.material=pwgStone;const h=new THREE.Mesh(pwgBar,pwgWoodM);h.position.set(.24,.18,0);M.add(h)}scene.add(M);return M}
const pwgStone=new THREE.MeshLambertMaterial({color:0xa4a8ae,flatShading:true}),pwgWoodM=new THREE.MeshLambertMaterial({color:0x7a5632}),pwgBar=new THREE.BoxGeometry(.09,.2,.09);
function pwgModels(){const S=new Set();for(const b of[WWHEEL,WMILL,MILLB])for(const[x,y,z]of rcL[b]){if(S.size>=40||getBlock(x,y,z)!==b||Math.hypot(x-P.p.x,z-P.p.z)>(b===MILLB?20:70))continue;const k=MK(x,y,z),m=meta.get(k)|0;S.add(k);let o=pwgM.get(k);if(o&&(o.b!==b||o.m!==(m&3))){scene.remove(o.g);pwgM.delete(k);o=null}if(!o){const g=pwgMake(b),f=KYF[m&3];if(b===MILLB)g.position.set(x+.5,y+.72,z+.5);else if(b===WWHEEL)g.position.set(x+.5,y+.5,z+.5);else g.position.set(x+.5+f[0]*.62,y+.5,z+.5+f[1]*.62);if(b!==MILLB)g.rotation.y=Math.atan2(f[0],f[1]);pwgM.set(k,{g,b,m:m&3,w:b===MILLB?0:pwgLook(b,x,y,z,m).w,s:0,p:[x,y,z]})}}for(const[k,o]of pwgM)if(!S.has(k)){scene.remove(o.g);pwgM.delete(k)}}
const pwgParts=(m,b)=>b==='wheel'?kyRot([[.4,0,.02,.6,.5,.14,9],[.42,.42,.02,.58,.58,.98,362]],m&3):kyRot([[.36,0,.36,.64,.34,.64,9],[.3,.3,.08,.7,.7,.92,9],[.38,.38,.92,.62,.62,1,362]],m&3);
const pwgMill=()=>[[.06,0,.06,.94,.36,.94,9],[.12,.36,.12,.88,.6,.88,362]];
/* ---- 石磨 ---- */
let pwgMap=null,milT=0;const milHot=new Map();
function milOf(id){if(!pwgMap){pwgMap={[WHEATI]:[FLOUR,2],[BONE]:[BONEMEAL,6],[CANE]:[SUGAR,3],[COBBLE]:[SAND,1]};for(const b of[FLOWER_R,FLOWER_Y,FLOWER_B,...WFLN.map((_,i)=>WFL+i)]){const r=RECIPES.find(r=>r.out>=DYE&&r.out<DYE+5&&[...needOf(r)].length===1&&[...needOf(r)][0][0]===b);if(r)pwgMap[b]=[r.out,r.n*2]}}return pwgMap[id]||null}
const milCount=k=>{const c=chests.get(k);return c?c.s.reduce((a,s)=>a+(s?s.n:0),0):0},milTakes=(k,s)=>!!s&&!!milOf(s.id)&&milCount(k)<192;
const milPow=(x,y,z)=>powered(x,y,z);
/* 磨一個 */
function milDo(x,y,z){const c=chests.get(MK(x,y,z)),i=c?c.s.findIndex(s=>s&&milOf(s.id)):-1;if(i<0)return false;const s=c.s[i],[id,n]=milOf(s.id),ck=chestNear(x,y,z),o=ck&&getChest(ck);if(o){const mx=maxStack(id);if(o.s.reduce((a,q)=>a+(!q?mx:q.id===id&&q.d==null&&!q.e?Math.max(0,mx-q.n):0),0)<n)return false}
  s.n--;if(s.n<=0)c.s[i]=null;if(o)putInto(o,id,n);else spawnItem(id,n,x+.5,y+1.1,z+.5,(Math.random()-.5)*2,2,(Math.random()-.5)*2);if(curChest&&(curChest===c||curChest===o))renderInv();ST.mil=(ST.mil||0)+1;dirtySave=true;achieve('mill');if(ST.mil>=200)achieve('mill200');return true}
function milUse(h){const k=MK(h.x,h.y,h.z),s=inv[slot];if(s&&milOf(s.id)&&!copGuest()){const l=putInto(getChest(k),s.id,s.n);if(l<s.n){s.n=l;if(l<=0)inv[slot]=null;drawBar();dirtySave=true;snd('place');swing();const o=milOf(s.id);toast(milPow(h.x,h.y,h.z)?'放進石磨，會磨成'+iname(o[0]):'放進石磨了，通電才會開始磨');return}}openInv(2,null,k);$('#invtitle').textContent='石磨的材料'}
function pwgUse(h){const m=meta.get(MK(h.x,h.y,h.z))|0,q=pwgLook(h.b,h.x,h.y,h.z,m);snd('click');if(q.b)toast((h.b===WWHEEL?'水車':'風力機')+'被'+BL[q.b].name+'擋住，轉不動');else if(h.b===WWHEEL)toast(q.w?'水車轉得很順，正在發電':q.n?'兩邊的水差不多，轉不動。讓水只從一側沖下來':'還沒有水。讓水從水車的一側沖下來');else toast(q.no?'這裡沒有風':(m&16?'正在發電，':'風不夠大，再蓋高一點。')+'風力 '+Math.round(q.w*100)+'%')}
function tickPwg(dt){dt=Math.min(dt,.1);if(!ready)return;if((pwgT-=dt)<=0){pwgT=.5;pwgScan();if((pwgS=(pwgS+1)%2)===0)pwgModels()}
  if((milT-=dt)<=0){milT=1.2;for(const[x,y,z]of rcL[MILLB]){if(getBlock(x,y,z)!==MILLB)continue;const k=MK(x,y,z);if(!milPow(x,y,z)||!copGuest()&&!milDo(x,y,z))continue;milHot.set(k,1.5);if(Math.hypot(x-P.p.x,y-P.p.y,z-P.p.z)<12){glowBurst(x+.5,y+.9,z+.5,0xf4ead0,3,.6);if(ac)try{noiseHit(.5,320,.035,.6)}catch(e){}}}}
  for(const[k,t]of milHot)t>dt?milHot.set(k,t-dt):milHot.delete(k);
  for(const[k,o]of pwgM){const w=o.b===MILLB?(milHot.has(k)?2.4:0):o.b===WWHEEL?o.w*1.5:-(o.w>.2?o.w*2.6:0);o.s+=(w-o.s)*Math.min(1,dt*1.5);if(o.b===MILLB)o.g.rotation.y+=o.s*dt;else o.g.rotation.z+=o.s*dt;if(o.b===WWHEEL&&Math.abs(o.s)>.4&&Math.random()<dt*7&&Math.hypot(o.p[0]-P.p.x,o.p[2]-P.p.z)<30){const{r}=pwgAx(o.m),u=o.w>0?-1:1;glowBurst(o.p[0]+.5+r[0]*u*1.2,o.p[1]-.4,o.p[2]+.5+r[1]*u*1.2,0xd8f2ff,2,1.4)}}}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickPwg(dt)};const nw=newWorld;newWorld=function(...a){for(const o of pwgM.values())scene.remove(o.g);pwgM.clear();pwgOn.clear();milHot.clear();return nw(...a)}});
