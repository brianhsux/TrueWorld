'use strict';
/* 真實比例：山陰山陽與立山黑部。1 格 = 1 公尺。尺寸來源與估計見 NOTES.md。
   himeji1：倉敷美觀地區、出雲大社、鳥取砂丘、明石海峽大橋的一段（姬路城在 nippon.js 已經有了，不重複）
   tateya1：雪之大谷、黑部水壩、河童橋、金澤茶屋街 */
const RJMG=20,rjmS=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)},rjmM=(a,n)=>((a%n)+n)%n,rjmD=(u,w,a,b)=>Math.hypot(u-a,w-b),RJMR=BXCO+2;
/* 町家：st 0 倉敷白牆海鼠壁、1 茶屋街木格子。f 臨街面朝 ±z */
function rjmHs(p,x0,x1,z0,z1,f,st,sd){const F=f>0?z1:z0,H=st?6:7,m=x0+x1>>1,d=z1-z0;for(let x=x0;x<=x1;x++){for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;for(let y=0;y<=H;y++){let k=y===0?BXWD+1:e?(st?(z===F?(y===3?BXWD+11:(x&1)?BXWD+10:y>3?SHOJI:TERRA):BXWD+11):y<3&&z!==F?((x+y+z)&1?BXCO+3:BXCO):y===H?BXCO:(y>4&&z===F&&rjmM(x-x0,3)===1)?BXWD+25:BXCO):y===3?BXWD+1:AIR;if(e&&!st&&z===F&&y<3)k=rjmM(x-x0,2)?BXWD+11:SHOJI;if(z===F&&Math.abs(x-m)<1&&(y===1||y===2))k=AIR;if(!e&&(y===2||y===5)&&rjmM(x-x0,6)===3&&z===(z0+z1>>1))k=LANTERN;p(x,y,z,k)}}for(let z=z0-1;z<=z1+1;z++){const y=H+1+Math.round(Math.min(z-z0+1,z1+1-z)*.55);p(x,y,z,RJMR);if(x===x0||x===x1)for(let q=H+1;q<y;q++)if(z>=z0&&z<=z1)p(x,q,z,st?BXWD+11:BXCO)}p(x,3,F+f,RJMR);if(x===x0||x===x1)p(x,H+2+Math.round((d/2+1)*.55),z0+z1>>1,BXCO+3)}if(st)p(m-1,2,F+f,CHOJI)}
const rjmTr=(put,u,w,g,k)=>{// 0 闊葉 1 松 2 柳 3 杉
  const H=k===3?10:k===1?6:5;for(let y=1;y<=H;y++)put(u,g+y,w,LOG);if(k===3){for(let y=3;y<=12;y++){const r=Math.max(0,Math.round((12-y)*.33));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.abs(a)+Math.abs(c)<=r+1&&(y>H||a||c))put(u+a,g+y,w+c,PINE)}return}for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const d=a*a+c*c;for(let b=0;b<3;b++)if(d+b*b*2<(k===1?8:9))put(u+a,g+H+b-(k===1&&d>4?1:0),w+c,k===1?PINE:LEAVES);if(k===2&&d>4&&d<9&&hash(u+a,1,w+c)<.7)for(let b=1;b<=3;b++)put(u+a,g+H-b,w+c,LEAVES)}};
const RJMB={
 kura(p){// 倉敷美觀地區：倉敷川、柳樹、白牆土藏與大原美術館的希臘式門面
  for(let u=-62;u<=62;u++)for(let w=-30;w<=30;w++){const a=Math.abs(w);if(a<=5){for(let y=-3;y<=0;y++)p(u,y,w,a===5?(y===0?PALE:STONE):y===-3?STONE:y===0?AIR:WATER);if(a===5&&u%3===0)p(u,1,w,BXCO+1)}else p(u,0,w,a<11?((u+w)%4?PALE:BXCO+1):SANDSTONE)}let i=0;for(let u=-60;u<=48;){const n=9+(hash(u,1,1)*4|0);if(Math.abs(u+n/2)>10||true)rjmHs(p,u,u+n,12,23,-1,0,i);if(u+n<-8||u>16)rjmHs(p,u,u+n,-23,-12,1,0,i+20);u+=n+1;i++}
  for(let u=-6;u<=14;u++)for(let w=-26;w<=-12;w++){const e=u===-6||u===14||w===-26||w===-12;for(let y=1;y<=10;y++)p(u,y,w,y===10?PALE:e?(w===-12&&Math.abs(u-4)<2&&y<5?AIR:SANDSTONE):y===9&&u%5===0&&w===-19?GLOW:AIR);p(u,0,w,CALCITE)}for(const u of[-3,1,7,11])p.box(u,1,-10,u,8,-10,PALE);p.box(-5,9,-11,13,9,-10,PALE);for(let k=0;k<4;k++)p.box(-5+k*2,10+k,-11,13-k*2,10+k,-10,PALE);for(let x=0;x<3;x++)p.box(-3+x*6,3,-25,-1+x*6,5,-25,[BXCO+9,BXCO+6,BXCO+11][x]);
  for(const u of[-34,18,46]){for(let w=-6;w<=6;w++){const y=Math.round(2*(1-(w/6)**2));p.box(u-1,y,w,u+1,y,w,PALE);for(const s of[-2,2]){p(u+s,y,w,STONE);p(u+s,y+1,w,BXWA)}}}for(let u=-56;u<=56;u+=14)for(const s of[-1,1])rjmTr((a,b,c,k)=>p(a,b,c,k),u+(s>0?5:0),s*8,0,2);for(const u of[-46,-12,32]){for(let q=-4;q<=4;q++){p(u+q,-1,0,BXWD+11);p(u+q,0,1,BXWD+25);p(u+q,0,-1,BXWD+25)}p(u,0,0,BXCO+4)}for(let u=-50;u<=50;u+=20)p(u,1,7,LANTERN);p.chest(4,1,-24,5,1);p.chest(-24,1,9,4,0)},
 izumo(p){// 出雲大社：本殿高約 24（千木頂）、拜殿、神樂殿注連繩長 13.6；參道與鳥居
  const roof=(X,Z,a,b,y0,s,k)=>{for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const y=y0+Math.round((a-Math.abs(x))*s);p(X+x,y,Z+z,k);p(X+x,y-1,Z+z,k);if(Math.abs(z)===b-2)for(let q=y0;q<y-1;q++)p(X+x,q,Z+z,BXWD+11)}for(let z=-b;z<=b;z++)p(X,y0+Math.round(a*s)+1,Z+z,BXWD+10)};
  for(let u=-60;u<=60;u++)for(let w=-60;w<=74;w++){if(Math.hypot(u,w)>84)continue;p(u,0,w,Math.abs(u)<=4?PALE:Math.abs(u)<44&&w<34?(hash(u,1,w)<.8?PALE:SAND):GRASS)}
  // 本殿（玉垣圍住，不能進去）
  for(let u=-22;u<=22;u++)for(let w=-50;w<=-14;w++){const e=Math.abs(u)===22||w===-50||w===-14;if(e&&!(w===-14&&Math.abs(u)<3))for(let y=1;y<=3;y++)p(u,y,w,y===3?RJMR:BXWD+11)}for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){const e=Math.max(Math.abs(a),Math.abs(c)),pl=(a%5===0||Math.abs(a)===5)&&(Math.abs(c)===5||c===0)&&e<=5;if(pl)p.box(a,1,-32+c,a,14,-32+c,LOG);p(a,5,-32+c,BXWD+11);if(e===6)p(a,6,-32+c,BXWD+25);if(e===4)for(let y=6;y<=12;y++)p(a,y,-32+c,BXWD+11)}roof(0,-32,9,10,13,.8,BXWD+11);for(const z of[-41,-23])for(let i=0;i<4;i++){p(-i,20+i,z,LOG);p(i,20+i,z,LOG)}for(const z of[-37,-32,-27])p.box(-2,22,z,2,22,z,LOG);for(let i=0;i<5;i++)p.box(-1,1,-21-i,1,1+i,-21-i,BXWD+1);
  // 拜殿
  for(let a=-9;a<=9;a++)for(let c=-7;c<=7;c++){p(a,1,2+c,BXWD+1);if((Math.abs(a)===8||Math.abs(a)===3)&&(Math.abs(c)===6))p.box(a,2,2+c,a,7,2+c,LOG)}roof(0,2,11,9,8,.55,BXCO+2);for(let a=-3;a<=3;a++){p(a,7,9,SANDSTONE);p(a,6,9,Math.abs(a)<3?SANDSTONE:AIR)}p.box(-9,1,10,9,1,10,PALE);p(-6,2,2,LANTERN);p(6,2,2,LANTERN);
  // 神樂殿與大注連繩
  const X=-46,Z=8;for(let a=-12;a<=12;a++)for(let c=-9;c<=9;c++){const e=Math.abs(a)===12||Math.abs(c)===9;for(let y=1;y<=8;y++)p(X+a,y,Z+c,y===1?TATAM:e?(c===9&&Math.abs(a)<7&&y<6?AIR:a%4===0?LOG:SHOJI):AIR)}roof(X,Z,14,11,9,.6,BXCO+2);for(let i=-7;i<=6;i++){const r=1+1.3*Math.sin((i+7)/13*3.1416);for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)if(Math.hypot(y,z)<=r)p(X+i,8+y,Z+12+z,(i+y+z)%4===0?BXWD+1:SANDSTONE)}for(const i of[-4,0,4])p.box(X+i-1,5,Z+11,X+i+1,6,Z+13,SANDSTONE);for(const a of[-6,6])p(X+a,2,Z-6,LANTERN);
  // 參道
  for(const w of[36,66]){for(const s of[-1,1])p.box(s*5,1,w,s*5,8,w,w>50?BXCO:COPG);p.box(-7,9,w,7,9,w,w>50?BXCO:COPG);p.box(-5,7,w,5,7,w,w>50?BXCO:COPG)}for(let w=18;w<=62;w+=11)for(const s of[-1,1]){p(s*7,1,w,PALE);p(s*7,2,w,LANTERN);p(s*7,3,w,PALE);rjmTr((a,b,c,k)=>p(a,b,c,k),s*13,w+4,0,1)}p.chest(X+9,2,Z-5,5,1);p.chest(6,2,-2,5,0)},
 sakyu(p){// 鳥取砂丘「馬之背」：高約 47 的沙丘，後面就是日本海
  p.disc(0,0,0,8,SAND);for(let y=1;y<=6;y++){p.disc(0,-y,0,8,SAND);p.disc(0,y,0,8,AIR)}p.box(-1,1,-1,-1,3,-1,LOG);p.box(-3,3,-1,1,3,-1,BXWD+1);p(2,1,-2,LANTERN);p.chest(3,1,0,5,1)},
 akashi(p){// 明石海峽大橋的一段：一座主塔（高約 298）和 260 公尺橋面；實際全長近 4 公里
  const D=66;for(const s of[-1,1])for(let y=-10;y<=298;y++){const z=s*(18+Math.round((298-y)*.018)),r=y<150?3:2;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.max(Math.abs(a),Math.abs(c))===r||y===298)p(a,y,z+c,y%30===0?BXCO+2:BXCO+1)}for(const y of[52,110,168,226,284])for(let z=-20;z<=20;z++)for(let a=-1;a<=1;a++)for(let q=0;q<4;q++)if(q%3===0||z%4===0)p(a,y+q,z,BXCO+1);for(const y of[56,114,172])for(let z=-17;z<=17;z++){const q=Math.round(Math.abs(z)*3);p(0,Math.min(y+q,y+52),z,BXCO+1);p(0,y+54-Math.min(q,52),z,BXCO+1)}
  for(let u=-130;u<=130;u++){for(let z=-17;z<=17;z++){const a=Math.abs(z);p(u,D,z,a===17?BXCO+1:a===16||a<2?PALE:a===6&&rjmM(u,8)<4?BXCO:BXCO+3);if(a===17)p(u,D+1,z,BXPN+1);if(a===16||a===0)p(u,D-9,z,BXCO+1);if((a===16)&&rjmM(u,8)===0)for(let y=1;y<9;y++)p(u,D-y,z,BXCO+1);else if(a===16)p(u,D-1-Math.round(Math.abs(rjmM(u,16)-8)*.9),z,BXCO+1);if(a<3)p(u,D-9,z,GLASS)}const c=Math.round(292-Math.abs(u)*.52+u*u*.00026);for(const s of[-1,1]){p(u,c,s*17,BXCO+1);p(u,c+1,s*17,BXCO+1);if(rjmM(u,14)===0&&Math.abs(u)>4)for(let y=D+2;y<c;y++)p(u,y,s*17,CHAIN)}if(rjmM(u,30)===0)for(const s of[-1,1]){p(u,D+1,s*15,BXCO+1);p(u,D+2,s*15,LANTERN)}}
  p.box(-12,-14,-32,12,0,32,BXCO+1);for(let u=-12;u<=12;u++)for(let w=-32;w<=32;w++)p(u,0,w,BXCO+2);p.box(-6,1,0,-6,D,0,GLIFT);p.box(-7,D,-1,-7,D,1,PALE);p.box(6,1,18,6,1,18,LANTERN);p.chest(8,1,0,1,0);p.chest(10,D+1,3,5,2)}};
const RJMF=[[-300,220,90,120,0],[-260,-220,92,130,0],[180,250,20,40,14]];
/* 地形：西邊是平地與丘陵、東南是砂丘、東北是海 */
function rjmH(u,w){const G=RJMG;let h=G+1.4*Math.sin(u/51+w/63)+1.3*Math.sin(w/39-u/77);h+=rjmS((-u-380)/90)*40*(1+.4*Math.sin(w/40));h+=rjmS((-w-330)/90)*50*(1+.3*Math.sin(u/43));for(const[a,c,r0,r1]of RJMF.slice(0,2)){const q=rjmD(u,w,a,c);if(q<r1)h+=(G-h)*rjmS((r1-q)/(r1-r0))}
  // 砂丘：平行海岸的長脊
  if(u>20&&w>60){const k=rjmS((u-20)/70)*rjmS((w-60)/60),r=Math.exp(-(((u-180-18*Math.sin(w/50))/46)**2))*rjmS((560-w)/200)*47,b=9*Math.sin(w/31+u/47)+6*Math.sin(u/23-w/60);h+=(G+2+r+Math.max(-3,b*.5)-h)*k;if(u>250)h=Math.min(h,G+2-(u-250)*.12+Math.max(0,r))}
  // 海
  if(u>300)h=Math.min(h,G-(u-300)*.1);if(w<60&&u>70){const s=rjmS((u-70)/60)*rjmS((60-w)/50);h=h*(1-s)+(G-13)*s}return Math.max(4,Math.round(h))}
function rjmCol(u,w,set){set(0,BEDROCK);const h=rjmH(u,w),e=hash(u,3,w),G=RJMG;for(let y=1;y<=h-3;y++)set(y,STONE);const du=u>40&&w>80;if(h<=G-3){for(let y=Math.max(1,h-2);y<=h;y++)set(y,SAND);for(let y=h+1;y<=G-3;y++)set(y,WATER);return}for(let y=h-2;y<h;y++)set(y,du?SAND:DIRT);const rd=Math.abs(u+130)<=3&&w>-330&&w<330||Math.abs(w)<=3&&u>-300&&u<72;set(h,du||u>62&&h<G+3?SAND:rd?PALE:GRASS);if(!du&&!rd&&e>.94&&u<60&&!RJMF.some(m=>rjmD(u,w,m[0],m[1])<m[2]))set(h+1,TALLGRASS)}
function rjmTrees(u,w,put){const e=hash(u,7,w);if(e>.006||u>20||Math.abs(u+130)<8||Math.abs(w)<8)return;if(rjmD(u,w,-300,220)<86||rjmD(u,w,-260,-220)<92)return;const h=rjmH(u,w),hi=h>RJMG+5;if(!hi&&e>.0018||rjmH(u+2,w)-h>3||rjmH(u,w+2)-h>3)return;rjmTr(put,u,w,h,e<.0006?1:hi?3:0)}
const RJML=()=>[[GINGOT,2,6,.6],[EMERALD,3,8,.55],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rjmA=thmAdd({k:'himeji1',real:1,H:352,n:'真實比例・山陰山陽',sn:'山陰山陽通行證',d:'倉敷、出雲大社、鳥取砂丘和明石海峽大橋',in:'東邊海上的高塔是明石海峽大橋，南邊是鳥取砂丘',R:600,G:RJMG,sp:[-60,0,-1.57,.05],fr:[-56,-8],fb:BXWD+11,pad:4,col:rjmCol,trees:rjmTrees,
 marks:[{k:'kura',n:'倉敷美觀地區',h:'柳樹、運河和白牆土藏；中間是希臘式門面的美術館',u:-300,w:220,r:64,br:70,lod:2,a:[0,9]},{k:'izumo',n:'出雲大社',h:'本殿高 24 公尺；神樂殿的注連繩長 13.6 公尺',u:-260,w:-220,r:80,br:88,lod:2,a:[0,56]},{k:'sakyu',n:'鳥取砂丘',h:'爬上「馬之背」，後面就是日本海',u:180,w:250,r:14,br:18,lod:2,g:rjmH(180,250),a:[0,3]},{k:'akashi',n:'明石海峽大橋',h:'一座 298 公尺的主塔和 260 公尺橋面，是全橋的一段',u:250,w:-160,r:40,br:136,lod:2,a:[4,24]}],
 zone:(u,w)=>u>60&&w<60?'明石海峽':u>30&&w>60?'鳥取砂丘':w>60?'倉敷':'出雲',loot:RJML,onStamp(n,N){if(n===N)achieve('rjmall1')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#8fc4ec',0,0,120,72);R('#2e6fa8',0,46,120,26);R('#c9ced4',58,4,3,46);R('#c9ced4',66,4,3,46);R('#dfe3e8',0,36,120,3);for(let i=0;i<60;i++){R('#dfe3e8',63+i,6+i*.45,1,1);R('#dfe3e8',63-i,6+i*.45,1,1)}for(let i=0;i<14;i++)R('#e0bd7a',i*2,58+i,120-i*3,1)}});
for(const m of rjmA.marks)if(RJMB[m.k])m.build=RJMB[m.k];
ACHV.push(['rjmall1','山陰山陽通行證','走遍倉敷、出雲、鳥取砂丘和明石海峽']);

/* ================= tateya1：立山黑部、上高地、金澤、伊勢 ================= */
const RJMYG=24,RJMYC=200,RJMYD=[100,-560],RJMYS=[520,60],RJMYK=[-420,60],RJMYU=[0,330],RJMYN=[-20,-150],RJMYH=[-220,-150];let rjmYT=null;
const rjmYln=(L,u,w)=>{let n=999;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[x,y]=L[i+1],l=(x-a)**2+(y-b)**2||1,f=clamp(((u-a)*(x-a)+(w-b)*(y-b))/l,0,1);n=Math.min(n,Math.hypot(u-a-f*(x-a),w-b-f*(y-b)))}return n};
const RJMYR=[[[0,20],[0,-86]],[[0,20],[-200,20],[-385,60]],[[0,20],[0,272]],[[0,20],[250,20],[440,300],[500,345],[520,310]],[[-220,20],[-220,-104]],[[60,20],[60,-300],[88,-400]]];
// 每 64 格先算一次離路多遠，太遠就不用逐格算
const rjmYQ=new Map(),rjmYfr=(L,id,u,w,far)=>{const a=u>>6,b=w>>6,k=id+','+a+','+b;let v=rjmYQ.get(k);if(v===undefined)rjmYQ.set(k,v=rjmYln(L,a*64+32,b*64+32));return v>far+46?99:rjmYln(L,u,w)};
const RJMYV=[[100,-470],[100,-330],[190,-220],[230,60],[262,330]];
const rjmYsx=w=>520+Math.sin((w-60)/60)*14;
// 黑部水壩：中央是拱（半徑 220，估計），兩側是翼壩，合起來壩頂長 492；頂寬 8.1、底寬 39.7、高 186
function rjmYdam(x,w){const a=Math.abs(x);if(a>230)return[-99,0];const z=w-RJMYD[1]-220,r=a<=154?Math.hypot(x,z):220+(-157-z),t=224-r;if(z>0||t<0)return[-99,t];return[t<=8.1?RJMYC:RJMYC-186*Math.pow((t-8.1)/31.6,1.25),t]}
const rjmYM=new Map();function rjmYH(u,w){const key=(u+2000)*8192+w+2000;let c=rjmYM.get(key);if(c)return c;const G=RJMYG,n1=N.b.n2(u/70,w/70),n2=N.c.n2(u/24,w/24),R=Math.hypot(u,w);let h=G,t=0;
 // 外圍的山、上高地後面的穗高連峰、立山
 let m=sm(700,830,R)*(70+n1*30);{const d=Math.hypot((u+430)/210,(w+330)/190);if(d<1)m=Math.max(m,(1-d)**1.05*250*(1+n1*.22)+n2*7);const e=Math.hypot((u+640)/150,(w-60)/360);if(e<1)m=Math.max(m,(1-e)**1.1*170*(1+n1*.2)+n2*5)}
 const pl=sm(270,455,u)*sm(-330,-215,w)*(1-sm(400,540,w))*96;m=Math.max(m,pl);{const d=Math.hypot((u-740)/150,(w-60)/330);if(d<1)m=Math.max(m,96+(1-d)**1.1*150*(1+n1*.25)+n2*6)}
 // 黑部峽谷
 {const x=u-RJMYD[0],a=Math.abs(x+N.a.n2(w/60,3)*6*sm(20,90,Math.abs(w+520))),k=sm(-318,-420,w)*(1-sm(300,430,a));if(k>0)m=Math.max(m,Math.max(0,172*Math.pow(Math.max(0,a-32)/176,1.08))*(1+(a>215?n1*.12:0))*k+(a>40?n2*4*k:0))}
 h+=m;if(m>1.5)t=3;h=thmFlat(rjmYT,u,w,h,26);if(h>205+n2*8)t=8;else if(h>150+n2*10&&t===3)t=7;
 const x=u-RJMYD[0],[dh,dt]=w<-400&&w>-640?rjmYdam(x,w):[-99,0];
 if(w<-330&&Math.abs(x)<34&&dh<h&&w>-560)t=9;
 // 河：黑部川往南，接到五十鈴川往西
 const rv=w>-520?rjmYfr(RJMYV,'v',u,w,16)-7:99,iw=Math.abs(w-330-N.a.n2(u/80,5)*8*sm(60,160,Math.abs(u)))-(15+23*(1-sm(70,150,Math.abs(u)))),is=u<270?iw:99,kw=Math.abs(u+420+N.a.n2(w/70,9)*14*sm(20,90,Math.abs(w-60)))-13,ks=w>-200&&w<330?kw:99,q=Math.min(rv,is,ks);
 if(q<9&&h<G+70&&pl<20){if(q<=0){h=G-Math.min(4,2+(-q)*.3);t=4}else if(q<(ks===q?7:4)){h=G-(q<2?1:0);t=9}else h=Math.min(h,G+(q-4)*2.5)}
 // 雪之大谷：路兩旁的雪壁最高 20
 if(pl>60||u>400&&u<640&&w>-240&&w<350){const s=Math.abs(u-rjmYsx(w)),on=w>-190&&w<312,L=on?20*Math.exp(-(((w-60)/135)**2))+5:5;if(on&&s<=5){h=G+96;t=5}else if(w>300&&s<=7||w<-150&&w>-215&&Math.abs(u-505)<34){h=G+96;t=5}else if(pl>60){h=Math.max(h,G+96+4+(L-4)*(1-sm(14,75,s))+n2*.8);t=8}}
 // 路
 {let d=99;for(let i=0;i<RJMYR.length;i++)d=Math.min(d,rjmYfr(RJMYR[i],i,u,w,30));if(d<30&&!(w<-150&&w>-215&&u>400)){const g=u>255&&w>10?G+sm(270,455,u)*96:G;if(d<=4){if(!(t===5&&u>500)){h=g;t=t===4&&u<200?4:5}}else if(t!==4&&t!==5&&(h>g+1||h<g-1)&&d<26)h=g+(h-g)*sm(4,26,d)}}
 // 水壩和水庫
 if(dh>h){h=dh;t=dt<=8.1?12:11}else if(x*x<250*250&&w<-470&&dt<0&&h<RJMYC-8&&w>-860){h=Math.max(h,RJMYC-10);t=13}
 c=[clamp(Math.round(h),3,340),t];if(rjmYM.size>300000)rjmYM.clear();rjmYM.set(key,c);return c}
function rjmYcol(u,w,set){const G=RJMYG,[h,t]=rjmYH(u,w),q=hash(u,71,w);set(0,BEDROCK);for(let y=1;y<h;y++)set(y,t===11||t===12?((y%15===0||(u+w)%15===0)?BXCO+2:BXCO+1):t===8&&y>h-24?SNOWB:t===7?STONE:y>h-4&&t!==9?DIRT:STONE);
 set(h,t===3||t===0?GRASS:t===4||t===9?(q<.45?BXCO+1:q<.8?STONE:PALE):t===5?ROAD:t===7?(q<.8?STONE:BXCO+2):t===8?SNOWB:t===11?(hash(u>>2,h>>3,w>>2)<.25?BXCO+2:BXCO+1):t===12?BXCO+2:t===13?STONE:GRASS);
 if(t===4){for(let y=h+1;y<G;y++)set(y,WATER);return}if(t===13){for(let y=h+1;y<=RJMYC-8;y++)set(y,WATER);return}
 if(t===0||t===3){if(rjmYT.all.some(m=>m.k!=='kuro'&&m.k!=='yuki'&&Math.hypot(u-m.u,w-m.w)<=(m.r2||m.r)))return;if(q<(t===3?.12:.06))set(h+1,q<.02?FERN:TALLGRASS);else if(q>.985)set(h+1,BUSH)}}
function rjmYtr(u,w,put){const q=hash(u,7,w);if(q>.03)return;const[h,t]=rjmYH(u,w);if(t!==0&&t!==3)return;for(const m of rjmYT.all)if(Math.hypot(u-m.u,w-m.w)<=(m.k==='uji'?0:m.k==='kapp'?48:m.k==='kuro'||m.k==='yuki'?0:m.r+4))return;if(Math.abs(u)<60&&Math.abs(w-330)<58)return;const ise=Math.hypot(u,w-330)<190&&w>330,kam=u<-250&&w>-250&&w<330;if(q>(t===3?.016:ise?.03:kam?.018:.0035))return;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]]){const[k,s]=rjmYH(u+a,w+b);if(s!==0&&s!==3||Math.abs(k-h)>5)return}const v=hash(u,11,w);
 if(ise&&v<.8){const H=16+(v*12|0);for(let y=1;y<=H;y++)put(u,h+y,w,LOG);for(let y=7;y<=H+3;y++){const r=Math.max(0,Math.round((H+3-y)*.2+(y%3===0?.6:0)));for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(Math.abs(a)+Math.abs(c)<=r+1&&(y>H||a||c))put(u+a,h+y,w+c,PINE)}return}
 rjmTr(put,u,w,h,t===3?(v<.75?3:0):v<.45?3:v<.6?1:0)}
const RJMYB={
 // 黑部水壩：壩體是地形，這裡做壩頂、放水、展望台和電梯（y 以河谷為 0，壩頂 176）
 kuro(p){const T=RJMYC-RJMYG,A=(x,z)=>rjmYdam(x,RJMYD[1]+z);
  for(let x=-230;x<=230;x++)for(let z=-20;z<=75;z++){const[h,t]=A(x,z);if(h!==RJMYC)continue;const up=t<1.2,dn=t>7;for(let y=1;y<=4;y++)p(x,T+y,z,AIR);if(up||dn){p(x,T+1,z,BXCO+1);p(x,T+2,z,BXPN+1)}else p(x,T,z,t>3.6&&t<4.8&&rkoMod(x,6)<3?BXCO:t<2.4||t>6?SBRICK:BXCO+2);if(dn&&rkoMod(x,18)===0){p.box(x,T+2,z,x,T+5,z,IRONBLK);p(x,T+6,z,SEALAN)}}
  // 壩頂正中央的溢流口（十個）
  for(let i=-5;i<5;i++){const x0=i*9+4;for(let x=x0-2;x<=x0+2;x++)for(let z=-6;z<=14;z++){const[h,t]=A(x,z);if(t>7&&t<11&&h>RJMYC-20)for(let y=T-6;y<T-2;y++)p(x,y,z,BXCO+3)}}
  // 兩道放水：從壩身中段噴出，落到河裡
  for(const s of[-1,1]){let z0=0;for(let z=-20;z<120;z++){const[h]=A(s*22,z);if(h>-90&&h<RJMYC-88){z0=z;break}}p.box(s*22-3,82,z0-4,s*22+3,88,z0,BXCO+2);for(let k=0;k<=150;k++){const f=k/150,z=z0+f*62,y=86-f*8-f*f*78,r=1.4+f*5.5;for(let i=0;i<10+f*36;i++){const a=hash(k,i,s)*6.283,e=Math.sqrt(hash(i,k,3))*r,X=Math.round(s*22+Math.cos(a)*e),Y=Math.round(y+Math.sin(a)*e),Z=Math.round(z);if(Y>0)p(X,Y,Z,hash(X,Y,Z)<.75?BXCO:BXCO+8)}}}
  // 壩底到壩頂的電梯（示意）
  let zf=0;for(let z=60;z<150;z++)if(A(0,z)[0]<RJMYG){zf=z;break}zf=Math.max(zf,34);p.box(-3,0,zf-1,3,T+4,zf+5,AIR);for(let y=0;y<=T;y++)for(let x=-3;x<=3;x++)for(let z=zf-1;z<=zf+5;z++){const e=Math.abs(x)===3||z===zf-1||z===zf+5;if(e)p(x,y,z,z===zf+5&&Math.abs(x)<2&&y>0&&y<4?AIR:(Math.abs(x)===3&&z===zf-1||Math.abs(x)===3&&z===zf+5||y%12===0)?BXCO+2:TGLS)}p.box(-2,0,zf,2,0,zf+4,SBRICK);p.box(0,1,zf+2,0,T,zf+2,GLIFT);
  for(let z=2;z<=zf+5;z++)for(let x=-3;x<=3;x++){const[h,t]=A(x,z);if(h===RJMYC&&t<=7)continue;if(z>zf-1&&x===0&&z===zf+2){p(x,T,z,GLIFT);continue}p(x,T,z,SBRICK);for(let y=1;y<=3;y++)p(x,T+y,z,AIR);if(Math.abs(x)===3||z===zf+5)p(x,T+1,z,BXPN+1)}for(let x=-9;x<=9;x++)for(let z=zf+5;z<=zf+40;z++){p(x,0,z,Math.abs(x)<3?SBRICK:PALE);if(z<zf+38)for(let y=1;y<4;y++)if(Math.abs(x)<5)p(x,y,z,AIR)}
  // 東岸：車站休息室、往上的展望台（真的有 220 級，這裡每級高 1 公尺，做 40 級）
  const z1=A(200,63)[0]===RJMYC?63:60;for(let x=226;x<=250;x++)for(let z=z1-12;z<=z1+10;z++){for(let y=T-8;y<=T;y++)p(x,y,z,y===T?SBRICK:BXCO+1);for(let y=1;y<=9;y++)p(x,T+y,z,AIR)}
  for(let i=0;i<=40;i++)for(let z=0;z<4;z++){const x=240+z,Z=z1-13-i;for(let y=T-6;y<=T+i;y++)p(x,y,Z,y===T+i?SBRICK:BXCO+1);for(let y=1;y<=6;y++)p(x,T+i+y,Z,AIR);if(z===0||z===3)p(x,T+i+1,Z,BXPN+1)}for(let x=224;x<=246;x++)for(let z=-70;z<=-54;z++){const Z=z1+z;for(let y=T+28;y<=T+40;y++)p(x,y,Z,y===T+40?BXWD+1:BXCO+1);for(let y=41;y<=48;y++)p(x,T+y,Z,AIR);if(x===224||z===-70||x===246||z===-54&&(x<240||x>243))p(x,T+41,Z,BXPN+1)}p.box(226,T+41,z1-60,226,T+43,z1-60,LOG);p.box(226,T+43,z1-62,226,T+44,z1-58,BXWD+11);p.chest(244,T+41,z1-68,5,2);
  p.room(238,T+1,z1+2,249,T+5,z1+9,(x,y,z)=>z===z1+2&&Math.abs(x-243)<2&&y<T+4?AIR:y===T+3&&(x+z)%3?GLASS:BXCO);p.box(237,T+6,z1+1,250,T+6,z1+10,TERRA+2);p(243,T+5,z1+5,GLOW);p.chest(247,T+1,z1+7,4,1);
  for(let x=-60;x<=-40;x+=20)p(x,T+7,0,AIR);p.chest(6,1,zf+30,3,0)},
 // 雪之大谷：雪壁是地形，這裡做路面、立牌、巴士和室堂車站
 yuki(p){const X=z=>Math.round(rjmYsx(RJMYS[1]+z))-RJMYS[0];for(let z=-245;z<=250;z++){const c=X(z);for(let a=-4;a<=4;a++)p(c+a,0,z,a===1?BXCO+6:a>1?SNOWB:rkoMod(z,8)<4&&a===-2?BXCO:ROAD);if(rkoMod(z,20)===0){p.box(c+1,1,z,c+1,2,z,BXCO+5)}if(rkoMod(z,40)===10)p(c+5,3,z,SEALAN)}
  // 雪壁上一層一層的冰線和手印
  for(let z=-180;z<=180;z++)for(const s of[-1,1])for(let y=1;y<=22;y++){const x=X(z)+s*6;if(rjmYH(RJMYS[0]+x,RJMYS[1]+z)[0]<RJMYG+96+y)break;if(y%5===Math.floor(hash(1,y,s)*3))p(x,y,z,BXCO+(hash(z>>2,y,s)<.5?1:8));}
  // 高度牌
  {const x=X(0)+5;p.box(x,1,0,x,20,0,BXCO+5);for(let y=5;y<=20;y+=5)p.box(x,y,-1,x,y,1,BXCO);p.box(x,2,2,x,4,7,BXCO+9);p.box(x,3,3,x,3,6,BXCO)}
  const bus=(z,K)=>{const c=X(z)-2;for(let a=-1;a<=1;a++)for(let b=0;b<=10;b++)for(let y=1;y<=4;y++){const e=Math.abs(a)===1||b===0||b===10||y===4||y===1;p(c+a,y,z+b,!e?AIR:y===1?(b===2||b===8?BXCO+3:K):y===3?GLASS:y===4?BXCO:K)}};bus(-60,BXCO+7);bus(70,BXCO+9);
  // 室堂車站
  {const g=jaQ(p,-15,0,-248);for(let a=-32;a<=32;a++)for(let b=-26;b<=30;b++)g(a,0,b,SBRICK);g.room(-26,1,-22,26,13,4,(u,y,w)=>w===4&&Math.abs(u)<4&&y<5?AIR:y%4===3&&(u+w)%4?TGLS:(y%4===0?BXWD+11:BXCO+1));for(const y of[5,9])g.box(-25,y,-21,25,y,3,JAP);for(let b=-23;b<=5;b++)for(let a=-27;a<=27;a++)g(a,14+Math.round((14-Math.abs(b+9))*.35),b,BXCO+4);for(let a=-20;a<=20;a+=10)g(a,4,-9,GLOW);for(let i=0;i<5;i++)for(let b=-20;b<=-17;b++){g.box(-20+i,1,b,-20+i,i+1,b,SBRICK);for(let y=i+2;y<i+6;y++)g(-20+i,y,b,AIR)}g.chest(20,1,-18,5,1);g.chest(18,6,-18,4,2)}p.chest(X(120)-3,1,120,0,1)},
 // 上高地河童橋：木造吊橋長 36.6、寬 3.1
 kapp(p){for(let u=-19;u<=18;u++){const d=3+Math.round(1.2*(1-(u/18)**2));for(let y=1;y<=8;y++)for(let w=-1;w<=1;w++)p(u,d+y,w,AIR);for(let w=-1;w<=1;w++)p(u,d,w,BXWD+1);for(const s of[-2,2]){p(u,d,s,BXWD+11);p(u,d+1,s,BXWA+1);const c=d+1+Math.round(((u/17)**2)*6);for(let y=d+2;y<=c;y++)p(u,y,s,y===c?BXCO+2:rkoMod(u,3)===0?CHAIN:AIR)}}
  for(const x of[-19,18]){const o=Math.sign(x);for(const s of[-2,2]){p.box(x,-3,s,x,11,s,LOG);p.box(x-o,-3,s,x-o,2,s,STONE)}p.box(x,10,-2,x,10,2,LOG);p.box(x,8,-1,x,8,1,LOG);p.box(x,-3,-2,x,2,2,STONE);p.box(x,3,-1,x,3,1,BXWD+1);for(const s of[-2,2])for(let k=1;k<=9;k++)p(x+o*k,11-k,s,CHAIN);
   for(let k=1;k<=3;k++)for(let w=-3;w<=3;w++){p.box(x+o*k,-2,w,x+o*k,3-k,w,k===3?PALE:STONE);if(k===3)p(x+o*k,0,w,PALE);for(let y=4-k;y<=6;y++)if(Math.abs(w)<2)p(x+o*k,y,w,AIR)}for(let k=4;k<=24;k++)for(let w=-30;w<=30;w++)p(x+o*k,0,w,k<10||Math.abs(w)<4?PALE:hash(k,1,w)<.7?GRASS:MOSS)}
  // 兩岸的山屋、柳樹和落葉松
  for(const[U,W,f]of[[33,-16,-1],[33,16,-1],[-34,-15,1]]){const g=jaQ(p,U,0,W);g.room(-6,1,-9,6,10,9,(u,y,w)=>u===f*6&&Math.abs(w)<2&&y<4?AIR:y%4===3&&(u+w)%3?(hash(u,y,w)<.3?LITW:GLASS):y<2?STONE:y%4===0?BXWD+11:BXWD+1);g.box(-5,5,-8,5,5,8,JAP);for(let w=-10;w<=10;w++)for(let u=-7;u<=7;u++){const y=11+Math.round((7-Math.abs(u))*.8);g(u,y,w,TERRA+2);if(Math.abs(w)===9&&Math.abs(u)<=6)for(let k=11;k<y;k++)g(u,k,w,BXWD+1)}g(0,4,0,GLOW);if(U>0&&W>0)g.chest(-3,1,-6,4,1);if(U<0)g.chest(3,1,6,5,1)}
  for(const[a,b]of[[-24,14],[24,-28],[-26,-28],[25,29],[-27,26]])rjmTr(p,a,b,0,b>0?2:3);p(24,1,4,BXWD+11);p(24,2,4,LANTERN);p.box(23,1,-5,23,2,-5,LOG);p.box(23,3,-6,23,3,-4,BXWD+1);p.chest(0,5,0,0,2)},
 // 伊勢神宮宇治橋：長 101.8、寬 8.4，兩端各一座高 7.44 的神明鳥居
 uji(p){const y0=w=>2+Math.round(3*(1-(w/51)**2));for(let w=-51;w<=51;w++){const y=y0(w);for(let u=-4;u<=4;u++){for(let k=1;k<=7;k++)p(u,y+k,w,AIR);p(u,y,w,Math.abs(u)<4?BXWD+1:SANDSTONE)}for(const s of[-4,4]){p(s,y+1,w,rkoMod(w,6)===0?LOG:FENCE);if(rkoMod(w,6)===0)p(s,y+2,w,rkoMod(w,12)===0?COPG:BXWD+1)}if(rkoMod(w,8)===0)for(const u of[-3,0,3]){p.box(u,-5,w,u,y-1,w,LOG);p.box(-3,y-1,w,3,y-1,w,LOG)}}
  for(const s of[-1,1]){for(let k=1;k<=2;k++)for(let u=-4;u<=4;u++){p.box(u,-3,s*(51+k),u,2-k,s*(51+k),k===2?PALE:SBRICK);for(let y=3-k;y<9;y++)p(u,y,s*(51+k),AIR)}for(let k=53;k<=82;k++)for(let u=-12;u<=12;u++){p(u,0,s*k,Math.abs(u)<=5?PALE:hash(u,1,k)<.8?GRASS:MOSS);for(let y=1;y<9;y++)p(u,y,s*k,AIR)}
   // 神明鳥居
   const z=s*56;for(const u of[-4,4])p.box(u,1,z,u,6,z,BXWD+1);p.box(-6,7,z,6,7,z,BXWD+1);p.box(-4,5,z,4,5,z,BXWD+1);for(const u of[-9,9])rjmTr(p,u,s*66,0,3);p(-7,1,s*60,PALE);p(-7,2,s*60,LANTERN);p(7,1,s*60,PALE);p(7,2,s*60,LANTERN)}
  // 上游擋漂流木的木樁
  for(let w=-32;w<=32;w+=8){p.box(12,-5,w,12,3,w,LOG);p(12,4,w,BXCO+1)}p.chest(10,1,74,5,1);p.chest(-10,1,-74,4,0)},
 // 兼六園：霞池約 5,800 平方公尺、徽軫燈籠高 2.67、唐崎松高 10（掛著雪吊）
 kenr(p){const q=jaQ(p,0,0,0),E=(u,w)=>Math.hypot(u/45,w/41)+N.c.n2((u+300)/14,w/14)*.05;for(let u=-64;u<=64;u++)for(let w=-64;w<=64;w++){if(Math.hypot(u,w)>64)continue;const e=E(u,w),is=Math.hypot((u-8)/9,(w+4)/7);if(e<1&&is>1){for(let y=-3;y<=0;y++)q(u,y,w,y===-3?STONE:y<0?WATER:AIR);continue}q(u,0,w,e<1.05&&is>1?STONE:is<=1?MOSS:e>1.14&&e<1.24||Math.abs(u)<3&&w>41?PALE:hash(u,2,w)<.4?MOSS:GRASS)}
  // 蓬萊島、松樹
  for(const[u,w]of[[5,-5],[11,-2],[8,-8]])rjmTr(q,u,w,0,1);q.box(13,1,-3,13,2,-3,STONE);
  // 徽軫燈籠：一隻腳在水裡、一隻腳在岸上，旁邊是虹橋
  {const U=-12,W=39;q(U-1,-1,W,STONE);q(U-1,0,W,STONE);q(U-1,1,W,STONE);q(U+1,0,W+1,STONE);q(U+1,1,W+1,STONE);q.box(U-1,2,W,U+1,2,W+1,BXCO+2);q(U,3,W,LANTERN);q(U,4,W,BXCO+2);for(let k=-3;k<=3;k++)for(let a=0;a<2;a++){const y=Math.abs(k)<2?1:0;q(U+6+k,y,W+1+a,SBRICK);q(U+6+k,y+1,W+1+a,AIR);q(U+6+k,y+2,W+1+a,AIR)}}
  // 唐崎松＋雪吊
  for(const[U,W,H]of[[24,46,10],[-50,8,7],[46,30,7]]){q.box(U,1,W,U,H-1,W,LOG);for(let y=4;y<=H;y+=2){const r=Math.round((H-y)*.7+2);for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(a*a+c*c<=r*r&&hash(U+a,y,W+c)<.8&&(a||c))q(U+a,y,W+c,PINE)}q.box(U,H,W,U,H+4,W,BXWD+1);for(let k=0;k<12;k++){const t=k/12*6.283;for(let i=1;i<=16;i++){const f=i/16;q(Math.round(U+Math.cos(t)*f*8),Math.round(H+4-f*(H+2)),Math.round(W+Math.sin(t)*f*8),CHAIN)}}}
  // 內橋亭：半間在水上的茶屋
  {const g=jaQ(q,-38,0,-14);g.box(-8,1,-5,8,1,5,BXWD+1);for(const a of[-7,0,7])for(const b of[-4,4])g.box(a,-3,b,a,5,b,LOG);for(let a=-7;a<=7;a++)for(let b=-4;b<=4;b++){const e=Math.abs(a)===7||Math.abs(b)===4;for(let y=2;y<=5;y++)if(!(e&&y===5)&&!(e&&(a%7===0&&Math.abs(b)===4)))g(a,y,b,e&&y<4&&Math.abs(b)!==4?SHOJI:AIR);if(!e)g(a,1,b,TATAM)}for(let a=-9;a<=9;a++)for(let b=-6;b<=6;b++)g(a,6+Math.round((6-Math.abs(b))*.6),b,BXCO+3);g.box(-10,0,-1,-9,0,1,SBRICK);for(let b=-1;b<=1;b++)for(let y=2;y<5;y++)g(-7,y,b,AIR);g(0,5,0,LANTERN);g.chest(4,2,2,5,1)}
  // 噴水、櫻花、石燈籠
  q.disc(-46,0,-38,3,WATER);q.disc(-46,1,-38,3.6,STONE,2.7);q(-46,1,-38,FOUNTAIN);for(let k=0;k<14;k++){const t=k/14*6.283+.3,u=Math.round(Math.cos(t)*57),w=Math.round(Math.sin(t)*57);if(w>50||E(u,w)<1.26)continue;if(k%2)jaSak(q,u,0,w,4);else rjmTr(q,u,w,0,1)}for(const[u,w]of[[4,44],[-4,52],[50,-14],[30,-44]]){q(u,1,w,STONE);q(u,2,w,LANTERN);q(u,3,w,STONE)}q.chest(52,1,4,0,0)},
 // 東茶屋街：兩排二樓木格子茶屋、石板路和柳樹
 chay(p){for(let u=-62;u<=62;u++)for(let w=-44;w<=44;w++){if(Math.hypot(u,w)>76)continue;const s=Math.abs(w)<=4||Math.abs(w+35)<3||Math.abs(w-35)<3||Math.abs(u)<=3;p(u,0,w,s?((u>>1)+w&1?BXCO+2:SBRICK):PALE)}let i=0;for(const s of[-1,1])for(const[a,b]of[[-60,-5],[5,60]])for(let u=a;u<b-6;){const n=Math.min(8+(hash(u,s,3)*4|0),b-u);const z0=s>0?6:-17,z1=s>0?17:-6;rjmHs(p,u,u+n,z0,z1,-s,1,i);rjmHs(p,u,u+n,s>0?20:-31,s>0?31:-20,s,1,i+30);if(i%3===0)p.chest(u+2,1,s>0?14:-14,i%2?4:5,i%2);u+=n+1;i++}
  for(const[u,w]of[[-4,5],[4,-5]])rjmTr(p,u,w,0,2);for(let u=-54;u<=54;u+=12)for(const s of[-1,1]){p(u,1,s*4,BXWD+11);p(u,2,s*4,LANTERN)}}
};
rjmYT=thmAdd({k:'tateya1',real:1,H:352,n:'真實比例・立山與金澤',sn:'立山黑部通行證',d:'20 公尺高的雪壁、日本最高的黑部水壩、上高地、兼六園和伊勢宇治橋',in:'前面是金澤的兼六園；東邊往上走是雪之大谷，北邊峽谷裡有黑部水壩',R:860,G:RJMYG,sp:[0,30,0,.05],fr:[8,34],fb:BXWD+11,pad:4,col:rjmYcol,trees:rjmYtr,
 marks:[{k:'yuki',n:'雪之大谷',h:'東邊的高原上，走在兩面大雪牆中間',u:RJMYS[0],w:RJMYS[1],r:20,br:285,nf:1,g:RJMYG+96,lod:4,a:[12,60]},{k:'kuro',n:'黑部水壩',h:'北邊的峽谷，壩底有電梯可以上去',u:RJMYD[0],w:RJMYD[1],r:20,br:262,nf:1,g:RJMYG,lod:4,a:[0,96]},{k:'kapp',n:'上高地河童橋',h:'西邊的梓川上，後面是穗高連峰',u:RJMYK[0],w:RJMYK[1],r:20,r2:46,br:50,nf:1,g:RJMYG,lod:4,a:[27,0]},{k:'kenr',n:'金澤兼六園',h:'一進來的正前方，找找兩隻腳的石燈籠',u:RJMYN[0],w:RJMYN[1],r:64,br:68,lod:4,a:[0,60]},{k:'chay',n:'金澤東茶屋街',h:'兼六園西邊，兩排木格子老房子',u:RJMYH[0],w:RJMYH[1],r:76,br:78,lod:4,a:[0,40]},{k:'uji',n:'伊勢神宮宇治橋',h:'南邊的五十鈴川上，兩頭各有一座鳥居',u:RJMYU[0],w:RJMYU[1],r:20,r2:86,br:86,nf:1,g:RJMYG,lod:4,a:[0,-62]}],
 zone:(u,w)=>{if(w<-330&&Math.abs(u-100)<330)return'黑部峽谷';if(u>300)return'立山';if(u<-280)return w<-120?'穗高連峰':'上高地';if(w>200)return'伊勢';return w<-60?'金澤':'立山山腳'},loot:RJML,onStamp(n,N){if(n===N)achieve('rjmall2')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#7fb8e8',0,0,120,72);g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(0,8);g.lineTo(48,44);g.lineTo(40,72);g.lineTo(0,72);g.fill();g.beginPath();g.moveTo(120,4);g.lineTo(70,44);g.lineTo(80,72);g.lineTo(120,72);g.fill();for(let i=0;i<5;i++){R('#cfe0f0',0,20+i*10,38-i*2,1);R('#cfe0f0',84+i*2,18+i*10,40,1)}g.fillStyle='#50565e';g.beginPath();g.moveTo(56,44);g.lineTo(63,44);g.lineTo(82,72);g.lineTo(38,72);g.fill();R('#3aa06a',54,46,10,10);R('#fff',55,48,8,4)}});
for(const m of rjmYT.marks)if(RJMYB[m.k])m.build=RJMYB[m.k];
ACHV.push(['rjmall2','立山黑部通行證','走遍雪之大谷、黑部水壩、上高地、金澤和宇治橋']);
Object.assign(RCNSAY,{yuki:['這面雪牆最高可以到二十公尺，跟六、七層樓一樣高！','春天把路上的雪挖開，就變成雪的走廊。'],kuro:['黑部水壩高 186 公尺，是日本最高的水壩。','真的水壩每年夏天到秋天會放水給大家看。'],kapp:['河童橋長 36.6 公尺，後面那排高山是穗高連峰。'],kenr:['那盞石燈籠有兩隻腳，一隻踩在水裡喔。','松樹上的繩子叫「雪吊」，冬天可以保護樹枝不被雪壓斷。'],chay:['木頭格子很細，從外面不容易看到裡面。'],uji:['過了橋就是伊勢神宮，請慢慢走、小聲一點。','這座橋每二十年會重新蓋一次。']});
rjmYT.spawn=()=>rcnSpawn();
rjmYM.clear();
