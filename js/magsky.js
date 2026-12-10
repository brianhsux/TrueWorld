'use strict';
/* 秘境天空：魔法秘境的天上掛著一顆帶光環的巨大行星，背後是緩緩旋轉的彩色星雲。白天淡、夜晚亮 */
const magSky=(()=>{const g=new THREE.Group();g.visible=false;
  // 行星：帶條紋的球體
  const pc=document.createElement('canvas');pc.width=128;pc.height=64;const px=pc.getContext('2d');
  for(let y=0;y<64;y++){const t=y/64,b=Math.sin(t*22)*.5+Math.sin(t*57)*.25;px.fillStyle=`rgb(${150+40*b|0},${110+30*b|0},${200+35*b|0})`;px.fillRect(0,y,128,1)}
  const pt=new THREE.CanvasTexture(pc);
  const planet=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),new THREE.MeshBasicMaterial({map:pt,fog:false,transparent:true,depthWrite:false}));
  // 光環
  const rc=document.createElement('canvas');rc.width=128;rc.height=4;const rx=rc.getContext('2d');
  for(let x=0;x<128;x++){const a=(Math.sin(x*.4)*.3+.55)*(x<8||x>120?.3:1)*(Math.abs(x-70)<4?.15:1);rx.fillStyle=`rgba(220,200,255,${a})`;rx.fillRect(x,0,1,4)}
  const rt=new THREE.CanvasTexture(rc),rg=new THREE.RingGeometry(95,160,64,1),uv=rg.attributes.uv,ps=rg.attributes.position;
  for(let i=0;i<uv.count;i++){const r=Math.hypot(ps.getX(i),ps.getY(i));uv.setXY(i,(r-95)/65,.5)}
  const ring=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:rt,transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));ring.rotation.x=1.42;ring.rotation.y=.3;
  const pl=new THREE.Group();pl.add(planet,ring);pl.position.set(-380,260,-520);g.add(pl);
  // 星雲：幾片加色混合的柔和色塊
  const nc=document.createElement('canvas');nc.width=nc.height=256;const nx=nc.getContext('2d');
  for(let k=0;k<26;k++){const x=40+Math.random()*176,y=40+Math.random()*176,r=30+Math.random()*70,c=[[255,90,200],[90,140,255],[120,255,230],[200,120,255]][k%4];
    const gr=nx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},.34)`);gr.addColorStop(1,'rgba(0,0,0,0)');nx.fillStyle=gr;nx.fillRect(0,0,256,256)}
  const nt=new THREE.CanvasTexture(nc),nm=new THREE.MeshBasicMaterial({map:nt,transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false,side:THREE.DoubleSide});
  const neb=[];for(const[x,y,z,s]of[[420,300,-300,900],[-200,420,380,800],[100,520,100,700]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),nm);m.position.set(x,y,z);m.lookAt(0,0,0);m.renderOrder=-2;g.add(m);neb.push(m)}
  planet.renderOrder=ring.renderOrder=-1;scene.add(g);return{g,pl,planet,ring,nm,neb,pm:planet.material,rm:ring.material}})();
function tickMagSky(dt){const on=inMagic(P.p.x)&&!P.eyeWater&&!P.eyeLava;magSky.g.visible=on;if(!on)return;
  magSky.g.position.copy(camera.position);const n=Math.max(0,1-daylight*1.1);
  magSky.nm.opacity=.35+.65*n;magSky.pm.opacity=.55+.45*n;magSky.rm.opacity=.45+.55*n;magSky.planet.rotation.y+=dt*.01;for(const m of magSky.neb)m.rotation.z+=dt*.004}
