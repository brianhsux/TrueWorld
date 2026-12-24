'use strict';
/* 兩人同玩下棋：一個人在棋桌按「跟朋友下」，另一個人打開任何一張棋桌就能答應。
   兩邊各有一份 bgm，只傳「第幾手、下哪裡」，收到的一定先檢查是不是輪到對方、手數對不對、能不能下。
   bgm.net=1 是跟朋友下，bgm.me 是自己的顏色（1 先手、2 後手）。邀請的人第一盤先下，再來一局就換人先。
   訊息 k:'bg'，a：inv 邀請、ok 答應、no 取消邀請、mv 下一手、up 認輸、qt 離開棋局 */
let bgnI=null,bgnO=null,bgnF=1;
const bgnEsc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),bgnWho=()=>copP&&copP.n?String(copP.n).slice(0,12):'朋友',bgnNm=g=>g==='r'?'黑白棋':'四子棋',bgnOn=()=>!!(bgm&&bgm.net&&!bgm.over);
const bgnSend=(a,o)=>copSend({k:'bg',a,...o}),bgnShow=()=>{if(ui==='bgm')renderBgm()};
function bgnStart(g,me){bgmNew(g,bgm?bgm.lv:0,true);bgm.net=1;bgm.me=me;bgnI=bgnO=null;snd('level');bgnShow()}
/* 按「跟朋友下」：對方已經邀我就直接開始，不然送出邀請；再按一次取消 */
function bgnAsk(){if(!copLive){toast('要先和朋友連線');return}if(bgnI){const i=bgnI;bgnSend('ok',{g:i.g,f:i.f});bgnStart(i.g,3-i.f);return}
  if(bgnO){bgnO=null;bgnSend('no');bgnShow();return}if(bgnOn())return;const g=bgm?bgm.g:'r';bgnO={g,f:bgnF};bgnSend('inv',{g,f:bgnF});bgnShow()}
/* 要換成別的棋局：先跟對方說一聲 */
function bgnLeave(){if(bgnOn())bgnSend('qt');if(bgnO){bgnO=null;bgnSend('no')}}
function bgnUp(){if(!bgnOn())return;bgnSend('up');bgnFin(3-bgm.me,'你認輸了')}
function bgnFin(w,t){const G=bgm;if(!G||!G.net||G.over)return;G.over=w;G.msg=t||'';bgmTk++;bgnDone();bgnShow()}
function bgnDone(){const G=bgm;bgnF=G.me===1?2:1;if(G.n>5)achieve('bgn');if(G.over===G.me){snd('level');toast('下棋贏了'+bgnWho()+'！')}else if(ui!=='bgm')toast(G.over===3?'和'+bgnWho()+'下成平手':bgnWho()+'贏了這盤棋')}
function bgnGot(m){if(!copLive)return;const G=bgm,g=m.g==='c'?'c':m.g==='r'?'r':'';
  if(m.a==='inv'){const f=m.f===2?2:1;if(!g||bgnOn())return;/* 兩邊同時邀請：以開世界的人那份為準 */if(bgnO){if(copRole==='host')return;bgnO=null;bgnSend('ok',{g,f});bgnStart(g,3-f);return}bgnI={g,f};snd('pop');toast(bgnWho()+'找你下'+bgnNm(g)+'，打開棋桌就能下',true);bgnShow();return}
  if(m.a==='no'){bgnI=null;bgnShow();return}
  if(m.a==='ok'){if(!bgnO){bgnSend('qt');return}const o=bgnO;bgnStart(o.g,o.f);if(ui!=='bgm')toast(bgnWho()+'答應下棋了');return}
  if(!G||!G.net||G.over)return;
  if(m.a==='mv'){const p=m.p;if(G.t===G.me||m.n!==G.n||!Number.isInteger(p)||!(G.g==='r'?bgmRM(G.b,G.t):bgmCM(G.b)).includes(p)){if(m.n>G.n){bgnSend('qt');bgnFin(3,'棋盤對不起來，這盤不算')}return}
    bgmPlay(p);if(ui!=='bgm'&&!G.over&&G.t===G.me)toast(bgnWho()+'下好了，輪到你');return}
  if(m.a==='up'){bgnFin(G.me,bgnWho()+'認輸了');return}
  if(m.a==='qt')bgnFin(3,bgnWho()+'離開棋局了')}
/* 棋盤旁邊的文字和按鈕，給 renderBgm 用 */
function bgnHead(G,nm){return G.over?G.over===3?G.msg?'棋局結束':'平手':G.over===G.me?'你贏了！':bgnEsc(bgnWho())+'贏了':G.t===G.me?'輪到你（'+nm[G.me]+'）':'等'+bgnEsc(bgnWho())+'下…'}
const bgnSub=()=>bgnO?'等'+bgnEsc(bgnWho())+'答應…':bgnI?bgnEsc(bgnWho())+'找你下'+bgnNm(bgnI.g):'';
const bgnBtn=()=>!copLive||bgnOn()?'':`<button type="button" id="bgnask" class="${bgnI?'go':''}" aria-pressed="${!!bgnO}">${bgnI?'答應':bgnO?'取消邀請':bgm.net?'跟朋友再下一局':'跟朋友下'}</button>`;
addEventListener('load',()=>{const bp=bgmPlay;bgmPlay=function(p){const G=bgm,mine=!!G&&G.net&&G.t===G.me,n=G?G.n:0,o=G?G.over:0,r=bp(p);if(r&&mine)bgnSend('mv',{n,p});if(r&&G.net&&G.over&&!o){bgnDone();bgnShow()}return r};
  const tf=tickFurn;tickFurn=function(dt){tf(dt);if(!copLive){if(bgnI||bgnO){bgnI=bgnO=null;bgnShow()}if(bgnOn())bgnFin(3,'連線斷了，這盤不算')}};
  const nw=newWorld;newWorld=function(...a){bgnI=bgnO=null;if(bgm&&bgm.net)bgm=null;return nw(...a)}});
