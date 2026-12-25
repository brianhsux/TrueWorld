'use strict';
/* 真實比例：溫莎與威爾斯。1 格 = 1 公尺，地面 G=12。東是 +u，北是 -w。
   地標本身 1:1，彼此的距離縮短，部分建築轉了方向。尺寸和來源寫在 NOTES.md，標「估」的沒有查到數字 */
const RWLG=12,RWLWN=BXCO+3;let rwlFv=0;
const rwlM=(a,n)=>((a%n)+n)%n,rwlC=(v,a=0,b=1)=>v<a?a:v>b?b:v,rwlS=x=>{x=rwlC(x);return x*x*(3-2*x)};
const rwlRf=(p,u,y,w,k)=>{p(u,y,w,k);p(u,y-1,w,k,8)};
function rwlShell(p,U,Y,W,r,h,k,ri=0){const f=d=>d>=r?0:h*Math.sqrt(1-d*d/(r*r));for(let a=-Math.ceil(r);a<=r;a++)for(let c=-Math.ceil(r);c<=r;c++){const d=Math.hypot(a,c);if(d>r||d<ri)continue;const y1=Math.round(f(d)),y0=Math.min(y1,Math.round(f(d+1.15)));for(let y=y0;y<=y1;y++)p(U+a,Y+y,W+c,typeof k==='function'?k(a,c,y):k)}}
/* 直線：從 a 拉到 b */
const rwlLn=(p,a,b,k)=>{const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2])));for(let i=0;i<=n;i++){const t=n?i/n:0;p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,k)}};
/* 四面牆：f(t,y,面,外緣) 給方塊，null 不放；面 0 南 1 北 2 東 3 西 */
const rwlW4=(p,a,c,b,d,y0,y1,f)=>{for(let y=y0;y<=y1;y++){for(let u=a;u<=b;u++){const e=u===a||u===b;let k=f(u-a,y,0,e,b-a);if(k!=null)p(u,y,d,k);k=f(u-a,y,1,e,b-a);if(k!=null)p(u,y,c,k)}for(let w=c+1;w<d;w++){let k=f(w-c,y,2,false,d-c);if(k!=null)p(b,y,w,k);k=f(w-c,y,3,false,d-c);if(k!=null)p(a,y,w,k)}}};
/* 小圓塔加瓜形圓頂 */
function rwlTur(p,U,W,r,y0,y1,k,dk,dh=3){for(let y=y0;y<=y1;y++)p.disc(U,y,W,r,(a,c)=>y===y1-2&&(Math.abs(a)<.5||Math.abs(c)<.5)?RWLWN:k,r-1);p.disc(U,y1,W,r,k);for(let i=1;i<=dh;i++)p.disc(U,y1+i,W,r*Math.sqrt(1-(i/(dh+.6))**2),dk);p(U,y1+dh+1,W,BXWA+3)}
function rwlTree(put,u,T,w,H,R){for(let y=1;y<=H;y++)put(u,T+y,w,LOG,1);for(let x=-R;x<=R;x++)for(let y=-R+1;y<=R;y++)for(let z=-R;z<=R;z++)if((x*x+z*z)/(R*R-1)+y*y/(R*R*.75)<1+hash(u+x,y,w+z)*.25-.14)put(u+x,T+H+1+y,w+z,LEAVES)}
function rwlCh(p,o){const S=o.k,L=o.k2,{a,b,n,s,t,tr,H,h,bay}=o,inP=(u,w)=>u>=a&&u<=b&&Math.abs(w)<=s||Math.abs(u)<=tr&&Math.abs(w)<=t,gl=(x,y)=>o.gl&&hash(x,y>>1,3)<.6?SGLASS+[1,2,0,3][hash(x,y,9)*4|0]:GLASS;
  for(let u=a;u<=b;u++)for(let w=-t;w<=t;w++){if(!inP(u,w))continue;const N=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,z])=>!inP(u+x,w+z)),A=Math.abs(u),B=Math.abs(w),cr=t>s&&A<=n&&B<=n,tv=t>s&&B>s-0||t>s&&A<=n&&B>n,v=tv?A:B,x=tv?w:u,q=rwlM(x,bay),c=Math.abs(q-bay/2);p(u,0,w,((u>>1)+(w>>1))&1?BXCO:o.f||BXCO+1);
    if(N.length){const end=(N[0][0]!==0)===!tv,k2=N.length>1,X=end?(tv?u:w):x,Q=end?rwlM(X,6):q,top=v<=n?H+2:h+1;for(let y=0;y<=top;y++){let k=hash(u,y,w)<.1?L:S;const e=Math.abs(X);if(k2||!end&&q===0)k=y%7===6?L:S;else if(end&&v<n){const ro=y<=H-3-Math.round(e*.7);if(y>9&&ro)k=e%3===2?S:y%6===0?S:gl(X,y)}else if(!end&&c<=bay/4&&y>3&&y<h-2-c)k=c<.6&&y%2?S:gl(x,y);if(y===top-1)k=L;p(u,y,w,k)}p(u,top+1,w,(u+w)&1?S:BXWA+3);
      if(k2||!end&&q===0)for(const[i,j]of N){p.box(u+i,0,w+j,u+i,h-1,w+j,S);p.box(u+i*2,0,w+j*2,u+i*2,h-5,w+j*2,S);p.box(u,top+1,w,u,top+4,w,BXWA+3)}continue}
    for(let y=1;y<=H+1;y++)p(u,y,w,AIR);if(cr)continue;
    if(v===n){const pr=q<=1||q===bay-1&&bay>9;for(let y=1;y<=H+2;y++){const ar=y<=h-6-Math.round(c*.9)&&!pr;if(ar)continue;p(u,y,w,y===h-3||y===H+1?L:y>h+1&&y<H-2&&c<=bay/4?gl(x,y):y>h-3&&y<h&&c<=1?AIR:q===0||q===1?S:hash(u,y,w)<.1?L:S)}p(u,H+3,w,(u+w)&1?S:BXWA+3)}
    else if(v<n){const m=Math.min(q,bay-q),y=H-Math.max(0,3-Math.min(m,n-v));rwlRf(p,u,y,w,m===0||m===n-v||v===0?BXSL+9:BXSL+2);if(m===0&&v===n-1)p(u,H>>1,w,LANTERN)}
    else{rwlRf(p,u,h,w,q===0?BXSL+9:BXSL+2);if(c<.6&&v===((n+s)>>1))p(u,h-2,w,GLOW)}}}
function rwlTb(p,a,b,r,k){const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]))),R=Math.ceil(r),vx=Math.abs(a[1]-b[1])>=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[2]-b[2]));for(let i=0;i<=n;i++){const t=i/n,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=Math.round(a[2]+(b[2]-a[2])*t);for(let c=-R;c<=R;c++)for(let d=-R;d<=R;d++)if(c*c+d*d<=r*r+.3)vx?p(x+c,y,z+d,k):p(x+c,y+d,z,k)}}
function rwlBl(p,a,c,b,d,h,k,o={}){const A=b-a>=d-c,L=o.k2||BXCO+1,rk=o.r||KWARA,fh=o.fh||5,K=(u,y,w)=>typeof k==='function'?k(u,y,w):k;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const eu=u===a||u===b,ew=w===c||w===d,x=ew?u-a:w-c,v=A?Math.min(w-c,d-w):Math.min(u-a,b-u),R=h+1+v,ga=A?eu:ew;p(u,0,w,(u+w)&1?BXWD+9:BXCO+1);
    if(eu||ew){const q=rwlM(x,o.bay||5);for(let y=1;y<=h;y++)p(u,y,w,eu&&ew?L:y===h?L:(q===2||q===3&&o.wd)&&y%fh>1&&y%fh<(o.tall?fh:4)?GLASS:K(u,y,w));if(ga)for(let y=h+1;y<=R+1;y++)p(u,y,w,y===R+1?L:K(u,y,w));else p(u,h+1,w,o.hall?SANDSTONE:rk);continue}
    for(let y=1;y<=h;y++)p(u,y,w,y%fh===0&&y<h-1&&!o.hall?BXWD+9:AIR);for(let y=h+1;y<R;y++)p(u,y,w,o.hall?((A?u-a:w-c)%4===2&&y===R-3?BXWD+8:AIR):AIR);if(o.hall)rwlRf(p,u,R,w,BXSL+2);else p(u,R,w,rk);if((u-a)%5===2&&(w-c)%5===2)for(let y=fh-1;y<=h;y+=fh)p(u,y,w,o.hall?AIR:LANTERN)}
  for(const[u,w]of o.dr||[]){const e=u===a||u===b;for(let y=1;y<=3;y++)for(const t of[0,1])p(e?u:u+t,y,e?w+t:w,AIR)}if(o.li)p.box(o.li[0],1,o.li[1],o.li[0],Math.floor((h-1)/fh)*fh+1,o.li[1],GLIFT);if(o.ch){const m=(a+b)>>1,n=(c+d)>>1,q=h+2+(A?(d-c)>>1:(b-a)>>1);for(const s of[-1,1])A?p.box(m+s*((b-a)>>2),q-2,n,m+s*((b-a)>>2),q+2,n,L):p.box(m,q-2,n+s*((d-c)>>2),m,q+2,n+s*((d-c)>>2),L)}}
const RWLLT=()=>[[EMERALD,3,8,.7],[BREAD,1,3,.5],[GINGOT,2,6,.5],[IINGOT,2,6,.5],[PO_HEAL,1,1,.35],[DIAMOND,1,3,.7,1],[DIAMOND,2,4,.9,2]];
const rwlStn=(u,y,w)=>{const h=hash(u,y,w);return h<.5?STONE:h<.8?COBBLE:h<.95?SBRICK:BXCO+2};
function rwlWl(p,a,b,y0,h,K){const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let i=0;i<=n;i++){const u=Math.round(a[0]+(b[0]-a[0])*i/n),w=Math.round(a[1]+(b[1]-a[1])*i/n);for(let y=y0;y<=h;y++)p(u,y,w,K(u,y,w));if(i%3)p(u,h+1,w,K(u,h,w))}}
/* 把 p 移到另一個原點 */
function rwlOf(p,U,Y,W){const q=(u,y,w,k,...r)=>p(u+U,y+Y,w+W,typeof k==='function'?k(u,y,w):k,...r);q.box=(a,b,c,d,e,f,k,...r)=>{if(a>d)[a,d]=[d,a];if(c>f)[c,f]=[f,c];if(typeof k==='function'){for(let u=a;u<=d;u++)for(let y=b;y<=e;y++)for(let w=c;w<=f;w++)p(u+U,y+Y,w+W,k(u,y,w));return}p.box(a+U,b+Y,c+W,d+U,e+Y,f+W,k,...r)};q.disc=(u,y,w,...r)=>p.disc(u+U,y+Y,w+W,...r);q.chest=(u,y,w,...r)=>p.chest(u+U,y+Y,w+W,...r);return q}
/* 平屋頂的長樓：k 牆、o.L 線腳、o.bay 窗距、o.fh 樓高、o.cr 城垛、o.dr 門、o.li 上樓光柱、o.fl 地板 */
function rwlBk(p,a,c,b,d,h,k,o={}){const L=o.L||BXCO+1,fh=o.fh||6,bay=o.bay||4,A=b-a>=d-c,K=typeof k==='function'?k:()=>k;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const eu=u===a||u===b,ew=w===c||w===d;p(u,0,w,o.fl||((u+w)&1?BXWD+9:BXWD+1));
    if(eu||ew){const q=rwlM((ew?u-a:w-c)-(((ew?b-a:d-c)%bay)>>1),bay),m=bay>>1;for(let y=1;y<=h;y++){const v=y%fh;p(u,y,w,eu&&ew||y===h||v===0?L:(q===m||bay>5&&q===m-1)&&v>1&&v<fh-1?GLASS:o.pil&&q===0&&y>fh?L:K(u,y,w))}p(u,h+1,w,o.cr?(((ew?u-a:w-c)&3)<2?K(u,h,w):AIR):BXWA+(o.wa===undefined?1:o.wa));continue}
    for(let y=1;y<h;y++)p(u,y,w,y%fh===0&&y<h-1?((u-a)%5===2&&(w-c)%5===2?GLOW:BXWD+9):AIR);p(u,h,w,(u-a)%5===2&&(w-c)%5===2?GLOW:o.r||L);const x=A?u-a:w-c,z=A?w-c:u-a;if(o.gr&&x%8===4&&z%8===4){for(let y=1;y<h;y++)if(y%fh)p(u,y,w,y%fh===fh-1?LANTERN:L)}if(x%6===3&&z===(((A?d-c:b-a)>>1)))for(let y=fh-1;y<h;y+=fh)p(u,y,w,LANTERN);else if(o.cp&&z===(((A?d-c:b-a)>>1)))for(let y=1;y<h-1;y+=fh)p(u,y,w,CARPET)}
  for(const[u,w,n=1]of o.dr||[]){const e=u===a||u===b;for(let y=1;y<=(o.dh||4);y++)for(let t=-n;t<=n;t++)p(e?u:u+t,y,e?w+t:w,AIR)}if(o.li)p.box(o.li[0],1,o.li[1],o.li[0],h,o.li[1],GLIFT)}
/* 圓塔：牆厚 2、有樓板、城垛、射箭孔，o.dr 是門的角度（0 東、1 南、2 西、3 北） */
function rwlTo(p,U,W,r,h,k,o={}){const K=typeof k==='function'?k:()=>k,fh=o.fh||6,y0=o.y0||0;for(let y=y0;y<=h;y++)p.disc(U,y,W,r,(a,c)=>{const d=Math.hypot(a,c),v=rwlM(y,fh);if(d>r-(o.t||1.8)||y<0)return o.bd&&o.bd.includes(rwlM(y,10))?o.bk:(Math.abs(a)<.5||Math.abs(c)<.5)&&v>1&&v<4&&y>3?AIR:K(a+U,y,c+W);return y===0||y===h?SBRICK:v===0?BXWD+9:AIR});
  const N=Math.max(12,Math.round(r*6.3));for(let i=0;i<N;i++){const g=i/N*6.283;if(i%4<2){p(U+Math.round(Math.cos(g)*(r-.4)),h+1,W+Math.round(Math.sin(g)*(r-.4)),K(i,h,0))}}
  for(const g of o.dr||[]){const c=[1,0,-1,0][g],s=[0,1,0,-1][g];for(let q=Math.floor(r-3);q<=r+1;q++)for(const t of[-1,0,1])for(let y=1;y<=3;y++)p(U+c*q+(s?t:0),y,W+s*q+(c?t:0),AIR)}if(o.li!==0)p.box(U,1,W,U,h,W,GLIFT);p(U+1,Math.min(4,h-2),W+1,LANTERN)}
/* 方的教堂塔 */
function rwlTw(p,U,W,r,y0,y1,S,L){rwlW4(p,U-r,W-r,U+r,W+r,y0,y1,(t,y,s,e)=>{const m=Math.abs(t-r);return e||m===r-1?(y%8===6?L:S):y%14===0||y===y1?L:m>0&&m<=Math.max(1,r-3)&&y%14>3&&y%14<12&&y<y1-2?(m===((r-2)>>1)&&r>4?S:GLASS):S});for(let t=-r;t<=r;t++)for(const s of[-r,r]){if(t&1){p(U+t,y1+1,W+s,S);p(U+s,y1+1,W+t,S)}}for(const a of[-r,r])for(const c of[-r,r]){p.box(U+a,y1+1,W+c,U+a,y1+4,W+c,S);p(U+a,y1+5,W+c,BXWA+3)}}
const rwlGr=(u,y,w)=>{const h=hash(u,y,w);return h<.6?BXCO+1:h<.85?STONE:SBRICK},rwlWn=(u,y,w)=>{const h=hash(u,y,w);return h<.55?STONE:h<.85?BXCO+1:COBBLE},rwlBr=(u,y,w)=>hash(u,y,w)<.05?TERRA+2:BRICK;
/* 地形：北邊泰晤士河、南邊多佛白崖 */
const rwlSea=u=>620+8*Math.sin(u/47)+3*Math.sin(u/11),rwlTh=u=>-560+16*Math.sin(u/90);
function rwlHt(u,w){const d=rwlSea(u)-w;if(d<0)return-3;let h=100*rwlS((w-250)/215)*(1-.45*rwlS((Math.abs(u-120)-150)/260)*(1+.5*Math.sin(u/70)));if(d<3)h-=(3-d)*2;return Math.max(0,h+1.8*rwlS((w-215)/40)*(1+Math.sin(u/31)*Math.cos(w/27)))}
const RWLX=[[-512,-14,-388,190,2],[272,-150,488,86,1],[-150,60,120,160,1],[-236,-452,232,-308,1]];
const rwlXx=(u,w)=>{for(const r of RWLX)if(u>=r[0]&&u<=r[2]&&w>=r[1]&&w<=r[3])return r;return null};
function rwlCol(u,w,set){const G=RWLG;set(0,BEDROCK);const h=rwlHt(u,w),d=rwlSea(u)-w,T=G+Math.round(h);
  if(d<0||Math.abs(w-rwlTh(u))<24){const b=d>-9&&d<0?G-5:4;for(let y=1;y<b;y++)set(y,STONE);set(b,d<0&&d>-9?BXCO:SAND);for(let y=b+1;y<=G-4;y++)set(y,WATER);return}
  if(d<6&&h>4){for(let y=1;y<T;y++)set(y,y%10===0&&hash(u>>2,y,w>>2)<.45?BXCO+2:hash(u,y,w)<.12?BXCO+1:BXCO);set(T,GRASS);return}
  for(let y=1;y<T;y++)set(y,d<20?BXCO:y>T-3?DIRT:STONE);const X=rwlXx(u,w);
  if(X){if(X===RWLX[0]&&w<62||X[4]===1){if(X===RWLX[1]&&w>66&&Math.abs(u-380)<4||X===RWLX[3]&&(w>-372&&w<-368||Math.abs(u+110)<2)){set(T,((u>>1)+(w>>1))&1?SBRICK:BXCO+1);return}set(T,GRASS);if(X===RWLX[1]&&w<-108&&(u+w)%7===0)set(T+1,WFL+(hash(u,1,w)*5|0));return}set(T,hash(u>>1,3,w>>1)<.12?BXCO+2:BXCO+1);return}
  // 林蔭大道、溫莎長道、鄉間小路
  if(Math.abs(u+450)<9&&w>189&&w<330){set(T,TERRA+2);return}if(Math.abs(u-130)<4&&w>-309&&w<30){set(T,SBRICK);return}
  if(Math.abs(w-32-7*Math.sin(u/50))<2||Math.abs(u-210-12*Math.sin(w/45))<2&&w>30&&w<560||Math.abs(u+230+8*Math.sin(w/40))<2&&w>-306&&w<250){set(T,hash(u,3,w)<.5?COBBLE:DIRT);return}
  // 鄉間的磚屋：一個街塊一棟
  const i=Math.floor(u/26),j=Math.floor(w/30),x=u-26*i,v=w-30*j;if(h<3&&w>-525&&w<215&&hash(i,3,j)<.62&&!rwlXx(26*i,30*j)&&!rwlXx(26*i+13,30*j+11)&&!rwlXx(26*i,30*j+11)&&!rwlXx(26*i+13,30*j)&&Math.abs(26*i+6-130)>34&&rwlFreeA(26*i,30*j)){if(x<13&&v<11){const k=[BRICK,BXCO,SANDSTONE,BRICK][hash(i,5,j)*4|0],m=Math.min(v,10-v),R=T+7+m,e=x===0||x===12||v===0||v===10;for(let y=T+1;y<=R;y++){const Y=y-T;set(y,y===R?(k===BXCO?KWARA:TERRA+2):e?(x===6&&v===10&&Y<4?BXWD+9:(x%4===2&&(v===0||v===10)||v===5)&&(Y===3||Y===6)?LITW:k):AIR)}if(x===2&&v===5)for(let y=R;y<R+3;y++)set(y,BRICK);set(T,STONE);return}if(x===14&&v<22||v===22&&x<15){set(T,GRASS);if(x!==6)set(T+1,LEAVES);return}}
  set(T,GRASS);const r=hash(u,9,w);if(r<.05)set(T+1,TALLGRASS);else if(r<.056)set(T+1,WFL+(r*1e4%6|0))}
const rwlFree=(u,w)=>Math.abs(w-32-7*Math.sin(u/50))>4&&Math.abs(u-210-12*Math.sin(w/45))>4&&Math.abs(u+230+8*Math.sin(w/40))>4&&!(Math.abs(u+450)<14&&w>185);
const rwlFreeA=(u,w)=>{for(let a=0;a<=15;a+=5)for(let c=0;c<=22;c+=4)if(!rwlFree(u+a,w+c))return false;return true};
function rwlTr(u,w,put){const T=()=>RWLG+Math.round(rwlHt(u,w));if(w>-300&&w<26&&(Math.abs(u-118)<1||Math.abs(u-142)<1)&&rwlM(w,14)===0&&(u===118||u===142)){rwlTree(put,u,T(),w,7,4);return}if((u===-464||u===-436)&&w>195&&w<330&&w%13===0){rwlTree(put,u,T(),w,7,4);return}const r=hash(u,7,w);if(r>.0022)return;const d=rwlSea(u)-w,X=rwlXx(u,w);if(d<60||Math.abs(w-rwlTh(u))<30||X||!rwlFree(u,w)||Math.abs(u-130)<24&&w<40||thmNear(rwlT,u,w,8)||rwlHt(u,w)<3&&w<215&&hash(Math.floor(u/26),3,Math.floor(w/30))<.62)return;rwlTree(put,u,T(),w,6+(r*1e6%4|0),4)}
const RWLB={
 wind(p){// 溫莎城堡：上庭院、圓塔、下庭院；全長約 460、各部位尺寸為估
  const K=rwlGr;for(const s of[-62,62]){rwlWl(p,[-225,s],[60,s],0,9,K);rwlWl(p,[-225,s+(s<0?1:-1)],[60,s+(s<0?1:-1)],0,8,K)}rwlWl(p,[-225,-62],[-225,62],0,9,K);
  for(const[u,w]of[[-225,-62],[-225,0],[-225,62],[-180,-62],[-90,-62],[-30,-62],[-95,62],[-30,62]])rwlTo(p,u,w,7,16,K,{li:0});
  // 亨利八世門
  p.box(-118,1,60,-102,13,64,K);for(const a of[-119,-101])rwlTo(p,a,63,4,18,K,{li:0});p.box(-112,1,58,-108,6,66,AIR);for(let u=-112;u<=-108;u++)p(u,7,65,BXCO);p(-110,10,65,GOLDL);
  // 圓塔和土丘：丘高 15
  for(let u=-37;u<=37;u++)for(let w=-37;w<=37;w++){const d=Math.hypot(u,w);if(d>37)continue;const h=Math.round(15*rwlC((37-d)/19));for(let y=0;y<=h;y++)p(u,y,w,y===h?GRASS:DIRT);if(h>0&&h<15&&hash(u,2,w)<.04)p(u,h+1,w,WFL+(hash(w,2,u)*6|0))}
  for(let w=17;w<=39;w++){const h=Math.round(15*rwlC((37-w)/19));for(let u=-2;u<=2;u++){p(u,h,w,Math.abs(u)===2?BXCO+1:SBRICK);p(u,h+1,w,Math.abs(u)===2?BXWA+1:AIR)}}
  const q=rwlOf(p,0,15,0);rwlTo(q,0,0,15.4,21,K,{fh:7,t:3,dr:[1]});rwlTo(q,9,-9,4,29,K,{li:0});for(let i=0;i<12;i++){const g=i/12*6.283;q.box(Math.round(Math.cos(g)*15),1,Math.round(Math.sin(g)*15),Math.round(Math.cos(g)*15),21,Math.round(Math.sin(g)*15),BXCO+1)}for(let y=1;y<=4;y++)for(let w=11;w<=16;w++)for(let u=-1;u<=1;u++)q(u,y,w,AIR);q.box(9,30,-9,9,44,-9,BXCO);
  for(let u=10;u<=15;u++)for(let y=40;y<=43;y++)q(u,y,-9,(u-10<3)===(y>41)?RWOOL:SGLASS+1);q.chest(4,1,-5,5,2);
  // 下庭院：聖喬治禮拜堂（長 72 為常見說法）
  const c=rwlOf(p,-150,0,-8);rwlCh(c,{a:-35,b:35,n:5,s:10,t:15,tr:5,H:17,h:11,bay:6,k:SANDSTONE,k2:BXCO+1,gl:1});for(let u=-5;u<=5;u++)for(let w=-5;w<=5;w++)rwlRf(c,u,17,w,(u+w)%3?BXSL+2:BXSL+9);for(let y=18;y<=20;y++)rwlW4(c,-6,-6,6,6,y,y,t=>y===20&&t&1?null:SANDSTONE);c.box(-36,1,-1,-34,5,1,AIR);c.box(-38,1,-1,-37,5,1,AIR);c.box(30,1,-3,31,1,3,BXCO);c.box(31,2,-2,31,4,2,GOLDL);for(let u=10;u<=27;u++)for(const s of[-1,1]){c(u,1,s*4,BXWD+8);if(u%2)c(u,2,s*4,BXWD+9);if(u%3===0)c(u,6,s*4,[RWOOL,SGLASS+1,SGLASS+2][(u/3)%3|0])}for(let u=-28;u<=-9;u+=3)for(const s of[-1,1])c.box(u,1,s*2,u,1,s*4,BXWD+10,0);c.chest(28,1,3,3,1);
  // 馬蹄迴廊、軍事騎士宅
  for(let i=0;i<=40;i++){const g=1.57+i/40*3.14,x=Math.round(-198+Math.cos(g)*15),z=Math.round(-8+Math.sin(g)*15);p.box(x,1,z,x,6,z,i%3?BXWD+8:BRICK);p(x,7,z,TERRA+2);p(x,3,z,i%3?BXCO:BRICK)}for(let i=0;i<8;i++)if(i<2||i>5)rwlBl(p,-218+i*18+(i>5?16:0),47,-204+i*18+(i>5?16:0),57,8,K,{dr:[[-211+i*18+(i>5?16:0),47]],ch:1});
  // 上庭院：北邊國事廳、東邊和南邊的樓
  const W=(a,c2,b,d,o)=>rwlBk(p,a,c2,b,d,16,K,{cr:1,L:BXCO,bay:6,fh:8,cp:1,...o});W(62,-64,222,-44,{dr:[[140,-44]],li:[66,-60],fl:RWOOL});W(202,-43,222,43,{dr:[[202,0]]});W(62,44,222,62,{});p.box(138,1,42,146,9,64,AIR);for(let w=42;w<=64;w++)for(let u=138;u<=146;u++)p(u,0,w,SBRICK);
  for(const u of[132,152])rwlTo(p,u,60,6,28,K,{li:0});p.box(138,10,60,146,16,62,K);for(const[u,w]of[[62,-62],[142,-66],[222,-62],[222,62],[62,60],[222,-20],[222,20]])rwlTo(p,u,w,8,24,K,{li:0});for(let u=76;u<=198;u++)for(let w=-40;w<=40;w++){const e=u<82||u>192||w<-34||w>34||Math.abs(u-142)<4;p(u,0,w,e?((u+w)&1?SBRICK:BXCO+1):GRASS)}
  // 聖喬治廳：國事廳中央拿掉樓板
  for(let u=100;u<=136;u++)for(let w=-62;w<=-46;w++)for(let y=8;y<15;y++)if(w>-63)p(u,y,w,y===14&&u%4===0?BXWD+8:AIR);for(let u=102;u<=134;u+=4)for(const w of[-62,-46]){p(u,5,w,[RWOOL,SGLASS+1,GOLDL][(u>>2)%3]);p(u,12,w,LANTERN)}p.box(106,1,-54,130,1,-53,DTAB);p.box(134,1,-55,135,1,-52,BXCO);p(135,2,-54,GOLDL);p.chest(135,1,-58,3,2);
  p.box(83,1,0,84,3,0,BXCO+1);p.box(82,4,0,85,5,0,CU1);p(84,6,0,CU1)},
 buck(p){// 白金漢宮：正面 108、深 120（含中庭）、高 24
  const K=(u,y,w)=>hash(u,y,w)<.08?BXCO+1:BXCO,o={L:BXCO+1,bay:5,pil:1,cp:1,fh:8};rwlBk(p,-54,44,54,60,22,K,{...o,dr:[[0,44,2],[0,60,2],[-30,44],[-30,60]],dh:6,li:[-50,48]});rwlBk(p,-54,-40,-38,43,18,K,{...o,dr:[[-38,0]]});rwlBk(p,38,-40,54,43,18,K,{...o,dr:[[38,0]]});rwlBk(p,-54,-60,54,-41,20,K,{...o,dr:[[0,-41,2],[0,-60,2]],li:[-50,-50],fl:RWOOL});
  for(let u=-37;u<=37;u++)for(let w=-40;w<=43;w++)p(u,0,w,((u>>1)+(w>>1))&1?BXCO+1:SBRICK);
  // 正面三個突出部：柱子和山花、陽台
  for(const c of[-46,0,46]){const r=c?8:12;for(let u=-r;u<=r;u++){p(c+u,8,61,BXSL+9);p(c+u,8,62,BXSL+9);if(u%4===0){for(let y=9;y<=19;y++)p(c+u,y,61,BXCO);for(let y=1;y<8;y++)if(c||Math.abs(u)>3)p(c+u,y,61,BXCO+1)}p(c+u,20,61,BXCO+1);for(let y=0;y<=Math.floor((r-Math.abs(u))/2.4);y++)p(c+u,22+y,60,y===Math.floor((r-Math.abs(u))/2.4)?BXCO+1:BXCO)}}for(let u=-6;u<=6;u++){p(u,9,62,BXWA+5);if(Math.abs(u)<=1)for(let y=9;y<=12;y++)p(u,y,60,y<12?AIR:BXCO+1)}
  p.box(0,24,52,0,38,52,BXCO);for(let u=1;u<=7;u++)for(let y=34;y<=37;y++)p(u,y,52,u===y-33||u===8-(y-33)||u===4?RWOOL:y===35?RWOOL:SGLASS+2);
  // 王座廳、花園面的弓形廳
  for(let u=-14;u<=14;u++)for(let w=-58;w<=-43;w++)for(let y=8;y<=18;y++)p(u,y,w,y===18&&(u+w)%4===0?GOLDL:AIR);for(const u of[-14,-7,7,14])for(const w of[-57,-44]){p.box(u,1,w,u,17,w,BXCO);p(u,17,w,GOLDL);p(u,6,w,LANTERN)}p.box(-14,1,-54,-13,1,-47,RWOOL);p.box(-14,2,-53,-14,10,-48,RWOOL);for(const w of[-52,-49]){p(-13,2,w,GOLDL);p(-14,3,w,GOLDL)}p.box(-15,1,-56,-15,17,-44,BXCO);p.box(-15,1,-50,-15,4,-49,AIR);for(let y=1;y<=16;y++)for(let i=0;i<=16;i++){const g=3.14+i/16*3.14,x=Math.round(Math.cos(g)*8),z=Math.round(-60+Math.sin(g)*7);p(x,y,z,Math.abs(x)<3&&y<5?AIR:y%8===0?BXCO+1:i%4===0?BXCO:y%8>1?GLASS:BXCO)}for(let u=-7;u<=7;u++)for(let w=-66;w<=-61;w++)if(Math.hypot(u,w+60)<7.5){p(u,0,w,BXCO+1);rwlRf(p,u,17,w,BXSL+9)}
  p.chest(-12,1,-56,5,2);p.chest(48,1,20,1,1);
  // 鐵欄杆、崗亭
  for(let u=-60;u<=60;u++)for(const w of[82]){if(Math.abs(Math.abs(u)-30)<4)continue;const q=rwlM(u,10)===0||Math.abs(Math.abs(u)-30)===4;if(q){p.box(u,1,w,u,5,w,BXCO+1);p(u,6,w,LANTERN)}else{p.box(u,1,w,u,3,w,BXPN+1);p(u,4,w,BXPN+1)}}for(let w=62;w<82;w++)for(const u of[-60,60])p.box(u,1,w,u,4,w,w%8===0?BXCO+1:BXPN+1);for(let u=-59;u<=59;u++)for(let w=63;w<82;w++)p(u,0,w,TERRA+2);for(const u of[-20,20]){p.box(u-1,1,62,u+1,4,62,BXCO+3);p.box(u,1,63,u,1,63,BXCO+2)}
  // 維多利亞女王紀念碑：高 25 為常見說法
  const q=rwlOf(p,0,0,114);q.disc(0,0,0,24,BXCO+1);for(let i=0;i<110;i++){const g=i/110*6.283,s=Math.abs(Math.sin(g*2));if(s>.35)for(const r of[17,22])q(Math.round(Math.cos(g)*r),1,Math.round(Math.sin(g)*r),BXCO)}for(let a=-22;a<=22;a++)for(let c=-22;c<=22;c++){const r=Math.hypot(a,c);if(r>17.6&&r<21.5&&Math.abs(Math.sin(Math.atan2(c,a)*2))>.4)q(a,0,c,WATER)}for(let i=0;i<4;i++)q.disc(0,1+i,0,10-i*1.6,BXCO);q.box(-3,5,-3,3,13,3,BXCO);q.box(-1,6,4,1,11,4,BXCO+1);q(0,12,4,BXCO);for(const a of[-4,4])q.box(a,5,-1,a,9,1,BXCO);q.box(-2,14,-2,2,15,2,BXCO+1);q.disc(0,16,0,2,GOLDL);q.box(0,17,0,0,20,0,GOLDL);for(const s of[-1,1])for(let i=1;i<=4;i++)q(s*i,18+i,0,GOLDL);q(0,21,0,GOLDL)},
 hamp(p){// 漢普頓宮：基座庭院 51×50.6（168×166 英尺）、大會堂 32.3×12.2×18.3（106×40×60 英尺）；其他為估
  const K=rwlBr,o={cr:1,L:BXCO+1,bay:5,fh:5};rwlBk(p,-58,57,58,67,10,K,{...o,dr:[[-20,57],[20,57]]});rwlBk(p,-58,68,-46,80,10,K,o);rwlBk(p,46,68,58,80,10,K,o);rwlBk(p,-36,6,-26,56,10,K,{...o,dr:[[-26,30]]});rwlBk(p,26,6,36,56,10,K,{...o,dr:[[26,30]]});rwlBk(p,-36,-5,36,5,11,K,{...o,dr:[[-18,5],[18,-5]]});
  // 大門樓和安妮波琳門：八角塔、拱門、天文鐘
  for(const[w0,w1,h]of[[54,70,20],[-8,8,17]]){p.box(-8,1,w0+1,8,h,w1-1,K);p.box(-7,h-6,w0+2,7,h-1,w1-2,AIR);p.box(-2,1,w0-1,2,6,w1+1,AIR);for(let w=w0;w<=w1;w++)for(let u=-2;u<=2;u++)p(u,0,w,SBRICK);for(const a of[-8,8])for(const c of[w0,w1]){rwlTo(p,a,c,3,h+5,K,{li:0,t:3});for(let i=0;i<3;i++)p.disc(a,h+6+i,c,2.4-i,CU3)}for(const c of[w0,w1]){const z=c===w0?w0+1:w1-1;p.box(-3,9,z,3,14,z,GLASS);p.box(-3,11,z,3,11,z,BXCO+1);p.box(0,9,z,0,14,z,BXCO+1);for(let u=-8;u<=8;u+=2)p(u,h+1,z,K(u,1,z))}}
  for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const r=Math.hypot(a,c);if(r<=3.3)p(a,12+c,-8,r>2.6?GOLDL:r>1.6?SGLASS+2:r<.5?GOLDL:BXCO+9);}for(let i=0;i<4;i++)p.disc(0,18+i,0,3-i*.7,i<3?BXCO:CU3);p.disc(0,22,0,1.5,CU3);p(0,23,0,GOLDL);
  for(let u=-25;u<=25;u++)for(let w=7;w<=55;w++)p(u,0,w,Math.abs(u)<4||Math.abs(w-31)<3?SBRICK:hash(u,2,w)<.5?COBBLE:BXCO+2);p.disc(0,0,31,6,SBRICK);p.box(-1,1,30,1,5,32,RWOOL);p.disc(0,6,31,2,GOLDL);
  // 大會堂：錘梁屋架、掛毯
  rwlBl(p,-40,-42,-27,-8,12,(u,y,w)=>K(u,y,w),{hall:1,bay:6,fh:12,wd:1,k2:BXCO+1,dr:[[-27,-21]]});for(let w=-40;w<=-10;w+=5){for(const s of[-39,-28]){p(s,11,w,BXWD+8);p(s+(s<-33?1:-1),12,w,BXWD+8);p(s+(s<-33?2:-2),12,w,BXWD+8);p(s+(s<-33?2:-2),11,w,LANTERN);p(s+(s<-33?3:-3),13,w,BXWD+8);p.box(s,2,w+1,s,5,w+3,w%2?CU2:BXWD+1)}}p.box(-38,1,-40,-29,1,-37,BXWD+9);p.box(-36,2,-39,-31,2,-39,DTAB);for(const u of[-36,-31])p.box(u,1,-33,u,1,-13,DTAB);p.chest(-34,1,-11,4,2);
  for(let u=-26;u<=36;u++)for(let w=-42;w<=-9;w++)if(w<-9)p(u,0,w,((u>>1)+(w>>1))&1?SBRICK:BXCO+2);p.box(37,1,-42,37,7,-6,K);for(let w=-40;w<=-8;w+=4){p.box(35,1,w,35,6,w,BXCO)}for(let w=-42;w<=-8;w++)p.box(35,7,w,37,7,w,BXCO+1);
  // 噴泉庭院：雷恩設計的巴洛克樓
  const W={L:BXCO+1,bay:4,fh:6,pil:0,cp:1};rwlBk(p,-50,-56,50,-43,18,K,{...W,dr:[[0,-43],[0,-56]]});rwlBk(p,-50,-100,50,-87,18,K,{...W,dr:[[0,-87],[0,-100,2]]});rwlBk(p,-50,-86,-37,-57,18,K,{...W,dr:[[-37,-72]],li:[-46,-72]});rwlBk(p,37,-86,50,-57,18,K,{...W,dr:[[37,-72]]});for(let u=-12;u<=12;u++){p.box(u,1,-101,u,17,-101,Math.abs(u)%6===0?BXCO:Math.abs(u)<4?(Math.abs(u)<3?AIR:BXCO):BXCO+1);for(let y=0;y<=Math.floor((12-Math.abs(u))/2.5);y++)p(u,18+y,-101,BXCO)}p.box(-2,1,-101,2,4,-101,AIR);p.box(-2,5,-101,2,17,-101,BXCO+1);
  for(let u=-36;u<=36;u++)for(let w=-86;w<=-57;w++)p(u,0,w,GRASS);p.disc(0,1,-72,5,BXCO+1);p.disc(0,1,-72,4,WATER);p(0,1,-72,FOUNTAIN);for(const[a,c]of[[-54,62],[-50,75],[50,75],[54,62],[-31,20],[-31,42],[31,20],[31,42],[-20,0],[20,0]])for(const t of[0,2]){p.box(a+t,11,c,a+t,15,c,BRICK);p(a+t,16,c,BXWA+2)}
  // 樹籬迷宮
  for(let i=0;i<5;i++){const a=64+i*4,b=100-i*4,c=6+i*4,d=46-i*4;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++)if((u===a||u===b||w===c||w===d)&&!(i%2?w===c:w===d&&true)|| (u===a||u===b||w===c||w===d)&&Math.abs(u-82)>1){p(u,1,w,LEAVES);p(u,2,w,LEAVES)}}p.chest(82,1,26,4,1)},
 cant(p){// 坎特伯里大教堂：長約 160、寬 47（翼廊）、中殿高 24 寬 22、哈利鐘塔 72
  const S=SANDSTONE,L=BXCO+1;rwlCh(p,{a:-68,b:80,n:6,s:11,t:23,tr:6,H:24,h:15,bay:8,k:S,k2:L,gl:1});
  // 東翼廊、三一禮拜堂和冠塔
  for(const s of[-1,1]){rwlBk(p,42,s>0?12:-22,54,s>0?22:-12,18,S,{L,bay:6,fh:18,cr:1,fl:BXCO+1});p.box(46,1,s*11,50,6,s*12,AIR);p.box(46,1,s>0?11:-12,50,6,s>0?12:-11,AIR)}for(let y=0;y<=22;y++)p.disc(84,y,0,7,(a,c)=>{const d=Math.hypot(a,c);if(d<5.6)return y===0?BXCO:y===22?BXSL+2:AIR;return a<-3&&Math.abs(c)<4&&y&&y<14?AIR:y===22||y%9===0?L:y>4&&rwlM(Math.round(Math.atan2(c,a)*5),4)<2?SGLASS+[0,2,3][y%3]:S});for(let i=0;i<14;i++){const g=i/14*6.283;p(84+Math.round(Math.cos(g)*7),23,Math.round(Math.sin(g)*7),S)}for(let w=-3;w<=3;w++)for(let y=1;y<12;y++)for(let u=78;u<=80;u++)p(u,y,w,AIR);
  // 哈利鐘塔（中央塔）
  rwlTw(p,0,0,7,24,64,S,L);for(let u=-6;u<=6;u++)for(let w=-6;w<=6;w++){for(let y=25;y<=63;y++)p(u,y,w,AIR);if(u!==5||w!==5){p(u,40,w,u%3===0||w%3===0||Math.abs(u)===Math.abs(w)?BXSL+9:BXSL+2);p(u,64,w,SBRICK)}}p.box(5,1,5,5,64,5,GLIFT);for(const a of[-7,7])for(const c of[-7,7]){p.box(a-1,24,c-1,a+1,66,c+1,S);p.box(a,67,c,a,71,c,S);p(a,72,c,BXWA+3)}for(const u of[-4,4])p(u,39,0,LANTERN);
  // 西邊兩座塔、西門
  for(const s of[-1,1]){rwlTw(p,-68,s*11,5,0,42,S,L);p.box(-71,1,s*11-3,-65,41,s*11+3,AIR);for(let u=-72;u<=-64;u++)for(let w=-4;w<=4;w++)p(u,42,s*11+w,SBRICK);p(-68,8,s*11,LANTERN)}p.box(-73,1,-2,-66,6,2,AIR);p.box(-70,0,-2,-66,0,2,BXCO+1);for(let y=9;y<=20;y++)for(let w=-4;w<=4;w++)if(y<21-Math.abs(w))p(-68,y,w,w%3===0?S:SGLASS+[0,3,1][y%3]);
  // 聖壇屏、詩班席、貝克特殉難處的劍
  for(let w=-5;w<=5;w++)for(let y=1;y<=7;y++)p(8,y,w,Math.abs(w)<2&&y<5?AIR:w%2?BXCO+1:S);for(let u=12;u<=36;u++)for(const s of[-1,1]){p(u,1,s*5,BXWD+8);p(u,1,s*4,BXWD+10,s>0?2:3)}p.box(58,1,-3,60,1,3,BXCO);p.box(60,2,-2,60,2,2,GOLDL);p(60,3,0,GOLDL);p(64,1,0,CANDLE);for(let u=-60;u<=-14;u+=3)for(const s of[-1,1])p.box(u,1,s*2,u,1,s*5,BXWD+10,0);p.box(2,1,-20,3,1,-19,BXCO+1);p.box(2,4,-22,2,7,-22,IRONBLK);p(1,6,-22,IRONBLK);p(3,6,-22,IRONBLK);p.chest(84,1,3,4,2);p.chest(-3,1,20,4,1);
  // 南邊的門廊；北邊的迴廊
  p.box(-60,1,11,-58,5,13,AIR);const a=-52,b=-12,c=-56,d=-16;for(let u=a;u<=b;u++)for(let w=c;w<=d;w++){const e=Math.min(u-a,b-u,w-c,d-w);p(u,0,w,e<5?BXCO+1:GRASS);if(e===0)p.box(u,1,w,u,7,w,S);if(e===4)p.box(u,1,w,u,6,w,(u+w)%4?AIR:S);if(e<5)rwlRf(p,u,7,w,e===4||e===0?BXSL+9:BXSL+2)}p.box(-33,1,-16,-31,4,-10,AIR);p.box(-33,1,-56,-31,4,-56,AIR)},
 dov(p){// 多佛城堡：大塔 30×30×25.3、角塔再高 3.7（12 英尺）、牆最厚 6.4（21 英尺）；內城牆尺寸為估
  const K=rwlStn;for(let u=-15;u<=14;u++)for(let w=-15;w<=14;w++){const e=Math.min(u+15,14-u,w+15,14-w),cn=(u<-9||u>8)&&(w<-9||w>8);if(e<5||u===0||u===-1){const wi=(Math.abs(u+.5)>5&&Math.abs(u+.5)<7||Math.abs(w+.5)>5&&Math.abs(w+.5)<7);for(let y=0;y<=25;y++)p(u,y,w,wi&&y%8>2&&y%8<6&&y>8&&e<5?(e===2?GLASS:AIR):y%8===0&&e===0?BXCO+1:K(u,y,w));if(e===0&&(u+w)&1)p(u,26,w,K(u,1,w));if(cn){p.box(u,26,w,u,29,w,K);if(e===0&&(u+w)&1)p(u,30,w,K(u,2,w))}}else for(let y=0;y<=24;y++)p(u,y,w,y%8===0?(y===24?SBRICK:BXWD+9):AIR)}
  for(const y of[1,9,17]){p.box(-1,y,-2,0,y+3,1,AIR);for(const u of[-6,5])for(const w of[-9,8])p(u,y+5,w,LANTERN)}p.box(-6,1,10,-5,3,15,AIR);p.box(9,1,-9,9,24,-9,GLIFT);p.box(-9,9,-3,-9,12,2,RWOOL);p.box(-8,9,-1,-8,9,0,GOLDL);p.box(4,9,-3,5,9,3,DTAB);p.box(2,1,5,8,2,7,BARREL);p(-6,1,-6,CAMPFIRE);p.chest(-3,9,-8,5,2);p.box(0,30,0,0,40,0,BXWD+8);p.box(0,26,0,0,30,0,BXWD+8);p.box(1,37,0,5,39,0,RWOOL);
  // 內城牆：十四座方塔
  const N=14,pt=[];for(let i=0;i<N;i++){const g=(i+.5)/N*6.283;pt.push([Math.round(Math.cos(g)*46),Math.round(Math.sin(g)*42)])}pt.forEach((a,i)=>{const b=pt[(i+1)%N];rwlWl(p,a,b,-2,9,K);rwlWl(p,[a[0]*.97|0,a[1]*.97|0],[b[0]*.97|0,b[1]*.97|0],-2,8,K);p.box(a[0]-3,-2,a[1]-3,a[0]+3,13,a[1]+3,K);for(let t=-3;t<=3;t+=2)for(const s of[-3,3]){p(a[0]+t,14,a[1]+s,K(t,1,s));p(a[0]+s,14,a[1]+t,K(s,2,t))}});for(let u=-45;u<=45;u++)for(let w=-41;w<=41;w++)if((u/44)**2+(w/40)**2<1&&!(Math.abs(u+.5)<15&&Math.abs(w+.5)<15)&&(u/41)**2+(w/37)**2<.86)p(u,0,w,hash(u,1,w)<.5?COBBLE:SBRICK);p.box(-2,1,34,2,5,45,AIR);for(let w=34;w<=50;w++)for(let u=-2;u<=2;u++)p(u,0,w,SBRICK);
  // 羅馬燈塔和城堡聖母堂
  const q=rwlOf(p,64,0,6);for(let y=0;y<=18;y++){const r=6.4-(y/6|0)*.7;q.disc(0,y,0,r,(a,c)=>y%5===4?BRICK:(Math.abs(a)<.5||Math.abs(c)<.5)&&y%6===3?AIR:rwlStn(a,y,c),r-2)}q.box(-1,1,4,1,3,7,AIR);rwlBl(p,74,2,96,12,9,rwlStn,{dr:[[74,6]],ch:0,hall:1,bay:5,fh:9});rwlBl(p,82,-6,90,1,9,rwlStn,{hall:1,fh:9});rwlTw(p,86,7,4,10,17,STONE,BRICK);p.box(72,1,6,73,3,7,AIR);p.chest(93,1,9,3,1)}
};
const rwlH3=globalThis['THREE'],rwlMt=new Map(),rwlMat=c=>{let m=rwlMt.get(c);if(!m)rwlMt.set(c,m=new rwlH3.MeshLambertMaterial({color:c}));return m};let rwlEg=null,rwlGd=[];
/* 衛兵交接：八位紅衣衛兵在白金漢宮前庭來回走 */
function rwlEoff(){if(rwlEg){scene.remove(rwlEg);rwlEg.traverse(o=>{if(o.geometry)o.geometry.dispose()})}rwlEg=null;rwlGd=[]}
function rwlEtick(dt){const X=THX+.5,Z=rwlT.Z+.5;if(!rwlEg){rwlEg=new rwlH3.Group();scene.add(rwlEg);for(let i=0;i<10;i++){const g=new rwlH3.Group(),B=(w,h,d,c,x,y,z,q=g)=>boxM(w,h,d,rwlMat(c),x,y,z,q);B(.5,.72,.3,0xc01818,0,1.16,0);B(.52,.1,.32,0xf4f4f4,0,.88,0);B(.4,.36,.36,0xe0b090,0,1.7,0);B(.46,.5,.44,0x101012,0,2.08,0);const L=[];for(const s of[-1,1]){const l=new rwlH3.Group();l.position.set(s*.13,.8,0);boxM(.2,.8,.24,rwlMat(0x14161c),0,-.4,0,l);g.add(l);L.push(l);B(.14,.66,.2,0xc01818,s*.33,1.16,0)}B(.07,1.3,.07,0x4a3018,.3,1.55,-.1);rwlEg.add(g);rwlGd.push({g,L,i})}}
  const t=performance.now()/1000,s=(t*1.15)%88,f=s<44?1:-1,x=s<44?-22+s:66-s;for(const c of rwlGd){const st=c.i>7,a=st?0:Math.sin(t*5.6)*.5;st?c.g.position.set(X-450+(c.i-8.5)*40,RWLG+1,Z+60+64):c.g.position.set(X-450+x-f*(c.i>>1)*1.5,RWLG+1,Z+60+70+(c.i&1)*1.4);c.g.rotation.y=st?0:f>0?Math.PI/2:-Math.PI/2;c.L[0].rotation.x=a;c.L[1].rotation.x=-a}}
function rwlSp(){const n={};for(const m of mobs)n[m.type]=(n[m.type]||0)+1;const A=Math.random()*6.283,r=16+Math.random()*22,x=Math.floor(P.p.x+Math.cos(A)*r),z=Math.floor(P.p.z+Math.sin(A)*r);if(!loadedAt(x,z))return;const c=chunks.get(K(x>>4,z>>4)),y=c.hmap[(x&15)+(z&15)*CS];if(y<RWLG||Math.abs(y-P.p.y)>14||getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR)return;const b=getBlock(x,y-1,z);if(b===GRASS){if((n.sheep||0)<5)spawnMob('sheep',x+.5,y+.05,z+.5);return}if(b!==COBBLE&&b!==SBRICK&&b!==BXCO+1&&b!==DIRT&&b!==TERRA+2)return;if((n.villager||0)<8&&daylight>.2){const m=spawnMob('villager',x+.5,y+.05,z+.5);if(m){m.prof=PROFS[Math.random()*PROFS.length|0];m.home=[x+.5,y,z+.5]}}}
const rwlT=thmAdd({k:'windsor1',real:1,H:176,n:'真實比例・溫莎與倫敦王宮',sn:'王室行程表',d:'溫莎城堡、白金漢宮、漢普頓宮、坎特伯里和多佛白崖，1 格就是 1 公尺',in:'前面就是白金漢宮，紅衣衛兵正在前庭走動',R:800,G:RWLG,sp:[-450,206,0,.02],fr:[-446,210],fb:BXCO+1,pad:5,col:rwlCol,trees:rwlTr,spawn:rwlSp,tick:rwlEtick,clear:rwlEoff,
 onStamp(n,N){if(n>=N)achieve('rwleng')},
 marks:[{k:'buck',n:'白金漢宮',h:'正面 108 公尺寬，從中間的拱門可以走進中庭',u:-450,w:60,r:60,br:142,lod:2,a:[0,86]},
  {k:'wind',n:'溫莎城堡',h:'爬上中間的土丘，光柱通到圓塔頂',u:0,w:-380,r:120,br:244,lod:2,a:[-40,46]},
  {k:'hamp',n:'漢普頓宮',h:'紅磚都鐸宮殿，找找大會堂和樹籬迷宮',u:380,w:-20,r:70,br:114,lod:2,a:[0,84]},
  {k:'cant',n:'坎特伯里大教堂',h:'中央塔高 72 公尺，光柱可以上到塔頂',u:-40,w:112,r:60,br:98,lod:2,a:[-84,0]},
  {k:'dov',n:'多佛白崖與城堡',h:'白色懸崖上的城堡，大塔的牆厚達 6 公尺',u:120,w:530,r:50,br:98,lod:2,a:[0,52]}],
 zone:(u,w)=>{if(rwlSea(u)<w)return'英吉利海峽';if(Math.abs(w-rwlTh(u))<24)return'泰晤士河';return w>320?'多佛':w<-250?'溫莎':u<-330?'倫敦':u>240?'漢普頓':w>40?'坎特伯里':'英格蘭鄉間'},
 loot:RWLLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#a8d0f0',0,0,120,72);R('#5a9a40',0,54,120,18);g.fillStyle='#4a8a38';g.beginPath();g.moveTo(34,56);g.lineTo(48,40);g.lineTo(74,40);g.lineTo(88,56);g.fill();R('#b8b8b0',0,44,36,12);R('#b8b8b0',86,40,34,16);R('#c8c8c0',48,18,26,24);for(let i=0;i<5;i++)R('#c8c8c0',48+i*6,14,3,4);R('#606068',58,26,3,7);R('#ffffff',61,2,1,13);R('#c02030',62,2,10,6);for(let i=0;i<4;i++){R('#c01818',12+i*8,58,4,6);R('#101012',12+i*8,53,4,5);R('#181818',12+i*8,64,4,4)}}});
for(const m of rwlT.marks){m.build=p=>RWLB[m.k](rwlOf(p,0,0,0));if(m.k==='dov')m.g=RWLG+Math.round(rwlHt(m.u,m.w))}
ACHV.push(['rwleng','王室行程','走遍溫莎與倫敦王宮的每一個地標']);
/* ===== 威爾斯與利物浦：西邊卡那封、北邊康威、西南斯諾登山、中間旁特斯沃泰、東邊利物浦 ===== */
const RWLWM=new Map(),RWLSN=[-330,420];
/* 種類：0 草地 1 水 2 岩石 3 鋪面 4 鐵路碎石 5 運河 */
function rwlWet(u,w){const m=6*Math.sin((u+w)/31);
  if(u<-548+m)return 1;if(u<-322&&w>4&&w<64+m)return 1;{const e=w<-300?0:(w+300)*.9;if(u>-20+e*.5+m*.4&&u<71-e*.5+m*.4&&w<-190)return 1}
  if(u>300+m&&w>-206&&w<-70+m)return 1;if(Math.abs(u-140-14*Math.sin(w/50))<10&&w>-70&&w<560)return 1;return 0}
function rwlVh(u,w){const k=(u+1300)*2700+w+1300;let c=RWLWM.get(k);if(c)return c;let h=0,t=0;const r=Math.hypot(u,w);
  if(rwlWet(u,w)){h=-4;t=1}else{let nr=1;for(const[a,b]of[[7,0],[0,7],[-7,0],[0,-7]])if(rwlWet(u+a,w+b))nr=0;
    h=nr*2*(1+Math.sin(u/37)*Math.cos(w/29));if(u>330&&w<-200||u<-300&&u>-548&&w<4&&w>-120||Math.abs(u+100)<95&&w<-330&&w>-470)h=0;
    if(w>-60||u<-120||w<-500){const o=rwlS((r-520)/300)*(60+30*Math.sin(u/90)*Math.cos(w/70)+9*Math.sin(u/17)*Math.sin(w/21));if(!(u>250&&w<0)&&!(u<-300&&w<120&&w>-160))h=Math.max(h,o*nr)}
    // 旁特斯沃泰的河谷：兩岸高 36
    {const x=Math.abs(u-130),z=Math.abs(w-170);if(x<330&&z<150){const b=36*rwlS((x-112)/36)*rwlS((150-z)/90)*rwlS((330-x)/90);if(b>h)h=b;if(x>151&&x<215&&(w===170||w===171)){h=36;t=5}else if(x>151&&x<218&&w>166&&w<175){h=36;t=3}}}
    // 斯諾登山：只做山頂往下的一段
    {const x=u-RWLSN[0],z=w-RWLSN[1],d=Math.hypot(x,z)+7*Math.sin(Math.atan2(z,x)*5)+3*Math.sin(u/9)*Math.sin(w/8);let b=150*Math.pow(rwlC(1-Math.max(0,d-14)/250),1.35);const s=x-12,zc=Math.abs(z);if(s>-4&&s<240){const q=148-s*.17-Math.max(0,zc-4)*(.9+.2*Math.sin(u/11))-Math.max(0,s-222)*3;if(q>b){b=q;}if(zc<=2&&s<218&&s>=0){b=148-s*.17;t=4}}if(d<14&&t!==4)b=148;if(b>h){h=b;if(t!==4)t=b>40?2:0}else if(t===4)h=b}}
  c=[Math.round(h),t];if(RWLWM.size>150000)RWLWM.clear();RWLWM.set(k,c);return c}
function rwlWcol(u,w,set){const G=RWLG,[h,t]=rwlVh(u,w);set(0,BEDROCK);if(t===1){for(let y=1;y<4;y++)set(y,STONE);set(4,hash(u,1,w)<.5?SAND:COBBLE);for(let y=5;y<=G-4;y++)set(y,WATER);return}const T=G+h;for(let y=1;y<T;y++)set(y,y>T-3&&t!==2?DIRT:STONE);
  if(t===5){set(T-1,STONE);set(T,WATER);return}if(t===3){set(T,SBRICK);return}if(t===4){set(T,COBBLE);return}
  if(u>334&&w<-206&&w>-420&&u<620){const e=w>-212;set(T,e?BXCO+1:w>-250?(((u>>2)+(w>>2))&1?BXCO+1:SBRICK):(rwlM(u,17)===0?ROADL:ROAD));return}
  if(t===2){const q=hash(u>>2,h>>1,w>>2);set(T,q<.42?GRASS:q<.75?STONE:q<.88?MOSSY:COBBLE);if(q<.42&&hash(u,2,w)<.12)set(T+1,FERN);return}
  if((Math.abs(w+130-9*Math.sin(u/45))<2&&u>-540&&u<330||Math.abs(u+210-10*Math.sin(w/50))<2&&w>-430&&w<330||Math.abs(w-168-6*Math.sin(u/40))<2&&u>-210&&u<-85)){set(T,hash(u,3,w)<.5?COBBLE:DIRT);return}
  // 鎮上的灰石屋和彩色排屋
  const i=Math.floor(u/8),j=Math.floor(w/26),x=u-8*i,v=w-26*j,ok=(a,b)=>{const c=rwlVh(a,b);return c[1]===0&&c[0]<5};const tn=u>-520&&u<-310&&w<-90&&w>-230||u>-240&&u<-45&&w<-216&&w>-345||u>334&&u<620&&w<-425&&w>-560;
  if(tn&&v<12&&hash(i,2,j)<.9&&ok(8*i,26*j)&&ok(8*i+7,26*j+11)&&ok(8*i,26*j+11)&&ok(8*i+7,26*j)&&!thmNear(rwlI,8*i+4,26*j+6,12)){const B=G+3,Y0=T,m=Math.min(v,11-v),H=7+(hash(i,4,j)*2|0)*3,R=B+H+m,k=[STONE,BXCO,BXCO+8,SANDSTONE,BXCO+11,BRICK,BXCO+1][hash(i,5,j)*7|0],e=x===0||x===7||v===0||v===11;for(let y=Y0+1;y<=R;y++){const q=y-B;set(y,y===R?KWARA:e?((x===2||x===5)&&(v===0||v===11)&&q>0&&q%3===2&&q<H?LITW:x===3&&v===11&&q<2?BXWD+9:k):AIR)}if(x===0&&v>4&&v<7)for(let y=R;y<R+3;y++)set(y,BRICK);return}
  if(tn&&v>=12){set(T,v>14&&v<23?COBBLE:BXCO+1);return}
  set(T,GRASS);const r=hash(u,9,w);if(h<30&&!(u<-310&&w<10&&w>-90)&&!(Math.abs(u+100)<70&&Math.abs(w+400)<34)&&(rwlM(u+Math.round(6*Math.sin(w/40)),62)===0||rwlM(w+Math.round(5*Math.sin(u/35)),54)===0)&&hash(u>>3,4,w>>3)<.85){set(T+1,BXWA+0);return}if(r<.05)set(T+1,TALLGRASS);else if(r<.054)set(T+1,FLOWER_Y);else if(r<.06)set(T+1,FERN)}
function rwlWtr(u,w,put){const r=hash(u,7,w);if(r>.0045)return;const[h,t]=rwlVh(u,w);if(t!==0||h<0||h>50||r>(hash(u>>5,3,w>>5)<.35?.0045:.0008)||u>322&&w<-60||u>-540&&u<-300&&w<20&&w>-240||u>-250&&u<100&&w<-205||Math.abs(u-130)<230&&Math.abs(w-170)<14||thmNear(rwlI,u,w,8))return;rwlTree(put,u,RWLG+h,w,6+(r*1e6%4|0),4)}
const rwlCf=(u,y,w)=>{const m=rwlM(y,8);return m===5?BXCO+2:hash(u,y,w)<.16?STONE:BXCO+1};
/* 厚三格的城牆，o.g 是門洞在線上的位置（0 到 1） */
function rwlW3(p,a,b,h,K,g){const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])),L=Math.hypot(a[0]-b[0],a[1]-b[1]),x=-(b[1]-a[1])/L,z=(b[0]-a[0])/L;for(let i=0;i<=n;i++)for(let d=-1;d<=1;d+=.5){const u=Math.round(a[0]+(b[0]-a[0])*i/n+x*d),w=Math.round(a[1]+(b[1]-a[1])*i/n+z*d),o=g!==undefined&&Math.abs(i-g*n)<2.5;for(let y=0;y<=h;y++)p(u,y,w,o&&y>0&&y<6?AIR:o&&y===0?SBRICK:K(u,y,w));if(Math.abs(d)===1&&i%3)p(u,h+1,w,K(u,1,w))}}
const RWLB2={
 caer(p){// 卡那封城堡：帶狀石牆、多角塔；鷹塔約 30 高（來源沒點名是哪座塔）；平面為估
  const K=rwlCf,P0=[[-82,6],[-46,-20],[-3,-28],[42,-25],[74,-16],[84,0],[56,22],[20,25],[-34,23]],h=14;P0.forEach((a,i)=>rwlW3(p,a,P0[(i+1)%9],h,K));for(let u=-80;u<=82;u++)for(let w=-26;w<=22;w++)p(u,0,w,GRASS);
  const T=(u,w,r,H,o={})=>{rwlTo(p,u,w,r,H,K,{fh:7,...o});const t=Math.max(2,r*.32);if(!o.nt){for(let y=H;y<=H+7;y++)p.disc(u+r*.5|0,y,w-(r*.45|0),t,(a,c)=>K(a,y,c),t-1.2);for(let i=0;i<8;i++){const g=i/8*6.283;if(i%2)p((u+r*.5|0)+Math.round(Math.cos(g)*t),H+8,w-(r*.45|0)+Math.round(Math.sin(g)*t),K)}}};
  T(-46,-20,6,20,{dr:[1]});T(42,-25,5.4,19,{dr:[1]});T(74,-16,5.4,19,{dr:[2]});T(56,22,6,21,{dr:[3]});T(20,25,7,22,{dr:[3]});T(-34,23,7.4,23,{dr:[3]});T(80,-7,5.6,20,{nt:1,dr:[2]});T(80,8,5.6,20,{nt:1,dr:[2]});
  // 鷹塔：三座小塔，塔頂的石鷹
  rwlTo(p,-82,6,9.6,28,K,{fh:7,t:3.4,dr:[0]});for(const[a,c]of[[-5,-3],[4,-5],[1,6]]){for(let y=28;y<=37;y++)p.disc(-82+a,y,6+c,2.2,(a,c)=>K(a,y,c),1);p.disc(-82+a,37,6+c,2.2,SBRICK);p(-82+a,38,6+c,BXCO+2);p(-82+a,39,6+c,BXCO+2);p(-83+a,39,6+c,BXCO+2);p(-81+a,39,6+c,BXCO+2)}
  // 國王門：雙塔和拱門
  T(-12,-29,6.4,21,{nt:1,dr:[1]});T(6,-29,6.4,21,{nt:1,dr:[1]});p.box(-6,1,-34,0,19,-23,K);p.box(-5,1,-36,-1,6,-20,AIR);for(let w=-38;w<=-20;w++)for(let u=-5;u<=-1;u++)p(u,0,w,SBRICK);p.box(-4,11,-34,-2,14,-34,SANDSTONE);p.box(-3,11,-35,-3,13,-35,BXCO);for(let u=-6;u<=0;u+=2)p(u,20,-34,K(u,1,1));
  // 1969 年授勳用的石板圓台
  p.disc(34,0,0,7,BXCO+2);p.disc(34,1,0,5,BXCO+3);p.disc(34,1,0,3,BXCO+2);for(let i=0;i<8;i++){const g=i/8*6.283;p(-15+Math.round(Math.cos(g)*8),1,Math.round(Math.sin(g)*8),BXWA+1)}p.chest(-79,1,3,5,2);p.chest(20,1,22,4,1);for(let u=-60;u<=66;u+=18){p(u,1,-12,BXWA+1);p(u,2,-12,LANTERN)}},
 conw(p){// 康威城堡：八座圓塔（直徑超過 9.1、高約 21）；吊橋主跨 99.5、橋塔高 12.2（40 英尺）
  const K=(u,y,w)=>{const h=hash(u,y,w);return h<.5?STONE:h<.8?COBBLE:h<.92?BXCO+2:MOSSY},N=[[-54,-13],[-19,-18],[17,-18],[50,-13],[50,13],[17,18],[-19,18],[-54,13]];N.forEach((a,i)=>rwlW3(p,a,N[(i+1)%8],11,K,i===7?.5:undefined));rwlW3(p,[17,-18],[17,18],11,K,.35);for(let u=-52;u<=48;u++)for(let w=-15;w<=15;w++)if(u<16||u>18)p(u,0,w,u>18?GRASS:hash(u,1,w)<.3?COBBLE:GRASS);
  N.forEach(([a,c],i)=>{rwlTo(p,a,c,5.6,20,K,{fh:7,dr:[c<0?1:3]});if(a>0)for(let y=20;y<=26;y++)p.disc(a+3,y,c,2.2,(a,c)=>K(a,y,c),1)});
  // 大廳：石拱和殘牆
  for(let u=-46;u<=8;u++){const y1=6+Math.round(hash(u>>2,1,3)*2);for(let y=1;y<=y1;y++)p(u,y,5,u%7===3&&y<4?AIR:K(u,y,5))}for(const u of[-34,-20,-6])for(let i=0;i<=20;i++){const g=i/20*3.14;p(u,3+Math.round(Math.sin(g)*6),10+Math.round(Math.cos(g)*5),BXCO+2)}rwlBl(p,24,-13,44,-6,7,K,{dr:[[33,-6]],ch:1});p.disc(-10,1,-7,3,BXWA+0,2);p.disc(-10,0,-7,2,WATER);p.box(-62,0,-3,-55,0,3,SBRICK);p.chest(33,1,-11,5,1);p.chest(50,1,10,4,2);
  // 特爾福德吊橋：城堡造型的橋塔、鐵鏈、木橋面
  for(let u=56;u<=196;u++)for(let w=-3;w<=3;w++){const d=u>74&&u<176;p(u,0,w,d?(Math.abs(w)===3?IRONBLK:BXWD+9):SBRICK);if(Math.abs(w)===3)p(u,1,w,d?BXPN+1:BXWA+0);else for(let y=1;y<5;y++)p(u,y,w,AIR);if(d&&Math.abs(w)===3){const q=(u-125)/50,y=2+Math.round(9*q*q);for(let k=2;k<y;k++)if(u%3===0)p(u,k,w,BXPN+1);p(u,y,w,BXCO+3);if(Math.abs(q)>.6)p(u,y+1,w,BXCO+3)}}
  for(const u of[73,177]){for(const w of[-5,5]){for(let y=-8;y<=12;y++)p.disc(u,y,w,2.6,(a,c)=>K(a,y,c));for(let i=0;i<10;i+=2)p(u+Math.round(Math.cos(i*.628)*2.6),13,w+Math.round(Math.sin(i*.628)*2.6),K)}for(let w=-3;w<=3;w++)for(let y=6;y<=11;y++)for(let d=-1;d<=1;d++)p(u+d,y,w,y===6&&Math.abs(w)<2?AIR:K(u+d,y,w));for(let w=-2;w<=2;w+=2)p(u,12,w,K);p.box(u-2,-8,-5,u+2,-1,5,K)}p.chest(188,1,1,3,1);
  // 全英國最小的房子（紅色，寬約 1.8）
  p.box(60,0,24,63,0,28,SBRICK);p.box(60,1,25,62,3,27,BXCO+4);p.box(61,1,26,61,2,26,AIR);p.box(61,1,27,61,2,27,AIR);p.box(60,4,25,62,4,27,KWARA);for(let u=52;u<=70;u++)for(let w=20;w<=24;w++)if(u<74)p(u,4,w,AIR)},
 snow(p){// 斯諾登山頂：三角點石堆、山頂遊客中心 Hafod Eryri、車站；建築尺寸為估
  for(let i=0;i<=5;i++)p.disc(-6,1+i,0,6.5-i,(a,c)=>hash(a,i,c)<.5?STONE:COBBLE);for(let i=0;i<=6;i++)for(let w=-1;w<=1;w++){p(1-i,i,w,SBRICK);p(1-i,i+1,w,AIR);p(1-i,i+2,w,AIR)}p.box(-6,7,0,-6,8,0,BXCO+1);p(-6,9,0,CU3);
  const x0=14,x1=36,z0=5,z1=13;for(let u=x0-1;u<=x1+4;u++)for(let w=-3;w<=z1+2;w++){for(let y=-12;y<=0;y++)if(y===0||w>2)p(u,y,w,y?STONE:w<3&&w>-3?COBBLE:SBRICK);for(let y=1;y<6;y++)p(u,y,w,AIR)}for(let u=x0;u<=x1;u++)for(let w=z0;w<=z1;w++){const e=u===x0||u===x1||w===z0||w===z1,H=4+Math.round((z1-w)*.15);p(u,0,w,BXWD+9);if(e)for(let y=1;y<=H;y++)p(u,y,w,w===z1&&y>1&&u%5?GLASS:w===z0&&Math.abs(u-25)<2&&y<4?AIR:rwlStn(u,y,w));p(u,H+1,w,(u+w)%3?STONE:BXCO+2);if(u%6===2&&w===9)p(u,H,w,LANTERN)}for(const u of[17,21,30,33]){p(u,1,10,DTAB);p(u,1,11,BXWD+10,3)}p.box(18,1,7,20,1,7,BXWD+9);p.chest(34,1,7,3,2)},
 pont(p){// 旁特斯沃泰水道橋：長 307、高 38、十八座橋墩、十九跨每跨約 16；水槽和拖船路共約 3.7 寬（遊戲連欄杆 5 格）
  const S=(u,y,w)=>hash(u,y,w)<.2?SANDSTONE:hash(w,y,u)<.3?BXCO+1:STONE,I=BXCO+3,sp=307/19;for(let u=-153;u<=153;u++){const q=rwlM(u+153.5,sp),m=Math.min(q,sp-q),c=q-sp/2;p(u,36,-2,I);p(u,37,-2,BXPN+1);p(u,36,-1,SBRICK);for(const w of[0,1]){p(u,35,w,I);p(u,36,w,WATER)}p(u,36,2,I);p(u,35,-1,I);for(const w of[-2,2]){const a=30+Math.round(Math.sqrt(Math.max(0,1-(c/8)**2))*4);p(u,35,w,I);if(m>1.6){p(u,a,w,I);if(u%3===0)for(let y=a;y<35;y++)p(u,y,w,I)}}for(let y=37;y<=40;y++)for(let w=-1;w<=2;w++)p(u,y,w,AIR);if(m<=2.6&&u>-151&&u<151)for(let y=-7;y<=34;y++){const f=(34-y)/40;if(m>1.4+f*1.1)continue;const wd=2+f*1.6;for(let w=-Math.round(wd);w<=Math.round(wd);w++)p(u,y,w,y===30?BXCO+1:S(u,y,w))}}
  for(const s of[-1,1])for(let i=0;i<3;i++){const u=s*(168+i*14);p.box(u-5,1+36,5,u+5,36+3,9,(a,y,c)=>(a===u-5||a===u+5||c===5||c===9)?(y===38&&a%3===0?LITW:BRICK):AIR);p.box(u-6,40,4,u+6,40,10,KWARA);p.box(u,37,5,u,38,5,AIR)}p.chest(-150,37,-1,1,1);p.chest(150,37,-1,0,2)},
 live(p){// 利物浦碼頭三女神。皇家利物大廈：尖頂 98.2、屋頂 50.9、鳥高 5.5、鐘面直徑 7.6；港務大廈 80.5×65.8（264×216 英尺）、圓頂 67；其他為估
  const K=(u,y,w)=>hash(u,y,w)<.1?BXCO+2:BXCO+1,K2=(u,y,w)=>hash(u,y,w)<.08?BXCO+1:BXCO,o={gr:1,fh:6,L:BXCO+2};
  rwlBk(p,-108,-42,-55,50,42,K,{...o,bay:6,dr:[[-81,50,2],[-81,-42,2]],li:[-100,40],dh:5});rwlBk(p,-102,-36,-61,44,50,K,{...o,fh:7,bay:6,dr:[[-81,44,2],[-81,-36,2]],dh:5});p.box(-101,1,-35,-62,41,43,(u,y,w)=>y%6===0?BXWD+9:rwlM(u,8)===4&&rwlM(w,8)===4?(y%6===5?LANTERN:BXCO+2):AIR);p.box(-100,1,40,-100,50,40,GLIFT);
  const CK=(U,Y,W,ax,s)=>{for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const r=Math.hypot(a,b);if(r>4.2)continue;const k=r>3.7?GOLDL:a===0&&b>=0&&b<4||b===0&&a>0&&a<3?BXCO+3:BXCO;ax?p(U+s,Y+b,W+a,k):p(U+a,Y+b,W+s,k)}};
  for(const W of[42,-34]){const U=-82;rwlW4(p,U-7,W-7,U+7,W+7,50,74,(t,y,s,e)=>e||t===1||t===13?BXCO+2:y===50||y===74||y===58?BXCO+2:Math.abs(t-7)<3&&y<57&&y>51?GLASS:K(t,y,s));for(let u=U-7;u<=U+7;u++)for(let w=W-7;w<=W+7;w++)p(u,74,w,BXCO+1);for(const s of[-7.5,7.5]){CK(U,66,W,0,s<0?-8:8);CK(U,66,W,1,s<0?-8:8)}for(let y=75;y<=84;y++)p.disc(U,y,W,5.4,(a,c)=>y===84||y===75?BXCO+2:rwlM(Math.round(Math.atan2(c,a)*3.8),3)===0?K(a,y,c):AIR,4);for(const a of[-6,6])for(const c of[-6,6]){p.box(U+a-1,75,W+c-1,U+a+1,80,W+c+1,K);p.disc(U+a,81,W+c,1.6,BXCO+2);p(U+a,82,W+c,BXCO+1)}rwlShell(p,U,84,W,5.4,5,BXCO+1);for(let y=89;y<=93;y++)p.disc(U,y,W,2.4,(a,c)=>K(a,y,c));rwlShell(p,U,93,W,2.6,4,CU3);p.disc(U,97,W,1.4,CU3);
    // 利物鳥
    const f=W>0?1:-1;p.box(U,98,W,U,99,W,CU3);p.box(U-1,100,W-1,U+1,101,W+1,CU3);p(U,102,W+f,CU3);p(U,103,W+f,CU3);p(U,103,W+2*f,CU2);for(const s of[-1,1]){p(U+2*s,101,W,CU3);p(U+3*s,102,W,CU3);p(U+3*s,103,W-f,CU3);p(U+2*s,102,W,CU3)}}
  // 丘納德大廈
  rwlBk(p,-35,-50,25,50,30,K2,{...o,L:BXCO+1,bay:5,cp:0,dr:[[-5,50,2],[-5,-50,2]],li:[-28,40],dh:5});for(let u=-36;u<=26;u++)for(const w of[-51,51])p(u,30,w,BXSL+9);for(let w=-51;w<=51;w++)for(const u of[-36,26])p(u,30,w,BXSL+9);for(const u of[-11,-8,2,5-4+0])p.box(u,1,51,u,8,51,BXCO+1);p.box(-12,9,51,2,9,51,BXCO+1);
  // 港務大廈：四角圓塔和中央大圓頂
  rwlBk(p,42,-30,107,50,30,K2,{...o,L:BXCO+1,bay:5,pil:1,dr:[[74,50,2],[74,-30,2]],li:[50,40],dh:5});for(const a of[43,106])for(const c of[-29,49]){for(let y=0;y<=36;y++)p.disc(a,y,c,4,y%6===0?BXCO+1:BXCO,2.6);rwlShell(p,a,36,c,4,5,CU2);p(a,42,c,BXWA+3)}for(let y=31;y<=47;y++)p.disc(74,y,10,13,(a,c)=>{const g=rwlM(Math.round(Math.atan2(c,a)*13),6);return y===31||y===47||y===39?BXCO+1:g<3&&y>40&&y<46?GLASS:BXCO},11);for(let i=0;i<24;i++){const g=i/24*6.283;p.box(74+Math.round(Math.cos(g)*14.5),32,10+Math.round(Math.sin(g)*14.5),74+Math.round(Math.cos(g)*14.5),38,10+Math.round(Math.sin(g)*14.5),BXCO)}rwlShell(p,74,47,10,12.6,12,CU2);for(let y=58;y<=63;y++)p.disc(74,y,10,2.4,y%5===3?BXCO+1:BXCO);rwlShell(p,74,63,10,2.4,3,CU2);p(74,67,10,GOLDL);
  for(let u=68;u<=80;u++)for(let w=4;w<=16;w++)if(Math.hypot(u-74,w-10)<6.5)for(let y=1;y<=30;y++)p(u,y,w,AIR);for(let u=63;u<=85;u++)for(let w=-1;w<=21;w++)if(Math.hypot(u-74,w-10)<10)p(u,30,w,AIR);p.disc(74,0,10,6,(a,c)=>Math.hypot(a,c)<2?GOLDL:(a+c)&1?BXCO+9:BXCO);
  p.chest(-81,1,30,4,2);p.chest(74,1,-20,5,1);p.chest(-5,1,-40,5,1);
  // 碼頭廣場：路燈、船纜樁
  for(let u=-104;u<=104;u+=16){p.box(u,1,76,u,4,76,BXPN+1);p(u,5,76,LANTERN);p(u+8,1,86,BXCO+3)}p.box(-6,1,66,-4,2,68,BXCO+1);p.box(-5,3,67,-5,6,67,CU1)}
};
/* 會動的：斯諾登齒軌小火車、水道橋上的運河窄船、默西河渡輪 */
let rwlWg=null,rwlWv={};function rwlWoff(){if(rwlWg){scene.remove(rwlWg);rwlWg.traverse(o=>{if(o.geometry)o.geometry.dispose()})}rwlWg=null;rwlWv={}}
function rwlWon(){const g0=rwlWg=new rwlH3.Group();scene.add(g0);const X=THX+.5,Z=rwlI.Z+.5,mk=()=>{const g=new rwlH3.Group();g0.add(g);return[g,(w,h,d,c,x,y,z)=>boxM(w,h,d,rwlMat(c),x,y,z,g)]};
  const sl=Math.atan(.17),len=218/Math.cos(sl);for(const z of[-.45,0,.45]){const m=boxM(len,.12,z?.1:.16,rwlMat(z?0xa0a4ac:0x55585e),X+RWLSN[0]+12+109,RWLG+149.1-109*.17,Z+RWLSN[1]+z,g0);m.rotation.z=-sl}
  {const[g,B]=mk();B(10,.4,2.2,0x202024,0,.7,0);B(10,1.2,2.3,0xb02028,0,1.5,0);B(10,.9,2.2,0xcfe4ee,0,2.5,0);for(let x=-5;x<=5;x+=1.66)B(.16,1,2.32,0xf0e8d8,x,2.5,0);B(10.4,.2,2.5,0xf0e8d8,0,3.1,0);B(4,.4,2.1,0x202024,7.6,.7,0);B(3.8,1.9,2.1,0x2a5a34,7.6,1.8,0);B(1.6,.7,2.12,0xcfe4ee,8.2,2.3,0);B(4.1,.2,2.3,0x202024,7.6,2.85,0);g.rotation.z=-sl;rwlWv.tr=g;rwlWv.s=60;rwlWv.d=1}
  {const[g,B]=mk();B(14,.7,1.7,0x183828,0,.1,0);B(9.6,1,1.45,0x8a1c24,-.6,.85,0);B(9.8,.12,1.6,0x181818,-.6,1.4,0);for(let x=-4;x<=3;x+=2)B(.9,.4,1.5,0xf0dc90,x,.95,0);B(.4,.5,.3,0x181818,2.6,1.7,0);B(.4,.8,.3,0x3060a0,-6,1.1,0);B(.36,.36,.36,0xe0b090,-6,1.7,0);rwlWv.nb=g;rwlWv.n=0;rwlWv.e=1}
  {const[g,B]=mk();B(40,3,10,0x181c24,0,.6,0);B(40.2,.5,10.2,0xc02828,0,-.6,0);B(34,2.6,9,0xf4f2ea,0,3.2,0);B(26,2.4,8,0xf4f2ea,0,5.8,0);for(let x=-14;x<=14;x+=3.5)B(1.6,1,9.1,0x3a5a78,x,3.4,0);B(28,.2,9,0xc8a878,0,7.1,0);B(6,2,6,0xf4f2ea,8,8.2,0);B(6.2,.8,6.1,0x3a5a78,8,8.6,0);B(3,5,3,0xc02828,-3,9.6,0);B(3.1,1,3.1,0x181818,-3,12.2,0);rwlWv.fe=g;rwlWv.f=430;rwlWv.q=1}}
function rwlWtick(dt){if(!rwlWg)rwlWon();const X=THX+.5,Z=rwlI.Z+.5,v=rwlWv,t=performance.now()/1000;v.s+=v.d*dt*2.6;if(v.s>205)v.d=-1;else if(v.s<20)v.d=1;v.tr.position.set(X+RWLSN[0]+12+v.s,RWLG+149.05-v.s*.17,Z+RWLSN[1]);
  v.n+=v.e*dt*1.1;if(v.n>200)v.e=-1;else if(v.n<-200)v.e=1;v.nb.position.set(X+130+v.n,RWLG+36.75,Z+170.5);v.nb.rotation.y=v.e>0?0:Math.PI;
  v.f+=v.q*dt*4;if(v.f>640)v.q=-1;else if(v.f<345)v.q=1;v.fe.position.set(X+v.f,RWLG-3.2+Math.sin(t*.9)*.15,Z-140);v.fe.rotation.y=v.q>0?0:Math.PI}
const rwlI=thmAdd({k:'wales1',real:1,H:192,n:'真實比例・威爾斯與利物浦',sn:'威爾斯城堡護照',d:'兩座中世紀城堡、天空中的運河和利物浦碼頭，1 格就是 1 公尺',in:'往前走進卡那封城堡的國王門',R:800,G:RWLG,sp:[-423,-96,Math.PI,.02],fr:[-417,-100],fb:SBRICK,pad:5,col:rwlWcol,trees:rwlWtr,spawn:rwlSp,tick:rwlWtick,clear:rwlWoff,
 onStamp(n,N){if(n>=N)achieve('rwlwal')},
 marks:[{k:'caer',n:'卡那封城堡',h:'石牆有深淺橫紋，鷹塔的光柱可以上到塔頂',u:-420,w:-40,r:60,br:98,lod:2,a:[-3,-46]},
  {k:'conw',n:'康威城堡與吊橋',h:'八座圓塔的城堡，旁邊是兩百年前的鐵鏈吊橋',u:-100,w:-400,r:60,br:200,lod:2,a:[-68,0]},
  {k:'snow',n:'斯諾登山頂',h:'齒軌小火車會一路爬到山頂，石堆是最高點',u:-330,w:420,g:0,r:30,br:46,lod:2,a:[8,0]},
  {k:'pont',n:'旁特斯沃泰水道橋',h:'運河從 38 公尺高的橋上流過，窄船就在你旁邊',u:130,w:170,r:60,br:204,lod:2,a:[-158,-2]},
  {k:'live',n:'利物浦碼頭三女神',h:'河邊的三棟大樓，鐘塔頂上站著利物鳥',u:480,w:-300,r:80,br:145,lod:2,a:[-5,72]}],
 zone:(u,w)=>{const t=rwlVh(u,w)[1];if(t===1)return u<-320?'梅奈海峽':u>290?'默西河':w<-180?'康威河口':'迪河';return u>300&&w<-60?'利物浦':w<-200?'康威':w>230&&u<0?'斯諾登尼亞':u<-250?'卡那封':Math.abs(u-130)<240&&w>30?'迪河河谷':'威爾斯鄉間'},
 loot:RWLLT,
 pic(g){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};R('#b0cce4',0,0,120,72);g.fillStyle='#5a7a50';g.beginPath();g.moveTo(0,50);g.lineTo(30,16);g.lineTo(58,46);g.lineTo(90,28);g.lineTo(120,50);g.lineTo(120,72);g.lineTo(0,72);g.fill();R('#3a78a8',0,60,120,12);R('#c4c0b4',58,38,54,20);for(const x of[54,72,90,106])R('#cac6ba',x,26,10,34);for(const x of[54,72,90,106])for(let i=0;i<3;i++)R('#cac6ba',x+i*4,23,2,4);for(let i=0;i<3;i++)R('#8a867c',54,34+i*8,62,1);R('#6a665e',82,48,6,12);R('#ffffff',60,10,1,14);R('#ffffff',61,10,12,4);R('#2a8a40',61,14,12,4);R('#c02020',64,11,6,5)}});
for(const m of rwlI.marks){m.build=p=>RWLB2[m.k](rwlOf(p,0,m.k==='pont'?-36:0,0));if(m.k==='pont')m.g=RWLG+36;if(m.k==='snow')m.g=RWLG+148}
ACHV.push(['rwlwal','紅龍之國','走遍威爾斯與利物浦的每一個地標']);
