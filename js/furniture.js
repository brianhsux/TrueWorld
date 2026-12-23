'use strict';
/* 家具：放在地上的裝飾（decor 的 furn 類型），不佔方塊編號。seed 是種類，text 是狀態。
   椅子和沙發可以坐（坐著慢慢回血）、落地燈可以開關、沙發可以用染料換色、鋼琴可以彈、水族箱可以放一條魚 */
const FURN=[['椅子','按使用鍵坐下'],['沙發','坐下；拿染料可以換色'],['桌子',''],['落地燈','按使用鍵開關'],['盆栽',''],['鋼琴','按使用鍵彈奏'],['水族箱','拿一條魚放進去']];
const FCOL=[0xb0483c,0xd8b040,0x4a68b8,0x5a8a40,0x3a3a42,0xe8e4d8],FMAT=new Map();
const fmat=(c,o)=>{const k=c+(o||'');let m=FMAT.get(k);if(!m){m=o==='glow'?new THREE.MeshBasicMaterial({color:c}):o==='glass'?new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.3,depthWrite:false}):new THREE.MeshLambertMaterial({color:c});FMAT.set(k,m)}return m};
function furnMesh(d,g){const W=0xb8854a,D=0x7a5230,B=(w,h,dp,x,y,z,c,o)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),fmat(c,o));q.position.set(x,y-.55+h/2,z);g.add(q);return q};
  const legs=(x,z,h,c)=>{for(const a of[-x,x])for(const b of[-z,z])B(.08,h,.08,a,0,b,c)};
  switch(d.seed|0){
    case 0:legs(.22,.22,.42,D);B(.56,.08,.56,0,.42,0,W);for(const x of[-.22,.22])B(.08,.62,.08,x,.5,-.24,D);B(.4,.12,.05,0,.94,-.24,W);B(.4,.1,.05,0,.7,-.24,W);break;
    case 1:{const c=FCOL[d.text|0]||FCOL[0],k=new THREE.Color(c).multiplyScalar(.78).getHex();legs(.4,.34,.1,D);B(.98,.26,.86,0,.1,0,k);B(.72,.14,.66,0,.36,.08,c);B(.98,.6,.2,0,.36,-.34,k);B(.7,.36,.1,0,.5,-.22,c);for(const x of[-.42,.42])B(.14,.32,.84,x,.36,0,k);break}
    case 2:legs(.38,.38,.72,D);B(.96,.09,.96,0,.72,0,W);B(.76,.06,.76,0,.64,0,D);break;
    case 3:{const on=d.text!=='0';B(.36,.06,.36,0,0,0,0x3a3a42);B(.07,1.1,.07,0,.06,0,0x8a8a94);B(.46,.36,.46,0,1.1,0,on?0xffe2a0:0xb8ac90,on?'glow':'');B(.5,.04,.5,0,1.08,0,0x8a6a3a);B(.5,.04,.5,0,1.44,0,0x8a6a3a);break}
    case 4:B(.42,.34,.42,0,0,0,0xb0603c);B(.48,.08,.48,0,.32,0,0xc8764c);B(.36,.03,.36,0,.38,0,0x4a3020);B(.07,.4,.07,0,.4,0,0x6a4a26);for(const[x,y,z,s]of[[0,.78,0,.5],[-.2,.66,.1,.3],[.2,.7,-.1,.32],[.04,1.08,.04,.32]])B(s,s*.8,s,x,y,z,s>.4?0x3f8f3a:0x54a848);break;
    case 5:B(.98,.92,.42,0,.08,-.22,0x2e2622);B(.94,.08,.26,0,.66,.12,0x2e2622);B(.86,.05,.2,0,.74,.13,0xf4f0e4);for(let k=0;k<7;k++)if(k!==2&&k!==6)B(.05,.05,.12,-.36+k*.12,.77,.08,0x1a1614);for(const x of[-.44,.44])B(.08,.68,.08,x,0,.2,0x2e2622);B(.4,.26,.02,0,1.02,.0,0xe8dcc0);B(1,.05,.46,0,1,-.22,0x3e332c);break;
    default:{B(.98,.34,.6,0,0,0,D);B(.94,.5,.56,0,.36,0,0x4aa0d8,'glass');B(.9,.06,.52,0,.35,0,0xe0cc98);B(.98,.05,.6,0,.86,0,0x4a3422);for(const[x,z]of[[-.47,-.28],[.47,-.28],[-.47,.28],[.47,.28]])B(.04,.5,.04,x,.36,z,0x4a3422);B(.05,.26,.05,-.32,.4,-.1,0x3f9a4a);B(.05,.18,.05,-.24,.4,.08,0x54b85a);B(.16,.1,.14,.3,.4,-.08,0x8a8a90);
      const f=+d.text||0;if(f&&IT[f]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:itemTex(f),alphaTest:.5,side:THREE.DoubleSide}));m.position.set(0,.08,0);g.add(m);d.fish=m}else d.fish=null}}}
function placeFurn(ax,ay,az,h,id){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),k=id-FURN0;if(k===3&&getBlock(ax,ay+1,az)!==AIR)return false;
  addDecor({type:'furn',x:ax,y:ay,z:az,floor:1,rot:Math.round(Math.atan2(-fx,-fz)/(Math.PI/2))&3,ax:h.x,ay:h.y,az:h.z,seed:k,text:k===3?'1':''});achieve('furn');const S=ST.furn||(ST.furn={});S[k]=1;if(Object.keys(S).length>=FURN.length)achieve('furnall');if(FURN[k][1])toast(FURN[k][0]+'：'+FURN[k][1]);return true}
const redraw=d=>{scene.remove(d.m);decorMesh(d);dirtySave=true};
function sitOn(d){if(P.riding||dead)return;const yaw=d.rot*Math.PI/2+Math.PI;P.riding={seat:d,px:d.x+.5,py:d.y-1.03,pz:d.z+.5};P.fly=false;P.p.set(d.x+.5,d.y-.5,d.z+.5);P.v.set(0,0,0);P.fallY=null;P.yaw=yaw;snd('place');if(touchMode)touchUI();achieve('sit');toast(touchMode?'坐下了，按跳躍起身':'坐下了，按空白鍵起身')}
function useFurn(d){const s=inv[slot],k=d.seed|0;
  if(k===1&&s&&s.id>=DYE&&s.id<DYE+5){d.text=String(s.id-DYE);if(survival())useSelected(1);refreshHUD();redraw(d);swing();snd('place');return}
  if(k<2){sitOn(d);return}
  if(k===3){d.text=d.text==='0'?'1':'0';redraw(d);snd('click');swing();return}
  if(k===5){setUI('piano');return}
  if(k===6){const f=+d.text||0;if(f){d.text='';if(survival()&&addItem(f,1)>0)spawnItem(f,1,d.px,d.py+1,d.pz)}
    else if(s&&FISHY.has(s.id)){d.text=String(s.id);if(survival())useSelected(1);achieve('aquarium')}else{toast('拿一條魚放進水族箱');return}
    refreshHUD();redraw(d);swing();snd('splash')}}
let seatT=0;
function tickFurn(dt){const t=performance.now()/1000;
  for(const d of decor){if(d.type!=='furn')continue;if(d.fish){const a=t*.8+d.x*1.7+d.z;d.fish.position.x=Math.sin(a)*.24;d.fish.position.y=.08+Math.sin(a*1.7)*.05;d.fish.scale.x=Math.cos(a)>0?1:-1}}
  const r=P.riding;if(r&&r.seat){if(dead||!decor.includes(r.seat)){if(dead)P.riding=null;else dismount();return}
    P.p.set(r.seat.x+.5,r.seat.y-.5,r.seat.z+.5);P.v.set(0,0,0);P.fallY=null;seatT+=dt;if(seatT>4){seatT=0;if(survival()&&P.hp<20&&P.food>4){P.hp=Math.min(20,P.hp+1);statsDirty=true}}}}
function furnLights(){for(const d of decor)if(d.type==='furn'&&d.seed===3&&d.text!=='0'&&Math.abs(d.x-P.p.x)<40&&Math.abs(d.z-P.p.z)<40)dlAdd(d.x+.5,d.y+1.3,d.z+.5,0xffd89a,11,.95)}
/* 鋼琴：十個白鍵、七個黑鍵，C4 到 E5；電腦可以用鍵盤彈。內建三首公版曲子 */
const PWK=[0,2,4,5,7,9,11,12,14,16],PBK=[[1,0],[3,1],[6,3],[8,4],[10,5],[13,7],[15,8]],PKEYS='KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK KeyO KeyL KeyP Semicolon'.split(' ');
const PSONG={twinkle:['小星星','C4 C4 G4 G4 A4 A4 G8 F4 F4 E4 E4 D4 D4 C8 G4 G4 F4 F4 E4 E4 D8 G4 G4 F4 F4 E4 E4 D8 C4 C4 G4 G4 A4 A4 G8 F4 F4 E4 E4 D4 D4 C8'],
  joy:['快樂頌','E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E6 D2 D8 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D6 C2 C8'],
  bells:['聖誕鈴聲','E4 E4 E8 E4 E4 E8 E4 G4 C6 D2 E8 F4 F4 F6 F2 F4 E4 E4 E2 E2 E4 D4 D4 E4 D8 G8 E4 E4 E8 E4 E4 E8 E4 G4 C6 D2 E8 F4 F4 F6 F2 F4 E4 E4 E2 E2 G4 G4 F4 D4 C8']};
const PNOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let songT=0;
function pianoNote(n){const f=261.63*Math.pow(2,n/12);if(ac)try{tone(f,f,1,'triangle',.13);tone(f*2,f*2,.45,'sine',.045);tone(f*3,f*3,.2,'sine',.015)}catch(e){}
  const k=$('#pianokeys [data-n="'+n+'"]');if(k){k.classList.add('on');setTimeout(()=>k.classList.remove('on'),150)}buzz(6)}
function stopSong(){clearTimeout(songT);songT=0;for(const b of document.querySelectorAll('#pianosongs .on'))b.classList.remove('on')}
function playSong(k){const was=$('#pianosongs [data-s="'+k+'"]').classList.contains('on');stopSong();if(was)return;$('#pianosongs [data-s="'+k+'"]').classList.add('on');const L=PSONG[k][1].split(' ');let i=0;
  const step=()=>{if(ui!=='piano'||i>=L.length){const done=i>=L.length;stopSong();if(done)achieve('piano');return}const q=L[i++];pianoNote(PNOTE[q[0]]);songT=setTimeout(step,q[1]*85)};step()}
{const box=document.createElement('div');box.id='pianobox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>鋼琴</h2><div id="pianosongs">'+Object.entries(PSONG).map(([k,s])=>`<button type="button" class="btn2" data-s="${k}">${s[0]}</button>`).join('')+'</div><button id="pianoclose" type="button" aria-label="關閉">✕</button></div><div id="pianokeys">'
    +PWK.map(n=>`<i data-n="${n}"></i>`).join('')+PBK.map(([n,i])=>`<i class="bk" data-n="${n}" style="left:${(i+1)*10}%"></i>`).join('')+'</div></div>';
  $('#letterbox').after(box);$('#pianoclose').addEventListener('click',()=>{stopSong();setUI(null,true)});
  box.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-n]');if(k){e.preventDefault();pianoNote(+k.dataset.n)}});
  box.addEventListener('click',e=>{if(e.target===box){stopSong();setUI(null);return}const b=e.target.closest('[data-s]');if(b)playSong(b.dataset.s)})}
