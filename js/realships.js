'use strict';
/* 真實比例：鐵達尼號（titanic1）和國際太空站（iss1）。1 格 = 1 公尺，+w 是南。尺寸和來源寫在 NOTES.md。
   鐵達尼號全長 269、寬 28.2、龍骨到駕駛台 31.7、煙囪頂離龍骨 53.3、小艇甲板離水面約 18；太空站太陽能板翼展 109 */
/* 大的主體要最先蓋，艙室再疊上去，寶箱才不會被蓋掉 */
const rspLink=(T,B,k0)=>{const M=T.marks.find(m=>m.k===k0);for(const m of T.marks)m.build=m===M?B[k0]:p=>{if(!M.done)thmBuild(T,M);B[m.k](p)}};
const rspLoot=()=>[[EMERALD,3,8,.6],[GINGOT,2,6,.5],[IINGOT,3,7,.5],[BREAD,2,4,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rspMd=(a,n)=>((a%n)+n)%n;
const rspAt=(p,U,Y,W)=>{const q=(u,y,w,b,m)=>p(u+U,y+Y,w+W,b,m);q.box=(a,b,c,d,e,f,k)=>p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k);q.chest=(u,y,w,f,l)=>p.chest(u+U,y+Y,w+W,f,l);return q};
/* ======== 鐵達尼號 ======== 船頭朝北（-w），中心在 0,0；y=0 的下緣是水面。甲板樓板的高度： */
const RSPGT=16,RSPDK={S:18,A:15,B:12,C:9,D:5,E:2,F:-1,T:-10},RSPFN=[-55,-26,5,36];
/* 船殼的半寬：船頭尖、船尾圓，水面下兩頭都收得更窄 */
function rspHb(w,y){if(Math.abs(w)>134)return-1;const lo=y<2,t=lo?(w+132)/88:(w+135)/74,s=lo?(121-w)/60:(135-w)/30;if(t<=0||s<=0)return-1;const a=Math.sin(Math.min(1,t)*1.5708)**.85,b=lo?Math.sin(Math.min(1,s)*1.5708)**.9:Math.sqrt(1-(1-Math.min(1,s))**2);return Math.round(14*Math.min(a,b))-(y<=-11?2:0)}
const rspTop=w=>w<-96||w>96||w>-78&&w<78?12:9;
/* 小艇：長 9 公尺 */
const rspBt=(p,u,y,w)=>{for(let i=-4;i<=4;i++){const e=Math.abs(i)===4;p(u,y,w+i,BXCO);for(const s of[-1,1])if(!e)p(u+s,y+1,w+i,BXCO);p(u,y+1,w+i,e?BXCO:BXWD+9);p(u,y+2,w+i,e?AIR:BXSL+9)}for(const i of[-3,3])p.box(u,y+3,w+i,u,y+4,w+i,BXPN+1)};
/* 大樓梯一層：L 是下層樓板，U 是上層。中間一段上到平台，再分左右兩段；每步半格 */
function rspSt(p,L,U){const W=BXWD+9,H=BXWD+11,n=2*(U-L)-3;p.box(-5,U,-46,5,U,-45,AIR);p.box(-2,U,-44,2,U,-38,AIR);for(let u=-5;u<=5;u++){for(const w of[-46,-45]){p(u,L+2,w,H);for(let y=L+3;y<U;y++)p(u,y,w,AIR)}const X=Math.abs(u);if(X<=2){p(u,L+1,-43,H);p(u,L+1,-44,W);p.box(u,L+2,-44,u,U-1,-42,AIR)}else for(let i=0;i<n;i++){const w=-44+i,y=L+2+(i+1>>1);for(let k=L+1;k<y;k++)p(u,k,w,W);p(u,y,w,i&1?H:W);for(let k=y+1;k<=y+3;k++)p(u,k,w,AIR)}}
  for(const s of[-3,3])for(let w=-44+n;w<=-38;w++)p(s,U+1,w,BXPN+1);for(let u=-2;u<=2;u++)p(u,U+1,-37,BXPN+1);p(0,L+4,-47,GOLDL);for(const s of[-1,1])p(s,L+4,-47,BXCO+12);for(const s of[-3,3]){p(s,L+1,-42,BXWD+8);p(s,L+2,-42,LANTERN)}}
/* 一層客艙：兩條走道在 |u| 7～8，外側和中間都是房間 */
function rspCab(p,L,H,a,b,k){for(let w=a;w<=b;w++)for(let u=-13;u<=13;u++){const X=Math.abs(u),h=rspHb(w,L+1);if(X>=h)continue;if(w>=-47&&w<=-35&&X<=6)continue;const c=rspMd(w-a,6),wl=X===6||X===9||c===0&&X!==7&&X!==8||u===0,dr=(X===6||X===9)&&c===3;p(u,L,w,X===7||X===8?(k?BXCO+4:BXCO+1):k?BXCO+7:PLANKS);for(let y=1;y<H;y++)p(u,L+y,w,wl?(dr&&y<3?AIR:k?(y===1?BXWD+9:BXCO):BXCO):AIR);if(!wl&&X!==7&&X!==8){if((c===1||c===2)&&(X===12||X===2)&&X<h-1){p(u,L+1,w,c===1?WOOL:k?RWOOL:BXCO+9)}else if(c===5&&(X===11||X===4))p(u,L+1,w,BXWD+9)}if((X===7||X===8)&&c===3&&X===7)p(u,L+H,w,GLOW);if((X===11||X===3)&&c===3)p(u,L+H,w,GLOW)}}
const rspFun=(p,W)=>{for(let y=19;y<=42;y++){const o=Math.round((y-22)*.13),big=y>=37?BXCO+3:TERRA;for(let u=-3;u<=3;u++)for(let w=-4;w<=4;w++){const d=Math.hypot(u/3.1,w/3.9),e=Math.hypot(u/2.1,w/2.9);if(y<23){if(Math.abs(u)<=3)p(u,y,W+w,Math.abs(u)===3||Math.abs(w)===4?BXCO:AIR)}else if(d<=1.04)p(u,y,W+w+o,e>1||y===24?big:AIR)}}for(const s of[-1,1])for(let i=0;i<16;i++)p(s*(4+(i>>1)),38-i,W+2,BXPN+1)};
const RSPB={
  ship(p){const D=RSPDK,V=(a,b,f)=>{for(let w=a;w<=b;w++)f(w)};
    for(let w=-134;w<=134;w++)for(let y=-11;y<=rspTop(w);y++){const h=rspHb(w,y),m=Math.min(h-1,rspHb(w-1,y),rspHb(w+1,y),y>-11&&y!==2?rspHb(w,y-1):h),bk=y<=-1?TERRA+2:y<=9?BXCO+3:BXCO;for(let u=-h;u<=h;u++){const X=Math.abs(u);let b=AIR;if(y===-11)b=TERRA+2;else if(X>m||y===2&&X>rspHb(w,1)){b=bk;if(X===h){const c=rspMd(w,3)===0;if((y===3||y===7||y===0)&&c&&Math.abs(w)<126)b=GLASS;if(y>9&&y<12&&w>-76&&w<76&&rspMd(w,4)>1)b=TGLS}}else if(y===12||y===9||y===5||y===2||y===-1)b=PLANKS;else if(y===-4&&(w<-84||w>62))b=PLANKS;else if(y===-10)b=BXCO+2;p(u,y,w,b)}}
    // 水密隔艙：十五道
    for(let i=0;i<15;i++){const w=i<9?[-118,-104,-93,-82,-65,-48,-31,-14,3][i]:[20,45,62,78,94,108][i-9];for(let y=-9;y<=1;y++){const h=rspHb(w,y);for(let u=1-h;u<h;u++)if(y!==-1&&!(y===-4&&(w<-84||w>62)))p(u,y,w,y<-6&&y>-10&&Math.abs(u)<=1||y===0||y===1&&Math.abs(u)<2?AIR:BXCO+1)}}
    // 上層建築：B 甲板的牆、A 甲板的散步道、小艇甲板
    V(-78,72,w=>{const f=w===-78||w===72;for(let u=-14;u<=14;u++){const X=Math.abs(u);p(u,12,w,PLANKS);p(u,15,w,PLANKS);p(u,18,w,PLANKS);for(const y of[13,14]){p(u,y,w,f||X===13?(y===14&&rspMd(X===13?w:u,3)?TGLS:BXCO):AIR);}for(const y of[16,17])p(u,y,w,X===14?(rspMd(w,4)===0?BXCO:y===16?BXPN+1:w<0?TGLS:AIR):X===9?(y===17&&rspMd(w,4)>1||y===16&&rspMd(w,4)===2?TGLS:BXCO):f&&X<9?BXCO:AIR)}for(const s of[-14,14]){p(s,19,w,BXPN+1)}});for(let u=-14;u<=14;u++){p(u,19,72,BXPN+1);p(u,16,72,BXPN+1)}
    for(const w of[-70,-20,24,60])for(const s of[-9,9])p.box(s,16,w,s,17,w+1,AIR);
    // 小艇甲板上的房子
    for(const[a,b,x]of[[-76,-49,7],[-34,-18,6],[-1,12,6],[16,26,6],[30,43,6],[50,64,7]])for(let w=a;w<=b;w++)for(let u=-x;u<=x;u++){const e=Math.abs(u)===x||w===a||w===b;for(let y=19;y<=21;y++)p(u,y,w,e?(y===20&&rspMd(u+w,3)===0?TGLS:BXCO):AIR);p(u,22,w,BXCO+1)}
    for(const W of RSPFN)rspFun(p,W);
    // 救生艇：前後各四艘，左右兩邊
    for(const s of[-1,1])for(const w of[-69,-59,-40,-30,28,38,48,58])rspBt(p,s*13,20,w);
    // 前後甲板：欄杆、起重機、貨艙口
    for(let w=-134;w<=134;w++){const t=rspTop(w);if(t===12&&w>-78&&w<78)continue;const h=rspHb(w,t),m=Math.min(rspHb(w-1,t),rspHb(w+1,t));for(let u=Math.max(0,Math.min(h,m+1));u<=h;u++)for(const s of[-1,1])p(s*u,t+1,w,BXPN+1)}
    for(const[a,b,y]of[[-94,-88,9],[84,90,9],[-112,-108,12],[104,108,12]])p.box(-3,y+1,a,3,y+1,b,BXCO+12);for(const w of[-81,81,100])for(const s of[-9,9]){p.box(s,10,w,s,16,w,BXCO);rspLn(p,[s,16,w],[s-Math.sign(s)*5,20,w+(w<0?-5:5)],BXCO)}
    for(const w of[-96,96])for(const s of[-1,1])for(let i=0;i<6;i++){const x=s*(9+(w<0?0:-1));p.box(x-1,9,w+(w<0?i:-i),x+1,12,w+(w<0?i:-i),AIR);for(let y=9;y<=12-(i+1>>1);y++)for(let q=-1;q<=1;q++)p(x+q,y,w+(w<0?i:-i),y===12-(i+1>>1)&&i&1?BXWD+11:PLANKS)}
    // 桅桿離龍骨約 62 公尺
    for(const w of[-101,82]){const b=w<0?13:10;for(let y=b;y<=51;y++)p(0,y,w+(w<0?1:1)*Math.round((y-b)*.07),y>44?BXPN+1:TERRA+3)}p.box(-1,29,-102,1,29,-99,BXCO+3);for(const u of[-1,1])p.box(u,30,-102,u,30,-99,BXCO+3);p(0,30,-102,BXCO+3);for(let i=0;i<=170;i+=2)p(0,Math.round(50-2.5*Math.sin(i/170*3.1416)),-97+i,BXPN+1);
    // 三具螺旋槳（兩側直徑 7、中間 5）和舵
    for(const[u,w,r]of[[-7,104,3],[7,104,3],[0,113,2]]){for(let i=0;i<4;i++){const a=i*1.571+.4;for(let k=0;k<=r;k++)p(u+Math.round(Math.cos(a)*k),-7+Math.round(Math.sin(a)*k),w,GOLDL)}p.box(u,-7,w-5,u,-7,w-1,BXCO+2)}p.box(0,-10,116,0,1,121,TERRA+2);
    // 登船口和舷梯，通到 D 甲板
    p.box(14,6,-31,14,8,-29,AIR);for(let i=0;i<13;i++){const u=15+i,h=Math.min(10,12-i),y=(h>>1);for(let w=-31;w<=-29;w++){p(u,h&1?y+1:y,w,h&1?BXWD+11:PLANKS);for(let k=1;k<=3;k++)p(u,(h&1?y+1:y)+k,w,AIR)}for(const w of[-32,-28]){p(u,y,w,PLANKS);p(u,y+1,w,FENCE)}}
    // 客艙與公共空間：E、C、B 甲板
    rspCab(p,D.E,3,-90,18,0);rspCab(p,D.C,3,-76,72,1);rspCab(p,D.B,3,-76,70,1);rspCab(p,D.D,4,-90,-50,0);
    // 鍋爐室的逃生梯井：從小艇甲板直通船底
    for(let y=-9;y<=17;y++)for(let u=9;u<=11;u++)for(let w=-51;w<=-49;w++)p(u,y,w,u===10&&w===-50?GLIFT:y<=-7?AIR:BXCO+1);for(const[u,w]of[[9,-51],[9,-50],[9,-49],[11,-51],[11,-50],[11,-49],[10,-51]])p(u,19,w,BXPN+1);p(10,18,-50,GLIFT);p(10,19,-50,GLIFT);
    // 碼頭：棚子、行李、路燈
    for(let w=-120;w<=120;w+=24){p.box(34,1,w,34,5,w,LPOST);p(34,6,w,LHEAD)}for(let w=-70;w<=70;w++)for(let u=96;u<=122;u++){const t=Math.min(u-96,122-u),e=u===96||u===122||Math.abs(w)===70;p(u,8+(t>>1),w,BXCO+2);if(e)for(let y=1;y<8+(t>>1);y++)p(u,y,w,rspMd(w,10)<4&&u===96&&y<6?AIR:y===6?TGLS:BRICK)}for(let i=0;i<26;i++){const u=38+(hash(i,1,3)*30|0),w=-20+(hash(i,2,3)*100|0);p(u,1,w,i%3?BARREL:BXWD+9);if(i%2)p(u,2,w,BXWD+9)}p.chest(40,1,-24,1,1)},
  /* 船頭：起錨機、錨鏈、桅桿 */
  bow(p){for(const s of[-3,3]){p.box(s-1,13,0,s+1,14,1,BXCO+3);for(let w=-7;w<0;w++)p(s,13,w,BXSL)}for(const s of[-1,1]){p(s*2,13,6,BXCO+2);p(s*5,13,6,BXCO+2)}p.box(0,13,-14,0,16,-14,BXCO);p.box(-1,13,9,1,14,11,BXCO);p(0,15,10,BELL);p.chest(-4,13,9,1,1)},
  /* 駕駛室：舵輪、傳令鐘、兩側的翼台 */
  bridge(p){p.box(-7,19,-1,7,21,9,AIR);for(let u=-14;u<=14;u++){p(u,19,-2,BXCO);p(u,22,-1,BXCO+1);if(Math.abs(u)>7){for(let w=-1;w<=1;w++)p(u,22,w,BXCO+1)}if(rspMd(u,3)===0)p.box(u,20,-2,u,21,-2,BXCO);else p(u,20,-2,AIR)}for(let u=-7;u<=7;u++)for(let w=-1;w<=9;w++){p(u,18,w,PLANKS);p(u,22,w,BXCO+1);if(w===3&&Math.abs(u)>1||w===9||Math.abs(u)===7&&w>3)for(let y=19;y<=21;y++)p(u,y,w,y===20&&w<9&&rspMd(u,2)?GLASS:BXWD+9)}
    for(const u of[-7,7])p.box(u,19,5,u,20,6,AIR);p.box(-1,19,3,1,20,3,AIR);p(0,19,5,GOLDL);p(0,20,5,BXWD+8);for(const[u,y]of[[-1,20],[1,20],[0,21]])p(u,y,5,FENCE);for(const u of[-5,-3,3,5]){p(u,19,1,GOLDL);p(u,20,1,BXCO)}p.box(3,19,7,5,19,7,BXWD+9);p(4,20,7,LANTERN);p(0,21,7,GLOW);p(0,22,0,GLOW);for(const s of[-13,13]){p.box(s,19,0,s,21,0,BXCO);p(s,21,1,LANTERN)}p.chest(-5,19,7,1,2)},
  /* 大樓梯：從小艇甲板到 E 甲板，上面是玻璃圓頂 */
  stair(p){const q=rspAt(p,0,0,41),D=RSPDK,O=BXWD+9;for(const y0 of[2,5,9,12,15,18]){const h=y0===5?4:3;for(let u=-6;u<=6;u++)for(let w=-47;w<=-35;w++){const e=Math.abs(u)===6||w===-47||w===-35;q(u,y0,w,e?O:(u+w)&1?BXCO:BXCO+1);for(let y=1;y<h+(y0===18?1:0);y++)q(u,y0+y,w,e?((Math.abs(u)===6?w===-37||w===-38:w===-35&&Math.abs(u)<=1)&&y<3?AIR:rspMd(u+w,3)===0?BXWD+8:O):AIR);if(y0===18)q(u,22,w,Math.hypot(u/5,(w+41)/5)<1?AIR:BXCO)}}
    for(const[a,b]of[['E','D'],['D','C'],['C','B'],['B','A'],['A','S']])rspSt(q,D[a],D[b]);for(let y=3;y<=19;y++)q(-5,y,-36,GLIFT);
    for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++){const d=Math.hypot(u/5,w/5);if(d>1.05)continue;const f=e=>22+Math.round(3*Math.sqrt(Math.max(0,1-e*e))),y=f(d),z=f(Math.min(1,d+.22));for(let k=z;k<=y;k++)q(u,k,w-41,rspMd(u,3)===0||rspMd(w,3)===0?BXCO:GLASS)}q.box(0,22,-41,0,24,-41,CHAIN);q(0,21,-41,GLOW);
    for(const y of[5,9,12,15]){for(const s of[-4,4])q(s,y+(y===5?4:3),-37,GLOW)}q.chest(4,19,-36,4,1);q.chest(4,6,-36,4,2)},
  /* D 甲板：接待廳和頭等艙餐廳，餐廳長 35、和船一樣寬 */
  dining(p){const q=rspAt(p,0,0,4);for(let w=-34;w<=16;w++)for(let u=-13;u<=13;u++){const X=Math.abs(u),wall=w===-22||w===15||w===16;q(u,5,w,w<-22?((u>>1)+(w>>1)&1?BXCO+4:BXCO+12):(u+w)&1?BXCO+1:TERRA+1);for(let y=6;y<=8;y++)q(u,y,w,wall&&!(X<=2&&y<8&&w<0)&&!(w>14&&X>=7&&X<=8&&y<8)?BXCO:AIR);q(u,9,w,rspMd(u,4)===2&&rspMd(w,4)===3?GLOW:BXCO)}
    for(let w=-19;w<=13;w+=5)for(const u of[-11,-6,0,6,11]){q.box(u-1,6,w,u+1,6,w,BXWD+11);q(u,7,w,rspMd(w+u,3)?CANDLE+3:FPOT);for(const s of[-1,1])for(const x of[-1,1])q(u+x,6,w+s*1,BXWD+10,s>0?2:3)}for(let w=-17;w<=13;w+=6)for(const u of[-9,-3,3,9])q.box(u,6,w,u,8,w,BXCO);
    for(const[u,w]of[[-9,-30],[9,-26],[-9,-26],[-4,-27]]){q(u,6,w,BXWD+11);q(u-1,6,w,BXWD+10,1);q(u+1,6,w,BXWD+10,0);q(u,7,w,FPOT)}q.box(5,6,-25,7,6,-25,BXCO+3);q(6,7,-25,BXSL+9);for(const u of[-12,12])for(const w of[-32,-24])q(u,6,w,LEAVES);q.chest(0,6,14,4,2);q.chest(-12,6,-28,1,1);
    // 廚房
    for(let w=17;w<=30;w++)for(let u=-13;u<=13;u++){q(u,5,w,BXCO+1);for(let y=6;y<=8;y++)q(u,y,w,w===30?BXCO:AIR);if((Math.abs(u)===3||Math.abs(u)===10)&&w>18&&w<28)q(u,6,w,w%3?IRONBLK:BXCO+2);if(rspMd(u,8)===4&&w%6===0)q(u,9,w,GLOW)}},
  /* 頭等艙走廊：右舷一間套房做得比較完整 */
  cabin(p){p.box(10,12,-5,12,12,3,BXCO+7);p.box(10,13,-5,12,14,3,AIR);for(let w=-5;w<=3;w++)p.box(9,13,w,9,14,w,w===-1?AIR:BXWD+9);p.box(10,13,-6,12,14,-6,BXWD+9);p.box(10,13,4,12,14,4,BXWD+9);p.box(12,13,-5,12,13,-4,WOOL);p(12,13,-3,RWOOL);p(10,13,-5,BXWD+9);p(10,14,-5,LANTERN);p(12,13,1,BXWD+9);p(12,14,1,FPOT);p(11,13,2,BXWD+10,2);p(11,15,-1,GLOW);
    // 從小艇甲板下來的樓梯井
    for(const[y0,y1]of[[12,15],[15,18]])for(let u=-4;u<=-2;u++){const a=y0===12?6:0,d=y0===12?-1:1;for(let i=-1;i<6;i++){const w=a+d*i-3;for(let y=y0+1;y<=y1+2;y++)p(u,y,w,AIR);if(i<0)continue;const h=i+1,y=y0+(h+1>>1);for(let k=y0+1;k<y;k++)p(u,k,w,BXWD+9);p(u,y,w,h&1?BXWD+11:BXWD+9)}}p.box(-5,13,4,-1,14,4,AIR);p.box(-8,12,4,-1,12,5,PLANKS);p.box(-8,13,4,-1,14,5,AIR);p.box(-5,16,-5,8,17,-4,AIR);p.box(-5,16,3,-1,17,5,AIR);p.chest(12,13,3,0,1)},
  /* 鍋爐室：二十九座鍋爐，直徑 5、長 6 */
  boiler(p){const q=rspAt(p,0,0,53);for(let i=0;i<6;i++){const c=-74+i*17;for(const u of i?[-10,-5,0,5,10]:[-9,-4,4,9]){const n=i===5?2:3;for(let w=-n;w<n;w++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<2.3){const f=w===-n||w===n-1;q(u+a,-7+b,c+w,f?(b===-1&&a&1?GLOW:b===0&&a===0?BXCO+1:IRONBLK):BXCO+3)}q.box(u-1,-4,c-1,u+1,-2,c+1,BXCO+2)}
      for(const u of[-8,-3,3,8])for(const w of[-6,6]){if(hash(u,w,i)<.7){q(u,-9,c+w,KWARA);if(hash(u,w,i)<.4)q(u,-8,c+w,KWARA)}}for(const u of[-6,6])for(const w of[-5,5])q(u,-2,c+w,GLOW);for(const u of[-11,0,11])q(u,-2,c+5,SEALAN)}q.chest(8,-9,-53,0,2)},
  /* 機艙：兩座往復式蒸汽機和中間的渦輪 */
  engine(p){p.box(-12,-1,-10,12,-1,10,AIR);p.box(-11,2,-10,11,2,10,AIR);p.box(-12,-1,-11,-12,-1,11,PLANKS);for(const s of[-6,6]){for(let k=0;k<4;k++){const w=-7+k*4;for(const a of[-2,2]){for(let y=-9;y<=-3;y++)p(s+Math.round(a*(1-(y+9)*.05)),y,w,BXCO+1)}p.box(s-1,-2,w-1,s+1,1,w+1,k%3?BXCO+2:IRONBLK);p.box(s,-6,w,s,-3,w,IRONBLK);p(s,-7,w,GOLDL)}p.box(s,-8,-9,s,-8,10,BXCO+3);p.box(s-2,2,-9,s+2,2,7,BXPN+1)}for(let u=-12;u<=12;u++)if(Math.abs(u)>9||Math.abs(u)<3)for(const w of[-9,9])p(u,-5,w,BXPN+1);p.box(-1,-9,-3,1,-9,3,BXSL);p(0,-9,6,BXCO);p(0,-8,6,GOLDL);for(const u of[-10,0,10])for(const w of[-8,0,8])p(u,1,w,CHAIN);for(const u of[-10,0,10])for(const w of[-8,0,8])p(u,0,w,SEALAN);for(let y=-9;y<=19;y++){for(const[a,b]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1],[0,1]])if(y>2&&y<18||y<=2&&b>0&&a===9)p(9+a,y,12+b,BXCO+1);p(9,y,12,GLIFT)}for(const[a,b]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0]])p(9+a,19,12+b,BXPN+1);p.box(8,-9,11,10,-7,13,AIR);for(let y=-9;y<=-7;y++)p(9,y,12,GLIFT);p.chest(3,-9,6,0,2)}
};
const rspLn=(p,a,b,k)=>{const n=Math.max(...a.map((v,i)=>Math.abs(b[i]-v)));for(let i=0;i<=n;i++)p(...a.map((v,j)=>Math.round(v+(b[j]-v)*i/n)),k)};
function rspSea(u,w,set){set(0,BEDROCK);const Q=u>=18&&u<=128&&Math.abs(w)<=150;for(let y=1;y<4;y++)set(y,SAND);if(Q){for(let y=4;y<RSPGT;y++)set(y,u===18||u===128||Math.abs(w)===150?BXCO+2:STONE);set(RSPGT,u<21?BXCO+1:rspMd(u,18)<9&&rspMd(w,18)<1?BXCO+2:SBRICK)}else for(let y=4;y<RSPGT;y++)set(y,WATER)}
const rspT=thmAdd({k:'titanic1',real:1,H:80,n:'真實比例・鐵達尼號',sn:'鐵達尼號船票',d:'269 公尺長的郵輪，可以走進大樓梯、餐廳、駕駛室和鍋爐室',in:'從碼頭的舷梯上船，會先走進 D 甲板的接待廳',R:420,G:RSPGT,sp:[62,-30,1.571,.12],fr:[64,-38],fb:BXWD+9,pad:4,col:rspSea,
 marks:[{k:'ship',n:'鐵達尼號',h:'碼頭邊就是整艘船，全長 269 公尺',u:0,w:0,r:45,br:142,nf:1,lod:2,a:[36,-30]},
  {k:'bow',n:'船頭',h:'往前走過甲板的樓梯，起錨機旁邊',u:0,w:-114,r:12,br:18,nf:1,lod:2,y:12,a:[4,3,13]},{k:'bridge',n:'駕駛室',h:'小艇甲板最前面',u:0,w:-76,r:9,br:18,nf:1,lod:2,y:18,a:[10,3,19]},
  {k:'stair',n:'大樓梯',h:'玻璃圓頂底下，一路通到 E 甲板',u:0,w:-41,r:8,br:12,nf:1,lod:2,y:5,a:[9,3,19]},{k:'dining',n:'頭等艙餐廳',h:'D 甲板，從登船口進來往船尾走',u:0,w:-4,r:18,br:40,nf:1,lod:2,y:5,yb:9,a:[20,-26,5]},
  {k:'cabin',n:'頭等艙走廊',h:'小艇甲板中間的樓梯下到 B 甲板',u:0,w:22,r:14,br:18,nf:1,lod:2,y:12,yb:15,a:[9,-3,19]},{k:'boiler',n:'鍋爐室',h:'小艇甲板右邊的升降光柱直通船底',u:0,w:-53,r:14,br:84,nf:1,lod:2,yb:-5,a:[10,5,19]},{k:'engine',n:'機艙',h:'船底後段，小艇甲板右邊有升降光柱',u:0,w:33,r:12,br:18,nf:1,lod:2,yb:-3,a:[9,15,19]}],
 zone:(u,w)=>u>17?'碼頭':Math.abs(u)<15&&Math.abs(w)<135?'鐵達尼號':'大海',loot:rspLoot,onStamp(n,N){if(n===N)achieve('rspti')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8c8e4',0,0,120,72);R('#2a5a88',0,52,120,20);R('#1c1c20',6,42,108,12);R('#a03028',10,53,100,2);R('#f0ece0',24,34,72,8);R('#f0ece0',30,30,56,4);for(const x of[36,49,62,75]){R('#d08840',x,14,6,16);R('#1c1c20',x,12,6,5)}R('#8a6a40',14,12,1,30);R('#8a6a40',102,14,1,28);for(let i=0;i<24;i++)R('#e8d890',14+i*4,46,1,1)}});
rspLink(rspT,RSPB,'ship');
ACHV.push(['rspti','一等艙旅客','在真實比例的鐵達尼號走遍每個地方']);
/* ======== 國際太空站 ======== -w 是飛行方向，+u 是右舷，上面是天頂。艙體外徑約 4.4 做成 5 格，裡面 3 格見方 */
const RSPIG=200,RSPF=30,RSPW=BXCO,RSPM=SPWALL;
/* 橫的艙：沿 w（ax=0）或沿 u（ax=1），中心線 c，從 a 到 b；裡面一側輪流放機櫃 */
function rspMod(p,ax,c,a,b,kind,o={}){const F=RSPF,put=(l,s,y,k,m)=>ax?p(l,F+y,c+s,k,m):p(c+s,F+y,l,k,m);for(let l=a;l<=b;l++)for(let s=-2;s<=2;s++)for(let y=0;y<=4;y++){const S=Math.abs(s),ed=S===2||y===0||y===4;if(S===2&&(y===0||y===4))continue;const cap=(l===a||l===b)&&!(o.open&&o.open.includes(l));let k=AIR;if(ed)k=(l-a)%4===3?RSPM:kind&&y===4&&rspMd(l,5)===2?RSPW:RSPW;else if(cap)k=S===0&&y<3?AIR:RSPW;put(l,s,y,k)}
  for(let l=a+1;l<b;l++){const i=l-a,sd=(i>>2)&1?1:-1;if(i%4===2)put(l,0,4,SPLAMP);if(o.bare||i%4===0||(o.skip&&o.skip.some(v=>Math.abs(v-l)<2)))continue;const h=hash(l,kind,c);for(let y=1;y<=3;y++)put(l,sd,y,y===2?[IRONBLK,BXCO+1,KWARA,LITW][h*4|0]:y===1?(h<.3?BARREL:BXCO+1):kind===2?BXCO+7:h<.5?BXCO+1:BXCO+9)}}
/* 直的艙：中心 (u,w)，從 y0 到 y1，中間是升降光柱，r=2 是一般艙、r=1 是太空船 */
function rspVer(p,u,w,y0,y1,k){const F=RSPF;for(let y=y0;y<=y1;y++)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const A=Math.abs(a),C=Math.abs(c);if(A===2&&C===2)continue;const e=A===2||C===2||y===y0||y===y1;p(u+a,F+y,w+c,a===0&&c===0?GLIFT:e?(rspMd(y,4)===3?RSPM:k):(rspMd(y,4)===0&&!(c===1))?RSPW:AIR)}}
/* 太陽能板：一片翼長 34、寬 12，中間是桅桿 */
const rspWing=(p,u,d)=>{for(let i=2;i<=36;i++){const w=-13+d*i;p(u,RSPF+10,w,BXCO+1);if(i>2)for(let a=1;a<=5;a++)for(const s of[-1,1])p(u+s*a,RSPF+10,w,(i-3)%6===5||a===3&&0?BXCO+5:SOLAR)}p.box(u-5,RSPF+10,-13+d*36,u+5,RSPF+10,-13+d*36,BXCO+1);p.box(u-5,RSPF+10,-13+d*3,u+5,RSPF+10,-13+d*3,BXCO+1)};
/* 聯盟號：長約 7、直徑約 2.7，太陽能板展開 10.6 */
const rspSoy=(p,u,w,y,s)=>{const F=RSPF,Y=i=>F+y+s*i;for(let i=0;i<8;i++){const r=i<3?1:i<5?1:1;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(!(a&&c&&(i===0||i===2||i===3)))p(u+a,Y(i),w+c,i<3?BXCO+7:i<5?BXCO+2:i===7?BXCO+3:RSPW);if(i===2||i===4)p(u,Y(i),w+1,GLASS)}for(let a=2;a<=5;a++)for(const q of[-1,1])for(let c=0;c<=1;c++)p(u+q*a,Y(6),w+c,SOLAR)};
const RSPIB={
  truss(p){const F=RSPF;
    // 桁架：長 94、四公尺見方
    for(let u=-47;u<=47;u++)for(let y=8;y<=11;y++)for(let w=-15;w<=-12;w++){const e=(y===8||y===11)&&(w===-15||w===-12),r=rspMd(u,5)===0;if(e||r&&(y===8||y===11||w===-15||w===-12)||y===11)p(u,F+y,w,y===11?(w===-14||w===-13?IRONBLK:RSPW):r?RSPW:BXCO+1);else if((w===-15||w===-12)&&rspMd(u+y,5)===2)p(u,F+y,w,BXCO+1)}
    for(const u of[-49,-35,35,49])for(const d of[-1,1])rspWing(p,u,d);for(const s of[-1,1])p.box(s>0?48:-49,F+9,-14,s>0?49:-48,F+10,-13,BXCO+1);
    // 散熱板：左右各三片，長 23
    for(const s of[-1,1])for(let k=0;k<3;k++)for(let w=-11;w<=12;w++)for(let a=0;a<3;a++)p(s*(19+k*4+a),F+9,w,rspMd(w,4)===0?BXCO+1:BXCO);
    p.box(-1,F+5,-8,1,F+8,-5,BXCO+1);p.box(-1,F+5,-14,1,F+7,-13,BXCO+1);for(const s of[-1,1])rspLn(p,[s,F+8,-8],[s,F+9,-12],BXCO+1);
    // 艙體：由前到後是和諧、命運、團結、曙光、星辰
    rspMod(p,0,0,-26,-19,1,{open:[-19],skip:[-23]});rspMod(p,0,0,-18,-10,1,{open:[-18]});rspMod(p,0,0,-9,-4,3,{bare:1});for(let w=-3;w<=-2;w++)for(let u=-1;u<=1;u++)for(let y=0;y<=3;y++)p(u,F+y,w,u===0&&y>0&&y<3?AIR:BXCO+2);
    rspMod(p,0,0,-1,11,2,{skip:[2]});rspMod(p,0,0,12,24,2,{skip:[14]});
    for(let w=-29;w<=-27;w++)for(let u=-1;u<=1;u++)for(let y=0;y<=3;y++)p(u,F+y,w,w>-29&&u===0&&(y===1||y===2)?AIR:BXCO+2);
    // 前面停著載人飛龍號
    for(let i=0;i<8;i++){const r=i<1?1:i<2?1:2;for(let a=-r;a<=r;a++)for(let y=-r;y<=r;y++)if(Math.abs(a)+Math.abs(y)<4)p(a,F+2+y,-30-i,i>4?(a>0?SOLAR:BXCO+1):RSPW)}for(const a of[-1,1])p(a,F+4,-33,KWARA);
    // 左舷：希望號、寧靜號；右舷：哥倫布號、尋求號
    rspMod(p,1,-23,-13,-3,1,{skip:[-10]});rspMod(p,1,-23,3,9,1);rspMod(p,1,-6,-9,-3,3,{skip:[-7]});rspMod(p,1,-6,3,8,3,{bare:1});for(const w of[-23,-6])for(const s of[-1,1]){p.box(s>0?2:-2,F+1,w,s>0?3:-2,F+2,w,AIR);p.box(s>0?3:-3,F+1,w,s>0?3:-3,F+2,w,AIR)}
    // 希望號上面的保管室、外面的實驗平台
    rspVer(p,-10,-23,4,8,RSPW);p.box(-19,F,-25,-14,F,-21,BXCO+1);for(const w of[-25,-21])for(let u=-19;u<=-15;u+=2)p.box(u,F+1,w,u,F+2,w,u%4?BXCO:GOLDL);p.box(-19,F+1,-24,-19,F+1,-22,BXPN+1);
    // 寧靜號前面的多功能艙，後面的充氣艙
    rspMod(p,0,-7,-15,-9,1);p.box(-7,F+1,-9,-7,F+2,-8,AIR);for(let w=-3;w<=1;w++)for(let u=-2;u<=2;u++)for(let y=0;y<=4;y++)if(Math.hypot(u,y-2)<2.3)p(-7+u,F+y,w,Math.hypot(u,y-2)<1.3&&w<1?AIR:BXCO+1);p.box(-7,F+1,-4,-7,F+2,-3,AIR);
    // 俄羅斯艙段上下：晨曦號、科學號、探索號
    rspVer(p,0,2,-6,-1,RSPW);p.box(0,F,2,0,F+3,2,GLIFT);rspVer(p,0,14,-13,-1,RSPW);p.box(0,F,14,0,F+3,14,GLIFT);rspVer(p,0,14,5,8,RSPW);p(0,F+4,14,GLIFT);for(let y=5;y<=8;y++)p(0,F+y,14,GLIFT);p(0,F+9,14,CARPET);for(const s of[-1,1])for(let a=3;a<=13;a++)for(let w=13;w<=15;w++)p(s*a,F-9,w,SOLAR);for(const s of[-1,1])for(let a=3;a<=12;a++)for(let w=19;w<=21;w++)p(s*a,F+2,w,SOLAR);
    // 尾端的進步號貨船
    for(let i=0;i<7;i++)for(let a=-1;a<=1;a++)for(let y=1;y<=3;y++)p(a,F+y,25+i,i<3?BXCO+7:i<5?BXCO+2:RSPW);
    // 機械臂：約 17.6 公尺
    rspLn(p,[5,F+12,-14],[10,F+18,-19],RSPW);rspLn(p,[10,F+18,-19],[17,F+14,-24],RSPW);p(10,F+18,-19,BXCO+2);p.box(16,F+13,-25,18,F+13,-23,BXCO+1);p(5,F+12,-14,IRONBLK);
    // 太空漫步的出口平台：從尋求號走出去，升降光柱通到桁架上面
    p.box(9,F,-15,18,F,-2,BXCO+1);for(let u=9;u<=18;u++)for(const w of[-15,-2])p(u,F+1,w,BXPN+1);for(let w=-15;w<=-2;w++){p(18,F+1,w,BXPN+1);if(Math.abs(w+6)>1)p(9,F+1,w,BXPN+1)}for(let y=1;y<=12;y++)p(11,F+y,-13,GLIFT);p.box(9,F+1,-6,9,F+2,-6,AIR);p.box(3,F+1,-6,8,F+2,-6,AIR);for(const w of[-12,-5])p(17,F+1,w,SPLAMP);
    for(let u=-47;u<=47;u++)for(const w of[-15,-12])if(rspMd(u,3)===0)p(u,F+12,w,BXPN+1);
    // 天頂的艙門蓋：可以從外面掉進來
    for(const[u,w]of RSPHT)p(u,F+4,w,CARPET);p.chest(13,F+1,-4,5,1)},
  /* 希望號：外徑 4.4、長 11.2 */
  kibo(p){const F=RSPF;p(-3,F+2,2,GLASS);p(-3,F+2,-2,GLASS);p(1,F+1,1,BXCO+1);p(1,F+2,1,LITW);p.chest(-4,F+1,0,1,2)},
  colum(p){const F=RSPF;p(2,F+2,-2,GLASS);p.chest(2,F+1,0,0,1)},
  lab(p){const F=RSPF;p(-1,F+1,3,BXCO+1);p(-1,F+2,3,LITW);p(-1,F+3,3,BXCO+1);p(0,F,2,GLASS);p.chest(0,F+1,-3,5,1)},
  /* 穹頂艙：七扇窗，直徑約 3、深約 1.5 */
  cupola(p){const F=RSPF;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const A=Math.abs(a),C=Math.abs(c);if(A<2&&C<2){p(a,F,c,AIR);p(a,F-1,c,AIR);p(a,F-2,c,GLASS)}else if(A+C<4){p(a,F-1,c,A===1||C===1?BXCO:GLASS)}}p(1,F-1,1,BXSL+9);p(1,F-1,-1,BXCO);p(1,F,-1,BXSL+9);p.chest(-1,F-1,-1,1,2)},
  soyuz(p){const F=RSPF;rspSoy(p,0,0,-7,-1);p.box(0,F-10,0,0,F-7,0,GLIFT);p.chest(1,F-5,1,0,1)},
  star(p){const F=RSPF;p(1,F+1,3,BXWD+11);p.box(-1,F+1,5,-1,F+1,6,BXCO+9);p(-1,F+2,5,LITW);for(const w of[-1,2])p(0,F,w,GLASS);p.chest(0,F+1,5,4,2)},
  solar(p){const F=RSPF;p.chest(2,F+12,1,0,2);p(-3,F+12,0,SPLAMP);p.box(2,F+11,-1,6,F+11,2,IRONBLK)}
};
const RSPHT=[[0,-15],[-8,-23],[6,-23],[-4,-6],[0,5],[0,17],[0,-24]];
/* 腳下的地球：海、陸地和雲只是示意 */
function rspEar(u,w,set){set(0,BEDROCK);const a=N.b.n2(u/330+7,w/330)+N.b.n2(u/90,w/90)*.35,c=N.c.n2(u/120+3,w/60)+N.c.n2(u/36,w/30)*.5;set(1,c>.42?BXCO:a>.3?(a>.62?SANDSTONE:a>.45?BXCO+7:GRASS):a>.24?BXCO+8:BXCO+9)}
function rspSky(day,dt){const c=camera.position,s=scene;s.background.setRGB(.008,.01,.02);s.fog.color.copy(s.background);clouds.visible=false;hemi.intensity=.62;hemi.color.setRGB(1,1,1);matO.uniforms.day.value=1.1;matO.uniforms.tint.value.setRGB(1,.99,.96);sunL.intensity=.7;sunL.color.setRGB(1,1,1);stars.position.copy(c);stars.visible=true;stars.material.opacity=1;weather=0}
const rspI=thmAdd({k:'iss1',real:1,H:272,n:'真實比例・國際太空站',sn:'太空人紀錄簿',d:'109 公尺寬的太空站，可以走進各國的實驗艙，從穹頂艙看地球',in:'走過平台進到艙裡。這裡的重力照平常的樣子，真正的太空站上人會飄起來；掉下去會回到平台',R:1400,G:RSPIG,sp:[13,-8,1.571,0],fr:[15,-12],fg:RSPIG+RSPF,fb:BXCO+9,pad:0,col:rspEar,sky:rspSky,night:.55,fall:RSPIG+5,safe:Object.assign([13,-8],{y:RSPIG+RSPF+1.1}),
 marks:[{k:'truss',n:'主桁架與出口平台',h:'一開始站的平台，升降光柱通到上面的桁架',u:0,w:0,r:20,br:62,nf:1,lod:2,y:31,a:[13,-8,31]},
  {k:'lab',n:'命運號與和諧號',h:'美國的實驗艙，長 8.5 公尺',u:0,w:-17,r:4,br:9,nf:1,lod:2,y:30,yb:34,a:[0,2,31]},{k:'kibo',n:'希望號',h:'前面左轉，日本的實驗艙，長 11.2 公尺',u:-8,w:-23,r:4,br:9,nf:1,lod:2,y:30,yb:34,a:[0,0,31]},
  {k:'colum',n:'哥倫布號',h:'前面右轉，歐洲的實驗艙',u:6,w:-23,r:3,br:9,nf:1,lod:2,y:30,yb:34,a:[0,0,31]},{k:'cupola',n:'穹頂艙',h:'寧靜號的地板下，七扇窗對著地球',u:-7,w:-6,r:3,br:9,nf:1,lod:2,y:28,yb:34,a:[3,0,31]},
  {k:'soyuz',n:'聯盟號',h:'曙光號往下，停在晨曦號底部',u:0,w:2,r:4,br:9,nf:1,lod:2,y:17,yb:30,a:[0,3,31]},{k:'star',n:'星辰號',h:'最後面，俄羅斯的服務艙，長 13 公尺',u:0,w:17,r:4,br:9,nf:1,lod:2,y:30,yb:34,a:[0,0,31]},
  {k:'solar',n:'太陽能板',h:'桁架的右邊盡頭，一片翼長 34 公尺',u:42,w:-13,r:8,br:42,nf:1,lod:2,y:41,a:[0,0,42]}],
 zone:()=>'國際太空站',loot:rspLoot,onStamp(n,N){if(n===N)achieve('rspis')},
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#05060c',0,0,120,72);for(let i=0;i<40;i++)R('#e8ecff',(i*37)%120,(i*23)%50,1,1);R('#2a6ab8',0,58,120,14);R('#e8f0f8',10,60,26,3);R('#e8f0f8',60,64,34,3);R('#4a9a50',40,60,16,5);R('#c8ccd4',10,30,100,3);for(const x of[8,24,86,102])for(const y of[10,34]){R('#28407a',x,y,10,19);R('#c88038',x+4,y,1,19)}R('#f0f2f6',54,20,10,34);R('#f0f2f6',40,38,38,7)}});
rspLink(rspI,RSPIB,'truss');
ACHV.push(['rspis','軌道旅人','在真實比例的國際太空站走遍每個地方']);
