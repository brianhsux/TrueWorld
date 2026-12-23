'use strict';
/* 鋼琴：十個白鍵、七個黑鍵（C4 到 E5）。三種玩法：自由彈、聽一次、跟著落下的音符彈；也能錄自己的曲子。
   曲子一律先轉成時間表 [[毫秒,琴鍵],…]，內建曲和錄的曲用同一套播放與計分。成績和錄音記在 ST.pno={b:{曲子:最好成績},rec:[…],v:音色,d:上次打賞那天} */
const PWK=[0,2,4,5,7,9,11,12,14,16],PBK=[[1,0],[3,1],[6,3],[8,4],[10,5],[13,7],[15,8]],PKEYS='KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK KeyO KeyL KeyP Semicolon'.split(' ');
/* 都是公版曲。寫法：音名（可加 #、高八度加 '）接長度，4 是一拍 */
const PSONG={twinkle:['小星星',"C4 C4 G4 G4 A4 A4 G8 F4 F4 E4 E4 D4 D4 C8 G4 G4 F4 F4 E4 E4 D8 G4 G4 F4 F4 E4 E4 D8 C4 C4 G4 G4 A4 A4 G8 F4 F4 E4 E4 D4 D4 C8"],
  sheep:['瑪莉的小羊',"E4 D4 C4 D4 E4 E4 E8 D4 D4 D8 E4 G4 G8 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C16"],
  tiger:['兩隻老虎',"F4 G4 A4 F4 F4 G4 A4 F4 A4 A#4 C'8 A4 A#4 C'8 C'2 D'2 C'2 A#2 A4 F4 C'2 D'2 C'2 A#2 A4 F4 F4 C4 F8 F4 C4 F8"],
  bridge:['倫敦鐵橋',"G6 A2 G4 F4 E4 F4 G8 D4 E4 F8 E4 F4 G8 G6 A2 G4 F4 E4 F4 G8 D8 G8 E4 C12"],
  joy:['快樂頌',"E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E6 D2 D8 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D6 C2 C8"],
  bday:['生日快樂',"C3 C1 D4 C4 F4 E8 C3 C1 D4 C4 G4 F8 C3 C1 C'4 A4 F4 E4 D8 A#3 A#1 A4 F4 G4 F8"],
  bells:['聖誕鈴聲',"E4 E4 E8 E4 E4 E8 E4 G4 C6 D2 E8 F4 F4 F6 F2 F4 E4 E4 E2 E2 E4 D4 D4 E4 D8 G8 E4 E4 E8 E4 E4 E8 E4 G4 C6 D2 E8 F4 F4 F6 F2 F4 E4 E4 E2 E2 G4 G4 F4 D4 C8"],
  saints:['聖者進行曲',"C4 E4 F4 G16 C4 E4 F4 G16 C4 E4 F4 G8 E8 C8 E8 D16 E4 E4 D4 C12 C4 E8 G4 G4 G4 F12 E4 F4 G8 E8 C8 D8 C16"],
  korob:['貨郎',"B4 F#2 G2 A4 G2 F#2 E4 E2 G2 B4 A2 G2 F#6 G2 A4 B4 G4 E4 E8 A6 C'2 E'4 D'2 C'2 B6 G2 B4 A2 G2 F#4 F#2 G2 A4 B4 G4 E4 E8"]};
const PNOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11},PNOVO=['鋼琴','木琴','風琴','音樂盒'],PNOSP=[['慢',150],['正常',105],['快',80]],PNOFALL=1700,PNOMAX=5;
let pno={k:'twinkle',sp:1,m:'',t0:0,i:0,L:[],J:[],combo:0,best:0,s:0,h:[0,0,0],rec:null,msg:'',mt:0,res:null,last:0,del:-1},pnoRaf=0;
const pnoSt=()=>ST.pno&&typeof ST.pno==='object'?ST.pno:(ST.pno={b:{},rec:[],v:0,d:0});
const pnoName=k=>k[0]==='@'?'我的曲子 '+(+k.slice(1)+1):PSONG[k][0];
function pnoLine(k,sp=pno.sp){if(k[0]==='@')return(pnoSt().rec[+k.slice(1)]||[]).map(a=>[a[0],a[1]]);let t=0;return PSONG[k][1].split(' ').map(q=>{const m=/^([A-G])(#?)('?)(\d+)$/.exec(q),r=[t,PNOTE[m[1]]+(m[2]?1:0)+(m[3]?12:0)];t+=m[4]*PNOSP[sp][1];return r})}
function pnoTone(n){const f=261.63*Math.pow(2,n/12);if(ac)try{const v=pnoSt().v|0;if(v===1){tone(f*2,f*2,.35,'sine',.17);tone(f*8,f*8,.06,'sine',.05)}else if(v===2){tone(f,f,.9,'square',.035);tone(f*2,f*2,.9,'sine',.06);tone(f/2,f/2,.9,'sine',.05)}else if(v===3){tone(f*2,f*2,1.5,'sine',.11);tone(f*6,f*6,.3,'sine',.018)}else{tone(f,f,1,'triangle',.13);tone(f*2,f*2,.45,'sine',.045);tone(f*3,f*3,.2,'sine',.015)}}catch(e){}}
function pnoLit(n,c='on'){const k=$('#pianokeys [data-n="'+n+'"]');if(k){k.classList.add(c);setTimeout(()=>k.classList.remove(c),150)}}
/* 玩家按下一個鍵 */
function pianoNote(n){if(!(n>=0&&n<=16))return;buzz(6);const now=performance.now();
  if(pno.m==='rec'){const R=pno.rec;if(!R.length)pno.t0=now;if(R.length<400&&now-pno.t0<120000)R.push([Math.round(now-pno.t0),n]);pnoTone(n);pnoLit(n);pnoHud();return}
  if(pno.m!=='play'){pnoTone(n);pnoLit(n);return}
  // 手機的鍵很窄，按到隔壁也算
  const t=now-pno.t0,near=document.body.classList.contains('touch')?2:0;let b=-1,bd=211;for(let i=0;i<pno.L.length;i++){if(pno.J[i])continue;const d=Math.abs(pno.L[i][0]-t);if(pno.L[i][0]-t>210)break;if(d<bd&&Math.abs(pno.L[i][1]-n)<=near){bd=d;b=i}}
  if(b<0){pnoTone(n);pnoLit(n,'bad');if(t>-400)pno.combo=0;pnoHud();return}
  const p=bd<=95;pno.J[b]=p?1:2;pno.h[p?0:1]++;pno.combo++;pno.best=Math.max(pno.best,pno.combo);pno.s+=p?1:.6;pno.msg=p?'完美':'不錯';pno.mt=now;pnoTone(pno.L[b][1]);pnoLit(pno.L[b][1]);pnoHud()}
function pnoStart(m){stopSong();const L=pnoLine(pno.k);if(m!=='rec'&&!L.length)return;Object.assign(pno,{m,L,J:L.map(()=>0),i:0,combo:0,best:0,s:0,h:[0,0,0],msg:'',res:null,rec:m==='rec'?[]:null,t0:performance.now()+(m==='play'?PNOFALL+500:250),last:performance.now(),del:-1});renderPiano();pnoLoop()}
/* 停下來；回傳剛才是不是正在演奏 */
function stopSong(){const was=!!pno.m;cancelAnimationFrame(pnoRaf);if(pno.m==='rec'&&pno.rec.length>=3){const S=pnoSt();if(S.rec.length<PNOMAX){S.rec.push(pno.rec);pno.k='@'+(S.rec.length-1);dirtySave=true;achieve('pnorec')}}pno.m='';pno.rec=null;if(was)renderPiano();return was}
function pnoEnd(){const P0=pno,S=pnoSt();if(P0.m==='listen'){pno.m='';achieve('piano');renderPiano();return}
  const pct=Math.round(P0.s/P0.L.length*100),st=pct>=90?3:pct>=70?2:pct>=45?1:0;pno.m='';const key=P0.k+(P0.k[0]==='@'?'':P0.sp),was=S.b[key]|0;if(P0.k[0]!=='@'&&pct>was)S.b[key]=pct;
  pno.res={pct,st,h:P0.h,combo:P0.best,rec:pct>was&&P0.k[0]!=='@',tip:''};if(st)achieve('piano');if(st===3&&P0.k[0]!=='@')achieve('pno3');dirtySave=true;
  const V=mobs.filter(m=>m.type==='villager'&&!m.dead&&m.p.distanceTo(P.p)<20),day=(ST.days||0)+1;if(st>=2&&P0.k[0]!=='@'&&V.length&&S.d!==day&&survival()){S.d=day;const l=addItem(EMERALD,st+1);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);pno.res.tip='村民聽得很開心，打賞綠寶石 ×'+(st+1);for(const m of V.slice(0,6))glowBurst(m.p.x,m.p.y+2.2,m.p.z,0xff7aa8,5,.5);refreshHUD()}
  snd(st>=2?'level':'pop');renderPiano()}
function pnoLoop(){if(ui!=='piano'||!pno.m){if(pno.m)stopSong();return}pnoRaf=requestAnimationFrame(pnoLoop);const now=performance.now();if(now-pno.last>500)pno.t0+=now-pno.last;pno.last=now;const t=now-pno.t0; // 切出去又回來：從停下的地方接著走
  if(pno.m==='listen'){while(pno.i<pno.L.length&&pno.L[pno.i][0]<=t){const n=pno.L[pno.i++][1];pnoTone(n);pnoLit(n)}}
  else if(pno.m==='play'){let c=0;for(let i=0;i<pno.L.length;i++){if(pno.L[i][0]-t>-210)break;if(!pno.J[i]){pno.J[i]=3;pno.h[2]++;pno.combo=0;pno.msg='漏掉了';pno.mt=now;c=1}}if(c)pnoHud()}
  else if(pno.rec.length&&t>120000){stopSong();return}
  if(pno.m!=='rec'&&t>pno.L[pno.L.length-1][0]+900){pnoEnd();return}pnoDraw(t,now)}
const pnoX=n=>{const b=PBK.find(q=>q[0]===n);return b?[(b[1]+1)/10-.036,.072,1]:[PWK.indexOf(n)/10+.012,.076,0]};
function pnoDraw(t,now){const c=$('#pnocv'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h)return;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  g.fillStyle='rgba(255,235,190,.07)';for(let i=1;i<10;i++)g.fillRect(i*w/10-.5,0,1,h);if(pno.m==='rec')return;const Y=h-14,TH=clamp(h/9,8,18);g.fillStyle='rgba(255,212,90,.85)';g.fillRect(0,Y+4,w,3);
  for(let i=pno.L.length-1;i>=0;i--){const[a,n]=pno.L[i],y=Y-(a-t)/PNOFALL*Y;if(y<-20||pno.J[i]===1||pno.J[i]===2||(pno.m==='listen'&&a<=t)||y>h+20)continue;const[x,ww,bk]=pnoX(n);g.globalAlpha=pno.J[i]===3?.3:1;g.fillStyle=pno.J[i]===3?'#8a7a70':`hsl(${n*21},${bk?70:85}%,${bk?46:62}%)`;g.beginPath();const X=x*w,W=ww*w;if(g.roundRect)g.roundRect(X,y-TH/2,W,TH,TH/3);else g.rect(X,y-TH/2,W,TH);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(X+4,y-TH/3,W-8,TH/6);g.globalAlpha=1}
  if(pno.m==='play'){const f=1-(now-pno.mt)/600;if(f>0&&pno.msg){g.globalAlpha=f;g.fillStyle=pno.msg==='完美'?'#ffe07a':pno.msg==='不錯'?'#a8f0a0':'#ff9a86';g.font='700 '+Math.min(26,h/4|0)+'px sans-serif';g.textAlign='center';g.fillText(pno.msg,w/2,h*.42);g.globalAlpha=1}
    if(t<0){g.fillStyle='#fff3d6';g.font='700 '+Math.min(40,h/2.4|0)+'px sans-serif';g.textAlign='center';const q=Math.ceil(-t/600);if(q<=3)g.fillText(q,w/2,h*.55)}}}
function pnoHud(){const e=$('#pnohud');if(!e)return;e.textContent=pno.m==='rec'?(pno.rec.length?'錄音中，'+pno.rec.length+' 個音':'錄音中，按琴鍵開始'):pno.m==='play'?(pno.combo>1?'連續 '+pno.combo:pnoName(pno.k)):pno.m==='listen'?'正在播放：'+pnoName(pno.k):''}
function renderPiano(){const B=$('#pianobox .board');if(!B)return;const S=pnoSt(),on=!!pno.m;B.classList.toggle('play',on);if(pno.k[0]==='@'&&!S.rec[+pno.k.slice(1)])pno.k='twinkle';pnoHud();$('#pnostop').hidden=!on;$('#pnostop').textContent=pno.m==='rec'?'錄好了':'停止';
  const star=p=>[45,70,90].map(q=>`<i class="${p>=q?'y':''}"></i>`).join(''),bk=k=>Math.max(0,...[0,1,2].map(s=>S.b[k+s]|0));
  const L=[...Object.keys(PSONG),...S.rec.map((_,i)=>'@'+i)],sx=$('#pianosongs').scrollLeft;$('#pianosongs').innerHTML=L.map(k=>`<button type="button" data-s="${k}" aria-pressed="${k===pno.k}"><b>${pnoName(k)}</b><span class="pst" aria-label="${k[0]==='@'?PNOVO[0]&&'自己錄的':'最好成績 '+bk(k)+'%'}">${k[0]==='@'?'自己錄的':star(bk(k))}</span></button>`).join('');$('#pianosongs').scrollLeft=sx;
  const mine=pno.k[0]==='@';$('#pnoctl').innerHTML=`<button type="button" class="go" data-a="play">跟著彈</button><button type="button" data-a="listen">聽一次</button><button type="button" data-a="rec">錄音</button>`+(mine?`<button type="button" data-a="del">${pno.del>=0?'確定刪除？':'刪除'}</button>`:`<button type="button" data-a="sp">速度：${PNOSP[pno.sp][0]}</button>`)+`<button type="button" data-a="vo">音色：${PNOVO[S.v|0]}</button>`;
  const r=pno.res;$('#pnores').hidden=on;$('#pnores').innerHTML=r?`<span class="pst big">${star(r.pct)}</span><b>${r.pct}%${r.rec?'・新紀錄':''}</b><small>完美 ${r.h[0]}・不錯 ${r.h[1]}・漏掉 ${r.h[2]}・最長連續 ${r.combo}</small>${r.tip?`<small class="tip">${r.tip}</small>`:''}`:`<b>${pnoName(pno.k)}</b><small>${mine?'':'最好成績 '+(S.b[pno.k+pno.sp]|0)+'%（'+PNOSP[pno.sp][0]+'）。'}直接按琴鍵就能自由彈。村民在旁邊時彈得好，每天會有一次打賞。</small>`;
  const g=$('#pnocv').getContext('2d');if(!on)g.clearRect(0,0,9999,9999)}
{const box=document.createElement('div');box.id='pianobox';box.className='ov';box.hidden=true;
  box.innerHTML='<div class="board"><div class="ckhead"><h2>鋼琴</h2><span id="pnohud" aria-live="off"></span><button id="pnostop" class="btn2" type="button" hidden>停止</button><button id="pianoclose" type="button" aria-label="關閉">✕</button></div><div id="pianosongs"></div><div id="pnoctl" class="mtb"></div><div id="pnostage"><canvas id="pnocv"></canvas><div id="pnores" aria-live="polite"></div></div><div id="pianokeys">'
    +PWK.map(n=>`<i data-n="${n}"></i>`).join('')+PBK.map(([n,i])=>`<i class="bk" data-n="${n}" style="left:${(i+1)*10}%"></i>`).join('')+'</div></div>';
  $('#letterbox').after(box);for(const k of box.querySelectorAll('[data-n]'))k.dataset.k=PKEYS[+k.dataset.n].replace('Key','').replace('Semicolon',';');
  $('#pianoclose').addEventListener('click',()=>{stopSong();setUI(null,true)});$('#pnostop').addEventListener('click',()=>stopSong());
  box.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-n]');if(k){e.preventDefault();pianoNote(+k.dataset.n)}});
  box.addEventListener('click',e=>{if(e.target===box){if(!stopSong())setUI(null);return}const s=e.target.closest('[data-s]'),a=e.target.closest('[data-a]');if(s){pno.k=s.dataset.s;pno.res=null;pno.del=-1;snd('pop');renderPiano();return}if(!a)return;const S=pnoSt(),q=a.dataset.a;
    if(q==='play'||q==='listen')pnoStart(q);else if(q==='rec'){if(S.rec.length>=PNOMAX)toast('最多留 '+PNOMAX+' 首，先刪掉一首');else pnoStart('rec')}
    else if(q==='sp'){pno.sp=(pno.sp+1)%3;pno.res=null;renderPiano()}else if(q==='vo'){S.v=((S.v|0)+1)%4;dirtySave=true;pnoTone(7);renderPiano()}
    else if(q==='del'){const i=+pno.k.slice(1);if(pno.del!==i){pno.del=i;renderPiano()}else{S.rec.splice(i,1);pno.k='twinkle';pno.del=-1;pno.res=null;dirtySave=true;renderPiano()}}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='piano'){pno.res=null;pno.del=-1;renderPiano()}return su(u,...r)}})}
