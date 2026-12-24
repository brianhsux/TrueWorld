'use strict';
/* 棋桌：黑白棋與四子棋。盤面是一維陣列，0 空、1 先手（玩家）、2 後手；對手用 alpha-beta 找步，難度就是往後看幾步 */
let bgm=null,bgmTk=0;const BGMLV=['新手','老手','高手'],BGMD8=[-9,-8,-7,-1,1,7,8,9];
/* ---- 黑白棋 ---- */
const BGMW=[100,-25,12,6,6,12,-25,100,-25,-45,-4,-4,-4,-4,-45,-25,12,-4,4,2,2,4,-4,12,6,-4,2,1,1,2,-4,6,6,-4,2,1,1,2,-4,6,12,-4,4,2,2,4,-4,12,-25,-45,-4,-4,-4,-4,-45,-25,100,-25,12,6,6,12,-25,100];
function bgmFlip(b,p,w){if(b[p])return[];const out=[],o=3-w;for(const d of BGMD8){let q=p,c=p&7,L=[];for(;;){const n=q+d,nc=n&7;if(n<0||n>63||Math.abs(nc-c)>1||b[n]===0)break;if(b[n]===o){L.push(n);q=n;c=nc;continue}if(L.length)out.push(...L);break}}return out}
const bgmRM=(b,w)=>{const r=[];for(let p=0;p<64;p++)if(!b[p]&&bgmFlip(b,p,w).length)r.push(p);return r};
const bgmRP=(b,p,w)=>{const n=b.slice();for(const q of bgmFlip(b,p,w))n[q]=w;n[p]=w;return n};
const bgmCnt=(b,w)=>b.reduce((a,v)=>a+(v===w?1:0),0);
function bgmRE(b,w,mv,ov){if(!mv.length&&!ov.length)return(bgmCnt(b,w)-bgmCnt(b,3-w))*1000;let s=(mv.length-ov.length)*6,n=0;for(let p=0;p<64;p++)if(b[p]){n++;s+=b[p]===w?BGMW[p]:-BGMW[p]}if(n>50)s+=(bgmCnt(b,w)-bgmCnt(b,3-w))*8;return s}
function bgmRS(b,w,d,al,be,pass){const mv=bgmRM(b,w);if(!mv.length){const ov=bgmRM(b,3-w);if(!ov.length||d<=0)return bgmRE(b,w,mv,ov);return-bgmRS(b,3-w,d-1,-be,-al)}if(d<=0)return bgmRE(b,w,mv,bgmRM(b,3-w));mv.sort((x,y)=>BGMW[y]-BGMW[x]);for(const p of mv){const v=-bgmRS(bgmRP(b,p,w),3-w,d-1,-be,-al);if(v>al)al=v;if(al>=be)break}return al}
/* ---- 四子棋：7 欄 6 列，位置 = 列*7+欄，第 0 列在最上面 ---- */
const BGML4=(()=>{const L=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[a,b]of[[0,1],[1,0],[1,1],[1,-1]]){const R=r+a*3,C=c+b*3;if(R<6&&C>=0&&C<7)L.push([0,1,2,3].map(k=>(r+a*k)*7+c+b*k))}return L})();
const bgmDrop=(b,c)=>{for(let r=5;r>=0;r--)if(!b[r*7+c])return r*7+c;return-1},bgmWin=(b,w)=>BGML4.find(l=>l.every(p=>b[p]===w))||null;
const bgmCM=b=>[3,2,4,1,5,0,6].filter(c=>!b[c]),bgmCP=(b,c,w)=>{const n=b.slice();n[bgmDrop(b,c)]=w;return n};
function bgmCE(b,w){let s=0;for(const l of BGML4){let a=0,o=0;for(const p of l){if(b[p]===w)a++;else if(b[p])o++}if(!o)s+=[0,1,6,28,0][a];else if(!a)s-=[0,1,6,28,0][o]}for(let r=0;r<6;r++)s+=b[r*7+3]===w?4:b[r*7+3]?-4:0;return s}
function bgmCS(b,w,d,al,be){if(bgmWin(b,3-w))return-10000-d;const mv=bgmCM(b);if(!mv.length)return 0;if(d<=0)return bgmCE(b,w);for(const c of mv){const v=-bgmCS(bgmCP(b,c,w),3-w,d-1,-be,-al);if(v>al)al=v;if(al>=be)break}return al}
/* 對手選一步。新手有一半機會隨便下，但看得到馬上能贏的 */
function bgmThink(g,b,w,lv){const rev=g==='r',mv=rev?bgmRM(b,w):bgmCM(b);if(!mv.length)return-1;if(lv===0&&Math.random()<.5){const q=!rev&&mv.find(c=>bgmWin(bgmCP(b,c,w),w));return q!=null&&q!==false?q:mv[Math.random()*mv.length|0]}
  const D=rev?[0,1,3][lv]:[1,3,5][lv];let best=-1e9,L=[];for(const m of mv){const n=rev?bgmRP(b,m,w):bgmCP(b,m,w),v=rev?-bgmRS(n,3-w,D,-1e9,1e9):-bgmCS(n,3-w,D,-1e9,1e9);if(v>best){best=v;L=[m]}else if(v===best)L.push(m)}return L[Math.random()*L.length|0]}
/* ---- 對局 ---- */
function bgmNew(g,lv,two){const b=Array(g==='r'?64:42).fill(0);if(g==='r'){b[27]=b[36]=2;b[28]=b[35]=1}bgm={g,lv,two:!!two,b,t:1,last:-1,over:0,win:null,nw:new Set(),msg:'',n:0};bgmTk++}
const bgmMoves=()=>!bgm||bgm.over||bgm.net&&bgm.t!==bgm.me||bgm.t===2&&!bgm.two?[]:bgm.g==='r'?bgmRM(bgm.b,bgm.t):bgmCM(bgm.b);
function bgmPlay(m){const G=bgm,w=G.t,o=G.b;if(G.g==='r'){if(!bgmFlip(o,m,w).length)return false;G.b=bgmRP(o,m,w);G.last=m}else{const p=bgmDrop(o,m);if(p<0)return false;G.b=bgmCP(o,m,w);G.last=p}
  G.nw=new Set(G.b.flatMap((v,i)=>v!==o[i]?[i]:[]));G.n++;G.msg='';G.t=3-w;snd('place');
  if(G.g==='c'){const l=bgmWin(G.b,w);if(l){G.win=l;bgmEnd(w)}else if(!bgmCM(G.b).length)bgmEnd(3)}
  else if(!bgmRM(G.b,G.t).length){if(!bgmRM(G.b,w).length){const a=bgmCnt(G.b,1),b=bgmCnt(G.b,2);bgmEnd(a>b?1:a<b?2:3)}else{G.msg=(G.two?['','黑','白'][G.t]+'方':G.t===1?'你':'對手')+'沒地方下，輪空一次';G.t=w}}
  renderBgm();bgmNext();return true}
function bgmNext(){const G=bgm,k=++bgmTk;if(!G||G.over||G.two||G.t!==2)return;setTimeout(()=>{if(k!==bgmTk||bgm!==G||G.over||G.t!==2)return;bgmPlay(bgmThink(G.g,G.b,2,G.lv))},520)}
function bgmEnd(w){const G=bgm;G.over=w;if(G.two)return;const S=ST.bgm||(ST.bgm={w:0,l:0,d:{},m:{}});if(w===1){S.w++;S.m[G.g+G.lv]=1;achieve('bgm');if(S.m.r2&&S.m.c2)achieve('bgm3');const day=ST.days||0;if(survival()&&S.d[G.lv]!==day+1){S.d[G.lv]=day+1;const n=G.lv+1,l=addItem(EMERALD,n);if(l>0)spawnItem(EMERALD,l,P.p.x,P.p.y+1,P.p.z);G.msg='對手送你綠寶石 ×'+n;refreshHUD()}snd('level')}else if(w===2)S.l++;dirtySave=true}
function bgmOpen(){if(!bgm)bgmNew('r',0);setUI('bgm');bgmNext()}
function renderBgm(){const G=bgm;if(!G)return;const bd=$('#bgmbd'),rev=G.g==='r',ok=new Set(bgmMoves()),n=G.b.length;bd.className=rev?'':'c4';bd.setAttribute('aria-label',rev?'黑白棋棋盤':'四子棋棋盤');
  bd.innerHTML=G.b.map((v,i)=>{const c=i%(rev?8:7),y=i/(rev?8:7)|0,can=ok.has(rev?i:c);return`<i role="button" data-p="${i}" ${can?'tabindex="0"':'aria-disabled="true"'} class="${v?'p'+v:''}${can?' ok':''}${i===G.last?' last':''}${G.nw.has(i)?' new':''}${G.win&&G.win.includes(i)?' win':''}" aria-label="${y+1} 列 ${c+1} 欄${v?'，'+(rev?['','黑','白']:['','紅','黃'])[v]:''}"></i>`}).join('');
  const nm=rev?['','黑','白']:['','紅','黃'],sc=rev?`${nm[1]} ${bgmCnt(G.b,1)}・${nm[2]} ${bgmCnt(G.b,2)}`:`第 ${G.n+(G.over?0:1)} 手`,S=ST.bgm||{w:0,l:0};
  const net=G.net,on=bgnOn(),head=net?bgnHead(G,nm):G.over?G.over===3?'平手':G.two?nm[G.over]+'方贏了':G.over===1?'你贏了！':'對手贏了':G.two?'輪到'+nm[G.t]+'方':G.t===1?'輪到你（'+nm[1]+'）':'對手在想…';
  const act=`<div class="mtb">${on?'<button type="button" id="bgnup">認輸</button>':bgnBtn()+(net?'':`<button type="button" class="${bgnI?'':'go'}" data-new="1">${G.over?'再來一局':'重新開始'}</button>`)}</div>`;
  $('#bgmside').innerHTML=`<div id="bgmst" aria-live="polite"><img src="${G.two||net?iconURL(BGTAB,40):mobPortrait('villager',1)}" alt=""><span><b>${head}</b><small>${bgnSub()||bgnEsc(G.msg)||sc+(G.two?'':'・贏 '+S.w+' 輸 '+S.l)}</small></span></div>${bgnI?act:''}<div class="mtb">${[['r','黑白棋'],['c','四子棋']].map(([k,t])=>`<button type="button" data-g="${k}" aria-pressed="${G.g===k}"${on?' disabled':''}>${t}</button>`).join('')}</div>${on?'':`<div class="mtb">${BGMLV.map((t,i)=>`<button type="button" data-l="${i}" aria-pressed="${!G.two&&G.lv===i}">${t}</button>`).join('')}<button type="button" data-l="2p" aria-pressed="${G.two&&!net}">兩個人</button></div>`}${bgnI?'':act}`;G.nw=new Set()}
{const box=document.createElement('div');box.id='bgmbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2>棋桌</h2><button id="bgmclose" type="button" aria-label="關閉">✕</button></div><div id="bgmbody"><div id="bgmbd" role="group"></div><div id="bgmside"></div></div></div>';$('#letterbox').after(box);$('#bgmclose').addEventListener('click',()=>setUI(null,true));
  const hit=e=>{const c=e.target.closest('[data-p]');if(!c||!bgm||!c.classList.contains('ok')&&bgm.g==='r')return;const p=+c.dataset.p,m=bgm.g==='r'?p:p%7;if(bgmMoves().includes(m))bgmPlay(m)};
  box.addEventListener('click',e=>{if(e.target===box){setUI(null);return}if(e.target.closest('#bgmbd')){hit(e);return}const b=e.target.closest('#bgmside button');if(!b||!bgm)return;snd('pop');if(b.id==='bgnask'){bgnAsk();return}if(b.id==='bgnup'){bgnUp();return}bgnLeave();const G=bgm;if(b.dataset.g)bgmNew(b.dataset.g,G.lv,G.two);else if(b.dataset.l)bgmNew(G.g,b.dataset.l==='2p'?G.lv:+b.dataset.l,b.dataset.l==='2p');else bgmNew(G.g,G.lv,G.two);renderBgm()});
  $('#bgmbd').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();hit(e)}});
  addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='bgm')renderBgm();return su(u,...r)}})}
