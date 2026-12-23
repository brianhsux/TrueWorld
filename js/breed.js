'use strict';
/* 花卉育種：兩種對的花種在旁邊，撒骨粉或等一段時間，空地上會長出新品種；附近有蜜蜂會快三倍。
   同一種花也會慢慢多出來。種出過的品種記在 ST.brd={方塊編號:1} */
const BRDP=[[FLOWER_R,FLOWER_Y,0],[FLOWER_R,FLOWER_B,1],[WFL,WFL+1,2],[WFL+1,WFL+2,3],[FLOWER_B,WFL+3,4],[FLOWER_R,WFL+4,5],[WFL,WFL+5,6],[HYB+3,HYB+4,7]];
const brdKid=(a,b)=>{const p=BRDP.find(q=>q[0]===a&&q[1]===b||q[0]===b&&q[1]===a);return p?HYB+p[2]:0},brdSoil=b=>b===GRASS||b===DIRT;
/* 花 a 周圍一圈（可以高低差一格）：能配對的新品種和空位 */
function brdNear(x,y,z){const a=getBlock(x,y,z),kids=[],free=[];let n=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(!i&&!j)continue;for(let k=1;k>=-1;k--){const b=getBlock(x+i,y+k,z+j);if(FLOWERS.has(b)){n++;if(Math.abs(i)<2&&Math.abs(j)<2){const c=brdKid(a,b);if(c&&!kids.includes(c))kids.push(c)}break}if(b===AIR&&Math.abs(i)<2&&Math.abs(j)<2&&brdSoil(getBlock(x+i,y+k-1,z+j))){free.push([x+i,y+k,z+j]);break}}}return{a,kids,free,n}}
function brdPut(q,b,hand){if(!setBlock(...q,b))return;plants.set(MK(...q),1);dirtySave=true;if(!isHyb(b))return;const S=ST.brd&&typeof ST.brd==='object'?ST.brd:(ST.brd={}),d=Math.hypot(q[0]-P.p.x,q[1]-P.p.y,q[2]-P.p.z);if(d<30)glowBurst(q[0]+.5,q[1]+.6,q[2]+.5,0xffe6a0,12,1.4);if(S[b]||!hand&&d>30)return;S[b]=1;const n=Object.keys(S).length;toast('種出新品種：'+iname(b)+'（'+n+'／'+BRDP.length+'）',true);snd('level');addXP(8);achieve('brd1');if(n>=BRDP.length)achieve('brd8')}
/* 撒骨粉：有配對就有四成機會長新品種，不然有一半機會多一朵一樣的 */
function brdMeal(x,y,z){const N=brdNear(x,y,z);if(!N.free.length)return false;const q=N.free[Math.random()*N.free.length|0];if(N.kids.length&&Math.random()<.4)brdPut(q,N.kids[Math.random()*N.kids.length|0],true);else if(!isHyb(N.a)?Math.random()<.5:Math.random()<.2)brdPut(q,N.a,true);return true}
/* 自己慢慢長：平均六分鐘一次，太擠就停 */
function brdTick(x,y,z){let p=1/360;if(mobs.some(m=>m.type==='bee'&&!m.dead&&Math.hypot(m.p.x-x,m.p.z-z)<14))p*=3;if(Math.random()>=p)return;const N=brdNear(x,y,z);if(!N.free.length||N.n>=9)return;const q=N.free[Math.random()*N.free.length|0];if(N.kids.length)brdPut(q,N.kids[Math.random()*N.kids.length|0]);else if(!isHyb(N.a)&&Math.random()<.3)brdPut(q,N.a)}
