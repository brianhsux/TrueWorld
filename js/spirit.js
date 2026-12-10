'use strict';
/* 召喚法杖：召喚一隻「光靈」魔寵，跟在你肩膀旁邊飛，照亮周圍，並自動對 14 格內的敵對生物發射追蹤光彈。光靈會存在 90 秒，最多同時兩隻 */
const spirits=[];
function summonSpirit(lv){lv=lv||0;if(spirits.length>=2){const o=spirits.shift();o.life=0;scene.remove(o.g)}
  const g=new THREE.Group(),col=new THREE.Color().setHSL(.12+Math.random()*.08,1,.7);
  const core=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),new THREE.MeshBasicMaterial({color:0xffffff}));const shell=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.4),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.45}));
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.38,.03,4,12),new THREE.MeshBasicMaterial({color:col}));g.add(core,shell,ring);g.add(new THREE.PointLight(col.getHex(),1,10));
  const side=spirits.length?-1:1;g.position.set(P.p.x+Math.cos(P.yaw)*1.2*side+Math.sin(P.yaw)*.7,P.p.y+2.35,P.p.z-Math.sin(P.yaw)*1.2*side+Math.cos(P.yaw)*.7);scene.add(g);spirits.push({g,shell,ring,col:col.getHex(),life:90+30*lv,lv,shotT:.5,t:Math.random()*6,side});
  glowBurst(g.position.x,g.position.y,g.position.z,col.getHex(),14,1.4);snd('levelup');achieve('spirit');toast('✨ 光靈回應了你的召喚')}
function tickSpirits(dt){for(let i=spirits.length-1;i>=0;i--){const s=spirits[i],p=s.g.position;s.life-=dt;s.t+=dt;
    if(s.life<=0||dead){glowBurst(p.x,p.y,p.z,s.col,12,1);scene.remove(s.g);s.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});spirits.splice(i,1);continue}
    const tg=new THREE.Vector3(P.p.x+Math.cos(P.yaw)*1.2*s.side+Math.sin(P.yaw)*.7+Math.sin(s.t*1.3)*.2,P.p.y+2.35+Math.sin(s.t*2)*.15,P.p.z-Math.sin(P.yaw)*1.2*s.side+Math.cos(P.yaw)*.7);
    p.lerp(tg,Math.min(1,dt*4));s.ring.rotation.x=s.t*2;s.ring.rotation.y=s.t*1.4;s.shell.rotation.y=-s.t;
    if(s.life<5)s.g.visible=Math.floor(s.t*8)%2===0;
    s.shotT-=dt;if(s.shotT>0)continue;let best=null,bd=14;for(const m of mobs)if(!m.dead&&(m.D.hostile||m.angry&&!m.tame)&&!m.owned&&!m.tame){const q=m.p.distanceTo(p);if(q<bd){bd=q;best=m}}
    if(!best){s.shotT=.3;continue}s.shotT=1.2;const S=SPELLS[WSPIRIT];const v=new THREE.Vector3(best.p.x,best.p.y+best.D.h/2,best.p.z).sub(p).normalize().multiplyScalar(S.speed);
    const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),new THREE.MeshBasicMaterial({color:0xffffff})),new THREE.Mesh(new THREE.BoxGeometry(.26,.26,.26),new THREE.MeshBasicMaterial({color:s.col,transparent:true,opacity:.5})));
    g.position.copy(p);scene.add(g);bolts.push({g,kind:WSPIRIT,v,life:2.5,S:Object.assign({},S,{col:s.col,dmg:S.dmg*(1+.5*s.lv)})});snd('click')}}
