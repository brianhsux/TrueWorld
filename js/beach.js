'use strict';
/* 海灘用品：躺椅（第 7 種家具）、陽傘（第 8 種）、沙堡（第 9 種），放在家具系統裡，存檔和兩人同玩都沿用。
   躺椅的 text 是顏色；陽傘是「顏色,開合」；沙堡是「層數,旗子顏色」，拿沙子加高，下雨會慢慢垮，撐開的陽傘可以擋雨。
   在撐開的陽傘旁邊躺著，回血快一倍 */
const BCHC=[0xe0503c,0xf4c038,0x3c8ad8,0x4cb060,0x3a3a42],BCHN=5;
let bchT=0,bchH=0;
const bchTx=d=>{const q=String(d.text||'').split(',');return[clamp(+q[0]||0,0,9),q[1]===undefined?1:clamp(+q[1]||0,0,9)]},bchIs=(d,k)=>d.type==='furn'&&(d.seed|0)===k;
/* 附近兩格半內有沒有撐開的陽傘 */
const bchShade=(x,y,z)=>decor.some(d=>bchIs(d,8)&&bchTx(d)[1]&&Math.abs(d.x-x)<=2&&Math.abs(d.z-z)<=2&&d.y>=y-1&&d.y<=y+3);
function bchMesh(d,g,B){const k=d.seed|0,[a,b]=bchTx(d);if(k===7){const c=BCHC[a]||BCHC[0],W=0xc89a62;for(const x of[-.34,.34]){B(.07,.07,1.3,x,.26,.02,W);for(const z of[-.5,.5])B(.07,.28,.07,x,0,z,W)}for(let i=0;i<5;i++)B(.62,.06,.17,0,.31,.58-i*.19,i&1?0xf6f0e0:c);for(let i=0;i<4;i++){const q=B(.62,.06,.19,0,.36+i*.13,-.36-i*.12,i&1?0xf6f0e0:c);q.rotation.x=.82}const p=B(.46,.1,.2,0,.78,-.66,0xfaf6ea);p.rotation.x=.82;return}
  if(k===8){const c=BCHC[a]||BCHC[0];B(.34,.1,.34,0,0,0,0xe0cc98);B(.07,b?2.2:1.9,.07,0,.05,0,0xe8e2d4);if(b){for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(1.55,.62,1,1,true,i*Math.PI/5,Math.PI/5),bchMat(i&1?0xf8f4e8:c));m.position.y=1.9;g.add(m)}B(.12,.14,.12,0,2.2,0,c)}else for(const[w,h,y]of[[.2,.5,.95],[.26,.45,1.4],[.14,.18,1.82]])B(w,h,w,0,y,0,c);return}
  const S=0xe6cf92,D=0xcfb474,n=Math.max(1,a),f=BCHC[b]||BCHC[0];B(.94,.12,.94,0,0,0,D);if(n>=1)B(.76,.2,.76,0,.12,0,S);if(n>=2)for(const x of[-.34,.34])for(const z of[-.34,.34]){B(.22,.42,.22,x,.12,z,S);for(const u of[-.07,.07])for(const v of[-.07,.07])B(.06,.07,.06,x+u,.54,z+v,D)}if(n>=3)B(.42,.4,.42,0,.32,0,S);if(n>=4){for(const u of[-.16,0,.16])for(const v of[-.16,0,.16])if(u||v)B(.08,.09,.08,u,.72,v,D);B(.22,.34,.22,0,.72,0,S)}if(n>=5){B(.03,.42,.03,0,1.06,0,0x8a6236);B(.22,.14,.02,.12,1.34,0,f);B(.14,.2,.03,0,.12,.375,0x7a5a30);for(const x of[-.34,.34])for(const z of[-.34,.34])B(.05,.05,.05,x,.6,z,0xf7b8c0)}}
const BCHM=new Map(),bchMat=c=>{let m=BCHM.get(c);if(!m)BCHM.set(c,m=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));return m};
const bchSet=(d,...v)=>{d.text=v.join(',');redraw(d)};
function bchUse(d,s){const k=d.seed|0,[a,b]=bchTx(d),dye=s&&s.id>=DYE&&s.id<DYE+5?s.id-DYE:-1,use=()=>{if(survival())useSelected(1);refreshHUD();swing();snd('place')};
  if(k===7){if(dye>=0){bchSet(d,dye);use();return}sitOn(d);if(P.riding&&P.riding.seat===d){P.pitch=.3;if(bchShade(d.x,d.y,d.z)&&bchSea(d))achieve('bch')}return}
  if(k===8){if(dye>=0){bchSet(d,dye,b);use();return}bchSet(d,a,b?0:1);snd('place');swing();return}
  if(dye>=0){if(a<BCHN){toast('堆到最高才插得上旗子');return}bchSet(d,a,dye);use();return}
  if(s&&s.id===SAND){if(a>=BCHN){toast('已經是最高的沙堡了');return}bchSet(d,a+1,b);use();burst(d.x,d.y,d.z,SAND,8,.8);if(a+1>=BCHN){achieve('bchc');toast('沙堡完成了！',true);snd('levelup')}return}
  toast(a>=BCHN?'漂亮的沙堡！拿染料可以換旗子的顏色':'拿沙子使用可以加高，還差 '+(BCHN-a)+' 層')}
/* 附近六格內有沒有水 */
function bchSea(d){for(let x=-6;x<=6;x+=1)for(let z=-6;z<=6;z+=1)for(const y of[0,-1,-2])if(getBlock(d.x+x,d.y+y,d.z+z)===WATER)return true;return false}
function tickBeach(dt){const r=P.riding;if(r&&r.seat&&bchIs(r.seat,7)&&survival()&&P.hp<20&&P.food>4&&bchShade(r.seat.x,r.seat.y,r.seat.z)){if((bchH+=dt)>4){bchH=0;P.hp=Math.min(20,P.hp+1);statsDirty=true}}
  if((bchT-=dt)>0)return;bchT=20;if(rainAmt<.5||copGuest())return;for(const d of[...decor]){if(!bchIs(d,9)||Math.hypot(d.x-P.p.x,d.z-P.p.z)>48||bchShade(d.x,d.y,d.z)||inNether(d.x)||inVoid(d.x))continue;let top=d.y+1;while(top<H&&getBlock(d.x,top,d.z)===AIR)top++;if(top<H||Math.random()>.35)continue;const[a,b]=bchTx(d);burst(d.x,d.y,d.z,SAND,8,.6);if(a>1)bchSet(d,a-1,b);else removeDecor(d,false,true);dirtySave=true}}
addEventListener('load',()=>{const tf=tickFurn;tickFurn=function(dt){tf(dt);tickBeach(dt)}});
