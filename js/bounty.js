'use strict';
/* 懸賞令：打開懸賞冊，每天有三張通緝令。接下後跟著方向走，遠遠會看到紅煙，靠近後通緝犯就會現身。
   每個通緝犯有自己的招式，血剩一半會更兇；抓得越多，獵人等級越高，通緝犯的星級和賞金也越高。
   ST.bnt=[代號,x,z,星級,第幾張,接下的日子]；ST.bntK={代號:抓到幾次}；ST.bntN 總數；ST.bntD=[日子,做完的張數位元] */
const BNT={bak:['獨眼巴克','bandit',120,ISWORD,'搶了三座村莊的強盜，箭射得又快又準',{scale:1.2}],sera:['毒牙瑟拉','cspider',95,STRING,'會在地上留下毒液的大蜘蛛',{scale:1.7,w:1.7,h:1.2,climb:0}],
  igor:['赤蹄伊格','redboar',150,LEATHER,'衝起來誰也攔不住，記得往旁邊閃',{scale:1.35,w:1.4,h:1.6}],gulu:['霜爪古魯','yeti',150,SNOWB,'一掌就能把人震飛',{scale:1.12}],
  nox:['夜影','shade',110,ESHARD,'從來沒有人看清楚牠，小心背後',{}],moya:['沼澤婆婆莫婭','witch',110,PO_HEAL,'一次能丟出好幾瓶毒藥',{scale:1.15}],
  gron:['鐵面葛倫','ghoul',130,SHIELD,'正面打不動，等牠重擊完露出破綻',{scale:1.3,w:.8,h:2.3}],anku:['沙棺守衛安庫','mummy',130,PMASK,'會讓腳下的沙子炸開',{scale:1.25,w:.75,h:2.2}]};
const BNTR=[0,3,8,16,30],BNTRN=['見習獵人','賞金獵人','老練獵人','金牌獵人','傳奇獵人'],BNTG=[7,12,18];let bntM=null,bntMk=[],bntT=0,bntSm=0;
const bntLv=()=>{const n=ST.bntN||0;let r=0;while(r<4&&n>=BNTR[r+1])r++;return r},bntOver=()=>!inNether(P.p.x)&&!inVoid(P.p.x)&&!inMagic(P.p.x),bntDay=()=>ST.days||0;
/* 長相特徵：鐵面、眼罩、項圈和各種小東西，通緝令上的肖像也會畫出來 */
function bntDress(k,R){const h=R.head;if(!h)return;const B=(w,H,d,c,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),new THREE.MeshLambertMaterial({color:c}));q.position.set(x,y,z);h.add(q)};
  if(k==='gron'){B(.56,.36,.08,0xa8b0ba,0,.3,.27);B(.12,.06,.02,0x18161a,-.12,.34,.32);B(.12,.06,.02,0x18161a,.12,.34,.32);B(.05,.2,.03,0x6a7078,0,.24,.325);B(.58,.07,.6,0x6a7078,0,.5,0)}
  else if(k==='bak'){B(.17,.14,.04,0x141214,.11,.25,.24);B(.5,.05,.5,0x141214,0,.36,0);B(.5,.12,.5,0x9a2a22,0,.45,0)}
  else if(k==='anku'){B(.54,.12,.54,0xe0b040,0,.46,0);B(.08,.16,.06,0x30b0c0,0,.52,.27)}
  else if(k==='nox'){B(.6,.1,.6,0x7a40e0,0,.5,0);for(const s of[-1,1])B(.08,.26,.08,0x7a40e0,s*.24,.62,0)}
  else if(k==='gulu')for(const s of[-1,1])B(.12,.34,.12,0x8ad0f0,s*.3,.66,0)}
const bntPic=k=>mobPortrait(BNT[k][1],true,k,R=>bntDress(k,R))||iconURL(BNT[k][3],64);
/* 今天的三張：代號不重複，星級看獵人等級 */
function bntList(d=bntDay()){const K=Object.keys(BNT),L=[];for(let i=0;i<3;i++){const k=K.splice(hash(d*7+i,931,seed&1023)*K.length|0,1)[0],top=Math.min(3,1+(bntLv()+1>>1));L.push([k,i===2?top:Math.max(1,top-(i?1:0)-(hash(d,932,i)<.4?1:0))])}return L}
const bntDone=i=>!!(ST.bntD&&ST.bntD[0]===bntDay()&&ST.bntD[1]>>i&1);
/* 找一塊平坦的陸地 */
function bntSpot(){for(let t=0;t<60;t++){const a=Math.random()*6.283,r=110+Math.random()*80+t,x=Math.floor(P.p.x+Math.cos(a)*r),z=Math.floor(P.p.z+Math.sin(a)*r);if(inNether(x)||inVoid(x)||inMagic(x))continue;const h=column(x,z).h;if(h<=SEA+1||h>66)continue;let ok=true;for(const[u,v]of[[6,0],[-6,0],[0,6],[0,-6]]){const q=column(x+u,z+v).h;if(Math.abs(q-h)>3||q<=SEA)ok=false}if(ok)return[x,z]}return null}
function bntTake(i){if(ST.bnt||bntDone(i)||!survival())return false;if(diff===0){toast('和平難度沒有通緝犯');return false}if(!bntOver()){toast('回到主世界才能接懸賞');return false}const s=bntSpot();if(!s){toast('這附近沒有通緝犯的蹤跡，換個地方再試');return false}const[k,lv]=bntList()[i];ST.bnt=[k,s[0],s[1],lv,i,bntDay()];dirtySave=true;snd('pop');toast('接下懸賞：'+BNT[k][0]+'。跟著方向走，看到紅煙就快到了',true);return true}
function bntDrop(){ST.bnt=0;bntClean();dirtySave=true}
function bntClean(){for(const m of[...mobs])if(m.bnt)removeMob(m);if(bntM)$('#bossbar').hidden=true;bntM=null;bntMk=[]}
function bntAdd(type,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,x=Math.floor(bntM.p.x+Math.cos(a)*3),z=Math.floor(bntM.p.z+Math.sin(a)*3);for(let y=Math.floor(bntM.p.y)+3;y>bntM.p.y-4;y--)if(SOLID[getBlock(x,y-1,z)]&&!SOLID[getBlock(x,y,z)]&&!SOLID[getBlock(x,y+1,z)]){const m=spawnMob(type,x+.5,y+.02,z+.5);m.post='bnt';m.bnt=2;m.angry=1;glowBurst(x+.5,y+1,z+.5,0xff5040,8,1);break}}}
function bntSpawn(){const[k,x,z,lv]=ST.bnt,B=BNT[k],y=groundAt(x,z)+1,m=spawnMob(B[1],x+.5,y+.02,z+.5),mu=[1,1.6,2.4][lv-1];if(!m)return null;m.D={...m.D,...B[5],name:B[0],hp:Math.round(B[2]*mu),dmg:Math.round(m.D.dmg*[1,1.25,1.5][lv-1])+1,drops:[],ranged:k==='bak'||k==='moya'?m.D.ranged:0};m.hp=m.D.hp;m.R.root.scale.setScalar(m.D.scale||1);m.post='bnt';m.bnt=1;m.angry=1;m.bk=k;m.lv=lv;m.cast=2.5;m.home=[x+.5,y,z+.5];
  const s=wpLabel(B[0]+' '+'★'.repeat(lv),'#ff9a7a');s.material.depthTest=true;const sc=m.D.scale||1;s.scale.set(2.1/sc,.38/sc,1);s.position.y=(m.D.h+.45)/sc;bntDress(k,m.R);s.renderOrder=5;m.R.root.add(s);m.elS=s;bntM=m;bntMk=[];if(lv>1&&k!=='sera')bntAdd({gulu:'cspider',nox:'zombie',moya:'zombie'}[k]||B[1],lv-1);snd('boom');camShake=Math.max(camShake,.3);toast(B[0]+'現身了！',true);return m}
/* 地上冒光的圈，時間到就炸開；stay 是留在地上繼續傷人的秒數 */
function bntMark(x,z,r,t,col,dmg,why,stay=0){bntMk.push({x,z,y:bntM.p.y,r,t,g:0,col,dmg,why,stay,hit:0})}
function bntTickMarks(dt){for(let i=bntMk.length-1;i>=0;i--){const c=bntMk[i],near=Math.hypot(P.p.x-c.x,P.p.z-c.z)<c.r+.2&&Math.abs(P.p.y-c.y)<2.5;c.t-=dt;c.g-=dt;if(c.g<=0){c.g=.13;const n=c.boom?4:9;for(let k=0;k<n;k++){const a=k/n*6.283+c.t,q=c.boom?Math.sqrt(Math.random())*c.r:c.r;glowBurst(c.x+Math.cos(a)*q,c.y+.14,c.z+Math.sin(a)*q,c.col,1,.35)}}
    if(!c.boom){if(c.t>0)continue;c.boom=1;c.t=c.stay;if(!c.stay){snd('boom');camShake=Math.max(camShake,.2);for(let k=0;k<3;k++)burst(c.x-.5,c.y+k*.4,c.z-.5,DIRT,7,2)}if(near&&P.p.y<c.y+1.1){damage(armorHit(c.dmg),c.why);if(!c.stay)P.v.y=7;else poisonP(4);c.hit=1}}
    else if(c.stay){c.hit-=dt;if(near&&c.hit<=0){c.hit=1;damage(armorHit(2),c.why);poisonP(3)}}if(c.t<=0)bntMk.splice(i,1)}}
const bntDmg=m=>Math.round(6*[1,1.2,1.45][m.lv-1]);
const BNTA={
  bak(m,h){const o=new THREE.Vector3(m.p.x,m.p.y+1.7,m.p.z),d=new THREE.Vector3(P.p.x,P.p.y+1.1,P.p.z).sub(o);d.y+=d.length()*.06;const n=h?3:2;d.normalize();const s=new THREE.Vector3(-d.z,0,d.x);for(let i=-n;i<=n;i++)shootArrow(o,d.clone().addScaledVector(s,i*.13),22,m);m.swing=.4;if(h&&!m.call){m.call=1;bntAdd('bandit',2);toast('巴克叫來了手下')}return h?3:3.8},
  sera(m,h){for(let i=0;i<(h?4:2);i++)bntMark(P.p.x+(i?(Math.random()-.5)*8:0),P.p.z+(i?(Math.random()-.5)*8:0),1.7,.9+i*.15,0x90e040,3,'踩到毒液倒下了',h?6:4);return h?3.4:4.2},
  igor(m,h){const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,l=Math.hypot(dx,dz)||1,n=Math.min(6,Math.ceil(l/2.4)+1);for(let i=1;i<=n;i++)bntMark(m.p.x+dx/l*i*2.4,m.p.z+dz/l*i*2.4,1.5,.75+i*.05,0xff5030,bntDmg(m),'被赤蹄伊格撞飛了');m.dash=[dx/l,dz/l,.75,(n*2.4+1)/15];return h?2.8:4},
  gulu(m,h){const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,l=Math.hypot(dx,dz);if(l<6)bntMark(m.p.x,m.p.z,h?5:4,1,0xc8f0ff,bntDmg(m)+1,'被霜爪古魯震飛了');else for(let i=0;i<(h?5:3);i++)throwSnow(m,dx+(i?(Math.random()-.5)*5:0),P.p.y-m.p.y,dz+(i?(Math.random()-.5)*5:0),l);m.swing=.4;return h?2.6:3.4},
  nox(m,h){const s=Math.sin(P.yaw),k=Math.cos(P.yaw);for(const r of[2.4,1.6]){const x=P.p.x+s*r,z=P.p.z+k*r,X=Math.floor(x),Z=Math.floor(z),y=Math.floor(P.p.y+.1);if(SOLID[getBlock(X,y,Z)]||SOLID[getBlock(X,y+1,Z)])continue;glowBurst(m.p.x,m.p.y+1.4,m.p.z,0x8040ff,16,1.4);m.p.set(x,y+.05,z);m.v.set(0,0,0);m.atkT=.8;glowBurst(x,y+1.4,z,0x8040ff,16,1.4);snd('portal');break}if(h)bntMark(P.p.x,P.p.z,2.2,1.1,0x9050ff,bntDmg(m),'被夜影吞沒了');return h?3:4.4},
  moya(m,h){const dx=P.p.x-m.p.x,dz=P.p.z-m.p.z,l=Math.hypot(dx,dz)||1,n=h?2:1;for(let i=-n;i<=n;i++)throwPotion(m,dx-dz/l*i*2.6,P.p.y-m.p.y,dz+dx/l*i*2.6,l);m.swing=.3;if(h&&!m.call){m.call=1;m.hp=Math.min(m.D.hp,m.hp+m.D.hp*.15);glowBurst(m.p.x,m.p.y+1.5,m.p.z,0x60e080,20,1.4);toast('莫婭喝下了藥水')}return h?3:3.8},
  gron(m,h){bntMark(P.p.x,P.p.z,h?2.8:2.2,.9,0xff8030,bntDmg(m)+1,'被鐵面葛倫的重擊打中了');m.open=3.4;m.swing=.4;toast('葛倫露出破綻了，快打！');return h?5:6},
  anku(m,h){for(let i=0;i<(h?5:3);i++)bntMark(P.p.x+(i?(Math.random()-.5)*(6+i):0),P.p.z+(i?(Math.random()-.5)*(6+i):0),1.9,.9+i*.22,0xffc050,bntDmg(m),'被炸開的沙子掀翻了');return h?3:4}};
/* 正面有鐵面擋著，傷害只剩四分之一；重擊之後的三秒是破綻 */
const bntGuard=(m,f)=>{if(m.bk!=='gron'||m.open>0||!f)return false;const dx=f.x-m.p.x,dz=f.z-m.p.z,l=Math.hypot(dx,dz)||1;return(dx*Math.sin(m.yaw)+dz*Math.cos(m.yaw))/l>.25};
function bntWin(m){const[k,,,lv,i,day]=ST.bnt,p=m.p,K=ST.bntK||(ST.bntK={}),first=!K[k],r0=bntLv();K[k]=(K[k]||0)+1;ST.bntN=(ST.bntN||0)+1;if(day===bntDay()){if(!ST.bntD||ST.bntD[0]!==day)ST.bntD=[day,0];ST.bntD[1]|=1<<i}
  const n=BNTG[lv-1]+(first?5:0);spawnItem(EMERALD,n,p.x,p.y+.6,p.z);if(lv>1)spawnItem(DIAMOND,lv,p.x,p.y+.6,p.z);if(first)spawnItem(TKEY,1,p.x,p.y+.6,p.z);if(lv>2)spawnItem(Math.random()<.5?TCORE:BPRINT,1,p.x,p.y+.6,p.z);spawnXP(p.x,p.y+.5,p.z,20*lv);addRep(5*lv);ST.bnt=0;bntM=null;bntMk=[];$('#bossbar').hidden=true;for(const q of[...mobs])if(q.bnt===2){burst(q.p.x-.5,q.p.y+1,q.p.z-.5,WOOL,8,1);removeMob(q)}
  dirtySave=true;snd('levelup');glowBurst(p.x,p.y+1,p.z,0xffd860,40,3);toast('抓到'+BNT[k][0]+'了！賞金 '+n+' 顆綠寶石',true);achieve('bnt1');if(Object.keys(K).length>=Object.keys(BNT).length)achieve('bntall');const r=bntLv();if(r>r0){toast('你現在是「'+BNTRN[r]+'」'+(r===2?'，打菁英和通緝犯更痛了':''),true);if(r>=4)achieve('bnt30')}}
function tickBounty(dt){const b=ST.bnt;if(!b){if(bntM)bntClean();return}if(!ready||!bntOver()||!survival()||diff===0){if(bntM)bntClean();return}const m=bntM,d=Math.hypot(b[1]+.5-P.p.x,b[2]+.5-P.p.z);
  if(!m){if((bntSm-=dt)<=0){bntSm=.28;if(d<95&&loadedAt(b[1],b[2])){const y=groundAt(b[1],b[2])+1;for(let i=0;i<4;i++)glowBurst(b[1]+.5+(Math.random()-.5),y+Math.random()*16,b[2]+.5+(Math.random()-.5),0xff4030,1,.5)}}
    if(d<24&&!dead&&loadedAt(b[1],b[2])&&(bntT-=dt)<=0){bntT=1;for(const q of[...mobs])if(q.bnt)removeMob(q);bntSpawn()}return}
  if(m.dead||!mobs.includes(m)){if(m.hp<=0)bntWin(m);else{bntM=null;bntMk=[];$('#bossbar').hidden=true;bntT=2}return}
  const D=m.p.distanceTo(P.p);if(dead||D>60){bntClean();bntT=3;return}const f=Math.max(0,m.hp/m.D.hp),half=f<.5,bar=$('#bossbar');bar.hidden=ui!==null||D>34;m.elS.visible=D>11;$('#bossname').textContent=m.D.name+'　'+'★'.repeat(m.lv)+(m.bk==='gron'&&m.open>0?'・破綻':'');$('#bossfill').style.width=f*100+'%';bntTickMarks(dt);
  if(half&&!m.rage){m.rage=1;mobSound(m,1);toast(m.D.name+'發狂了！')}if(m.open>0){m.open-=dt;m.v.x*=1-Math.min(1,dt*9);m.v.z*=1-Math.min(1,dt*9);if(Math.random()<dt*8)glowBurst(m.p.x,m.p.y+m.D.h+.2,m.p.z,0xffe060,1,.5)}
  if(m.dash){m.dash[2]-=dt;if(m.dash[2]>0){m.v.x=m.v.z=0;m.yaw=Math.atan2(m.dash[0],m.dash[1])}else if((m.dash[3]-=dt)>0){const q=dt*15;collideMove(m.p,m.D.w/2,1,0,m.dash[0]*q,null);collideMove(m.p,m.D.w/2,1,2,m.dash[1]*q,null)}else m.dash=null}
  if(!fxOn('invis')&&D<22&&!m.dash&&(m.cast-=dt)<=0&&(canSee(m)||D<8))m.cast=BNTA[m.bk](m,half)}
{const h=hurtMob;hurtMob=function(mb,n,from,...r){if(mb&&from&&!mb.dead){if((mb.bnt===1||mb.elite)&&from===P.p&&bntLv()>=2)n*=1.15;if(mb.bnt===1&&bntGuard(mb,from)){n*=.25;glowBurst(mb.p.x+Math.sin(mb.yaw)*.6,mb.p.y+1.6,mb.p.z+Math.cos(mb.yaw)*.6,0xffe0a0,5,.8);if(!mb.gTold){mb.gTold=1;toast('鐵面擋住了！繞到背後，或等牠重擊完')}}}return h(mb,n,from,...r)};
  const t=tickFurn;tickFurn=function(dt){t(dt);tickBounty(dt)};const c=clearTrial;clearTrial=function(){c();bntM=null;bntMk=[]};
  const mm=mapMarker;mapMarker=function(){mm();const b=ST.bnt;if(!b||!bntOver())return;let dx=(b[1]-P.p.x)*2,dz=(b[2]-P.p.z)*2;const l=Math.hypot(dx,dz);if(l>54){dx*=54/l;dz*=54/l}mctx.save();mctx.translate(64+dx,64+dz);mctx.beginPath();mctx.arc(0,0,4.6,0,7);mctx.fillStyle='#ff4030';mctx.strokeStyle='#3a0c06';mctx.lineWidth=1.6;mctx.fill();mctx.stroke();mctx.restore()};
  const w=wmMarks;wmMarks=function(){const L=w(),b=ST.bnt;if(b&&!inNether(wm.x)&&!inVoid(wm.x)&&!inMagic(wm.x))L.push([BOUNTY,BNT[b[0]][0],b[1]+.5,b[2]+.5]);return L};
  const tc=tickCompass;tickCompass=function(){const s=inv[slot],b=ST.bnt;if(!s||s.id!==BOUNTY||raceCompass())return tc();const el=$('#compass');if(ui!==null){el.hidden=true;return}el.hidden=false;if(!b){el.innerHTML='<i>✦</i> 按使用鍵看通緝令';return}if(!bntOver()){el.innerHTML='<i>✦</i> '+BNT[b[0]][0]+'在主世界';return}const dx=b[1]+.5-P.p.x,dz=b[2]+.5-P.p.z;el.innerHTML=`<i style="transform:rotate(${((Math.atan2(dx,-dz)+P.yaw)*180/Math.PI-90).toFixed(0)}deg)">➤</i> ${BNT[b[0]][0]} ${Math.round(Math.hypot(dx,dz))} 格`}}
function renderBnt(){const b=ST.bnt,K=ST.bntK||{},r=bntLv(),n=ST.bntN||0;
  const card=(k,lv,state,btn)=>`<div class="bposter${state==='on'?' on':state==='done'?' done':''}"><h3>通緝</h3><img src="${bntPic(k)}" alt=""><b>${BNT[k][0]}</b><span class="bst" aria-label="${lv} 星">${'★'.repeat(lv)}<i>${'★'.repeat(3-lv)}</i></span><small>${BNT[k][4]}</small><em><img src="${iconURL(EMERALD,32)}" alt="綠寶石">${BNTG[lv-1]+(K[k]?0:5)}${lv>1?`<img src="${iconURL(DIAMOND,32)}" alt="鑽石">${lv}`:''}</em>${btn}</div>`;
  let h=`<div class="bntrank"><b>${BNTRN[r]}</b><small>抓到 ${n} 個${r<4?'，再 '+(BNTR[r+1]-n)+' 個升為'+BNTRN[r+1]:''}${r>=2?'・對菁英和通緝犯傷害 +15%':''}</small></div><div class="bntg">`;
  if(b)h+=card(b[0],b[3],'on',`<button type="button" class="bye" data-bx="1">放棄</button>`);
  bntList().forEach(([k,lv],i)=>{if(b&&b[4]===i&&b[5]===bntDay())return;const d=bntDone(i);h+=card(k,lv,d?'done':'',d?'<strong>已結案</strong>':`<button type="button" data-bi="${i}"${b?' disabled':''}>接下</button>`)});$('#bntlist').innerHTML=h+'</div>'}
{const box=document.createElement('div');box.id='bntbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>懸賞冊</h2><button id="bntclose" type="button" aria-label="關閉">✕</button></div><div id="bntlist"></div></div>';$('#letterbox').after(box);$('#bntclose').addEventListener('click',()=>setUI(null,true));
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}const b=e.target.closest('button');if(!b||b.disabled||b.id)return;if(b.dataset.bi){if(bntTake(+b.dataset.bi))setUI(null,true)}else if(b.dataset.bx){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='確定放棄？';return}bntDrop();renderBnt()}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='bnt')renderBnt();return su(u,...r)}})}
