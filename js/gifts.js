'use strict';
/* 禮物盒：放下空盒子，拿著東西使用就包起來，再使用一次就拆開。meta：位 0–2 顏色，位 3 包好了。內容在 ST.gft[座標]={s:[編號,數量,耐久,附魔], t:誰送的}
   聖誕襪：冬天或真正的聖誕節（12/24～26），掛在床附近，睡一覺起來會有禮物，每天最多一隻 */
const GFCOL=[364,367,368,369,366,370],GFRIB=[371,366,371,366,364,371],gftSt=()=>ST.gft&&typeof ST.gft==='object'?ST.gft:(ST.gft={});
function gftParts(m){const c=GFCOL[(m&7)%6],r=GFRIB[(m&7)%6];if(!(m&8))return[[.14,0,.14,.86,.06,.86,c],[.14,.06,.14,.2,.62,.86,c],[.8,.06,.14,.86,.62,.86,c],[.2,.06,.14,.8,.62,.2,c],[.2,.06,.8,.8,.62,.86,c]];
  return[[.14,0,.14,.86,.6,.86,c],[.09,.56,.09,.91,.74,.91,c],[.43,0,.08,.57,.755,.92,r],[.08,0,.43,.92,.755,.57,r],[.24,.755,.42,.46,.93,.58,r],[.54,.755,.42,.76,.93,.58,r]]}
const gftFx=(x,y,z)=>{for(const c of[0xff4060,0xffd040,0x40a0ff])glowBurst(x+.5,y+.8,z+.5,c,7,1);snd('levelup')};
function gftUse(h,s){const k=MK(h.x,h.y,h.z),m=meta.get(k)|0;
  if(!(m&8)){if(!s){const n=(m&7)+1;meta.set(k,n%6);setBlock(h.x,h.y,h.z,GIFTB);snd('click');toast('換了包裝紙。拿著要送的東西使用，就會包起來');dirtySave=true;return}
    if(s.id===GIFTB){toast('盒子裡不能再放盒子');return}const raw=[s.id,s.n,s.d??null,s.e||null];if(copGuest())copSend({k:'gw',p:[h.x,h.y,h.z],s:raw});else gftSt()[k]={s:raw,t:''};if(survival()){inv[slot]=null;refreshHUD()}meta.set(k,m|8);setBlock(h.x,h.y,h.z,GIFTB);snd('place');dirtySave=true;achieve('wrap');toast('包好了：'+iname(s.id)+(s.n>1?' ×'+s.n:''));return}
  gftOpen(h.x,h.y,h.z)}
/* 拆開：盒子留著，可以再用 */
function gftOpen(x,y,z){const k=MK(x,y,z),m=meta.get(k)|0;if(copGuest())copSend({k:'go',p:[x,y,z]});else gftDrop(k,x,y,z,true);meta.set(k,m&7);setBlock(x,y,z,GIFTB);gftFx(x,y,z);achieve('unwrap');dirtySave=true}
/* 把內容拿出來；to 是客人拆的，東西出現在客人那邊 */
function gftDrop(k,x,y,z,say,to){const S=gftSt(),g=S[k];if(!g)return;delete S[k];dirtySave=true;const s=copStk(g.s);if(!s)return;if(to){copSend({k:'it',s:g.s,p:[x+.5,y+1,z+.5]});copSend({k:'gt',t:g.t||'',s:g.s})}else{spawnItem(s.id,s.n,x+.5,y+.9,z+.5,0,3,0,s.d,s.e);if(say)gftSay(s,g.t)}}
const gftSay=(s,t)=>toast('拆開'+(t?String(t).slice(0,10)+'送的':'')+'禮物：'+iname(s.id)+(s.n>1?' ×'+s.n:''),true);
/* 同玩的訊息：gw 客人包好、go 客人拆開、gt 主人告訴客人拆到什麼 */
function gftMsg(m){const H=copRole==='host';if(m.k==='gt'){if(!H){const s=copStk(m.s);if(s)gftSay(s,m.t)}return}if(!H||!copXYZ(m.p)||!m.p.every(Number.isInteger))return;const k=MK(...m.p);if(m.k==='go')gftDrop(k,...m.p,false,true);else if(copStk(m.s)&&!gftSt()[k]&&Object.keys(gftSt()).length<500){gftSt()[k]={s:m.s.slice(0,4),t:copP.n};dirtySave=true}}
/* 聖誕襪 */
const sckTime=()=>season===3||realXmas();
function sckMorning(x,y,z){if(!sckTime()||!survival()||copGuest())return;const d=(ST.days||0)+1;if(ST.sck===d)return;for(let r=0;r<=7;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;for(let q=-2;q<=3;q++)if(getBlock(x+a,y+q,z+c)===STOCK){ST.sck=d;setBlock(x+a,y+q,z+c,STOCKF);dirtySave=true;setTimeout(()=>{toast('聖誕襪好像鼓鼓的…');jingle(.6)},1800);return}}}
function sckUse(h){if(h.b===STOCK){toast(sckTime()?'睡一覺起來，說不定會有禮物':'冬天或聖誕節的晚上掛在床邊，睡醒會有禮物');return}
  setBlock(h.x,h.y,h.z,STOCK);const L=[GIFTS[Math.random()*GIFTS.length|0],Math.random()<.5?[ICECREAM,2,'']:[EMERALD,2,'']];for(const g of L)spawnItem(g[0],g[1],h.x+.5,h.y+.5,h.z+.5,0,2,0);gftFx(h.x,h.y,h.z);toast('襪子裡有'+(L[0][2]||iname(L[0][0]))+'！',true);achieve('sock');dirtySave=true}
