'use strict';
/* 生物血條：生物受傷後，頭頂會出現一條小血條 4 秒，顏色隨剩餘血量由綠轉黃再轉紅。Boss 有自己的大血條所以不顯示。畫質「低」時關閉 */
const mbBars=new Map(),mbV=new THREE.Vector3();
addEventListener('load',()=>{const oh=hurtMob;hurtMob=function(mb,...r){const v=oh(mb,...r);if(mb&&!mb.D.boss&&gfxQ>0){let b=mbBars.get(mb);
    if(!b){if(mbBars.size>=12)return v;const el=document.createElement('div');el.className='mobbar';el.innerHTML='<i></i>';$('#hud').appendChild(el);b={el,t:0};mbBars.set(mb,b)}b.t=4}return v}});
function tickMobBars(dt){for(const[mb,b]of mbBars){b.t-=dt;if(b.t<=0||mb.dead||mb.hp<=0||!mobs.includes(mb)){b.el.remove();mbBars.delete(mb);continue}
  mbV.set(mb.p.x,mb.p.y+mb.D.h*(mb.elite?1.2:1)+.15,mb.p.z).project(camera);const far=mb.p.distanceTo(P.p)>24;if(mbV.z>1||far){b.el.style.display='none';continue}b.el.style.display='block';
  const f=Math.max(0,Math.min(1,mb.hp/(mb.md?cpnHp(mb.md):mb.D.hp))),i=b.el.firstChild;i.style.width=(f*100).toFixed(0)+'%';i.style.background=f>.6?'#5fd35f':f>.3?'#e8c23a':'#e04040';
  b.el.style.transform=`translate(${((mbV.x+1)/2*innerWidth).toFixed(0)}px,${((1-mbV.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-50%)`;b.el.style.opacity=Math.min(1,b.t/.5)}}
