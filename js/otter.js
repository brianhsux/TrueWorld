'use strict';
/* 水獺：在河流與海邊的水面上仰躺漂浮，兩兩手牽手不會漂散，偶爾在肚子上敲貝殼。丟一條生魚到牠附近的水裡，牠會翻身潛下去抓，然後送你一份禮物（龜殼片、海晶石碎片，偶爾是傳送珍珠） */
const otters=[];let otterScan=0;
function makeOtter(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(p||g).add(b);return b};
  const fur=M(0x6a4a2c),belly=M(0xb8946a),dk=M(0x2a1a10),sh=M(0xe8d8c0);
  const body=new THREE.Group();g.add(body);B(.34,.2,.8,fur,0,0,0,body);B(.26,.04,.6,belly,0,.11,0,body);
  const hd=new THREE.Group();hd.position.set(0,.04,.48);body.add(hd);B(.26,.2,.22,fur,0,0,0,hd);B(.18,.1,.06,belly,0,.02,.12,hd);B(.06,.04,.02,dk,0,.06,.15,hd);for(const s of[-1,1]){B(.04,.04,.02,dk,s*.07,.08,.08,hd);B(.06,.06,.04,fur,s*.12,.08,-.04,hd)}
  const paws=[];for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.14,.12,.25);body.add(p);B(.07,.07,.18,fur,0,0,.06,p);paws.push(p)}
  const tail=new THREE.Group();tail.position.set(0,0,-.4);body.add(tail);B(.14,.08,.4,fur,0,0,-.18,tail);
  const shell=B(.12,.04,.12,sh,0,.15,.1,body);shell.visible=false;scene.add(g);return{g,body,hd,paws,tail,shell}}
function tickOtters(dt){otterScan-=dt;const pp=P.p;
  if(otterScan<=0){otterScan=8;if(otters.length<4&&!inNether(pp.x)&&!inVoid(pp.x)&&time>.05&&time<.45){
      for(let k=0;k<30;k++){const x=Math.floor(pp.x+(Math.random()-.5)*40),z=Math.floor(pp.z+(Math.random()-.5)*40),y=SEA;
        if(getBlock(x,y,z)===WATER&&getBlock(x,y+1,z)===AIR&&getBlock(x+1,y,z)===WATER&&Math.hypot(x-pp.x,z-pp.z)>8){const grp=Math.random()<.6?2:1;
          for(let j=0;j<grp;j++){const o=makeOtter();o.x=x+.5+j*.75;o.z=z+.5;o.yaw=Math.random()*6.28;o.t=Math.random()*10;o.mate=j?otters[otters.length-1]:null;if(o.mate)o.mate.mate=o;otters.push(o)}break}}}}
  const fish=ents.filter(e=>e.id===FISH&&e.p.y<SEA+2.2&&getBlock(Math.floor(e.p.x),SEA,Math.floor(e.p.z))===WATER);
  for(let i=otters.length-1;i>=0;i--){const o=otters[i];o.t+=dt;const d=Math.hypot(o.x-pp.x,o.z-pp.z);
    if(d>56||getBlock(Math.floor(o.x),SEA,Math.floor(o.z))!==WATER){scene.remove(o.g);if(o.mate)o.mate.mate=null;otters.splice(i,1);continue}
    // 追魚
    let f=null;if(!o.dive)for(const e of fish)if(Math.hypot(e.p.x-o.x,e.p.z-o.z)<7){f=e;break}
    if(f){const dx=f.p.x-o.x,dz=f.p.z-o.z,dd=Math.hypot(dx,dz);o.yaw=Math.atan2(dx,dz);o.x+=dx/dd*dt*2.5;o.z+=dz/dd*dt*2.5;if(dd<.6){if(f.n>1)f.n--;else{scene.remove(f.mesh);ents.splice(ents.indexOf(f),1)}o.dive=1.6;snd('splash')}}
    else if(o.mate&&otters.indexOf(o.mate)<i){const m=o.mate,dx=o.x-m.x,dz=o.z-m.z,dd=Math.hypot(dx,dz)||1;o.x+=(m.x+dx/dd*.75-o.x)*dt;o.z+=(m.z+dz/dd*.75-o.z)*dt;o.yaw+=(m.yaw-o.yaw)*dt}
    else{o.yaw+=Math.sin(o.t*.2)*dt*.15;const nx=o.x+Math.sin(o.yaw)*dt*.15,nz=o.z+Math.cos(o.yaw)*dt*.15;if(getBlock(Math.floor(nx),SEA,Math.floor(nz))===WATER){o.x=nx;o.z=nz}else o.yaw+=Math.PI}
    let y=SEA+.92+Math.sin(o.t*1.3)*.03,roll=Math.PI;
    if(o.dive){o.dive-=dt;y-=Math.sin(Math.min(1,o.dive/1.6)*Math.PI)*.9;roll=Math.PI*(1-Math.min(1,o.dive/.4));
      if(o.dive<=0){o.dive=0;const r=Math.random(),loot=r<.12?PEARL:r<.3?PRISM:SCUTE;spawnItem(loot,1,o.x,SEA+1.4,o.z,(pp.x-o.x)*.6,3,(pp.z-o.z)*.6);glowBurst(o.x,SEA+1,o.z,0xa0d8ff,6,.5);toast('🦦 水獺浮上來，送你一份禮物！');achieve('otter')}}
    o.g.position.set(o.x,y,o.z);o.g.rotation.set(0,o.yaw,0);o.body.rotation.z=roll;
    // 敲貝殼
    const knock=!o.dive&&(o.t%14)<3;o.shell.visible=knock;o.paws.forEach((p,j)=>p.rotation.x=knock?-.6+Math.abs(Math.sin(o.t*10))*.5:(o.mate?-.2:0));
    if(knock&&d<14&&Math.random()<dt*3)snd('click');o.tail.rotation.y=Math.sin(o.t*1.5)*.3;o.hd.rotation.x=-.2}}
