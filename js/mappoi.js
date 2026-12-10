'use strict';
/* 地圖標記：世界地圖（M 鍵）上會標出已啟動的傳送石（✨）和走過的精靈村（🧝）等秘境地點 */
function pois(){if(!ST.pois)ST.pois=[];return ST.pois}
function addPOI(n,x,z){const L=pois();if(L.some(p=>p[0]===n&&Math.abs(p[1]-x)<24&&Math.abs(p[2]-z)<24))return;L.push([n,Math.round(x),Math.round(z)]);dirtySave=true}
addEventListener('load',()=>{const od=drawWorldMap;drawWorldMap=function(){od();const cv=$('#wmapc'),g=cv.getContext('2d'),W=cv.width,Hh=cv.height,z=wm.zoom*devicePixelRatio,x0=wm.x-W/2/z,z0=wm.z-Hh/2/z;
  g.font=`${12*devicePixelRatio}px sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';
  const L=[...pois(),...ways().map(w=>['✨ '+w[3],w[0]+.5,w[2]+.5])];
  for(const[n,x,zz]of L){const X=(x-x0)*z,Y=(zz-z0)*z;if(X<-40||Y<-20||X>W+40||Y>Hh+20)continue;g.fillStyle='#e8d8ff';g.strokeText(n,X,Y);g.fillText(n,X,Y)}}});
