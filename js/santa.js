'use strict';
/* 聖誕老人的雪橇：冬天的晚上，偶爾會聽到一陣叮叮噹噹的鈴聲——抬頭看，一台由四隻馴鹿拉著的紅色雪橇正從夜空飛過，經過頭頂時還會丟下一份禮物 */
let sleigh=null,slT=60;
function makeSleigh(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(p||g).add(b);return b};
  const red=M(0xc81e28),gold=M(0xe0b030),br=M(0x7a5a3a),wh=M(0xf4f0ea),sk=M(0xf0c8a0),gn=M(0x2a8a3a),nose=new THREE.MeshLambertMaterial({color:0xff2010,emissive:0xff1000,emissiveIntensity:1});
  B(1.6,.7,2.4,red,0,.5,0);B(1.7,.12,2.6,gold,0,.9,0);B(1.6,1.1,.3,red,0,.85,-1.1);for(const s of[-1,1]){B(.1,.1,3,gold,s*.65,-.1,.1);B(.1,.5,.1,gold,s*.65,.1,-.8);B(.1,.5,.1,gold,s*.65,.1,.8);B(.1,.4,.1,gold,s*.65,.15,1.55)}
  B(.8,.8,.7,red,0,1.2,-.3);B(.6,.5,.5,sk,0,1.8,-.25);B(.62,.4,.3,wh,0,1.55,-.05);B(.66,.3,.6,red,0,2.15,-.3);B(.2,.2,.2,wh,0,2.35,-.55);B(.9,.7,.8,gn,0,1.05,-.95);B(.2,.2,.84,gold,0,1.1,-.95);
  const deer=[];for(let i=0;i<4;i++){const d=new THREE.Group();d.position.set(i%2?.6:-.6,.4,3+(i>>1)*2);g.add(d);B(.5,.5,1.1,br,0,0,0,d);B(.3,.4,.3,br,0,.4,.6,d);B(.2,.2,.2,i===2?nose:M(0x2a1a10),0,.35,.8,d);
    for(const s of[-1,1]){B(.04,.35,.04,M(0xd8c8a0),s*.1,.75,.55,d);B(.2,.04,.04,M(0xd8c8a0),s*.18,.9,.55,d)}const legs=[];for(const[x,z]of[[-.15,.35],[.15,.35],[-.15,-.35],[.15,-.35]]){const l=B(.1,.5,.1,br,x,-.45,z,d);legs.push(l)}d.userData.legs=legs;deer.push(d)}
  B(.05,.05,4.5,gold,-.6,.5,3);B(.05,.05,4.5,gold,.6,.5,3);scene.add(g);return{g,deer}}
function jingle(v){if(!ac)return;try{const N=[1319,1319,1319,0,1319,1319,1319,0,1319,1568,1047,1175,1319];N.forEach((f,i)=>{if(f)tone(f,f,.18,'sine',.05*v,i*.16);if(f)tone(f*2.01,f*2,.08,'triangle',.02*v,i*.16)})}catch(e){}}
function tickSanta(dt){
  if(!sleigh){slT-=dt;if(slT>0)return;slT=realXmas()?25:90;if((season!==3&&!realXmas())||daylight>.3||rainAmt>.5||inNether(P.p.x)||inVoid(P.p.x)||Math.random()>(realXmas()?.8:.3))return;
    const a=Math.random()*6.28,dir=new THREE.Vector3(Math.sin(a),0,Math.cos(a));sleigh=makeSleigh();sleigh.dir=dir;sleigh.pos=P.p.clone().addScaledVector(dir,-110);sleigh.pos.y=Math.min(H-4,P.p.y+26);sleigh.dropped=false;sleigh.bellT=0;
    sleigh.g.rotation.y=Math.atan2(dir.x,dir.z);toast('🔔 叮叮噹……天空傳來一陣鈴聲？');return}
  const S=sleigh;S.pos.addScaledVector(S.dir,dt*14);S.g.position.copy(S.pos);S.g.position.y+=Math.sin(performance.now()/500)*.6;
  const t=performance.now()/120;S.deer.forEach((d,i)=>{d.position.y=.4+Math.sin(t+i)*.15;d.userData.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*1.3+j*1.6)*.6)});
  const hd=Math.hypot(S.pos.x-P.p.x,S.pos.z-P.p.z);S.bellT-=dt;if(S.bellT<=0&&hd<90){S.bellT=2.2;jingle(Math.max(.15,1-hd/90))}
  if(!S.dropped&&hd<6){S.dropped=true;const g=GIFTS[Math.random()*GIFTS.length|0];spawnItem(g[0],g[1],S.pos.x,S.pos.y-1,S.pos.z,0,-1,0);toast('🎅 呵呵呵！聖誕老人丟下了一份禮物！');achieve('santa')}
  if(hd>130&&S.dropped||hd>200){scene.remove(S.g);S.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});sleigh=null}}
