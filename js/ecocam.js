'use strict';
/* 生態相機：拿著相機按使用鍵會舉起來，再按一次拍下畫面裡的動物，照大小、置中、有沒有看鏡頭和特別的瞬間給一到三顆星。
   每種生物只留最好的一張。ST.eco={s:{種類:分數}, p:{種類:縮圖}, d:完成雜誌委託是哪一天, n:拍過幾張} */
const ECOZ=2.4,ECOR=42,ECOSTAR=[0,25,55,80];let ecoUp=false,ecoCD=0,ecoLock=false,ecoT=0,ecoEl=null,ecoCard=null,ecoCT=0,ecoKey='',ecoTab=0;
const ecoSt=()=>ST.eco&&typeof ST.eco==='object'?ST.eco:(ST.eco={s:{},p:{},d:0,n:0}),ecoStars=v=>v>=ECOSTAR[3]?3:v>=ECOSTAR[2]?2:v>=ECOSTAR[1]?1:0;
const ecoOn=()=>ecoUp&&ui===null&&!dead&&!!inv[slot]&&inv[slot].id===ECAM;
const ecoSvg=n=>'<i class="ecs">'+[1,2,3].map(i=>`<svg viewBox="0 0 24 24" width="18" height="18" class="${i<=n?'on':''}"><path d="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>`).join('')+'</i>';
/* 雜誌委託：每天想要一種你已經看過的友善動物 */
function ecoWant(){const L=bestTypes().filter(t=>seenMobs.has(t)&&!MOBDEF[t].hostile&&t!=='villager').sort();return L.length<3?null:L[Math.floor(hash((ST.days||0)+1,4401,7)*L.length)]}
/* 從眼睛到動物身上某一點，中間有沒有擋住 */
function ecoSee(x,y,z){const o=camera.position,dx=x-o.x,dy=y-o.y,dz=z-o.z,n=Math.ceil(Math.hypot(dx,dy,dz)*4);for(let i=1;i<n;i++){const b=getBlock(Math.floor(o.x+dx*i/n),Math.floor(o.y+dy*i/n),Math.floor(o.z+dz*i/n));if(b&&SOLID[b]&&!TRANSP[b])return false}return true}
const ecoV=new THREE.Vector3();
/* 畫面裡最像主角的那一隻，和這一張的分數 */
function ecoLook(){let best=null;camera.updateMatrixWorld();const T2=Math.tan(camera.fov*Math.PI/360);for(const mb of mobs){if(mb.dead||mb===P.riding||BEST_SKIP.has(mb.type)||!MOBDEF[mb.type]||mb.R&&mb.R.root&&!mb.R.root.visible)continue;const d=camera.position.distanceTo(mb.p);if(d>ECOR||d<.6)continue;const k=mb.baby>0?.6:1,h=mb.D.h*k;ecoV.set(mb.p.x,mb.p.y+h*.55,mb.p.z).project(camera);if(ecoV.z>1||Math.abs(ecoV.x)>.92||Math.abs(ecoV.y)>.92)continue;
    const cx=ecoV.x*camera.aspect,off=Math.hypot(cx,ecoV.y),big=Math.max(h,mb.D.w*k)/(2*d*T2),w=big*2-off;if(best&&w<=best.w)continue;if(!ecoSee(mb.p.x,mb.p.y+h*.55,mb.p.z)&&!ecoSee(mb.p.x,mb.p.y+h*.9,mb.p.z))continue;best={mb,w,off,big,d,x:ecoV.x,y:ecoV.y}}
  if(!best)return null;const mb=best.mb,sz=best.big<.4?clamp(best.big/.4,0,1):best.big>.95?clamp(1-(best.big-.95)*1.2,.2,1):1,ct=clamp(1.15-best.off*1.5,0,1),dx=camera.position.x-mb.p.x,dz=camera.position.z-mb.p.z,dl=Math.hypot(dx,dz)||1,fc=(Math.sin(mb.yaw||0)*dx+Math.cos(mb.yaw||0)*dz)/dl,ex=[];
  if(mb.baby>0)ex.push('幼年');if(mb.lie)ex.push('睡著了');if(mb.love>0)ex.push('戀愛中');if(mb.D.hostile&&best.d<9)ex.push('驚險');if(mobs.some(o=>o!==mb&&o.type===mb.type&&!o.dead&&o.p.distanceTo(mb.p)<4))ex.push('成群');
  const s=Math.round(sz*42+ct*25+clamp(fc*.6+.5,0,1)*21+Math.min(2,ex.length)*8);
  return{mb,x:best.x,y:best.y,big:best.big,t:mb.type,s:clamp(s,1,100),ex,tip:best.big<.28?'再靠近一點':best.big>1.15?'太近了':best.off>.45?'放到中間一點':fc<0?'等牠轉過來':''}}
function ecoLower(){if(!ecoUp)return;ecoUp=false;ecoKey='';if(ecoEl)ecoEl.hidden=true}
function ecoUse(){if(sneaking()){ecoOpen();return}if(!ecoOn()){ecoUp=true;ecoCD=.45;snd('pop');return}if(ecoCD>0)return;ecoSnap()}
function ecoSnap(){ecoCD=.8;const L=ecoLook();let img='';try{const hv=hand.visible,sv=sel.visible;hand.visible=sel.visible=false;renderFrame();hand.visible=hv;sel.visible=sv;const c=document.createElement('canvas'),s=renderer.domElement,k=Math.min(s.width/4,s.height/3)*(L?clamp(L.big*2,.4,.95):.9),X=clamp(s.width*(L?(L.x+1)/2:.5)-k*2,0,s.width-k*4),Y=clamp(s.height*(L?(1-L.y)/2:.5)-k*1.5,0,s.height-k*3);c.width=112;c.height=84;c.getContext('2d').drawImage(s,X,Y,k*4,k*3,0,0,112,84);img=c.toDataURL('image/jpeg',.6)}catch(e){}
  const f=document.createElement('div');f.id='shutter';document.body.appendChild(f);setTimeout(()=>f.remove(),450);if(ac)try{noiseHit(.05,3000,.3,3);setTimeout(()=>{try{noiseHit(.07,1800,.25,3)}catch(e){}},90)}catch(e){}buzz(10);
  const S=ecoSt();S.n++;dirtySave=true;if(!L){ecoShow(img,'風景照','畫面裡沒有看清楚的動物',-1);return}const st=ecoStars(L.s),was=S.s[L.t]||0,ws=ecoStars(was),name=MOBDEF[L.t].name;let sub=L.ex.join('・')||L.tip;if(!st){ecoShow(img,name,L.tip||'拍得不夠清楚',0);return}
  if(L.s>was){S.s[L.t]=L.s;S.p[L.t]=img;sub=(was?'比上次更好':'第一次拍到')+(sub?'・'+sub:'')}
  if(survival()&&st>ws)addXP((st-ws)*4);const n=Object.keys(S.s).length,day=(ST.days||0)+1;achieve('eco1');if(n>=20)achieve('eco20');if(st===3)achieve('eco3');if(n>=60)achieve('eco60');
  if(st>=2&&S.d!==day&&L.t===ecoWant()){S.d=day;if(survival()){const l=addItem(EMERALD,st);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);refreshHUD()}toast('完成雜誌委託'+(survival()?'，得到綠寶石 ×'+st:''),true);snd('level')}
  ecoShow(img,name,sub,st)}
function ecoShow(img,t,s,st){if(!ecoCard){ecoCard=document.createElement('div');ecoCard.id='ecocard';document.body.appendChild(ecoCard)}ecoCard.innerHTML=`${img?`<img src="${img}" alt="">`:''}<b>${t}</b>${st<0?'':ecoSvg(st)}<small>${s||''}</small>`;ecoCard.hidden=false;ecoCT=3.2}
function tickEco(dt){ecoCD=Math.max(0,ecoCD-dt);if(ecoCard&&!ecoCard.hidden&&((ecoCT-=dt)<=0||ui!==null))ecoCard.hidden=true;if(ecoLock&&!breaking)ecoLock=false;if(ecoUp&&!ecoOn()&&(ui!==null||dead||!inv[slot]||inv[slot].id!==ECAM))ecoLower();if(!ecoUp)return;
  if(!ecoEl){ecoEl=document.createElement('div');ecoEl.id='ecoview';ecoEl.innerHTML='<i></i><i></i><i></i><i></i><div><b></b><span></span><small></small></div>';document.body.appendChild(ecoEl)}ecoEl.hidden=false;if((ecoT-=dt)>0)return;ecoT=.12;const L=ecoLook(),st=L?ecoStars(L.s):0,w=ecoWant(),k=L?L.t+st+L.tip+L.ex:'-';if(k===ecoKey)return;ecoKey=k;const q=ecoEl.lastChild;
  q.children[0].textContent=L?MOBDEF[L.t].name:'對準一隻動物';q.children[1].innerHTML=L?ecoSvg(st):'';q.children[2].textContent=L?L.tip||L.ex.join('・')||(L.t===w?'今天的雜誌委託':''):'';ecoEl.classList.toggle('good',st===3)}
/* 相簿 */
function ecoOpen(){ecoLower();setUI('eco')}
function renderEco(){const S=ecoSt(),all=bestTypes(),got=all.filter(t=>S.s[t]),w=ecoWant(),done=S.d===(ST.days||0)+1,sum=got.reduce((a,t)=>a+ecoStars(S.s[t]),0);$('#econ').textContent=got.length+'/'+all.length+' 種・'+sum+' 顆星';
  const L=all.filter(t=>S.s[t]||seenMobs.has(t)).filter(t=>ecoTab===0||(ecoTab===1?!!S.s[t]&&ecoStars(S.s[t])<3:!S.s[t])).sort((a,b)=>(S.s[b]||0)-(S.s[a]||0));
  $('#ecobody').innerHTML=(w?`<div class="ecw${done?' ok':''}"><img src="${mobPortrait(w,true)}" alt=""><div><b>今天的雜誌委託：${MOBDEF[w].name}</b><small>${done?'已經交稿了，明天再來':'拍到兩顆星以上，有幾顆星就給幾顆綠寶石'}</small></div></div>`:'<p class="hint">多看過幾種動物之後，每天會有一份雜誌委託。</p>')+
    `<div class="ectab">${['全部','可以更好','還沒拍'].map((n,i)=>`<button type="button" class="${i===ecoTab?'on':''}" data-t="${i}" aria-pressed="${i===ecoTab}">${n}</button>`).join('')}</div><div id="ecogrid">${L.map(t=>`<figure class="${S.s[t]?'':'no'}">${S.p[t]?`<img src="${S.p[t]}" alt="">`:`<img class="pt" src="${mobPortrait(t,true)}" alt="">`}<figcaption><b>${MOBDEF[t].name}</b>${S.s[t]?ecoSvg(ecoStars(S.s[t])):'<small>還沒拍</small>'}</figcaption></figure>`).join('')||`<p class="hint">${ecoTab===2?'看過的都拍到了，去找新的動物吧。':'這裡還沒有照片。'}</p>`}</div>`}
{const box=document.createElement('div');box.id='ecobox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>生態相簿</h2><span id="econ"></span><button id="ecoclose" type="button" aria-label="關閉">✕</button></div><div id="ecobody"></div></div>';$('#letterbox').after(box);$('#ecoclose').addEventListener('click',()=>setUI(null));$('#ecobody').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){ecoTab=+b.dataset.t;snd('pop');renderEco()}})}
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='eco')renderEco();return su(u,...r)};const tf=tickFurn;tickFurn=function(dt){tf(dt);tickEco(dt)};const nw=newWorld;newWorld=function(...a){ecoLower();return nw(...a)}});
