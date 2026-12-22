'use strict';
/* 路標：世界中的光柱＋名稱，小地圖上的彩色點；死亡時自動標記死亡地點 */
const wps=[];const WPC=['#ff5050','#50c8ff','#ffd040','#70e070','#d070ff','#ff9a40'];let wpN=1;
// 場景裡的路標名牌：深色膠囊、路標顏色的外框與圖釘圓點、米白色文字
function wpLabel(t,col){const c=document.createElement('canvas');c.width=256;c.height=48;const x=c.getContext('2d');x.font='bold 22px "PingFang TC","Microsoft JhengHei",sans-serif';
  const w=Math.min(250,x.measureText(t).width+50),l=(256-w)/2,r=18;
  x.beginPath();x.moveTo(l+r,6);x.arcTo(l+w,6,l+w,42,r);x.arcTo(l+w,42,l,42,r);x.arcTo(l,42,l,6,r);x.arcTo(l,6,l+w,6,r);x.closePath();
  x.fillStyle='rgba(24,15,8,.78)';x.fill();x.lineWidth=2.5;x.strokeStyle=col;x.stroke();
  x.beginPath();x.arc(l+19,24,6.5,0,Math.PI*2);x.fillStyle=col;x.fill();x.lineWidth=1.5;x.strokeStyle='rgba(0,0,0,.6)';x.stroke();
  x.fillStyle='#fff3d6';x.textAlign='left';x.textBaseline='middle';x.fillText(t,l+33,25,w-42);
  const tx=new THREE.CanvasTexture(c);return new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}))}
function wpMesh(w){const g=new THREE.Group(),col=new THREE.Color(w.c);
  const beam=new THREE.Mesh(new THREE.BoxGeometry(.25,80,.25),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,depthWrite:false,fog:false}));beam.position.y=40;g.add(beam);
  const sp=wpLabel(w.n,w.c);sp.renderOrder=30;g.add(sp);g.userData.sp=sp;g.position.set(w.x+.5,w.y,w.z+.5);scene.add(g);w.m=g}
function addWaypoint(name,x,y,z,col){const w={n:name,x:Math.floor(x),y:Math.floor(y),z:Math.floor(z),c:col||WPC[(wps.length)%WPC.length]};wps.push(w);wpMesh(w);dirtySave=true;renderWps();return w}
function removeWp(i){const w=wps[i];if(!w)return;scene.remove(w.m);w.m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});wps.splice(i,1);dirtySave=true;renderWps()}
function clearWps(){while(wps.length)removeWp(0)}
function quickWp(){if(dead)return;const w=addWaypoint('路標 '+(wpN++),P.p.x,P.p.y,P.p.z);toast('在這裡插了「'+w.n+'」（選單裡可以改名或刪除）');snd('pop')}
function tickWps(){for(const w of wps){const same=inNether(w.x)===inNether(P.p.x);w.m.visible=same&&ui!=='menu';if(!same)continue;
  const d=Math.hypot(w.x+.5-P.p.x,w.z+.5-P.p.z),sp=w.m.userData.sp,s=clamp(d*.14,1.4,24);sp.scale.set(s*2.6,s*.5,1);sp.position.y=Math.min(P.p.y-w.y+2+d*.03,60)}}
function wpMapDots(){for(const w of wps){if(inNether(w.x)!==inNether(P.p.x))continue;let dx=(w.x-P.p.x)*2,dz=(w.z-P.p.z)*2;const l=Math.hypot(dx,dz);if(l>58){dx*=58/l;dz*=58/l}
  mctx.fillStyle=w.c;mctx.strokeStyle='#000';mctx.lineWidth=1;mctx.beginPath();mctx.arc(64+dx,64+dz,3.5,0,7);mctx.fill();mctx.stroke()}}
function renderWps(){const el=$('#wplist');if(!el)return;if(!wps.length){el.innerHTML='<p class="hint">'+touchText('還沒有路標。遊戲中按 N（手機點小地圖旁的路標鈕）就能在所在位置插一個。')+'</p>';return}
  el.innerHTML=wps.map((w,i)=>`<div class="wp"><i style="background:${w.c}"></i><input data-i="${i}" value="${w.n.replace(/"/g,'&quot;')}" maxlength="16"><small>${w.x}, ${w.y}, ${w.z}${inNether(w.x)?'（異界）':''}　${Math.round(Math.hypot(w.x-P.p.x,w.z-P.p.z))} 格</small><button data-del="${i}">刪除</button></div>`).join('')}
$('#wplist').addEventListener('click',e=>{const b=e.target.closest('[data-del]');for(const o of document.querySelectorAll('#wplist .sure'))if(o!==b){o.classList.remove('sure');o.textContent='刪除'}
  if(!b)return;if(b.classList.contains('sure'))return removeWp(+b.dataset.del);
  // 刪掉就找不回來，所以第一下只問，3 秒內再按一次才刪
  b.classList.add('sure');b.textContent='確定？';setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.textContent='刪除'}},3000)});
$('#wplist').addEventListener('change',e=>{const inp=e.target.closest('input[data-i]');if(!inp)return;const w=wps[+inp.dataset.i];if(!w)return;w.n=inp.value.trim()||w.n;
  const g=w.m,old=g.userData.sp;g.remove(old);old.material.map.dispose();old.material.dispose();const sp=wpLabel(w.n,w.c);sp.renderOrder=30;g.add(sp);g.userData.sp=sp;dirtySave=true});
$('#wpbtn').addEventListener('click',e=>{e.stopPropagation();quickWp()});
