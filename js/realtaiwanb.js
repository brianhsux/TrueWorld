'use strict';
/* 真實比例：台灣南部與東部。1 格 = 1 公尺，地面 G=12。兩個世界：台南高雄（tainan1）、太魯閣與阿里山（taroko1）。
   赤崁樓、龍虎塔、鵝鑾鼻燈塔已經在 realtaiwan.js 的 formosa1，這裡不重複。
   平面尺寸取自 OpenStreetMap 的輪廓，查不到的高度照照片比例估（NOTES.md 有標）。
   共用 realtaiwan.js 的工具：rtpR 轉向、rtpH 高度圖、rtpRf 中式屋頂、rtpTx 字牌、rtpCity 街廓 */
/* ---------- 共用工具 ---------- */
/* 只鋪表面的立體：f(x,y,z) 回傳方塊或 0，內部不填 */
function rtbSh(p,X,Y,Z,a,h,b,f){for(let y=0;y<=h;y++)for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const k=f(x,y,z);if(k&&(!f(x+1,y,z)||!f(x-1,y,z)||!f(x,y,z+1)||!f(x,y,z-1)||!f(x,y+1,z)||!f(x,y-1,z)))p(X+x,Y+y,Z+z,k)}}
/* 四面牆：k(c,y,邊) 決定每一格，c 是沿牆的座標 */
function rtbW(p,x0,y0,z0,x1,y1,z1,k){for(let y=y0;y<=y1;y++){for(let x=x0;x<=x1;x++){p(x,y,z0,k(x,y,0));p(x,y,z1,k(x,y,2))}for(let z=z0+1;z<z1;z++){p(x0,y,z,k(z,y,3));p(x1,y,z,k(z,y,1))}}}
/* 圓柱：柱礎、柱身、柱頭 */
function rtbC(p,x,y,z,h,k,c=k){p(x,y,z,c);for(let i=1;i<h;i++)p(x,y+i,z,k);p(x,y+h,z,c)}
/* ==================== 台南高雄（tainan1） ==================== */
const RTBA=[-554,258],RTBK=[-154,258],RTBS=[-394,258],RTBM=[-200,-250],RTBT=[366,314],RTBG=[-200,-620],RTBY=[-645,-250],RTBL=[126,258];
const RTBZ=[{k:'an',r:[-628,180,-481,335]},{k:'kong',r:[-228,180,-81,335]},{k:'shen',r:[-468,236,-321,279]},{k:'t85',r:[332,236,399,391]},{k:'lin',r:[92,236,159,279]}],rtbZ=(u,w)=>{for(const z of RTBZ)if(rtpI(u,w,z.r))return z.k;return null};
const rtbTown=(u,w)=>u>=-708&&u<=571&&w>=0&&w<=459&&!rtbZ(u,w);
const rtbSea=(u,w)=>w>484||u<-760+rtfN(u,w,50)*26;
/* 億載金城：四角有稜堡的方形砲台；a 是放大倍率，回傳在不在牆的範圍內 */
const rtbStar=(x,z)=>{x=Math.abs(x);z=Math.abs(z);return x<=52&&z<=52||x>=40&&z>=40&&z<=60+(x-40)*.375&&x<=60+(z-40)*.375};
function rtbFort(x,z,set){const G=RTG;if(rtbStar(x*1.3,z*1.3)){RTG0(set,G,Math.abs(x)<3||Math.abs(z)<3?BRICK:GRASS);return}if(rtbStar(x,z)){const o=!rtbStar(x*1.022,z*1.022),i=rtbStar(x*1.26,z*1.26),h=i?3:5;if(z>30&&Math.abs(x)<5){RTG0(set,G,BRICK);return}set(0,BEDROCK);for(let y=1;y<G+h;y++)set(y,o||!rtbStar(x*1.05,z*1.05)?BRICK:DIRT);set(G+h,o?BRICK:GRASS);if(o)set(G+h+1,BRICK);return}
  if(rtbStar(x/1.19,z/1.19)){const e=!rtbStar(x/1.175,z/1.175);set(0,BEDROCK);for(let y=1;y<(e?12:7);y++)set(y,STONE);for(let y=e?12:7;y<12;y++)set(y,WATER);if(e)set(12,SBRICK);return}RTG0(set,G,Math.abs(x)<4&&z>0?BXCO+1:GRASS)}
/* 奇美博物館前的湖，橋從中間跨過去 */
const rtbLake=(u,w)=>Math.hypot((u+405)/62,(w+250)/104)+rtfN(u,w,40)*.05;
const RTBX=RTBG[0];/* 佛陀紀念館的中軸朝東，本館中心在 RTBX */
function rtbBud(u,w,set){const x=u-RTBX,a=Math.abs(w-RTBG[1]),G=RTG;let b=GRASS,t=0;
  if(x>62&&x<=218&&a<=47){b=(a%12===0||x%12===0)?BXCO+2:(x+a)&1?BXCO+1:CALCITE;if(a===47&&x%4===0)t=BXWA+3}
  else if(x>218&&x<592&&a<=8)b=a===8?BXCO+2:(x%16===0||a===3)?BXCO+2:(x&1)===(a&1)?CALCITE:BXCO+1;
  else if(x>205&&x<592&&a<72&&a>=30&&a<62)b=(x+a)%6===0?BXCO+1:SANDSTONE;
  else if(x>-180&&x<=62&&a<=74)b=x%10===0||a%10===0?BXCO+2:BXCO+1;
  else if(x>=592&&a<60)b=x%8===0||a%8===0?BXCO+2:BXCO+1;
  else if(a<30&&x>218&&x<592){if(a===9||a===29)t=LEAVES;else if(hash(u,3,w)<.03)t=WFL+(hash(u,1,w)*6|0)}
  RTG0(set,G,b);if(t)set(G+1,t)}
function rtbCol(u,w,set){if(rtbTown(u,w)){rtpCur=(a,b)=>!rtbTown(a-64000,b-44800);rtpCity(u+64000,w+44800,set);return}const G=RTG;
  if(rtbSea(u,w)){const h=w>484&&w<487?11:u>-700?5:Math.max(4,9-((-740-u)/12|0));set(0,BEDROCK);for(let y=1;y<=h;y++)set(y,w>484&&w<487?STONE:SAND);for(let y=h+1;y<=11;y++)set(y,WATER);return}
  const z=rtbZ(u,w);if(z==='an'){const x=u-RTBA[0],v=w-RTBA[1];RTG0(set,G,Math.abs(x)<4&&v>40||Math.abs(v-44)<3?BRICK:(Math.hypot(x+38,v-20)<44&&Math.abs(v-26)<3)?BXCO+1:GRASS);if(rtbN(u,w)<.02)set(G+1,WFL+(hash(u,2,w)*6|0));return}
  if(z==='kong'){const x=u-RTBK[0],v=w-RTBK[1];RTG0(set,G,Math.abs(x)<3||Math.abs(v-22)<3||Math.abs(x-46)<12&&v<10?(u&1?BRICK:TERRA+2):v<30&&Math.abs(x)<34?BXCO+1:GRASS);return}
  if(z){RTG0(set,G,z==='shen'?(Math.abs(w-257.5)<3?(rtpM(u,4)===0?SBRICK:COBBLE):BXCO+1):(rtpM(u,4)===0||rtpM(w,4)===0?BXCO+2:BXCO+1));return}
  if(w>459){RTG0(set,G,w>480?SBRICK:rtpM(u+w,5)?BXCO+1:BXCO+2);if(w===483&&u%6===0)set(G+1,BXCO+3);return}
  if(u<-700&&w>-60){RTG0(set,G,SAND);return}
  if(Math.abs(w-RTBG[1])<78&&u>RTBX-190&&u<RTBX+640){rtbBud(u,w,set);return}
  if(Math.abs(u-RTBY[0])<92&&Math.abs(w-RTBY[1])<92){rtbFort(u-RTBY[0],w-RTBY[1],set);return}
  // 都會公園：奇美博物館前的草地和湖
  if(u>-575&&u<-80&&w>-420&&w<-85){const l=rtbLake(u,w),v=Math.abs(w-RTBM[1]);if(l<1){set(0,BEDROCK);const h=l>.94?9:6;for(let y=1;y<=h;y++)set(y,STONE);for(let y=h+1;y<12;y++)set(y,WATER);return}
    const x=u-RTBM[0];RTG0(set,G,x<-86&&v<9||x>-146&&x<-84&&v<66||Math.hypot(x+290,v)<30?((u&3)===0||(w&3)===0?BXCO+2:CALCITE):GRASS);if(x>-140&&x<-92&&v>12&&v<60)set(G,(v%14<2||(x+140)%16<2)?CALCITE:GRASS),(v%14===2||v%14===13)&&(x+140)%16>=2&&set(G+1,LEAVES);return}
  // 嘉南平原：一塊一塊的田
  const a=Math.floor(u/44),b=Math.floor(w/30),q=hash(a,b,5),e=rtpM(u,44)<2||rtpM(w,30)<1;if(w<-85||w>-85&&(u<-708||u>571)||w<0){RTG0(set,G,e?DIRT:GRASS);if(!e&&!rtpFar){const h=hash(u,1,w);if(q<.45){if(rtpM(w,2)===0&&h<.8)set(G+1,q<.2?TALLGRASS:CANE)}else if(q<.62&&h<.35)set(G+1,WFL+(q*100|0)%6);else if(h<.05)set(G+1,TALLGRASS)}return}
  RTG0(set,G,GRASS)}
const rtbN=(u,w)=>hash(u,9,w);
function rtbTrees(u,w,put){const G=RTG;if(rtbTown(u,w)){rtpTrees2(u,w,put);return}if(rtbSea(u,w))return;const q=hash(u,7,w),ball=(r,t,k=LEAVES)=>{for(let y=1;y<=t;y++)put(u,G+y,w,LOG,1);rtpBall(put,u,G+t+1,w,r,k,r*.7)},palm=t=>{for(let y=1;y<=t;y++)put(u,G+y,w,BXWD+24,1);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let i=1;i<4;i++)put(u+a*i,G+t+(i===3?0:1),w+c*i,LEAVES);put(u,G+t+1,w,LEAVES)};
  const z=rtbZ(u,w);if(z==='an'){const x=u-RTBA[0],v=w-RTBA[1];if((Math.abs(x)>66||v>52||v<-58)&&Math.abs(x)>6&&q<.02)ball(3,4);return}
  if(z==='kong'){const x=u-RTBK[0],v=w-RTBK[1];if((v>40&&Math.abs(x)>11||v<-55||Math.abs(x)>67)&&q<.022&&Math.hypot(x,v-69)>19&&!(x>32&&x<60&&v<14))ball(4.2+hash(u,1,w)*1.5,6);return}if(z)return;
  if(w>459){if(w===470&&rtpM(u,14)===0)palm(8);return}if(u<-700&&w>-60){if(q<.004)palm(7);return}
  if(Math.abs(w-RTBG[1])<78&&u>RTBX-190&&u<RTBX+640){const x=u-RTBX,a=Math.abs(w-RTBG[1]);if(a===12&&x>225&&x<585&&x%14===0)ball(2.6,5);else if(a>66&&q<.03&&(x>70||x<-182))ball(3,5);return}
  if(Math.abs(u-RTBY[0])<92&&Math.abs(w-RTBY[1])<92){const x=u-RTBY[0],v=w-RTBY[1];if(rtbStar(x*1.36,v*1.36)&&Math.abs(x)>7&&Math.abs(v)>7&&q<.008)ball(3.6,5);return}
  if(u>-575&&u<-80&&w>-420&&w<-85){const x=u-RTBM[0],v=Math.abs(w-RTBM[1]);if(rtbLake(u,w)<1.08)return;if(v===14&&x<-88&&x>-146&&x%12===0){for(let y=1;y<=8;y++)rtpBall(put,u,G+y,w,Math.max(.6,(9-y)*.28),PINE,.6);return}if((v>98||x<-310)&&q<.012)ball(3+hash(u,1,w),5);return}
  if(q<.0016)ball(3.4,5);else if(q<.0024&&u<300)palm(9)}

const RTBB={
 anping(p){const B=BRICK,W=BXCO;/* 兩層紅磚臺基，上面是陳列館（23×25），西北角是白牆紅尖頂的瞭望台（9×9） */
  const O=20,te=(a,b,y0,y1)=>{for(let x=-a;x<=a;x++)for(let z=-b;z<=b;z++){const e=Math.abs(x)===a||Math.abs(z)===b;for(let y=y0;y<=y1;y++)if(e)p(O+x,y,z,(y-y0)%4===3?TERRA+2:B);p(O+x,y1,z,e?B:(x+z)&1?TERRA+2:B);if(e)p(O+x,y1+1,z,(x+z)%3===0?B:TTIL)}};te(36,34,1,4);te(24,24,5,8);
  for(let i=0;i<4;i++){p.box(O-4,1,35+i,O+4,4-i,35+i,SBRICK);p.box(O-4,5,25+i,O+4,8-i,25+i,SBRICK)}for(const y of[5,9])p.box(O-4,y,y===5?34:24,O+4,y+1,y===5?34:24,AIR);for(const s of[-1,1]){p.box(O+s*5,1,35,O+s*5,5,38,B);p.box(O+s*5,5,25,O+s*5,9,28,B)}
  // 陳列館：紅磚牆、白色拱廊、紅瓦四坡頂
  rtbW(p,O-11,9,-16,O+11,14,8,(c,y,s)=>y===14?W:s===2&&Math.abs(c-O)<2&&y<13?AIR:(c+40)%4===0?W:y>9&&y<13?GLASS:B);for(let x=-14;x<=14;x++)for(let z=-19;z<=11;z++){const e=Math.abs(x)===14||z===-19||z===11;if(e){const c=Math.abs(x)===14?z:x;if((c+40)%4===0)p.box(O+x,9,z,O+x,13,z,W);p(O+x,13,z,W);p(O+x,14,z,B)}p(O+x,15,z,BXWD+9)}rtpH(p,O,15,-4,15,16,(x,z)=>{const d=Math.min(15-Math.abs(x),16-Math.abs(z));return d<0?null:d*.55},(x,z)=>(Math.abs(15-Math.abs(x)-16+Math.abs(z))<1)?BXCO+4:(x+z)&1?TERRA:TERRA+2);
  for(let x=-8;x<=8;x+=4){p(O+x,9,-14,BOOKSH);p(O+x,10,-14,BOOKSH);p(O+x,14,-4,GLOW)}p.box(O-3,9,-6,O+3,9,-3,BXWD+9);p(O-1,10,-5,BXCO+2);p(O+1,10,-4,BRICK);p.chest(O+8,9,-12,5,1);
  // 瞭望台
  const X=O-19,Z=-15;for(let y=5;y<=27;y++){const r=y<9?4:3;rtbW(p,X-r,y,Z-r,X+r,y,Z+r,(c,Y,s)=>{const o=c-(s&1?Z:X);return y<9?(y===8?W:B):s===2&&o===0&&y<11?AIR:Math.abs(o)===r?W:y%6===1&&o===0||y%6===2&&o===0?GLASS:y%6===5?BXCO+1:W});p.box(X-r+1,y,Z-r+1,X+r-1,y,Z+r-1,AIR)}p.box(X-3,8,Z-3,X+3,8,Z+3,BXCO+1);p.box(X,9,Z+3,X,10,Z+4,AIR);
  p.box(X-5,24,Z-5,X+5,24,Z+5,W);rtbW(p,X-5,25,Z-5,X+5,25,Z+5,c=>BXWA+3);p.box(X-2,24,Z-2,X+2,24,Z+2,BXWD+1);p.box(X-1,25,Z+3,X+1,26,Z+3,AIR);rtbW(p,X-3,27,Z-3,X+3,28,Z+3,(c,y)=>y===27&&c&1?GLASS:W);
  for(let i=0;i<=9;i++){const r=4.6*Math.pow(1-i/9,.8);p.disc(X,29+i,Z,r,(a,c)=>Math.hypot(a,c)>r-1.4||i===0?BXCO+4:0||AIR)}p.box(X,38,Z,X,40,Z,LROD);for(let y=9;y<=25;y++)p(X-2,y,Z-2,GLIFT);p(X+1,23,Z,LANTERN);p.chest(X+2,25,Z-1,0,1);
  // 熱蘭遮城殘壁：68 公尺長的老紅磚牆，樹根爬滿牆面
  for(let x=-72;x<=-5;x++){const h=6+Math.round(3*hash(x>>2,1,3)+1.5*Math.sin(x/7));for(let y=1;y<=h;y++)for(let z=0;z<2;z++)if(!(y>h-2&&hash(x,y,z)<.25))p(x,y,20+z,hash(x>>1,y,z)<.13?MOSSY:hash(x,y,z+4)<.18?SBRICK:BRICK)}for(const x of[-61,-34]){for(let y=1;y<=8;y++)for(let a=-4;a<=4;a++)if(hash(a,y>>1,x)<.55-Math.abs(a)*.09)p(x+a,y,22,LOG);gtBall(p,x,12,21,5,LEAVES,3.4)}for(const x of[-50,-22])p.box(x-1,1,20,x+1,3,21,AIR);
  // 古砲和鄭成功立像
  for(const x of[-10,2,38,50]){p(x,5,31,BXWD+9);p(x,6,30,BXCO+3);p(x,6,31,BXCO+3);p(x,6,32,BXCO+3)}for(const x of[12,28]){p(x,9,20,BXWD+9);p.box(x,10,19,x,10,22,BXCO+3)}p.box(18,1,52,22,3,56,BXCO+1);p.box(19,4,53,21,8,55,BXCO+2);p.box(19,8,53,21,9,55,BXCO+1);p(20,10,54,BXCO+1);p(20,11,54,BXCO+2);for(const[x,z]of[[-30,44],[8,44],[32,44],[64,30]])rtpLp(p,x,z,5);p.box(40,1,60,48,4,64,AIR);rtpTx('tainan1','安平古堡',20.5,3,35.06+4,0,7,1.5,{m:'anping',big:1,bg:'#7a2018',fg:'#ffe9b0'})},
 kong(p){const R=BXCO+4,O=[BXCO+5,TERRA],W=BXCO;/* 大成殿在院子中央；z 往南是大成門、禮門義路、泮池 */
  // 大成殿 14×25（含前面的丹墀），重簷歇山，紅牆不開窗
  p.box(-11,1,-12,11,1,16,BXCO+1);rtbW(p,-11,2,-12,11,2,16,(c)=>BXWA+3);for(const z of[17])p.box(-2,1,z,2,1,z,BXSL);p.box(-2,2,16,2,2,16,AIR);rtbW(p,-7,2,-9,7,8,5,(c,y,s)=>s===2&&Math.abs(c)<4&&y<7?(Math.abs(c)===3?BXWD+9:AIR):s===2&&Math.abs(c)===5&&y>3&&y<7?BXWD+20:R);p.box(-6,2,-8,6,8,4,AIR);p.box(-6,1,-8,6,1,4,TERRA+2);
  for(let x=-10;x<=10;x++)for(let z=-12;z<=8;z++){const d=Math.min(10-Math.abs(x),z+12,8-z);if(d<=4)p(x,9+Math.round(d*.5+(Math.abs(x)>8&&(z<-10||z>6)?1.6:0)),z,(Math.abs(x)>6?z:x)&1?O[0]:O[1]);if(d===4)p(x,10,z,R)}rtbW(p,-6,10,-8,6,13,4,(c,y)=>y===13?BXCO+9:c%3===0?R:BXWD+20);rtpRf(p,0,14,-2,9,8,5,{k:O,r:R,g:.4,l:1.6,t:1,gb:R,dec:1,rh:2});p.box(0,20,-2,0,23,-2,BXCO+7);p(0,24,-2,GOLDL);for(const s of[-1,1])for(const y of[21,23])p(s,y,-2,BXCO+6);
  p.box(-1,2,-7,1,3,-6,BXWD+9);p.box(0,4,-7,0,6,-7,BXCO+4);for(const x of[-4,4]){p.box(x,2,-5,x,8,-5,BXWD+8);p.box(x,2,1,x,8,1,BXWD+8);p(x,8,-2,LANTERN)}for(let i=0;i<4;i++)p.box(-5+i*3,8,2,-4+i*3,8,2,BXCO+3);p.chest(5,2,-7,5,1);
  // 東西廡和大成門（24×8），圍成四合院
  for(const s of[-1,1]){for(let z=-22;z<=20;z++)for(let x=16;x<=22;x++){const e=x===22||z===-22||z===20;p(s*x,1,z,BXCO+1);for(let y=2;y<=5;y++)p(s*x,y,z,e?R:x===16&&z%4===0?BXWD+8:AIR)}rtpH(p,s*19,6,-1,5,22,(x,z)=>(5-Math.abs(x))*.6,(x,z)=>x===0?R:z&1?O[0]:O[1])}p.box(-15,2,-22,15,5,-22,R);p.box(-15,6,-22,15,6,-22,O[0]);
  for(let x=-12;x<=12;x++)for(let z=21;z<=28;z++){const e=Math.abs(x)===12||z===24;p(x,1,z,BXCO+1);for(let y=2;y<=6;y++)p(x,y,z,e?(z===24&&[0,6].some(c=>Math.abs(Math.abs(x)-c)<2)&&y<6?AIR:R):AIR)}rtpRf(p,0,7,24,14,6,3,{k:O,r:R,g:0,l:.6,t:.7,gb:R});p.box(-2,1,29,2,1,29,BXSL);
  // 明倫堂（13×18）、文昌閣（9×9，三層：一樓方、二樓圓、三樓八角）
  rtbW(p,22+3,1,-4,37,6,13,(c,y,s)=>s===2&&Math.abs(c-31)<5&&y<6?((c-31)%4===0?BXWD+8:AIR):y===1?SBRICK:W);p.box(26,1,-3,36,6,12,AIR);p.box(26,2,-3,36,5,-3,BXCO);for(let x=26;x<=36;x+=2)for(let y=3;y<6;y++)p(x,y,-3,BXCO+3);rtpRf(p,31,7,4,8,11,4,{k:O,r:R,g:0,l:1,t:1.4,gb:W});for(const z of[2,8])p(31,6,z,LANTERN);
  {const X=46,Z=-19;p.box(X-5,1,Z-5,X+5,1,Z+5,SBRICK);rtbW(p,X-4,2,Z-4,X+4,6,Z+4,(c,y,s)=>{const o=c-(s&1?Z:X);return s===2&&Math.abs(o)<2&&y<5?AIR:y>2&&y<5&&Math.abs(o)===2?GLASS:BRICK});p.box(X-3,2,Z-3,X+3,6,Z+3,AIR);p.box(X-1,1,Z+6,X+1,1,Z+6,BXSL);p.box(X-3,7,Z-3,X+3,7,Z+3,BXWD+1);for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){const d=6-Math.max(Math.abs(x),Math.abs(z));if(d<3)p(X+x,7+(d>1?1:0)+(Math.abs(x)>4&&Math.abs(z)>4?1:0),Z+z,(x+z)&1?O[0]:O[1])}
   for(let y=8;y<=11;y++)p.disc(X,y,Z,3,(a,c)=>Math.hypot(a,c)>2.3?((Math.abs(a)<1||Math.abs(c)<1)&&y<11&&y>8?GLASS:W):AIR);rtfEv(p,X,11,Z,3,2,O[0],O[1],1,1);p.disc(X,12,Z,3,BXWD+1);for(let y=13;y<=16;y++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const d=rtfO(a,c);if(d<=3)p(X+a,y,Z+c,d>2?(y>13&&y<16&&(!a||!c)?GLASS:R):AIR)}rtpH(p,X,17,Z,5,5,(a,c)=>{const d=rtfO(a,c);return d>5?null:4.5*Math.pow(1-d/5,1.2)+(d>4?.8:0)},(a,c)=>(a+c)&1?O[0]:O[1]);p.box(X,22,Z,X,23,Z,BXCO+7);for(let y=2;y<=13;y++)p(X-2,y,Z-1,GLIFT);p(X+2,6,Z,LANTERN);p(X+1,16,Z,LANTERN);p.chest(X+2,13,Z,0,2)}
  // 禮門、義路和半月形的泮池（29×10）
  for(const s of[-1,1]){for(const a of[-2,2])p.box(s*19+a,1,38,s*19+a,5,38,R);p.box(s*19-3,6,37,s*19+3,6,39,O[0]);p.box(s*19-2,7,38,s*19+2,7,38,O[1]);p.box(s*19-2,5,38,s*19+2,5,38,BXCO+9)}for(let x=-15;x<=15;x++)for(let z=0;z<=10;z++){const d=Math.hypot(x/14.5,z/10);if(d>1.06)continue;p(x,0,64+z,d>.9||z===0?SBRICK:WATER);p(x,-1,64+z,d>.9||z===0?SBRICK:WATER);p(x,-2,64+z,STONE);if(d>.9||z===0)p(x,1,64+z,BXWA+3)}for(const x of[-6,5])p(x,1,67,LILY);
  // 紅色圍牆和東大成坊（全臺首學）
  for(let x=-60;x<=62;x++)for(const z of[-50,46]){if(z===46&&Math.abs(x)<4)continue;p.box(x,1,z,x,3,z,R);p(x,4,z,O[x&1])}for(let z=-50;z<=46;z++)for(const x of[-60,62]){if(x===62&&Math.abs(z-28)<4)continue;p.box(x,1,z,x,3,z,R);p(x,4,z,O[z&1])}{const X=62;for(const z of[23,33]){p.box(X-1,1,z,X+1,7,z,R)}for(const z of[26,30])p.box(X,1,z,X,7,z,BXWD+8);p.box(X,6,23,X,7,33,R);rtpRf(rtpR(p,1,X,0,28),0,8,0,8,3,3,{k:O,r:R,g:0,l:1.6,t:1.6,gb:R,dec:1,rh:2});rtpTx('tainan1','全臺首學',X+1.55,6.9,28.5,1,4.4,1.3,{m:'kong',big:1,bg:'#1c1c22',fg:'#ffd75a'})}},
 shen(p){/* 神農街：兩側是兩層樓的長條木造街屋，石板路寬約 4.5 公尺，西端是藥王廟 */
  const nm=['永川大轎','水仙花','五條港','慕紅豆','老街茶房','木子手作','小滿食堂','舊來發','神農油飯','太古咖啡','花雨工坊','南河港行','古早燈籠','藥草舖'];let i=0;for(const s of[-1,1])for(let x=-60;x<72;){const n=4+(hash(i,s+3,2)*2.4|0),q=hash(i,s+5,8),k=[BXCO,TERRA+1,BXCO+1,BRICK,CALCITE][q*5|0],wd=q<.6?BXWD+9:BXWD+1,H=q<.7?7:8,z=d=>s*(3+d)-(s>0?0:1),nx=Math.min(72,x+n);
    for(let a=x;a<nx;a++)for(let d=0;d<19;d++){const e=a===x||a===nx-1,f=d===0,bk=d===18,c=a-x;p(a,0,z(d),TERRA+2);for(let y=1;y<=H;y++){let b=AIR;if(y===4)b=wd;else if(f)b=e?(y<4?k:wd):y<4?(c===(n>>1)&&y<3?AIR:y===3?wd:c&1?wd:GLASS):y===5?wd:y<H?(c&1?BXWD+9:SHOJI):wd;else if(e||bk)b=y<4||q<.5?BRICK:k;p(a,y,z(d),b)}p(a,H+1+Math.round((9-Math.abs(d-9))*.34),z(d),d===9?BXCO+2:a&1?KWARA:TERRA);if(e)for(let y=H+1;y<H+1+Math.round((9-Math.abs(d-9))*.34);y++)p(a,y,z(d),k)}
    for(let a=x;a<nx;a++)p(a,4,z(-1),q<.5?FENCE:wd);p(x+1,3,z(-1),i%2?TWLAN:LANTERN);p(x,1,z(-1),FPOT);if(q>.3)p(nx-1,1,z(-1),q>.6?FPOT:BARREL);p(x+(n>>1),3,z(6),LANTERN);p(x+1,1,z(4),DTAB);p(nx-2,1,z(8),BOOKSH);rtpTx('tainan1',nm[i%14],x+n/2,5.4,s>0?257.5+2.94-258+.5:257.5-2.94-258+.5,s>0?2:0,Math.min(3.6,n-1),.9,{m:'shen',bg:['#3a2416','#6a1c14','#24402c'][i%3],fg:'#ffe2a0'});i++;x=nx}
  p.box(6,1,14,6,2,15,AIR);p.chest(8,1,12,4,0);
  // 藥王廟：街底，朝東
  const q=rtpR(p,1,-67,0,0);for(let x=-7;x<=7;x++)for(let z=-7;z<=3;z++){const e=Math.abs(x)===7||z===-7,f=z===1;q(x,0,z,BXCO+1);for(let y=1;y<=5;y++)q(x,y,z,e||f&&!(Math.abs(x)<2||Math.abs(Math.abs(x)-4)<1)?BXCO+4:f&&y>4?BXCO+4:AIR)}for(const x of[-5,-2,2,5])q.box(x,1,3,x,5,3,STONE);rtpRf(q,0,6,-2,8,6,4,{g:0,k:[BXCO+5,TERRA],r:BXCO+4,t:1.6,l:1.4,gb:BXCO+4,dec:1,rh:2});q.box(-1,1,-6,1,2,-5,BXWD+9);q(0,3,-6,CANDLE+2);q(0,5,-2,GLOW);for(const x of[-3,3])q(x,4,3,TWLAN);rtpTx('tainan1','藥王廟',-62.94,5.6,.5,1,4,1.2,{m:'shen',big:1,bg:'#20346e',fg:'#ffd75a'});
  for(let x=-56;x<70;x+=14)for(let z=-2;z<=1;z++){p(x,8,z,CHAIN);if(z===-1)p(x,7,z,TWLAN)}},
 chimei(p){p=rtpR(p,3);/* 正面朝西。正面寬 157、全深 173（含兩翼），圓頂高約 42，上面有 4.2 公尺的天使像 */
  const W=BXCO,L=BXCO+1,C=CALCITE,R=BXCO+2;const fac=(c,y,H)=>{const m=((c%8)+8)%8;return y<=3?(y===3?L:C):y===12||y===13?L:y>=H-2?(y===H?W:L):m<2?W:y>4&&y<11?(m>3&&m<7?(y===10&&m!==5?W:GLASS):W):y>14&&y<20?(m>3&&m<7?GLASS:W):W};
  const blk=(x0,z0,x1,z1,H)=>{rtbW(p,x0,1,z0,x1,H,z1,(c,y)=>fac(c,y,H));for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=x===x0||x===x1||z===z0||z===z1;if(!e)p(x,H-1,z,R);else p(x,H+1,z,(x+z)%3===0?W:BXWA+3)}};
  blk(-78,-86,78,34,24);blk(-78,34,-46,86-32+20,24);blk(46,34,78,74,24);
  // 中央門廊：六根愛奧尼柱、三角楣、大台階
  p.box(-24,1,34,24,3,52,C);for(let i=0;i<4;i++)p.box(-24,1,53+i,24,3-i,53+i,L);for(let x=-20;x<=20;x+=8){for(const z of[49])for(let y=4;y<=19;y++)p.disc(x,y,z,y<5||y>18?1.4:1,W);}p.box(-23,20,34,23,23,51,W);p.box(-23,20,51,23,20,51,L);for(let x=-24;x<=24;x++){const h=Math.round((24-Math.abs(x))*.4);for(let z=34;z<=52;z++)p(x,24+h,z,L);for(let y=24;y<24+h;y++)p(x,y,50,y===24?L:(hash(x,y,1)<.35?C:W))}for(const x of[-24,24,0]){p(x,25+(x?0:10),51,W);p.box(x,26+(x?0:10),51,x,28+(x?0:10),51,C)}
  p.box(-5,4,34,5,15,34,AIR);for(let x=-5;x<=5;x++)for(let y=12;y<=15;y++)if(Math.hypot(x,y-10)>5.6)p(x,y,34,W);for(const s of[-1,1])p.box(s*6,4,34,s*6,14,35,L);
  // 繆思大廳：石柱列、大理石地板，中央是圓頂
  for(let x=-22;x<=22;x++)for(let z=-46;z<=33;z++){const e=Math.abs(x)===22||z===-46;p(x,3,z,(x+z)%8===0||(x-z)%8===0?BXCO+3:(x+z)&1?C:W);for(let y=4;y<=20;y++)p(x,y,z,e?(y===12||y===20?BXCO+6:y<5?R:W):AIR);if(!e&&Math.hypot(x,z+6)>17)p(x,21,z,(x%6===0||z%6===0)?BXCO+6:W)}for(let z=-40;z<=30;z+=7)for(const s of[-1,1]){rtbC(p,s*18,4,z,15,z%2?W:C,BXCO+6);p(s*18,20,z,W);p(s*12,20,z,GLOW);p.box(s*21,6,z+3,s*21,9,z+4,[BXWD+9,BXCO+9,BXCO+12,TERRA][Math.abs(z)%4])}p.box(-3,4,-44,3,5,-41,C);p.box(-1,6,-43,1,8,-42,W);p(0,9,-42,W);p.box(-2,3,-40,2,3,33,BXCO+4);
  // 圓頂：鼓座一圈柱子，頂上是天使
  const Z=-6;for(let y=21;y<=31;y++)p.disc(0,y,Z,18,(a,c)=>{const d=Math.hypot(a,c),t=(Math.atan2(a,c)*12/Math.PI+48)%2;return d>17?(y<23||y>29?L:t<1?W:GLASS):AIR});p.disc(0,24,Z,20.4,(a,c)=>Math.hypot(a,c)>17?L:AIR);p.disc(0,32,Z,19.4,(a,c)=>Math.hypot(a,c)>15.5?W:AIR);for(let y=33;y<=41;y++){const r=17*Math.sqrt(Math.max(0,1-Math.pow((y-32)/10.2,2)));p.disc(0,y,Z,r,(a,c)=>{const d=Math.hypot(a,c),r2=17*Math.sqrt(Math.max(0,1-Math.pow((y-31)/10.2,2)));return d>r2-1.2?(((Math.atan2(a,c)*8/Math.PI+32)%2)<.35?W:BXCO+8):AIR})}p.disc(0,42,Z,3,W);p.box(0,43,Z,0,45,Z,GOLDL);p(0,46,Z,W);for(const s of[-1,1]){p(s,45,Z,GOLDL);p(s*2,46,Z,GOLDL)}for(const a of[-9,9])p(a,30,Z,GLOW);p.disc(0,3,Z,6,(a,c)=>Math.hypot(a,c)>4.6?BXCO+6:(a+c)&1?BXCO+3:W);
  p.chest(8,4,-40,5,2);p.chest(-20,4,10,1,1);for(const s of[-1,1])for(const z of[-20,10]){p.box(s*9,4,z,s*9,4,z,L);p.box(s*9,5,z,s*9,6,z,W);p(s*9,7,z,C)}},
 t85(p){p=rtpR(p,1);/* 高雄 85 大樓：樓頂 347.5、天線 378。兩翼從裙樓往上，中間空著，到 35 樓以上才合成一棟，像「高」字 */
  const K=BXCO+1,S=TERRA+1,F=(c,y)=>y%4===0?K:(c%5===0?S:hash(c>>2,y>>2,5)<.13?LITW:TGLS),box=(x0,z0,x1,z1,y0,y1)=>{rtbW(p,x0,y0,z0,x1,y1,z1,(c,y)=>y===y1?S:F(c,y));p.box(x0+1,y1,z0+1,x1-1,y1,z1-1,BXCO+2)};
  // 裙樓 144×67，高 50
  rtbW(p,-72,1,-33,72,50,33,(c,y,s)=>y<8?((c%6===0)?K:s===0||s===2&&Math.abs(c)>9||s&1?TGLS:AIR):y%10===0||y===50?K:c%12===0?S:y%5===2?K:hash(c>>2,y/5|0,s)<.16?LITW:TGLS);p.box(-71,50,-32,71,50,32,BXCO+2);for(const s of[-1,1])p.box(s*66-3,51,-28,s*66+3,51,28,GRASS);
  // 兩翼
  for(const s of[-1,1]){const a=s>0?12:-46,b=s>0?46:-12;box(a,-20,b,20,51,158);for(const e of[a,b])for(const z of[-20,20])p.box(e,51,z,e,158,z,S);for(let i=0;i<4;i++)rtbW(p,a+2+i*2,159+i*3,-18+i*2,b-2-i*2,161+i*3,18-i*2,(c,y)=>y%3===2?K:TGLS);p.box(a+8,171,-12,b-8,171,12,BXCO+2)}
  // 中央塔身：從 140 公尺高往上，底部是斜撐
  for(let i=0;i<10;i++)rtbW(p,-22,136+i,-20,22,136+i,20,(c,y,e)=>e&1?K:Math.abs(c)<12&&Math.abs(c)<11-i?AIR:K);p.box(-21,146,-19,21,146,19,BXCO+2);const ST=[[23,20,146,268],[20,18,268,300],[17,16,300,322],[13,12,322,336],[8,8,336,347]];for(const[a,b,y0,y1]of ST){box(-a,-b,a,b,y0,y1);for(const s of[-1,1])for(const t of[-1,1])p.box(s*a,y0,t*b,s*a,y1+3,t*b,S);for(const s of[-1,1])for(let y=y0;y<y1;y++){p(0,y,s*b,S);p(s*a,y,0,S)}}for(const s of[-1,1])for(let y=150;y<268;y++)if(y%4)for(const x of[-8,8])p(x,y,s*21,y%4===1?K:TGLS);
  for(let y=348;y<=378;y++){const r=y<354?3:y<362?2:y<370?1:0;p.disc(0,y,0,r,(a,c)=>Math.hypot(a,c)>r-1.2?(y%6===0?BXCO+4:IRONBLK):AIR)}p(0,378,0,GLOW);
  // 大廳、電梯井、74 樓觀景台（約 300 公尺）
  for(let x=-30;x<=40;x++)for(let z=-28;z<=32;z++){p(x,0,z,(x%8===0||z%8===0)?BXCO+3:(x+z)&1?CALCITE:BXCO+1);if(z===-28||x===-30||x===40)p.box(x,1,z,x,11,z,S);p(x,12,z,x%8===4&&z%8===4?GLOW:BXCO);if(x%16===8&&Math.abs(z)%20===10)p.box(x,1,z,x,11,z,K)}p.box(-6,1,-26,6,1,-24,BXWD+9);p.box(-8,2,-27,8,8,-27,BXCO+9);
  for(let y=1;y<=303;y++){for(let x=14;x<=18;x++)for(let z=-2;z<=2;z++){const e=x===14||x===18||Math.abs(z)===2;if(!e)p(x,y,z,AIR);else if(y!==303)p(x,y,z,y%8===0?GLOW:K)}p(17,y,-1,GLIFT)}p.box(16,1,2,17,3,2,AIR);for(let x=-16;x<=16;x++)for(let z=-15;z<=15;z++)p(x,300,z,Math.abs(x)===13||Math.abs(z)===12?BXCO+9:(x+z)&1?CALCITE:BXCO+1);p(17,300,-1,GLIFT);
  p.box(-16,301,-15,16,306,15,AIR);rtbW(p,-17,301,-16,17,306,16,(c,y)=>y===306?K:c%6===0&&y>303?S:GLASS);p.box(-16,307,-15,16,307,15,BXCO);for(const x of[-12,-4,4,12])for(const z of[-10,10])p(x,307,z,GLOW);p.box(14,301,-2,14,304,2,K);for(let y=301;y<=303;y++){p(17,y,-1,GLIFT);p(16,y,-2,K);p(16,y,1,AIR)}for(const x of[-12,0,12])for(const z of[-13,13])p(x,301,z,BXSL);p.chest(-13,301,0,1,2);p.chest(-20,1,-24,5,1)},
 buddha(p){const q=rtpR(p,1),W=SANDSTONE,Q=CSAND,K=BXCO+12,B=TERRA;/* 朝東：q 的 x 是南北、z 向東。本館 112×124、佛光樓 97×77、大佛 29×19 高 48，含基座總高 108 */
  // 本館：黃砂岩的四方台，往上收
  for(let y=1;y<=30;y++){const t=y<9?0:(y-9)*.55,a=Math.round(56-t),b=Math.round(62-t);rtbW(q,-a,y,-b,a,y,b,(c,Y,s)=>s===2&&Math.abs(c)<9&&y<15&&(y<11||Math.abs(c)<9-(y-10)*1.6)?AIR:y===8||y===9||y===30?Q:y<8?(c%7===0?Q:c%7===3&&y>2&&y<6?TGLS:W):(y%5===0?Q:W));if(y===9)for(let x=-56;x<=56;x++)for(let z=-62;z<=62;z++)if(Math.abs(x)>=a||Math.abs(z)>=b)q(x,9,z,Q)}
  q.box(-44,30,-50,44,30,50,Q);rtbW(q,-44,31,-50,44,31,50,()=>BXWA+3);
  // 中央大塔：覆缽和相輪
  for(const[r,y]of[[24,31],[21,33],[18,35]]){for(let i=0;i<2;i++)q.disc(0,y+i,-6,r,(a,c)=>Math.hypot(a,c)>r-3.4?(i?Q:W):AIR)}for(let y=37;y<=49;y++){const r=15*Math.sqrt(Math.max(0,1-Math.pow((y-37)/13,2))),r2=15*Math.sqrt(Math.max(0,1-Math.pow((y-36)/13,2)));q.disc(0,y,-6,r,(a,c)=>Math.hypot(a,c)>r2-1.4?W:AIR)}q.box(-3,49,-9,3,52,-3,Q);for(let i=0;i<9;i++)q.disc(0,53+i,-6,2.6-i*.28,i&1?GOLDL:Q);q.box(0,62,-6,0,65,-6,GOLDL);
  // 四聖塔（12×12）：文殊、觀音、普賢、地藏
  for(const x of[-42,42])for(const z of[-57,27]){for(let y=1;y<=40;y++){const r=y<12?6:y<22?5:y<30?4:3;rtbW(q,x-r,y,z-r,x+r,y,z+r,(c,Y,s)=>y%10===1||y%10===2?Q:Math.abs(c-(s&1?z:x))<2&&y%10>4&&y%10<9?K:W)}for(const[y,r]of[[12,6],[22,5],[30,4],[40,3]])q.box(x-r,y,z-r,x+r,y,z+r,Q);gtBall(q,x,43,z,3,W,3);q.box(x,46,z,x,51,z,GOLDL)}
  // 大廳和玉佛殿
  for(let x=-24;x<=24;x++)for(let z=-34;z<=60;z++){const e=Math.abs(x)===24||z===-34;q(x,0,z,(x%6===0||z%6===0)?K:BXCO+1);for(let y=1;y<=17;y++)q(x,y,z,e?(y%6===0?GOLDL:W):AIR);q(x,18,z,x%8===4&&Math.abs(z)%8===4?GLOW:Q)}for(let z=-26;z<=54;z+=10)for(const s of[-1,1])q.box(s*17,1,z,s*17+s,17,z+1,K);q.box(-9,1,-32,9,3,-24,BXCO+4);q.box(-6,4,-32,6,5,-26,GOLDL);rtbBu(q,0,6,-29,.24,BXCO);q.chest(-20,1,-30,5,2);q.box(-3,0,-22,3,0,60,BXCO+4);for(let i=0;i<4;i++)q.box(-10,1,61+i,10,0,61+i,BXCO+1);
  // 佛光樓和大佛台座：高 60
  {const Z=-121;for(const[a,b,y0,y1]of[[48,38,1,16],[40,34,17,27]]){rtbW(q,-a,y0,Z-b,a,y1,Z+b,(c,y)=>y===y1?Q:c%8===0?Q:(y-y0)%5===3?TGLS:W);q.box(-a+1,y1,Z-b+1,a-1,y1,Z+b-1,BXCO+1);rtbW(q,-a,y1+1,Z-b,a,y1+1,Z+b,()=>BXWA+3)}const D=-146;for(let y=28;y<=59;y++){const s=y<34?22:20,t=y<34?15:13;rtbW(q,-s,y,D-t,s,y,D+t,(c)=>y===33||y===54||y===59?Q:c%6===0||y%7===0?Q:W);if(y===33||y===54||y===59)q.box(-s+1,y,D-t+1,s-1,y,D+t-1,Q)}rtbBu(q,0,60,D,1,B)
   // 從本館後面爬到大佛腳下的平台：升降光柱
   q.box(-3,1,-64,3,1,-83,BXCO+1);for(let y=1;y<=16;y++)q(30,y,-82,GLIFT);for(let y=17;y<=27;y++)q(30,y,-86,GLIFT);q.box(29,17,-83,31,18,-83,AIR);q.box(29,28,-87,31,29,-87,AIR);q.chest(12,28,-126,5,2);for(const x of[-14,14])for(const z of[-98,-112])rtpLp(q,x,z,4,28)}
  // 廣場上十八羅漢
  for(let i=0;i<9;i++)for(const s of[-1,1]){const z=76+i*15,x=s*42;q.box(x-1,1,z-1,x+1,2,z+1,BXCO+2);q.box(x,3,z,x,4,z,BXCO+1);q(x-s,4,z,BXCO+1);q(x,5,z,CALCITE)}for(const s of[-1,1])for(const z of[70,130,190])rtpLp(q,s*30,z,6)},
 yizai(p){const B=BRICK;/* 億載金城：南面的紅磚拱門、護城河上的橋、稜堡上的大砲 */
  for(let z=36;z<=56;z++)for(let x=-9;x<=9;x++)for(let y=1;y<=8;y++){const a=Math.abs(x),arch=a<=2&&y<=3||y>3&&Math.hypot(x,y-3)<=2.6;if(arch)p(x,y,z,AIR);else if(z>=50||a<6||y<=5)p(x,y,z,z>=50||a>4?(y===8?TERRA+2:B):y===8?GRASS:B)}for(let x=-9;x<=9;x++){p(x,9,56,x%2?B:AIR);p(x,9,50,B);if(Math.abs(x)%9===0)p.box(x,1,57,x,9,57,B)}p(0,5,46,GLOW);
  for(let z=57;z<=68;z++)for(let x=-3;x<=3;x++){p(x,0,z,BXCO+1);p(x,-1,z,B);if(Math.abs(x)===3)p(x,1,z,BXWA+3)}rtpTx('tainan1','億載金城',.5,7.4,57.06,0,6,1.5,{m:'yizai',big:1,bg:'#e8dcc4',fg:'#7a2018'});
  // 前膛砲：兩尊大的朝海，其餘在四個稜堡
  const gun=(x,z,L,f)=>{const q=rtpR(p,f,x,6,z);q.box(-1,0,-2,1,0,2,BXWD+9);q.box(0,1,-2,0,1,L,BXCO+3);q.box(-1,1,-2,1,1,0,BXCO+3);for(const s of[-1,1])for(const c of[-2,1])q(s*2,0,c,BXCO+3)};for(const[x,z]of[[-58,58],[58,58],[-58,-58],[58,-58]])gun(x,z,4,x<0?3:1);for(const x of[-24,24])gun(x,46,5,0);
  for(const[x,z]of[[-30,30],[30,30]])for(let i=0;i<4;i++)p.box(x-2,1,z+i+4,x+2,1+i,z+i+4,SBRICK);
  // 中央操場和沈葆楨像
  p.box(-1,1,-2,1,3,0,BXCO+1);p.box(0,4,-1,0,5,-1,CU1);p(0,6,-1,CU2);p.chest(6,1,-20,5,1);p.box(-10,1,-26,10,1,-22,BXCO+1);p.box(-10,1,-26,10,4,-26,B);p(6,1,-20,CHEST,5);for(const x of[-12,12])rtpLp(p,x,10,5)},
 lin(p){const K=TERRA+1,T=SANDSTONE,G2=BXCO+1;/* 林百貨：25×23，五層樓（局部六層）轉角圓弧，1932 年開幕；頂樓有小神社 */
  const x0=-12,x1=12,z0=-11,z1=11,cut=(x,z)=>x>7&&z>6&&Math.hypot(x-7,z-6)>5.4;for(let f=0;f<5;f++){const Y=f*4;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){if(cut(x,z))continue;const e=x===x0||x===x1||z===z0||z===z1||cut(x+1,z)||cut(x,z+1);p(x,Y,z,e?T:(x+z)&1?BXWD+1:BXWD+1);if(f===0)p(x,0,z,(x+z)&1?BXCO+2:CALCITE);for(let y=1;y<4;y++){const c=z===z1||z===z0?x:z,cr=x>6&&z>5;let b=AIR;if(e)b=x===x0||z===z0?T:f===0?(cr?(y<3&&x-7>1&&z-6>1?AIR:G2):c%4===0?G2:y===3?T:GLASS):f===4?(cr||(c+60)%4===2?(y===2?GLASS:T):T):((c+60)%4===0||(c+60)%4===3)&&!cr?T:y===1?K:GLASS;p(x,Y+y,z,b)}if(!e&&x%6===0&&z%6===0){p.box(x,Y+1,z,x,Y+3,z,K)}}if(f)for(let x=x0;x<=x1;x+=6)for(let z=z0+4;z<=z1;z+=6)if(!cut(x,z))p(x===x0?-9:Math.min(9,x+1),Y-1,Math.min(8,z),GLOW)}
  for(let x=x0-1;x<=x1+1;x++)for(let z=z0;z<=z1+1;z++){const o=!cut(Math.min(x1,x),Math.min(z1,z)),i=x>=x0&&x<=x1&&z<=z1;if(!o)continue;if(i){p(x,20,z,BXCO+2);if(x===x0||x===x1||z===z0||z===z1||cut(x+1,z)||cut(x,z+1)){p(x,21,z,T);p(x,22,z,(x+z)%2?K:T)}}else if(x>x0)for(const y of[4,16])p(x,y,z,G2)}
  // 局部六樓、頂樓神社、手搖電梯（升降光柱）
  p.box(-11,21,-10,-3,24,-3,AIR);rtbW(p,-11,21,-10,-3,24,-3,(c,y,s)=>s===2&&c===-6&&y<23?AIR:y===22&&c%3===0?GLASS:T);p.box(-11,25,-10,-3,25,-3,BXCO+2);for(const f of[0,1,2,3,4])p.box(-10,f*4+1,-9,-8,f*4+3,-7,AIR);p.box(-10,21,-9,-8,23,-7,AIR);for(let y=1;y<=21;y++)p(-9,y,-8,GLIFT);p.box(3,21,-9,7,21,-5,SBRICK);p.box(4,22,-8,6,23,-7,BXCO+2);p.box(4,24,-8,6,24,-7,BXCO+1);for(const x of[2,8])p.box(x,21,-1,x,24,-1,BXCO+1);p.box(1,25,-1,9,25,-1,BXCO+1);p.box(2,23,-1,8,23,-1,BXCO+1);p.box(4,1,-6,9,1,-5,BARREL);p.box(-3,1,3,2,1,3,DTAB);for(let f=1;f<5;f++){p.box(2,f*4+1,-7,8,f*4+2,-7,BOOKSH);p.box(-2,f*4+1,2,3,f*4+1,2,[DTAB,BARREL,BXWD+9,DTAB][f-1])}p.chest(9,21,-9,5,1);p.chest(6,1,-9,5,0);
  rtpTx('tainan1','ハヤシ百貨店',0,18,12.05,0,9,1.6,{m:'lin',big:1,bg:'#c8a878',fg:'#4a2c18'});rtpTx('tainan1','林百貨',13.05,18,-3,1,5,1.6,{m:'lin',big:1,bg:'#c8a878',fg:'#4a2c18'});for(const[x,z]of[[-24,14],[24,14],[-24,-14],[26,-14]]){p.box(x-1,1,z-1,x+1,1,z+1,BXCO+2);p(x,2,z,LEAVES)}for(const x of[-28,-18,18,28])rtpLp(p,x,18,5)}};
/* 奧林帕斯橋（121 公尺，兩側共十二尊神像）和阿波羅噴泉：原點在奇美博物館中心往西 205 */
function rtbOl(p0){const p=rtpR(p0,3,205,0,0),W=BXCO,L=BXCO+1,C=CALCITE,R=BXCO+2;for(let z=146;z<=266;z++)for(let x=-9;x<=9;x++){const a=Math.abs(x);p(x,0,z,a>7?L:(z%8===0||a===4)?R:C);p(x,-1,z,L);if(a===9)p(x,1,z,z%4===0?W:BXWA+3);if(z%20===6)for(let y=-6;y<-1;y++)if(a<9)p(x,y,z,L)}for(let i=0;i<6;i++)for(const s of[-1,1]){const z=156+i*20;p.box(s*9-1,1,z-1,s*9+1,4,z+1,W);p.box(s*9,5,z,s*9,8,z,C);p(s*9+(i%2?1:-1),7,z,C);p(s*9,9,z,W)}
  {const z=290;p.disc(0,1,z,15,(a,c)=>Math.hypot(a,c)>13.6?W:WATER);p.disc(0,0,z,15,L);p.disc(0,1,z,5,C);p.disc(0,2,z,3,WATER);p.box(-1,2,z-2,1,4,z+1,L);p.box(0,5,z-1,0,7,z-1,W);p(0,8,z-1,GOLDL);for(const s of[-1,1])for(const q of[2,5]){p.box(s*q,1,z+4,s*q,3,z+7,W);p(s*q,4,z+7,W);p(s*q,4,z+8,W)}for(let i=0;i<12;i++){const t=i*Math.PI/6;p(Math.round(Math.sin(t)*10),2,z+Math.round(Math.cos(t)*10),WATER)}}for(const z of[96,120,140])for(const s of[-1,1])rtpLp(p,s*11,z,5)}
/* 坐佛：k=1 時高 48 公尺，蓮座寬 29、深 19；M 是佛身的方塊 */
function rtbBu(p,X,Y,Z,k,M){const H=Math.round(48*k),el=(x,z,a,b)=>(x*x)/(a*a)+(z*z)/(b*b)<=1;const f=(x0,y0,z0)=>{const x=x0/k,y=y0/k,z=z0/k,A=Math.abs(x);if(y0<0||y0>H)return 0;
   if(y<6){const w=(Math.atan2(x/14.5,z/9.5)*9/Math.PI+18)%1;return el(x,z,14.5-(y<3?0:1)+(y<2||y>4?0:-1),9.5-(y>4?.5:0))?(y>=2&&y<5&&w<.18?BXCO+12:M):0}
   let v=0;if(y<13)v=el(x,z-1,13.6-(y-6)*.35,8.6-(y-6)*.3)&&!(y>10&&z>4+A*.2&&A<7);
   if(!v&&y>=9&&y<35){const t=(y-9)/26,a=8.6+Math.sin(t*3.1)*1.2+(y>28?-(y-28)*.55:0);v=el(x,z+2.4,a,5.6-(y>28?(y-28)*.2:0))}
   if(!v&&y>=14&&y<32){const c=11.6-Math.max(0,y-22)*.32;v=Math.hypot(A-c+1.4,(z+1.6)-Math.max(0,20-y)*.6)<2.7}
   // 左手結禪定印放在腿上，右手舉在胸前
   if(!v&&y>=12&&y<16&&x<2)v=el(x+3,z-5,5.4,2.6);if(!v&&x>4&&x<11&&y>=18&&y<30)v=y<24?Math.hypot(x-9,z-(y-16)*.55)<2.2:Math.abs(x-7.6)<1.9&&Math.abs(z-5.2)<1.2;
   if(!v&&y>=32&&y<38)v=el(x,z+2,3.6,3.4);if(!v&&y>=36&&y<46.5){const t=(y-41)/5.6,c=Math.sqrt(Math.max(.05,1-t*t*(y<41?.45:.8)));v=el(x,z+1.6,5.1*c,5.3*c)||A>4.6&&A<6&&y<42.5&&y>36.5&&Math.abs(z+1.6)<1.4}if(!v&&y>=45.5)v=el(x,z+2,2.6-(y-45.5)*.5,2.6-(y-45.5)*.5);if(!v)return 0;
   if(k===1&&y>=36){if(y>43.2||z<-2.4&&A<5)return BXCO+3;if(z>1.6){if(y>=41&&y<42&&A>1&&A<4)return BXCO+3;if(y>=38&&y<39&&A<1.5)return BXCO+12;if(y>=42.6&&y<43.6&&A<1)return GOLDL}}
   if(k===1&&y>13&&y<33&&z>1){const d=x*.7+(y-15);if(((d%5)+5)%5<1&&x<6)return BXCO+12}return M};rtbSh(p,X,Y,Z,Math.ceil(15*k),H,Math.ceil(12*k),f)}
/* 八座七層樓閣塔（21×28，高約 37），和禮敬大廳（89×76） */
function rtbPg(p){const q=rtpR(p,1),W=SANDSTONE,K=[TERRA+3,BXCO+12];q.box(-10,1,-14,10,1,13,BXCO+1);for(let f=0;f<7;f++){const a=f?6-(f>>1)*.7|0:9,b=f?a:12,y=1+f*4.4|0,h=f<6?4:4;rtbW(q,-a,y+1,-b,a,y+h,b,(c,Y,s)=>Y===y+h?BXCO+12:Math.abs(c)%3===0?BXCO+12:Y===y+1?W:f===0&&s===2&&Math.abs(c)<2?AIR:c&1?W:GLASS);rtpH(q,0,y+h+1,0,a+3,b+3,(x,z)=>{const d=Math.min(a+3-Math.abs(x),b+3-Math.abs(z));return d>4&&f<6?null:d*.45+(Math.abs(x)>a+1&&Math.abs(z)>b+1?1:0)},(x,z)=>(x+z)&1?K[0]:K[1])}q.box(0,35,0,0,38,0,GOLDL)}
function rtbGt(p){const q=rtpR(p,1),W=SANDSTONE,K=[TERRA+3,BXCO+12];q.box(-44,1,-38,44,2,38,BXCO+1);for(const s of[-1,1])for(let i=0;i<2;i++)q.box(-20,1,s*(39+i),20,2-i,s*(39+i),BXCO+1);rtbW(q,-38,3,-30,38,15,30,(c,y,s)=>!(s&1)&&Math.abs(c)<9&&y<13?AIR:y===15?BXCO+12:c%8===0?BXCO+12:y>4&&y<12&&c%8>2?GLASS:W);q.box(-37,3,-29,37,15,29,AIR);q.box(-37,16,-29,37,16,29,W);for(let x=-32;x<=32;x+=8)for(const z of[-20,0,20])if(Math.abs(x)>4)q.box(x,3,z,x,15,z,BXCO+12);for(let x=-28;x<=28;x+=14)for(const z of[-14,14])q(x,15,z,GLOW);rtpH(q,0,16,0,44,37,(x,z)=>{const d=Math.min(44-Math.abs(x),37-Math.abs(z));return d>9?null:d*.42+(Math.abs(x)>38&&Math.abs(z)>31?1.6:0)},(x,z)=>(Math.abs(x)>Math.abs(z)+7?z:x)&1?K[0]:K[1]);rtbW(q,-35,20,-28,35,23,28,(c,y)=>c%4===0?BXCO+12:W);rtpRf(q,0,24,0,39,32,12,{k:K,r:BXCO+12,g:.45,l:2.4,t:1,gb:W});for(const s of[-1,1]){const x=s*30;q.box(x-2,1,46,x+2,2,54,BXCO+2);if(s<0){q.box(x-2,3,46,x+2,6,53,BXCO);q.box(x-1,5,54,x+1,8,56,BXCO);q.box(x,3,57,x,6,57,BXCO)}else{q.box(x-1,3,46,x+1,5,52,BXCO+6);q.box(x-2,5,52,x+2,8,55,BXCO+5)}}for(const s of[-1,1])for(let z=44;z<70;z+=12)rtpLp(q,s*14,z,6)}

const rtbT=thmAdd({k:'tainan1',real:1,H:400,n:'真實比例・台南高雄',sn:'府城港都',d:'85 大樓、佛陀紀念館、奇美博物館、林百貨、孔廟、安平古堡、億載金城和神農街，都是真正的大小',in:'到南台灣了，南邊那棟像「高」字的就是 85 大樓',R:1000,G:RTG,sp:[-114,390,0,.1],fr:[-108,392],fb:BXCO+5,pad:5,col:rtbCol,trees:rtbTrees,
 marks:[{k:'kong',n:'台南孔廟',h:'全臺首學，紅牆大院裡有大成殿和三層的文昌閣',u:RTBK[0],w:RTBK[1],r:46,br:92,a:[0,44]},{k:'shen',n:'神農街',h:'孔廟西邊的老街，兩旁是木造街屋，底端是藥王廟',u:RTBS[0],w:RTBS[1],r:30,br:78,a:[60,0]},{k:'anping',n:'安平古堡',h:'最西邊靠海，紅磚臺基、瞭望台和熱蘭遮城的殘牆',u:RTBA[0],w:RTBA[1],r:44,br:86,a:[20,48]},
  {k:'lin',n:'林百貨',h:'孔廟東邊的老百貨公司，頂樓有小神社，搭電梯可以上去',u:RTBL[0],w:RTBL[1],r:22,br:32,a:[4,18]},{k:'yizai',n:'億載金城',h:'西北邊靠海，四角稜堡、護城河和大砲，從南面拱門進去',u:RTBY[0],w:RTBY[1],r:60,br:88,a:[0,74]},{k:'chimei',n:'奇美博物館',h:'老城北邊的公園裡，從西邊過奧林帕斯橋進去',u:RTBM[0],w:RTBM[1],r:80,br:118,a:[-92,0]},{k:'t85',n:'高雄 85 大樓',h:'東南邊，天線高 378 公尺，電梯在大廳南側，到 74 樓觀景台',u:RTBT[0],w:RTBT[1],r:50,br:82,a:[40,0]},{k:'buddha',n:'佛陀紀念館與佛光大佛',h:'最北邊，大佛連基座高 108 公尺，前面有八座塔和成佛大道',u:RTBG[0],w:RTBG[1],r:80,br:186,a:[72,0]}],
 zone(u,w){if(rtbTown(u,w))return u>200?'高雄苓雅':u<-470?'安平':'府城';return rtbSea(u,w)?(w>484?'高雄港':'台灣海峽'):w>459?'亞洲新灣區':Math.abs(w-RTBG[1])<78&&u>RTBX?'成佛大道':u>-575&&u<-80&&w>-420&&w<-85?'台南都會公園':'嘉南平原'},loot:rtpLoot,
 onStamp(n,N){if(n===N)achieve('rtbtn')},spawn(){rtpSpawn(rtbT,'rtbman',6)},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#ffc890',0,0,120,44);R('#ffe4b8',0,30,120,14);R('#5a90b8',0,58,120,14);R('#8a9a6a',0,44,120,14);for(const x of[78,92])R('#a8a09c',x,34,9,24);R('#98a8a8',83,14,13,22);R('#c0c8c0',86,9,7,6);R('#808890',89,3,1,7);for(let i=0;i<7;i++)R('#d8d0c8',83,15+i*3,13,1);R('#c08048',18,40,26,18);g.fillStyle='#b06a30';g.beginPath();g.arc(31,20,5,0,7);g.fill();g.beginPath();g.moveTo(18,42);g.quadraticCurveTo(31,18,44,42);g.fill();R('#a83828',50,48,22,10);R('#d87830',48,45,26,4);R('#e88838',53,42,16,3)}});
for(const m of rtbT.marks){m.build=RTBB[m.k];m.nf=1}
rtbT.all.push({k:'_o',u:RTBM[0]-205,w:RTBM[1],r:112,nf:1,fv:1,build:rtbOl},{k:'_g',u:RTBX+550,w:RTBG[1],r:76,nf:1,fv:1,build:rtbGt});for(const x of[230,295,359,423])for(const s of[-1,1])rtbT.all.push({k:'_p'+x+s,u:RTBX+x,w:RTBG[1]+s*46,r:24,nf:1,fv:1,lod:2,build:rtbPg});
rtpTx('tainan1','奇美博物館',-52.06,22,.5,3,16,2,{m:'chimei',big:1,bg:'#f4f2ea',fg:'#8a6a20'});rtpTx('tainan1','85',34.06,30,.5,1,16,8,{m:'t85',big:1,bg:'#c8b8a8',fg:'#7a1c24'});rtpTx('tainan1','佛陀紀念館',63.06,19,.5,1,16,3,{m:'buddha',big:1,bg:'#c8a870',fg:'#5a2c10'});
ACHV.push(['rtbtn','府城港都走透透','在真實比例的台南高雄到過每一個地標']);

/* ---------- 招牌、停好的機車、遠方的街屋：做法和台北一樣，但用自己的街廓判斷 ---------- */
let rtbFX=null;const rtbIn=T=>T===rtbT;/* 有街廓的世界 */
function rtbOff(){if(!rtbFX)return;scene.remove(rtbFX.g);rtbFX.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});rtbFX.mt.dispose();rtbFX.sm.dispose();rtbFX=null}
function rtbOn(T){if(rtpFX)rtpOff2();rtpOn(T);rtbFX=rtpFX;rtpFX=null}
function rtbNear(X,u,w){const T=X.T,ps=[],uv=[],ix=[],A=X.A,quad=(x,y,z,f,W,H,key)=>{const r=A.get(key);if(!r)return;const o=ps.length/3,dx=[1,0,-1,0][f]*W/2,dz=[0,-1,0,1][f]*W/2;for(const[s,t]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ps.push(x+dx*s,y+t*H/2,z+dz*s);uv.push(s<0?r[0]:r[2],t<0?r[1]:r[3])}ix.push(o,o+1,o+2,o+2,o+1,o+3)};
  for(const s of RTPL[T.k]||[]){const m=T.marks.find(q=>q.k===s.m),U=s.u+(m?m.u:0),V=s.w+(m?m.w:0);if(Math.hypot(U-u,V-w)>(s.big?420:130))continue;quad(U,s.y+(m?thmG(T,m):T.G),V,s.f,s.W,s.H,s.key)}
  const P0=X.park;P0.count=0;if(rtbIn(T))for(let cu=Math.floor((u-110)/80);cu<=Math.floor((u+110)/80);cu++)for(let cw=Math.floor((w-110)/56);cw<=Math.floor((w+110)/56);cw++){if(!rtbTown(cu*80+12,cw*56+13)||!rtbTown(cu*80+79,cw*56+55))continue;for(let row=0;row<2;row++){let x0=0;const fz=cw*56+(row?56:12);RTPW.forEach((n,i)=>{const B=rtpB(cu+800,cw+800,i,row),q=hash(cu*3+i,row+31,cw*5),a=cu*80+12+x0,H=5+3*(B.n-1),L=Math.min(B.sl,H-4);if(B.q>.18){const k='v'+(q*24|0),z=fz+(row?1:-1);quad(a+n-1.03,RTG+6+L/2,z,3,2,L,k);quad(a+n+.03,RTG+6+L/2,z,1,2,L,k)}if(B.q<=.62||B.shut)quad(a+n/2,RTG+5.5,fz+(row?.03:-.03),row?0:2,Math.min(n-.6,7.6),.96,'h'+((q*977|0)%24));x0+=n});
      for(let s=1;s<67;s++)if(hash(cu*11+(s/7|0),row+41,cw)<.55&&hash(cu*7+s,row,cw)<.86){const U=(s+12)%20,M=(s+12)%10;if(U===8||U===18||Math.abs(M-3)<1)continue;rtpPut(P0,THX+cu*80+12+s+.5,RTG+1,T.Z+fz+(row?1.2:-1.2),row?Math.PI/2:-Math.PI/2,RTPCC[hash(s,cu,cw+row)*8|0])}}}
  P0.instanceMatrix.needsUpdate=true;if(P0.instanceColor)P0.instanceColor.needsUpdate=true;if(X.s){X.g.remove(X.s);X.s.geometry.dispose()}const g=new rtpG3.BufferGeometry();g.setAttribute('position',new rtpG3.Float32BufferAttribute(ps,3));g.setAttribute('uv',new rtpG3.Float32BufferAttribute(uv,2));g.setIndex(ix);X.s=new rtpG3.Mesh(g,X.sm);X.s.position.set(THX,0,T.Z);X.s.frustumCulled=false;X.g.add(X.s)}
function rtbFx(dt){const T=thmAt(),on=T&&(T===rtbT||T===rtbT2)?T:null;if(rtbFX&&rtbFX.T!==on)rtbOff();if(!on)return;if(!rtbFX){rtbOn(on);rtbFX.A=rtpAt.M}const X=rtbFX,u=P.p.x-THX,w=P.p.z-on.Z,d=typeof daylight==='number'?daylight:1;X.mt.color.setScalar(.22+.78*d);X.sm.color.setScalar(.72+.28*d);if(Math.hypot(u-X.pu,w-X.pw)>20){X.pu=u;X.pw=w;rtbNear(X,u,w)}}
{const s=sky;sky=function(dt,a,b){s(dt,a,b);rtbFx(dt)};const c=clearKraken;clearKraken=function(){c();rtbOff()}}
function rtbSky(T,a0,b0,a1,b1){const ps=[],cs=[],ix=[],box=(x0,y0,z0,x1,y1,z1,c,rc)=>{const V=[[x0,x1],[y0,y1],[z0,z1]];FD.forEach((f,i)=>{if(i===2)return;const o=ps.length/3,h=FVN[i][3],q=i===3?rc:c;for(const v of f.c){ps.push(V[0][v[0]],V[1][v[1]],V[2][v[2]]);cs.push(q[0]*h,q[1]*h,q[2]*h)}ix.push(o,o+1,o+2,o+2,o+1,o+3)})},G=RTG+1,dk=[70,84,96],rf=fvCol(BXCO+2,0);
  for(let cu=a0;cu<a1;cu++)for(let cw=b0;cw<b1;cw++){const U=cu*80+12,W=cw*56+12;if(!rtbTown(U,W)||!rtbTown(U+67,W+43)||!rtbTown(U+67,W)||!rtbTown(U,W+43))continue;for(let r=0;r<2;r++){let x0=0;for(let i=0;i<8;i++){const n=RTPW[i],B=rtpB(cu+800,cw+800,i,r),H=5+3*(B.n-1),c=fvCol(B.f,1).map((v,j)=>v*.7+dk[j]*.3),z=W+(r?26:0);box(U+x0,G,z,U+x0+n,G+H,z+18,c,B.shed?fvCol(B.q<.33?COPG:B.q<.66?BXCO+8:TERRA+2,0):rf);x0+=n}}}
  if(ix.length)fvMk(ps,cs,ix)}
{const f=fvTick;fvTick=function(){const T0=fvT;rtpFar=1;f();rtpFar=0;if(fvT&&T0!==fvT&&fvT===rtbT){const T=fvT;for(const m of T.all)if(m.fv)fvJ.push([0,()=>fvMark(T,m)]);if(rtbIn(T))for(let a=-9;a<8;a+=4)for(let b=0;b<9;b+=4)fvJ.push([0,()=>rtbSky(T,a,b,a+4,b+4)])}}}
/* ---------- 當地人 ---------- */
const RTBSAY=['85 大樓中間空了一大塊，看起來就像「高」字。','安平古堡那面老紅磚牆，是荷蘭人留下來的。','神農街晚上點了燈籠最好看。','奇美博物館的屋頂上站著一位吹號角的天使。','佛光大佛連基座高 108 公尺。','全臺首學，說的就是台南孔廟。'];
function rtbTalk(mb){swing();mobSound(mb,1);const d=ST.days||0;if(ST.rtbd!==d){ST.rtbd=d;dirtySave=true;thmGive([BOBA,PINEC,TEAEG][Math.random()*3|0],1);toast('「來南部玩喔？這個請你吃！」',true);return true}toast(RTBSAY[Math.random()*RTBSAY.length|0]);return true}
Object.assign(MOBDEF,{rtbman:{...MOBDEF.rtpman,name:'南部鄉親',use:rtbTalk}});Object.assign(BCW,{rtbman:'真實比例・台南高雄的街上'});TAPFRIEND.add('rtbman');
/* ==================== 太魯閣與阿里山（taroko1） ====================
   真的峽谷深一千多公尺、阿里山海拔兩千多，放不下：峽谷只做溪面往上約 250 公尺的一段，阿里山只做 200 公尺高的山頭和腳下的雲海；
   步道、吊橋、車站、神木、拼板舟都是 1:1 */
const RTBKA=[-560,250],RTBKC=[614,260],RTBKL=[150,690],RTBKX=[-228,775],RTBKW=[60,300];
const rtbR=u=>-300+34*Math.sin(u/95+.4)+13*Math.sin(u/37),rtbHw=u=>{const n=sm(0,1,1-clamp((Math.abs(u)-95)/70,0,1));return 26-16*n+3*Math.sin(u/19)};
const RTBKY=16;/* 燕子口步道比溪岸高 16 */
/* [高度, 種類]：0 草坡、1 岩壁、2 水、3 礫石、4 鋪面、5 沙灘、6 森林 */
function rtbK(u,w){const n=rtfN(u,w,46),G=RTG;let h=G,t=0;
  // 三仙台：岬角、小島和三座大石
  {const a=Math.hypot(u+440,w-742)+n*9,b=Math.hypot(u+18,(w-786)*1.2)+n*8;if(a<52&&w>690)return[G,a>44?3:0];if(b<52){let y=0;for(const[x,z,q,k]of[[-24,776,17,30],[2,800,15,25],[16,778,13,20]]){const d=Math.hypot(u-x,w-z)+rtfN(u,w,9)*3;if(d<q)y=Math.max(y,k*Math.pow(1-d/q,.6))}return y>2?[G+y,1]:[G,b>40?3:0]}}
  if(w>722+n*10||u>642+n*7+(w>520?-(w-520)*.4:0)&&w>-400)return[w>740||u>660?4:9,2];
  // 立霧溪峽谷：v 是離溪心的距離，窄的地方兩壁幾乎垂直
  if(u>-420&&u<585&&w>-760&&w<60){const v=w-rtbR(u),a=Math.abs(v),hw=rtbHw(u),env=sm(0,1,clamp((u+420)/150,0,1))*sm(0,1,clamp((585-u)/120,0,1))*sm(0,1,clamp((360-a)/200,0,1));
    if(a<hw)return a<hw-5+n*3?[8,2]:[G-1,3];const b=sm(0,1,clamp((Math.abs(u-300)-20)/70,0,1)),nr=sm(0,1,1-clamp((Math.abs(u)-95)/70,0,1)),x=a-hw,ledge=rtfN(u+w*.4,w,17)*5;
    const near=x<34?x*(6+nr*5):204+nr*170+(x-34)*.9,cap=200+n*40+(x*.32),wall=Math.min(near+ledge,cap),br=Math.min(154,x*1.9+ledge*.6)+Math.max(0,x-88)*.5;let y=(br*(1-b)+wall*b)*env;
    if(u>-140&&u<150&&v>0&&x<2)y=Math.min(y,3);t=y>7?1:0;h=G+y;if(x>70&&b>.5||x>95)t=6;
    if(u>=134&&u<=172&&v>0&&x<30){h=G+RTBKY;t=4}if(Math.abs(u-300)<14&&a>=97&&a<124){h=G+152;t=4}if(u>432&&u<506&&v<0&&x<30){h=G+22;t=4}if(u>432&&u<506&&v>0&&x<26){h=G+22;t=4}}
  // 清水斷崖：山直接插進海裡，公路鑿在半山腰
  {const q=sm(0,1,clamp((w-10)/90,0,1))*sm(0,1,clamp((500-w)/90,0,1));if(q>0&&u>330){const e=638+n*7-u,y=(e<70?e*3.3:231+(e-70)*.35-Math.max(0,e-130)*1.9)*q+rtfN(u,w+300,13)*4*Math.min(1,e/20);if(y>h-G&&y>0){h=G+y;t=e<95?1:6}if(e>4&&Math.abs(w-RTBKC[1])<125&&u>=606&&u<=621){h=G+60;t=4}if(e<=4&&h<G+6)t=3,h=Math.min(h,G)}else if(u>615&&w>=-400){t=3}}
  // 阿里山：平坦的山頭
  {let d=Math.hypot(u-RTBKA[0],w-RTBKA[1])+n*10;if(u>-440&&u<-300&&Math.abs(w-262)<70)d=Math.max(d,124+(u+434)*1.6);if(d<300){const y=d<124?200:200-(d-124)*(d<190?1.5:.92);if(y>h-G){h=G+Math.max(0,y);t=d<124?0:6}}}
  if(w>640&&t!==2){t=5;h=G-(w>705?1:0)}return[h,t]}
const RTBKM=[CALCITE,STONE,BXCO+2,STONE,CALCITE,BXCO+1,STONE,DSTONE];
/* 池上的稻田：一塊一塊，顏色有青有黃，中間一條筆直的伯朗大道 */
const rtbRice=(u,w)=>u>-170&&u<300&&w>135&&w<470;
function rtbCol2(u,w,set){if(rtbRice(u,w)){const G=RTG,x=u-RTBKW[0],z=w-RTBKW[1];if(Math.abs(x)<=3||Math.abs(z+90)<=2){RTG0(set,G,ROAD);return}if(Math.abs(x)===4||Math.abs(z+90)===3){RTG0(set,G,GRASS);return}const a=rtpM(x-5,46),b=rtpM(z,28);if(a<1||b<1){RTG0(set,G,GRASS);return}const q=hash(Math.floor((x-5)/46),Math.floor(z/28),3);if(Math.hypot(x-10,z)<7){RTG0(set,G,GRASS);return}RTG0(set,G,q<.12?WATER:FARMLAND);set(G-1,DIRT);if(q>=.12)set(G+1,q<.62?(WHEAT0+3):q<.8?(WHEAT0+3)-1:TALLGRASS);return}
  const[h0,t]=rtbK(u,w),h=Math.round(h0);set(0,BEDROCK);if(t===2){for(let y=1;y<=h;y++)set(y,w>600||u>600?SAND:STONE);for(let y=h+1;y<=11;y++)set(y,WATER);if(h>7&&u<600&&hash(u>>1,3,w>>1)<.06){set(12,STONE);set(11,STONE)}return}
  if(t===1||t===4){const b=u*.09+w*.13+rtfN(u,w,24)*7;for(let y=1;y<h;y++)set(y,y<RTG-2?STONE:RTBKM[rtpM(Math.floor((y+b)/5),8)]);set(h,t===4?(rtpM(u,5)===0||rtpM(w,5)===0?BXCO+2:BXCO+1):hash(u,1,w)<.45&&h>40?GRASS:RTBKM[rtpM(Math.floor((h+b)/5),8)]);if(t===1&&hash(u,2,w)<.2)set(h+1,hash(u,3,w)<.5?FERN:LEAVES);return}
  for(let y=1;y<h;y++)set(y,y>h-3?(t===5?SAND:t===3?COBBLE:DIRT):STONE);if(t===3||t===5){set(h,t===5?SAND:hash(u,1,w)<.4?COBBLE:hash(u,2,w)<.5?STONE:BXCO+2);if(t===3&&hash(u>>1,5,w>>1)<.05)set(h+1,STONE);return}
  set(h,GRASS);if(rtpFar&&t===6){set(h+8,LEAVES);return}const q=hash(u,3,w);if(!thmNear(rtbT2,u,w,0)&&q<.12)set(h+1,q<.07?FERN:TALLGRASS);else if(q>.99&&!thmNear(rtbT2,u,w,0))set(h+1,WFL+(q*1e4|0)%6)}
function rtbTrees2(u,w,put){if(rtbRice(u,w)||w>690&&u<60&&u>-160)return;const q=hash(u,7,w);if(q>.03)return;const ad=Math.hypot(u-RTBKA[0],w-RTBKA[1]),[h,t]=rtbK(u,w);if(t!==0&&t!==6)return;const H=Math.round(h),v=hash(u,3,w);if(thmNear(rtbT2,u,w,2))return;
  if(ad<200){if(q>.012||H<RTG+90||u>-470&&Math.abs(w-262)<62||Math.abs(u+560)<56&&w>140&&w<240)return;/* 柳杉和紅檜：筆直的高樹 */const T=20+(v*14|0);for(let y=1;y<=T;y++)put(u,H+y,w,BXWD+8,1);for(let y=Math.round(T*.42);y<=T+2;y+=2)rtpBall(put,u,H+y,w,Math.max(.8,(T+3-y)*.24),PINE,.9);return}
  if(t===0&&q>.0016||t===6&&q>.02)return;if(w>560){const T=6+(v*5|0);for(let y=1;y<=T;y++)put(u,H+y,w,BXWD+24,1);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=3;i++)put(u+a*i,H+T+(i===3?0:1),w+c*i,LEAVES);put(u,H+T+1,w,LEAVES);return}
  const T=5+(v*5|0);for(let y=1;y<=T;y++)put(u,H+y,w,LOG,1);rtpBall(put,u,H+T+1,w,2.8+v,LEAVES,2.3)}

const RTBK2={
 swallow(p){/* 燕子口步道：鑿在南側岩壁上的舊公路，寬 5 公尺，一段開口、一段隧道。y=0 是溪岸 */
  const Y=RTBKY,zc=u=>rtbR(u)+300+rtbHw(u);for(let u=-128;u<=140;u++){const a=Math.round(zc(u)),tn=rtpM(u,60)<16&&u<116,o=tn?5:0;
    for(let d=-1;d<=7+o;d++){const w=a+d;if(d>=o&&d<=6+o)for(let y=1;y<=(d===o||d===6+o?4:5);y++)p(u,Y+y,w,AIR);if(d>=o)p(u,Y,w,d===o?BXCO+1:d===3+o&&rtpM(u,8)<4?BXCO+6:ROAD);if(!tn&&d<o+1)for(let y=1;y<=5;y++)p(u,Y+y,w,AIR);if(!tn&&d<0)for(let y=-3;y<=0;y++)p(u,Y+y,w,STONE)}
    if(!tn){p(u,Y+1,a,rtpM(u,4)===0?BXCO:BXWA+3);p(u,Y,a-1,BXCO+2)}else{const g=rtpM(u,60);if(g===5||g===10)for(let d=-1;d<o;d++)p.box(u,Y+1,a+d,u,Y+3,a+d,AIR);if(g===5||g===10)p(u,Y+1,a+1,BXWA+3);if(g===8)p(u,Y+5,a+8,GLOW)}if(rtpM(u,30)===25)p(u,Y+5,a+5,LANTERN);
    // 轉彎的地方往裡推，路面才不會斷
    for(let d=7+o;d<=9+o;d++)if(Math.abs(zc(u+2)-zc(u-2))>2.2)for(let y=1;y<=4;y++)p(u,Y+y,a+d,y?AIR:ROAD),p(u,Y,a+d,ROAD)}
  // 對岸岩壁上的壺穴，燕子在裡面做窩
  for(let i=0;i<70;i++){const u=Math.round(-120+hash(i,1,7)*240),y=Math.round(10+hash(i,2,7)*44),r=hash(i,3,7)<.3?1.6:.9,a=Math.round(rtbR(u)+300-rtbHw(u)-y/10);gtBall(p,u,y,a-1,r,AIR,r)}
  // 靳珩公園的涼亭、小吃部，停車場
  const z=Math.round(zc(153))+16;for(const x of[147,153])for(const d of[-3,3])p.box(x,Y+1,z+d,x,Y+4,z+d,BXCO+4);rtpRf(p,150,Y+5,z,5,5,3,{k:[BXCO+7,BXCO+7],r:BXCO+6,g:1,l:1,t:0});p.box(149,Y+1,z,151,Y+1,z,DTAB);p.chest(-122,Y+1,Math.round(zc(-122))+3,1,1);p.chest(153,Y+1,z+1,4,0);for(const x of[140,164])rtpLp(p,x,z-8,5,Y+1);rtpTx('taroko1','燕子口步道',136.04,Y+3.4,z-9,1,5,1.3,{m:'swallow',big:1,bg:'#5a3a20',fg:'#f4e8c8'});p.box(135,Y+1,z-12,135,Y+4,z-7,BXWD+9)},
 bridge(p){/* 山月吊橋：長 196、橋面寬 2.5、離溪谷 152～153。原點在橋中央，y=0 是兩端橋頭的高度 */
  const R=BXCO+4,sag=z=>Math.round(-5*(1-(z/98)**2)*10)/10;for(let z=-98;z<=98;z++){const y=Math.floor(sag(z)),hf=sag(z)-y>=.5;for(let x=-1;x<=1;x++)p(0+x,y,z,hf?SBRICK:BXWD+1);for(const s of[-2,2]){p(s,y,z,R);p(s,y+1,z,BXPN+1);const c=Math.round(3+17*(z/98)**2);p(s,Math.max(y+2,c),z,CHAIN);if(z%7===0)for(let k=y+2;k<c;k++)p(s,k,z,CHAIN)}if(z%14===0)for(let i=1;i<3;i++)p.box(-2,y-i,z,2,y-i,z,i>1?IRONBLK:R)}
  for(const s of[-1,1]){for(const x of[-4,4]){p.box(x-1,-14,s*99-1,x+1,22,s*99+1,R);p.box(x,0,s*99,x,23,s*99,BXCO);for(let i=0;i<20;i++)p(x>0?2+(i>10?1:1):-3,20-i,s*(100+i),CHAIN)}p.box(-4,14,s*99-1,4,16,s*99+1,R);p.box(-3,21,s*99,3,22,s*99,R);p.box(-3,0,s*98,3,0,s*106,SBRICK);p.box(-3,1,s*98,3,12,s*112,AIR);for(let z=100;z<122;z+=3)for(const x of[-13,13])p(x,1,s*z,FENCE)}
  p.chest(8,1,-112,5,2);p.chest(-8,1,112,4,0);p.box(6,1,108,12,1,114,SBRICK);for(const x of[6,12])for(const z of[108,114])p.box(x,2,z,x,4,z,BXWD+8);rtpRf(p,9,5,111,5,5,3,{k:[BXCO+12,BXWD+9],r:BXWD+8,g:1,l:0,t:0});rtpTx('taroko1','山月吊橋',.5,15.5,-97.5+.1,0,6,1.6,{m:'bridge',big:1,bg:'#f4f2ea',fg:'#7a1c1c'});rtpTx('taroko1','山月吊橋',.5,15.5,98.4-.5,2,6,1.6,{m:'bridge',big:1,bg:'#f4f2ea',fg:'#7a1c1c'})},
 shrine(p){/* 長春祠：北岸岩壁上的唐式建築，泉水從祠下的拱洞流成瀑布。原點在溪心，y=0 是溪岸 */
  const Y=22,U=470,a=-Math.round(rtbHw(U)),z=a-12,O=[BXCO+5,TERRA],R=BXCO+4;p.box(-22,Y-4,z-8,22,Y,z+9,SBRICK);
  const hall=(X,Z,w,d,h,H)=>{p.box(X-w-1,Y,Z-d-1,X+w+1,Y+1,Z+d+1,BXCO+1);rtbW(p,X-w,Y+2,Z-d,X+w,Y+1+h,Z+d,(c,y,s)=>{const o=Math.abs(c-(s&1?Z:X));return y===Y+1+h?BXCO+7:s===2?(o%4===0?R:o<2&&y<Y+5?AIR:y>Y+2?SHOJI:BXCO):o%4===0?R:BXCO});p.box(X-w+1,Y+2,Z-d+1,X+w-1,Y+h,Z+d-1,AIR);rtpRf(p,X,Y+2+h,Z,w+3,d+3,H,{k:O,r:BXCO+7,g:.5,l:1.8,t:.8,gb:R});p(X,Y+h,Z,LANTERN)};
  hall(0,z-1,9,5,5,5);for(const s of[-1,1]){hall(s*17,z,4,4,4,4);p.box(Math.min(s*10,s*13),Y+1,z+1,Math.max(s*10,s*13),Y+1,z+3,BXCO+1)}p.box(-4,Y+1,z+5,4,Y+1,z+6,BXCO+1);p.box(-22,Y+1,z+9,22,Y+1,z+9,BXWA+3);p.box(-21,Y+1,z+8,21,Y+2,z+8,AIR);p.box(-1,Y+2,z-5,1,Y+3,z-4,BXWD+9);p(0,Y+4,z-4,CANDLE+2);p.chest(6,Y+2,z-3,5,1);
  // 瀑布和拱洞
  for(let y=1;y<Y;y++){const g=Math.round((Y-y)*.18);for(let x=-4-g;x<=4+g;x++)for(let q=0;q<2;q++)p(x,y,z+10+g+q,q===0&&y>Y-8?AIR:hash(x,y>>1,3)<.86?WATER:STONE)}for(let x=-5;x<=5;x++)for(let y=Y-9;y<=Y-3;y++)if(Math.hypot(x,y-(Y-9))<6.4)p.box(x,y,z+4,x,y,z+10,y<Y-7?WATER:AIR);
  // 對岸公路和步道橋：鋼拱橋通到祠前
  const b=Math.round(rtbHw(U));for(let q=z+10;q<=b+12;q++){const m=(z+10+b+12)/2,L=(b+2-z)/2,k=1-((q-m)/L)**2,y=Y-1-Math.round(7*(1-k));p.box(14,Y,q,18,Y,q,BXCO+1);for(const x of[13,19]){p(x,Y,q,R);p(x,Y+1,q,BXWA+3);p.box(x,y,q,x,Math.min(Y-1,y+1),q,R);if(q%4===0)p.box(x,y,q,x,Y,q,R)}for(const x of[14,15,16,17,18])for(let i=1;i<4;i++)p(x,Y+i,q,AIR)}p.box(14,Y+1,z+8,18,Y+2,z+9,AIR);rtpLp(p,-14,b+10,5,Y+1);rtpLp(p,28,b+10,5,Y+1);rtpTx('taroko1','長春祠',.5,Y+6.4,z+4.06+1-.5,0,3.4,1,{m:'shrine',big:1,bg:'#28408c',fg:'#ffd75a'})},
 cliff(p){/* 清水斷崖：半山腰的舊蘇花公路和觀景台，y=0 是路面（海拔約 60） */
  for(let z=-122;z<=122;z++){for(let x=-8;x<=6;x++){p(x,0,z,x===-1&&rtpM(z,8)<5?ROADL:x>-6&&x<4?ROAD:BXCO+1)}p(6,1,z,rtpM(z,6)<4?BXCO:AIR);p(6,2,z,rtpM(z,6)===0?BXCO+4:AIR);if(rtpM(z,24)===0)rtpLp(p,-7,z,6)}
  for(const s of[-1,1]){for(let z=100;z<=122;z++)for(let x=-9;x<=7;x++)for(let y=0;y<=9;y++){const d=Math.hypot(x+1,Math.max(0,y-2));if(d>8.2)continue;p(x,y,s*z,y===0?ROAD:d>6.4||y===0?(d>7.4?BXCO+2:BXCO+1):AIR)}p(-1,6,s*110,GLOW);p.box(-7,1,s*121,5,8,s*122,STONE)}rtpTx('taroko1','匯德隧道',-.5,9,-99.4,0,5,1.3,{m:'cliff',big:1,bg:'#e8e4d8',fg:'#28405a'});p.box(-4,8,-101,3,10,-100,BXCO+2);
  // 伸出去的觀景平台
  for(let x=5;x<=19;x++)for(let z=-9;z<=9;z++){const e=x===19||Math.abs(z)===9;p(x,0,z,x%4===0?BXWD+9:BXWD+1);p(x,1,z,e?BXPN+1:AIR);p(x,2,z,AIR);if(!((x-5)%7)&&Math.abs(z)%9===0)for(let y=-1;y>-34;y--)p(x-Math.round(-y*.3),y,z,BXCO+1)}for(const z of[-5,5])p.box(9,1,z,11,1,z,BXSL);p.chest(17,1,0,0,1)},
 ali(p){/* 阿里山車站：木造站房 75×17，三個大山牆；月台旁停著紅色小火車（車廂寬 2，1:1） */
  const W=BXWD+1,D=BXWD+9,B=BXCO+12;p.box(-42,0,-12,42,0,30,BXCO+1);for(let x=-46;x<=46;x++)for(let z=-34;z<-12;z++)p(x,0,z,(x%8===0||z%8===0)?BXCO+2:Math.abs(x)>30&&z>-30&&z<-16?GRASS:BXCO+1);for(let x=-37;x<=37;x++)for(let z=-8;z<=8;z++){const e=Math.abs(x)===37||Math.abs(z)===8,c=e&&(Math.abs(x)===37?z:x);p(x,1,z,BXCO+1);for(let y=2;y<=6;y++)p(x,y,z,!e?AIR:z===8&&rtpM(x,12)<3&&y<5||z===-8&&Math.abs(x)<3&&y<5?AIR:rtpM(c,4)===0?D:y===2||y===6?W:rtpM(c,4)===2||y===5?GLASS:W)}for(let x=-37;x<=37;x+=2)p(x,1,9,BXSL);p.box(-38,1,9,38,1,10,BXCO+1);p.box(-37,2,9,37,3,9,AIR);p.box(-3,1,-9,3,1,-9,BXSL);
  rtpH(p,0,7,0,40,11,(x,z)=>(11-Math.abs(z))*.62,(x,z)=>z===0?D:x%3===0?BXCO+12:BXWD+9);for(const x0 of[-25,0,25]){const w=x0?6:9;for(let z=-12;z<=12;z++)for(let a=-w;a<=w;a++){const y=7+Math.round((w-Math.abs(a))*1.05);p(x0+a,y,z,B);if(Math.abs(z)===11)for(let k=7;k<y;k++)p(x0+a,k,z,a%3===0?D:k<9||Math.abs(a)>w-3?W:GLASS)}}for(let x=-32;x<=32;x+=8){p(x,6,0,LANTERN);if(x%16===0)p.box(x,2,-3,x+3,2,-3,BXSL)}p.box(-30,2,-6,-24,3,-6,BOOKSH);p.chest(30,2,-5,5,1);p.box(-2,2,3,2,2,3,D);
  // 月台、鐵軌和小火車
  for(let x=-90;x<=90;x++)for(const z of[14,20]){for(let q=-1;q<=1;q++)p(x,0,z+q,(x&1)?COBBLE:BXWD+9);p(x,1,z,RAIL,1)}for(let x=-42;x<=42;x++){p(x,1,17,BXCO+1);p(x,1,11,BXCO+1);p(x,1,12,BXCO+6)}for(let i=0;i<4;i++){const x0=-30+i*14,R=BXCO+4;p.box(x0,1,19,x0+11,1,21,BXCO+3);p.box(x0,2,19,x0+11,4,21,R);for(let x=x0+1;x<x0+11;x++)if((x-x0)%3)for(const z of[19,21])p(x,3,z,GLASS);p.box(x0+1,2,20,x0+10,3,20,AIR);p.box(x0,5,19,x0+11,5,21,BXCO);p(x0+12,1,20,BXCO+3);p(x0+13,1,20,BXCO+3)}
  // Shay 蒸汽機車
  p.box(27,1,19,37,1,21,BXCO+3);p.box(27,2,19,30,4,21,BXCO+3);p.box(26,5,18,31,5,22,BXCO+3);p(29,3,19,GLASS);p(29,3,21,GLASS);p.box(31,2,20,37,3,20,BXCO+3);p.box(31,2,19,37,2,19,BXCO+2);p.box(31,2,21,37,2,21,BXCO+3);p.box(36,4,20,36,6,20,BXCO+3);p(33,4,20,GOLDL);p(38,2,20,BXCO+4);p(38,3,20,GLOW);rtpTx('taroko1','阿里山車站',.5,8.6,-10.55,2,7,1.4,{m:'ali',big:1,bg:'#4a2c18',fg:'#f8e8c0'});rtpTx('taroko1','阿里山車站',.5,8.6,12.06,0,7,1.4,{m:'ali',big:1,bg:'#4a2c18',fg:'#f8e8c0'});for(const x of[-40,-20,20,40])rtpLp(p,x,-11,4)},
 tree(p){/* 香林神木：紅檜，高約 45、樹圍約 13；旁邊有架高的木棧道 */
  const T=BXWD+8;for(let y=-1;y<=45;y++){const r=y<4?3.6-y*.3:y<30?2.3-(y-4)*.035:1.4-(y-30)*.07;for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){const d=Math.hypot(a,c),v=Math.sin(Math.atan2(a,c)*5+y*.08)*.5;if(d<=r+v&&d>r-2.4)p(a+Math.round(y*.03),y,c,T)}}for(let i=0;i<7;i++){const t=i*.9;for(let k=2;k<7;k++)p(Math.round(Math.sin(t)*k),k<4?1:0,Math.round(Math.cos(t)*k),T)}
  for(let i=0;i<26;i++){const y=18+i*1.05,t=i*2.4,L=7.5-(i*.2);for(let k=1;k<=L;k++)p(Math.round(Math.sin(t)*k+1),Math.round(y+k*.3),Math.round(Math.cos(t)*k),T);rtpBall(p,Math.round(Math.sin(t)*L+1),Math.round(y+L*.3)+1,Math.round(Math.cos(t)*L),2.7,PINE,1.5)}rtpBall(p,2,46,0,2.4,PINE,2.6);
  for(let i=0;i<72;i++){const t=i*Math.PI/36,x=Math.sin(t),z=Math.cos(t);for(let r=11;r<=13;r++)p(Math.round(x*r),1,Math.round(z*r),BXWD+1);for(const r of[10,14])if(!(z>.8))p(Math.round(x*r),r===10?2:2,Math.round(z*r),FENCE)}for(let a=-13;a<=13;a++)for(let c=-13;c<=13;c++){const d=Math.hypot(a,c);if(d>10.4&&d<13.6)p(a,1,c,BXWD+1)}p.box(-1,1,13,1,1,16,BXWD+1);p.box(-1,2,13,1,3,17,AIR);p.box(-1,1,17,1,1,17,BXSL);p.chest(-12,2,0,1,1);p.box(3,2,14,3,3,14,BXWD+9);rtpTx('taroko1','香林神木',5.5,3,16.3,0,4,1,{m:'tree',big:1,bg:'#4a2c18',fg:'#f8e8c0'});p.box(4,1,15,4,3,15,BXWD+9);p.box(7,1,15,7,3,15,BXWD+9);p.box(4,2,15,7,3,15,BXWD+9)},
 sun(p){/* 觀日平台：朝東的木造階梯看台，下面就是雲海 */
  for(let i=0;i<6;i++)for(let z=-20;z<=20;z++)for(let x=0;x<3;x++){const X=-12+i*3+x,y=5-i;for(let q=0;q<=y;q++)p(X,q,z,q===y?(z%7===0?BXWD+9:BXWD+1):q===0?SBRICK:x===2?BXWD+9:AIR)}for(let i=0;i<5;i++)for(const z of[-14,0,14])p.box(-10+i*3+1,5-i,z-1,-10+i*3+1,5-i,z+1,SLAB_P);for(let z=-20;z<=20;z++)for(let x=6;x<=10;x++){p(x,0,z,BXWD+1);p(x,-1,z,BXWD+9);if(x===10)p(x,1,z,FENCE)}for(const z of[-20,20])for(let x=6;x<=10;x++)p(x,1,z,FENCE);p.box(-13,0,-21,-13,6,21,BXWD+9);p.box(-13,7,-21,-13,7,21,FENCE);
  p.box(7,1,-16,8,4,-16,BXWD+9);p.chest(-11,6,-18,5,2);for(const z of[-18,18])rtpLp(p,9,z,4);p.box(6,2,-13,6,4,-7,BXWD+9);rtpTx('taroko1','觀日平台',7.06,3.6,-9.5,1,5,1.5,{m:'sun',big:1,bg:'#4a2c18',fg:'#f8e8c0'})},
 brown(p){/* 池上伯朗大道：兩旁沒有電線桿的筆直農路，路邊的茄苳樹就是金城武樹（樹高約 8，估） */
  const X=10;for(let y=1;y<=4;y++){p(X,y,0,LOG);if(y<3)p(X+1,y,0,LOG)}for(const[a,c]of[[-1,0],[1,1],[0,-1],[1,-1],[-1,1]])for(let i=1;i<4;i++)p(X+a*i,4+(i>>1),c*i,LOG);rtpBall(p,X,7,0,5.6,LEAVES,2.8);for(const[a,c]of[[-3,-2],[3,2],[2,-3],[-2,3]])rtpBall(p,X+a,6,c,3,LEAVES,1.8);p.box(X-4,1,3,X-2,1,3,SLAB_P);p.box(X-4,1,-4,X-2,1,-4,SLAB_P);
  // 奉茶亭、腳踏車
  for(const x of[-10,-6])for(const z of[26,30])p.box(x,1,z,x,4,z,BXWD+8);p.box(-11,0,25,-5,0,31,SBRICK);rtpRf(p,-8,5,28,4,4,2,{g:0,k:[BXCO+12,BXWD+9],r:BXWD+8,l:0,t:0});p(-10,1,28,BARREL);p(-10,2,28,FPOT);p.chest(-7,1,30,4,0);rtpTx('taroko1','奉茶',-4.4,4.4,28.5,1,2.4,1,{m:'brown',big:1,bg:'#4a2c18',fg:'#f8e8c0'})},
 sanxian(p){/* 三仙台跨海步橋：全長約 320～344、寬 5，八個拱，橋面跟著一起一伏。原點在橋中央，y=0 是岸上 */
  const L=172,n=8,S=2*L/n,R=BXCO+4,C=TERRA+1,H=[4,6,8,10,10,8,6,4];for(let x=-L;x<=L;x++){const i=clamp(Math.floor((x+L)/S),0,7),t=((x+L)/S-i)*2-1,y2=Math.max(0,Math.round(H[i]*Math.cos(t*Math.PI/2)*2))/2,y=Math.floor(y2),h=y2>y;for(let z=-2;z<=2;z++){const e=Math.abs(z)===2;p(x,y,z,e?C:BXCO+1);if(h&&!e)p(x,y+1,z,BXSL,0);p(x,y-1,z,C);if(e){p(x,y+1,z,R);p(x,y+2,z,x%3===0?R:BXPN+1);p(x,y+3,z,x%3===0?R:AIR)}else for(let q=2;q<5;q++)p(x,y+q,z,AIR)}
    const u=Math.round(y-3-(1-Math.sqrt(Math.max(0,1-t*t)))*(y+4));for(const z of[-2,2])for(let q=u;q<y;q++)p(x,q,z,q<=u+1?R:t*t>.8?C:(x&3)===0?C:AIR)}for(let i=0;i<=n;i++){const x=Math.round(-L+i*S);p.box(x-2,-8,-3,x+2,0,3,C);p.box(x-2,0,-2,x+2,0,2,BXCO+1)}
  // 岸邊的入口廣場和島上的涼亭
  for(let x=-198;x<-L;x++)for(let z=-9;z<=9;z++)p(x,0,z,(x%5===0||z%5===0)?BXCO+2:BXCO+1);for(const z of[-6,6])rtpLp(p,-180,z,5);p.box(-176,1,5,-176,4,10,BXWD+9);rtpTx('taroko1','三仙台',-176.06,3.4,8,3,4,1.4,{m:'sanxian',big:1,bg:'#4a2c18',fg:'#f8e8c0'});for(let x=L;x<=L+12;x++)for(let z=-2;z<=2;z++){p(x,0,z,SBRICK);for(let q=1;q<5;q++)p(x,q,z,AIR)}p.chest(L+9,1,1,4,2);p.chest(-190,1,-7,5,0)},
 lanyu(p){/* 蘭嶼拼板舟：大船約 7 公尺、小船約 3 公尺，船頭船尾高高翹起，漆紅白黑三色；坡上有涼亭和半地下的傳統屋 */
  const boat=(X,Y,Z,L,big)=>{const n=L/2;for(let i=-Math.ceil(n);i<=n;i++){const t=Math.abs(i)/n,w=big?(t<.55?1:t<.9?0:0):0,y0=Y+Math.round(Math.pow(t,3)*(big?2:1)),top=y0+(big?1:1);for(let a=-w-1;a<=w+1;a++){const s=Math.abs(a)===w+1;if(t>.92&&s)continue;if(s){p(X+a,y0,Z+i,BXCO+4);p(X+a,top,Z+i,(i&1)?BXCO:BXCO+3);if(big&&t<.8)p(X+a,top+1,Z+i,i%2?BXCO+4:BXCO)}else p(X+a,y0,Z+i,BXWD+9)}if(t>.8){p(X,top+1,Z+i,BXCO);if(big)p(X,top+2,Z+i,BXCO+4);if(t>.95)p(X,top+(big?3:2),Z+i,BXCO+3)}}};
  for(const[x,z,L,b]of[[-30,4,7,1],[-20,6,7,1],[-10,3,3,0],[-4,5,3,0],[8,5,7,1],[18,3,3,0],[26,6,7,1],[36,4,3,0]]){boat(x,1,z,L,b);for(const q of[-2,2])p.box(x-2,0,z+q,x+2,0,z+q,LOG)}boat(4,0,40,7,1);
  // 涼亭（tagakal）：架高的茅草亭
  for(const X of[-24,14]){const Z=-26;for(const x of[-2,2])for(const z of[-2,2])p.box(X+x,1,Z+z,X+x,6,Z+z,LOG);p.box(X-3,3,Z-3,X+3,3,Z+3,BXWD+1);p.lad(X,1,3,Z+4,0);for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)p(X+x,7+Math.round((4-Math.abs(z))*.6),Z+z,HAYR);p.box(X,4,Z+3,X,5,Z+3,AIR)}
  // 傳統屋：屋身在地面以下，只露出屋頂
  for(const X of[-40,-6,34]){const Z=-38;for(let x=-7;x<=7;x++)for(let z=-6;z<=6;z++){const e=Math.abs(x)===7||Math.abs(z)===6;for(let y=-2;y<=0;y++)p(X+x,y,Z+z,y===-2?STONE:e?COBBLE:AIR);p(X+x,1,Z+z,e?COBBLE:AIR);if(!e&&Math.abs(x)<=5&&z>=-4&&z<=2){const w=Math.abs(x)===5||z===-4||z===2;p(X+x,-1,Z+z,w?(z===2&&Math.abs(x)===2?AIR:BXWD+1):AIR);p(X+x,0,Z+z,w?(z===2&&Math.abs(x)===2?AIR:BXWD+1):AIR)}}for(let x=-6;x<=6;x++)for(let z=-5;z<=3;z++)p(X+x,1+Math.round((4-Math.abs(z+1))*.6),Z+z,x&1?HAYR:BXWD+9);for(let i=0;i<3;i++){p.box(X-1,0-i+1,Z+6-i,X+1,3,Z+6-i,AIR);p(X,-i,Z+6-i,COBBLE)}}
  // 曬飛魚的架子
  for(const X of[-14,24]){for(const x of[0,8])p.box(X+x,1,-14,X+x,4,-14,LOG);p.box(X,4,-14,X+8,4,-14,BXWD+1);for(let x=1;x<8;x++)p(X+x,3,-14,x&1?CHAIN:BXPN+1)}p.chest(-6,1,-20,5,1);for(let i=0;i<9;i++){const x=48+i*4;gtBall(p,x,0,14+(i%3)*5,2.6+hash(i,1,1)*2,BASALT,3+hash(i,2,2)*3)}}};
const rtbT2=thmAdd({k:'taroko1',real:1,H:320,n:'真實比例・太魯閣與阿里山',sn:'東部山海券',d:'峽谷步道、山月吊橋、清水斷崖、阿里山小火車和神木、三仙台、伯朗大道、蘭嶼拼板舟。山太高，只做其中一段',in:'到東台灣了，北邊是立霧溪峽谷，南邊是池上的稻田',R:1010,G:RTG,sp:[180,20,0,.1],fr:[186,22],fb:BXCO+7,pad:8,col:rtbCol2,trees:rtbTrees2,
 marks:[{k:'swallow',n:'燕子口步道',h:'立霧溪最窄的地方，路鑿在岩壁上，對面的洞是壺穴',u:0,w:-300,r:60,br:180,g:RTG,a:[158,Math.round(rtbR(158)+300+rtbHw(158))+12,RTBKY+1]},{k:'bridge',n:'山月吊橋',h:'長 196 公尺，離溪谷 152 公尺，橋頭在峽谷兩岸的高處',u:300,w:Math.round(rtbR(300)),r:40,br:126,g:RTG+152,a:[0,108]},{k:'shrine',n:'長春祠',h:'峽谷東邊的出口，瀑布從祠堂底下流出來',u:470,w:Math.round(rtbR(470)),r:34,br:60,a:[6,Math.round(rtbHw(470))+12,23]},{k:'cliff',n:'清水斷崖',h:'東海岸，山直接落進太平洋，觀景台離海面約 60 公尺',u:RTBKC[0],w:RTBKC[1],r:30,br:126,g:RTG+60,a:[2,-14]},
  {k:'ali',n:'阿里山車站',h:'西邊山頭上的木造車站，月台停著紅色小火車',u:-560,w:200,r:44,br:92,g:RTG+200,a:[0,-20]},{k:'tree',n:'香林神木',h:'車站南邊的紅檜，高約 45 公尺',u:-600,w:300,r:16,br:20,g:RTG+200,a:[0,20]},{k:'sun',n:'觀日平台',h:'山頭東邊，清晨面對日出，腳下是雲海',u:-446,w:262,r:22,br:26,g:RTG+200,a:[-18,0]},{k:'brown',n:'池上伯朗大道',h:'出發點南邊的稻田，筆直的農路旁有一棵金城武樹',u:RTBKW[0],w:RTBKW[1],r:26,br:34,a:[0,12]},{k:'sanxian',n:'三仙台八拱橋',h:'西南邊的海上，紅色欄杆的八拱步橋通到小島',u:RTBKX[0],w:RTBKX[1],r:178,br:202,a:[-184,0]},{k:'lanyu',n:'蘭嶼拼板舟海灘',h:'最南邊的海灘，紅白黑三色的船排在岸上',u:RTBKL[0],w:RTBKL[1],r:50,br:92,a:[0,-12]}],
 zone(u,w){const ad=Math.hypot(u-RTBKA[0],w-RTBKA[1]);return rtbRice(u,w)?'池上稻田':u<60&&w>650?'三仙台':ad<300?(ad<130?'阿里山':'阿里山林道'):w>600?'蘭嶼海邊':u>560&&w>0?'清水斷崖':w<60&&u>-420&&u<585?'太魯閣峽谷':'花東縱谷'},loot:rtpLoot,onStamp(n,N){if(n===N)achieve('rtbtk')},
 spawn(){rtpSpawn(rtbT2,'rtbmon',5,(u,w)=>w<300&&u>-420||Math.hypot(u-RTBKA[0],w-RTBKA[1])<130)},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#b8d8e8',0,0,120,72);const P=(c,L)=>{g.fillStyle=c;g.beginPath();g.moveTo(...L[0]);for(const q of L)g.lineTo(...q);g.fill()};P('#7a9a78',[[0,6],[30,0],[50,64],[0,72]]);P('#a8aca8',[[14,14],[38,4],[54,66],[10,72]]);P('#7a9a78',[[120,4],[88,0],[70,64],[120,72]]);P('#b8bcb4',[[104,12],[82,4],[66,66],[112,72]]);for(let i=0;i<6;i++){R('#d8dcd4',20+i*3,20+i*8,22,2);R('#8a8e88',78-i,18+i*8,24,2)}R('#6ab0b8',48,58,24,14);for(let i=0;i<52;i++)R('#c03028',36+i,22+Math.round(3*Math.sin(i/52*3.14)),1,2);R('#c03028',35,12,2,12);R('#c03028',87,12,2,12)}});
for(const m of rtbT2.marks){m.build=RTBK2[m.k];m.nf=1}
ACHV.push(['rtbtk','東部山海全制霸','在真實比例的太魯閣與阿里山到過每一個地標']);
/* 臺灣獼猴 */
Object.assign(MOBDEF,{rtbmon:{name:'臺灣獼猴',hp:10,w:.6,h:.9,speed:1.7,body:0x8a7a62,drops:[],sound:[620,460],use(mb){swing();mobSound(mb,1);mb.v.y=5;toast('臺灣獼猴看了你一眼。牠們是野生的，看看就好，不要餵');return true},mk:({P2,m,mat,mats,pivot,legs,root})=>{const f=mat(0xd89a88),k=mat(0x2a2420),b=mat(0xb0a48c);mats.push(f,k,b);for(const s of[-1,1])for(const z of[.18,-.2]){const p=pivot(s*.12,.34,z);boxM(.1,.34,.11,m,0,-.17,0,p);legs.push(p)}boxM(.32,.3,.56,m,0,.46,-.02,root);boxM(.24,.08,.5,b,0,.31,-.02,root);boxM(.07,.07,.34,m,0,.56,-.42,root);const h=pivot(0,.6,.28);P2.head=h;boxM(.3,.3,.26,m,0,.1,.02,h);boxM(.22,.2,.06,f,0,.07,.16,h);for(const s of[-1,1]){boxM(.04,.05,.02,k,s*.05,.11,.2,h);boxM(.05,.1,.06,f,s*.17,.12,.02,h)}}}});
Object.assign(BCW,{rtbmon:'真實比例・太魯閣和阿里山'});TAPFRIEND.add('rtbmon');
/* 雲海：阿里山山頭四周、比平台低約 45 公尺的一圈白雲（只是畫面，可以穿過去） */
let rtbCL=null;function rtbCloud(dt){const on=thmAt()===rtbT2;if(!on){if(rtbCL){scene.remove(rtbCL);rtbCL.geometry.dispose();rtbCL.material.dispose();rtbCL=null}return}
  if(!rtbCL){const L=[];for(let i=0;i<760;i++){const t=hash(i,1,3)*6.283,r=158+Math.sqrt(hash(i,2,3))*292,s=26+hash(i,3,3)*34;L.push([Math.sin(t)*r,(hash(i,4,3)-.5)*12-(r>380?(r-380)*.1:0),Math.cos(t)*r,s,5+hash(i,5,3)*9,s*(.6+hash(i,6,3)*.6),0xffffff])}rtbCL=new rtpG3.Mesh(rtpGeo(L),new rtpG3.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.93}));rtbCL.position.set(THX+RTBKA[0],RTG+152,rtbT2.Z+RTBKA[1]);rtbCL.frustumCulled=false;scene.add(rtbCL)}
  const d=typeof daylight==='number'?daylight:1,c=matO.uniforms.tint.value;rtbCL.material.color.setRGB(c.r*(.2+.85*d),c.g*(.2+.85*d),c.b*(.22+.85*d));rtbCL.rotation.y+=Math.min(dt||0,.1)*.0025}
{const s=sky;sky=function(dt,a,b){s(dt,a,b);rtbCloud(dt)};const c=clearKraken;clearKraken=function(){c();rtbCloud(0)}}
