'use strict';
/* 競速挑戰：拿競速旗按使用鍵，就從面前開出一條賽道。步行、騎馬、划船、滑翔各算各的紀錄。
   穿過第一個圈開始計時，之後每次只先排好下兩個圈（遠處的地形可能還沒載入）。成績看平均速度，所以長短不同的賽道可以互相比。
   紀錄在 ST.race：{種類:{b 最快平均速度, m 獎牌 1–3, d 上次完賽是第幾天}} */
const RCK={foot:{n:'步行',c:8,step:22,g:4.7,s:3.7},horse:{n:'騎馬',c:8,step:32,g:6.6,s:5},boat:{n:'划船',c:8,step:26,g:5.4,s:4.4},car:{n:'開車',c:10,step:40,g:7.8,s:5.6},glide:{n:'滑翔',c:8,step:32,g:11,s:8}};
const RCMED=['','銅牌','銀牌','金牌'],RCH=[];let race=null;
const rcWing=()=>canGlide()||armor[1]&&armor[1].id===VWING;
function rcKind(){if(P.riding)return ridingHorse()?'horse':P.riding.bgy?'car':boats.includes(P.riding)&&!P.riding.sub&&!P.riding.drill&&!P.riding.balloon&&!P.riding.sled&&boatWater(P.riding.pos.x,P.riding.pos.y-.1,P.riding.pos.z)?'boat':null;if(P.fly||P.broom||P.water)return null;return rcWing()&&rcDrop()>26?'glide':'foot'}
/* 面前三十格左右的落差 */
function rcDrop(){let m=0;for(const d of[16,30,44]){const x=Math.floor(P.p.x-Math.sin(P.yaw)*d),z=Math.floor(P.p.z-Math.cos(P.yaw)*d);if(loadedAt(x,z))m=Math.max(m,groundAt(x,z))}return P.p.y-m}
/* 這一格能不能放圈，回傳圈底的高度 */
function rcSpot(k,x,z,y0){if(!loadedAt(x,z))return null;if(k==='boat'){const y=Math.floor(y0);for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]])if(getBlock(x+a,y,z+b)!==WATER||getBlock(x+a,y+1,z+b)!==AIR)return null;return y+.9}
  const g=groundAt(x,z);if(k==='glide')return Math.max(y0-RCK.glide.step*.2,g+5);
  const b=getBlock(x,g-1,z);if(!SOLID[b]||b===LEAVES||isLiq(getBlock(x,g,z))||Math.abs(g-y0)>7)return null;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[0,0]])for(let h=1;h<4;h++)if(SOLID[getBlock(x+a,g+h,z+c)])return null;return g}
function rcAdd(r){const K=RCK[r.k],l=r.L[r.L.length-1]||[P.p.x,r.k==='boat'?P.riding.pos.y-.2:P.p.y,P.p.z],first=!r.L.length,step=first?12:K.step;
  for(let i=0;i<40;i++){const a=r.a+(i?(i%2?1:-1)*Math.ceil(i/2)*.11:0),d=step*(1-(i%5)*.07),x=Math.floor(l[0]-Math.sin(a)*d),z=Math.floor(l[2]-Math.cos(a)*d),y=rcSpot(r.k,x,z,first&&r.k==='glide'?l[1]+3:l[1]);if(y===null)continue;r.L.push([x+.5,y,z+.5,a]);r.a=a+r.turn*(r.k==='glide'?.35:1)*(.7+Math.random()*.6);return true}
  if(r.L.length>=4||first)r.n=r.L.length;else r.n=Math.max(2,r.L.length);return false}
function useRaceFlag(){if(race){rcStop('挑戰取消了');return}if(inTower()||inNether(P.p.x)||raid){toast('這裡不能開賽道');return}const k=rcKind();if(!k){toast(P.riding?'這個坐騎不能比賽':'站在地上、騎馬、開車或在船上才能開賽道');return}
  const r={k,L:[],i:0,t:0,d:0,off:0,n:RCK[k].c,a:P.yaw,turn:(Math.random()<.5?-1:1)*Math.PI*2/RCK[k].c};if(!rcAdd(r)||!rcAdd(r)||!rcAdd(r)){toast('前面太擠了，換個開闊的方向');return}
  race=r;swing();snd('levelup');toast(RCK[k].n+'競速！穿過第一個圈開始計時',true);rcDraw()}
function rcStop(m){race=null;for(const h of RCH)h.visible=false;if(m)toast(m)}
function rcDraw(){while(RCH.length<2){const h=new THREE.Mesh(new THREE.TorusGeometry(1,.075,8,28),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true}));h.renderOrder=3;scene.add(h);RCH.push(h)}
  const r=race;RCH.forEach((h,j)=>{const c=r&&r.L[r.i+j];h.visible=!!c&&r.i+j<r.n;if(!h.visible)return;const R=r.k==='glide'?4.6:2.3,last=r.i+j===r.n-1;h.scale.setScalar(R);h.position.set(c[0],c[1]+(r.k==='glide'?0:R*.72),c[2]);h.rotation.y=c[3];h.material.color.setHex(last?0x60ff90:j?0x9fd8ff:0xffd24a);h.material.opacity=j?.45:.95})}
function rcEnd(){const r=race,K=RCK[r.k],v=r.d/Math.max(.1,r.t),m=v>=K.g?3:v>=K.s?2:1,A=ST.race||(ST.race={}),o=A[r.k]||(A[r.k]={b:0,m:0,d:-1}),best=v>o.b;rcStop();
  let em=0;for(let i=o.m+1;i<=m;i++){em+=i*2;if(i===3){const l=addItem(DIAMOND,1);if(l>0)spawnItem(DIAMOND,l,P.p.x,P.p.y+1,P.p.z)}}if(o.d!==(ST.days||0))em++;o.d=ST.days||0;o.m=Math.max(o.m,m);if(best)o.b=+v.toFixed(2);if(em){const l=addItem(EMERALD,em);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z)}
  ST.raceN=(ST.raceN||0)+1;addXP(6+m*4);dirtySave=true;snd('levelup');glowBurst(P.p.x,P.p.y+1.4,P.p.z,[0,0xd08a50,0xd8e0ee,0xffd24a][m],40,3);toast(RCMED[m]+'！'+r.t.toFixed(1)+' 秒，平均每秒 '+v.toFixed(1)+' 格'+(best?'，新紀錄':'，最佳 '+o.b),true);
  achieve('race1');if(m===3)achieve('racegold');if(Object.keys(RCK).every(k=>A[k]&&A[k].m>=3))achieve('raceall')}
function tickRace(dt){const r=race;if(!r)return;if(dead){rcStop();return}if(ui==='menu')return;if(r.i>0)r.t+=dt;
  const ok=r.k==='horse'?ridingHorse():r.k==='car'?inBgy():r.k==='boat'?P.riding&&P.riding.boat&&!P.riding.drill&&!P.riding.bgy:r.k==='glide'?!P.riding&&(P.gliding||!P.ground||r.i===0):!P.riding&&!P.fly&&!P.broom&&!P.gliding;r.off=ok?0:r.off+dt;if(r.off>2.5){rcStop(r.k==='glide'?'落地了，挑戰結束':'換了移動方式，挑戰結束');return}
  const c=r.L[r.i],dx=c[0]-P.p.x,dz=c[2]-P.p.z,d=Math.hypot(dx,dz),R=r.k==='glide'?4.6:2.7;if(d>130||r.t>240){rcStop('離賽道太遠，挑戰結束');return}
  if(d<R&&Math.abs(c[1]+(r.k==='glide'?0:1)-P.p.y-.9)<(r.k==='glide'?5.5:4)){r.i++;const n=r.L[r.i];if(r.i<r.n&&n)r.d+=Math.hypot(n[0]-c[0],n[1]-c[1],n[2]-c[2]);glowBurst(c[0],c[1]+1.6,c[2],0xffe08a,16,2.4);if(ac)try{tone(520+r.i*70,700+r.i*70,.14,'triangle',.07)}catch(e){}buzz(15);
    if(r.i>=r.n||!n){rcEnd();return}if(r.L.length<r.n)rcAdd(r);rcDraw()}
  if(RCH[0])RCH[0].material.opacity=.75+Math.sin(performance.now()/160)*.2}
/* 比賽時，方向提示改成指向下一個圈；由 explorer.js 的 tickCompass 呼叫 */
function raceCompass(){const r=race;if(!r)return false;const el=$('#compass');if(ui!==null){el.hidden=true;return true}el.hidden=false;const c=r.L[r.i],dx=c[0]-P.p.x,dz=c[2]-P.p.z;
  el.innerHTML=`<i style="transform:rotate(${((Math.atan2(dx,-dz)+P.yaw)*180/Math.PI-90).toFixed(0)}deg)">➤</i> ${r.i?r.i+'/'+r.n+'・'+r.t.toFixed(1)+' 秒':'起點'}・${Math.round(Math.hypot(dx,dz))} 格`;return true}
