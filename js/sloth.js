'use strict';
/* 樹懶：叢林樹冠底下倒掛著慢吞吞的樹懶，整天幾乎不動，偶爾極慢地沿著樹葉底部爬一格、轉頭看你一眼、打個大呵欠 */
const sloths=[];let slothScan=0;
function makeSloth(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(p||g).add(b);return b};
  const fur=M(0x8a7458),dk=M(0x5a4a36),face=M(0xd8c8a8),blk=M(0x1a1410),claw=M(0xe8e0c8);
  const body=new THREE.Group();body.position.y=-.55;g.add(body);B(.42,.34,.7,fur,0,0,0,body);
  const arms=[];for(const[x,z]of[[-.16,.28],[.16,.28],[-.16,-.28],[.16,-.28]]){const p=new THREE.Group();p.position.set(x,.12,z);body.add(p);B(.1,.45,.1,dk,0,.2,0,p);B(.12,.04,.06,claw,0,.43,0,p);arms.push(p)}
  const hd=new THREE.Group();hd.position.set(0,-.05,.42);body.add(hd);B(.3,.26,.24,fur,0,0,0,hd);B(.24,.18,.02,face,0,-.01,.12,hd);for(const s of[-1,1]){B(.09,.05,.02,dk,s*.07,0,.13,hd);B(.03,.03,.02,blk,s*.07,0,.14,hd)}B(.05,.03,.02,blk,0,-.05,.135,hd);
  const mouth=B(.06,.01,.02,blk,0,-.08,.13,hd);scene.add(g);return{g,body,arms,hd,mouth}}
function tickSloths(dt){slothScan-=dt;const pp=P.p;
  if(slothScan<=0){slothScan=6;if(sloths.length<3&&!inNether(pp.x)&&!inVoid(pp.x)&&column(Math.floor(pp.x),Math.floor(pp.z)).bio==='jungle'){
      for(let k=0;k<40;k++){const x=Math.floor(pp.x+(Math.random()-.5)*36),z=Math.floor(pp.z+(Math.random()-.5)*36);
        for(let y=Math.min(H-2,Math.floor(pp.y)+18);y>Math.floor(pp.y)-4;y--){if(getBlock(x,y,z)===LEAVES&&getBlock(x,y-1,z)===AIR&&getBlock(x,y-2,z)===AIR){const s=makeSloth();s.x=x;s.y=y;s.z=z;s.yaw=Math.random()*6.28;s.t=Math.random()*20;s.moveT=10+Math.random()*20;s.g.position.set(x+.5,y,z+.5);sloths.push(s);k=99;break}}}}}
  for(let i=sloths.length-1;i>=0;i--){const s=sloths[i];s.t+=dt;const d=Math.hypot(s.x+.5-pp.x,s.z+.5-pp.z);
    if(d>48||getBlock(s.x,s.y,s.z)!==LEAVES){scene.remove(s.g);sloths.splice(i,1);continue}
    s.body.rotation.z=Math.sin(s.t*.4)*.08;s.g.rotation.y=s.yaw;
    // 慢慢轉頭看玩家
    const look=d<8?Math.atan2(pp.x-(s.x+.5),pp.z-(s.z+.5))-s.yaw:0;s.hd.rotation.y+=(Math.max(-1.2,Math.min(1.2,Math.atan2(Math.sin(look),Math.cos(look))))-s.hd.rotation.y)*dt*.3;
    const yawn=(s.t%25)>23;s.mouth.scale.y=yawn?8:1;if(d<5&&yawn)achieve('sloth');
    // 極慢地沿著葉子底下爬一格
    s.moveT-=dt;if(s.moveT<=0){s.moveT=15+Math.random()*25;const a=Math.floor(Math.random()*4),dx=[1,-1,0,0][a],dz=[0,0,1,-1][a];
      if(getBlock(s.x+dx,s.y,s.z+dz)===LEAVES&&getBlock(s.x+dx,s.y-1,s.z+dz)===AIR){s.tx=s.x+dx;s.tz=s.z+dz;s.mv=0;s.yaw=Math.atan2(dx,dz)}}
    if(s.tx!==undefined){s.mv+=dt/8;s.arms.forEach((a,j)=>a.rotation.x=Math.sin(s.mv*Math.PI*4+j)*.4);const k=Math.min(1,s.mv);s.g.position.set(s.x+.5+(s.tx-s.x)*k,s.y,s.z+.5+(s.tz-s.z)*k);if(k>=1){s.x=s.tx;s.z=s.tz;s.tx=undefined}}}}
