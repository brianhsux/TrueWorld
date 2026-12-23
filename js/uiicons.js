'use strict';
/* 介面圖示：文字裡的表情符號在每種手機上長得不一樣，統一換成同一套線條圖示。
   各處照舊寫表情符號，畫面上由這裡自動換掉；地圖是畫布，改用 uiText() 畫。
   圖示都是 24×24 的線條路徑，顏色跟著文字走，UI_TINT 裡的才有自己的顏色 */
const UI_ICON=(()=>{const O=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;return{
  flame:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.500.3 1.500 1 2.200 2 2.500-.5-3 .3-6.500 2-9z',
  snow:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',
  spark:'M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800zM18.500 3v4M16.500 5h4M18.500 16v4M16.500 18h4',
  heart:'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z',
  comet:'M16 3l1.500 3.500L21 8l-3.500 1.500L16 13l-1.500-3.500L11 8l3.500-1.500zM10.500 12.500L4 20M14.500 16l-3.500 4.500M8 8.500L3.500 13.500',
  orb:O(12,10,7)+'M7.500 15.500L6 21h12l-1.500-5.500M8.500 9.500A3.500 3.500 0 0 1 12 6.500',
  spirit:O(12,12,3)+'M4 12a8 8 0 0 1 13-6.200M20 12a8 8 0 0 1-13 6.200M17 2.500v3.500h-3.500M7 21.500V18h3.500',
  shield:'M12 3l7 2.500V11c0 5-3 8-7 10-4-2-7-5-7-10V5.500z',
  bolt:'M13.500 2.500L5 13.500h6L9.500 21.500 19 10h-6.200z',
  rock:'M3 17l3-8 5-4 6 2 4 7-2 5H5zM11 5l1 7 9 2M12 12l-6 7',
  swirl:'M12 12a2 2 0 0 1 3.500 1.500A4.500 4.500 0 0 1 7 12a6.500 6.500 0 0 1 12.500-1.500A8.500 8.500 0 0 1 12 21M4 14a8.500 8.500 0 0 1 8-11',
  bird:'M3.500 8.500L6 7a4 4 0 0 1 7.500 1.500c.5 2 3 2.500 7 1C20.500 15 17 18 12 18s-7.500-3.500-6.500-8M10 18v3.500M14 18v3.500M9.200 8.200v.1',
  glass:'M6 3h12M6 21h12M7.500 3v2.500c0 3.500 4.500 4.500 4.500 6.500s-4.500 3-4.500 6.500V21M16.500 3v2.500c0 3.500-4.500 4.500-4.500 6.500s4.500 3 4.500 6.500V21',
  leaf:'M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM4 21c3-6 6-9 10-11',
  wind:'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6a2 2 0 1 1-2 2',
  drop:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  skull:'M12 3a8 8 0 0 0-5 14.200V21h10v-3.800A8 8 0 0 0 12 3zM10.500 21v-2M13.500 21v-2'+O(9,11.500,1.200)+O(15,11.500,1.200),
  book:'M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14',
  trophy:'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v5M8 20h8',
  pin:'M12 21.500s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z'+O(12,9.500,2.300),
  chart:'M4 20h16M7 16v-4M12 16V5M17 16V9',
  gear:O(12,12,3)+O(12,12,6.500)+'M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2 2M16.700 16.700l2 2M18.700 5.300l-2 2M7.300 16.700l-2 2',
  sun:O(12,12,4)+'M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700',
  moon:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z',
  moonnew:O(12,12,8.500),
  moonthin:O(12,12,8.500)+'M12 3.500c6 4 6 13 0 17',
  moonhalf:O(12,12,8.500)+'M12 3.500v17',
  moonfat:O(12,12,8.500)+'M12 3.500c-6 4-6 13 0 17',
  moonfull:O(12,12,8.500)+O(9.500,9.500,1.800)+O(15,13.500,2.200),
  cloud:'M7 18a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 9.500a4.300 4.300 0 0 1 0 8.500z',
  rain:'M7 15a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 6.500a4.300 4.300 0 0 1 0 8.500zM8 18l-1 3M12.500 18l-1 3M17 18l-1 3',
  storm:'M7 14a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 5.500a4.300 4.300 0 0 1 0 8.500M12.500 11L9.500 16h4L11 21.500',
  rainbow:'M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0',
  wave:'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  mount:'M2.500 20L9 8h6l6.500 12zM9 8l2 3 1.500-1.500L15 8M12 5V2.500M8 5L6.500 3M16 5l1.500-2',
  paw:'M12 12c-3 0-5.500 3-5.500 5.500 0 3.500 3 2.500 5.500 2.500s5.500 1 5.500-2.500C17.500 15 15 12 12 12z'+O(5,11.500,1.600)+O(9,6.500,1.700)+O(15,6.500,1.700)+O(19,11.500,1.600),
  shroom:'M3.500 12a8.500 7.500 0 0 1 17 0zM9.500 12v6.500a2.500 2.500 0 0 0 5 0V12',
  cup:'M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v2.500M12.500 3v2.500',
  cookie:O(12,12,8.500)+O(9,9.500,1)+O(14.500,10,1)+O(11,15,1),
  pot:'M9 3h6M9.500 3v3.500C6 8 5 10.500 5 13c0 4 2.500 7.500 5 7.500h4c2.500 0 5-3.500 5-7.500 0-2.500-1-5-4.500-6.500V3M5.500 12h13',
  gem:'M7 4h10l4 5.500L12 21 3 9.500zM3 9.500h18M9 9.500L12 21l3-11.500',
  star:'M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z',
  clock:O(12,12,8.500)+'M12 7v5l3.500 2',
  bed:'M3 5v15M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6'+O(7,11.500,1.800),
  broom:'M20 3l-9 9M8.500 10.500l5 5L10 21l-7-7z',
  scroll:'M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3h9a3 3 0 0 0 3 3M7 4v13M10.500 8.500h4M10.500 12h4',
  check:'M4.500 12.500l5 5L19.500 7',
  cam:'M4 7h4l1.500-2.500h5L16 7h4v12H4z'+O(12,13,3.500),
  film:O(12,8.500,5)+O(8.500,14.500,5)+O(15.500,14.500,5),
  link:'M10 14a4 4 0 0 0 5.700 0l3.100-3.100a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.100 3.100a4 4 0 0 0 5.700 5.700l1.100-1.100',
  expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  down:'M12 4v11M7 10.500l5 5 5-5M5 20h14',
  joy:O(12,6.500,3.500)+'M12 10v6M4 20v-2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2z',
  tap:'M9 13V5.500a2 2 0 0 1 4 0V11l4.500 1a2 2 0 0 1 1.500 2.300L18 20.500h-7L6 15.500a1.700 1.700 0 0 1 2.500-2.300z',
  pick:'M4 7.500C8.500 3.500 15.500 3.500 20 7.500M12 5L7.500 20.500',
  brick:'M3.500 5h17v14h-17zM3.500 9.700h17M3.500 14.300h17M12 5v4.700M8 9.700v4.600M16 9.700v4.600M12 14.300V19',
  slots:'M2.500 8.500h19v7h-19zM8.800 8.500v7M15.200 8.500v7',
  bag:'M6 9a6 6 0 0 1 12 0v11H6zM9.500 4.500V3h5v1.500M9 14h6v3.500H9zM9 9.500h6',
  box:'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  map:'M3.500 6.500L9 4l6 2.500L20.500 4v13.500L15 20l-6-2.500L3.500 20zM9 4v13.500M15 6.500V20',
  phone:'M3 7.500h18v9H3zM18 10.500v3',
  home:'M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20',
  gift:'M4 11h16v9.500H4zM3 7.500h18V11H3zM12 7.500v13M12 7.500C9 7.500 7 6 8 4.200S11.500 4 12 7.500c.5-3.500 3-5 4-3.300S15 7.500 12 7.500z',
  bell:'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4',
  horn:'M4 9.500v5h3.500l8 4.500V5l-8 4.500zM19 9a4 4 0 0 1 0 6',
  flower:O(12,9,2)+O(12,5,2)+O(15.800,7.800,2)+O(14.400,12.300,2)+O(9.600,12.300,2)+O(8.200,7.800,2)+'M12 14v7.500',
  sprout:'M12 21v-9M12 13c0-4-3-6-8-6 0 4.500 3 6.500 8 6M12 11c0-4 3-6 8-6 0 4.500-3 6.500-8 6',
  tree:'M12 21v-6M12 3a5 5 0 0 1 4.500 7A3.500 3.500 0 0 1 15 16.500H9A3.500 3.500 0 0 1 7.500 10 5 5 0 0 1 12 3z',
  target:O(12,12,8.500)+O(12,12,4.500)+O(12,12,.8),
  ghost:'M5 20.500V11a7 7 0 0 1 14 0v9.500L16.500 18.500 14.300 20.500 12 18.500 9.700 20.500 7.500 18.500z'+O(9.700,11,.9)+O(14.300,11,.9),
  feather:'M19.500 4.500C13 3 6.500 8 7 16.500 15 17 20.500 11 19.500 4.500zM4 20.500L14 10.500',
  hat:'M3 19.500h18M6 19.500L11.500 4l4 2-1.500 2.500 4 11M8.500 13h7',
  swords:'M4 4l11 11M20 4L9 15M13 17l4-4M11 17l-4-4M16 16l4 4M8 16l-4 4',
  plane:'M3 11.500L21 4l-5.500 16-4-6.500zM11.500 13.500L21 4',
  lamp:'M8 5h8l1.500 7-1.500 6H8l-1.500-6zM10 2.500h4M12 18v3.500M10 21.500h4M6.500 12h11',
  wand:'M4 20L14 10M17 3l1.200 2.800L21 7l-2.800 1.200L17 11l-1.200-2.800L13 7l2.800-1.200zM8 4v3M6.500 5.500h3M20 15v3M18.500 16.500h3',
  compass:O(12,12,8.500)+'M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z',fish:'M3 12c3.500-5.500 10-6 14 0-4 6-10.500 5.500-14 0zM17 12l4-3.800v7.600zM7.500 11.200v.600',
  mask:O(12,12,8.500)+O(9,10,1)+O(15,10,1)+O(12,16,1.800),
  up:'M3.500 17l5.500-5.500 4 4L20.500 8M15.500 8h5v5'}})();
const UI_EMO={};
for(const[n,s]of Object.entries({flame:'🔥',snow:'❄',spark:'✨',heart:'💚 ❤ 💖',comet:'🌠 ☄',orb:'🔮 💠 🫧',spirit:'💫',shield:'🛡',bolt:'⚡ 💥',rock:'🪨',swirl:'🌀 🌌 🌪',bird:'🐔 🐦',glass:'⏳',leaf:'🌿 🍂 🍃 🍀',
  wind:'🌬 💨',drop:'🩸 💦 🍯',skull:'☠ 💀',book:'📖 📚 📘',trophy:'🏆 🏅',compass:'🧭',fish:'🎣',pin:'📍',chart:'📊',up:'📈',gear:'⚙',sun:'☀',moon:'🌙',moonnew:'🌑',moonthin:'🌒 🌘',moonhalf:'🌓 🌗',moonfat:'🌔 🌖',moonfull:'🌕',cloud:'☁',rain:'🌧',storm:'⛈',
  rainbow:'🌈',wave:'🌊',mount:'🌋',paw:'🦀 🐬 🪰 🐉 🐍 🦎 🐒 🦦 🦝 🦭 🐿 🐢 🦄 🐇',shroom:'🍄',cup:'☕',cookie:'🍪',pot:'🏺 ⚗',gem:'💎',star:'⭐ 🎆',clock:'🕐',bed:'🛏',broom:'🧹',scroll:'📋 📜',check:'✅',cam:'📷',film:'🎞',link:'🔗',
  expand:'⛶',down:'⬇',joy:'🕹',tap:'👆',pick:'⛏',brick:'🧱',slots:'🔢',bag:'🎒',box:'📦',map:'🗺',phone:'📱',home:'🏠',gift:'🎁 🎅',bell:'🔔',horn:'📯',flower:'🌸',sprout:'🌱',tree:'🌳 🎄',target:'🎯',ghost:'👻',feather:'🪶 🪽',
  hat:'🧙 🧝 🧚',swords:'⚔',plane:'✈',lamp:'🏮',wand:'🪄',mask:'😱'}))for(const e of s.split(' '))UI_EMO[e]=n;
const UI_TINT={'🔥':'#ffa04d','🏅':'#ffd85a','🧭':'#ffd9a0','🎣':'#9fe2ff','❄':'#9fe2ff','✨':'#ffe08a','💚':'#7be495','❤':'#ff7a7a','💖':'#ff9ec4','🌠':'#ffe08a','☄':'#ffa04d','🔮':'#d7a6ff','💫':'#bfe6ff','🛡':'#a9cfff','⚡':'#ffe14d','💥':'#ffe14d','🪨':'#d9b98c','🌀':'#c0a5ff','🌌':'#c0a5ff',
  '🐔':'#fff0c2','⏳':'#ffd9a0','🌿':'#8fdc78','🌬':'#d5f1f5','🩸':'#ff7a7a','☠':'#b7e07a','🌱':'#8fdc78','☀':'#ffd85a','🌙':'#cfe0ff','🏆':'#ffd85a','⭐':'#ffd85a','💎':'#8fe9ff'};
const UI_RE=new RegExp('('+Object.keys(UI_EMO).join('|')+')\\ufe0f?','gu');
const uiSvg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${UI_ICON[n]}"/></svg>`;
/* 用自訂標籤 u-i 包圖示：既有樣式常直接指定 i、span、b，用自己的標籤才不會被套到 */
function uiSwap(t){const p=t.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.nodeName))return;const s=t.data;UI_RE.lastIndex=0;if(!UI_RE.test(s))return;UI_RE.lastIndex=0;
  const f=document.createDocumentFragment();let a=0;for(let m;m=UI_RE.exec(s);){if(m.index>a)f.append(s.slice(a,m.index));const e=document.createElement('u-i');e.dataset.i=UI_EMO[m[1]];if(UI_TINT[m[1]])e.style.color=UI_TINT[m[1]];e.innerHTML=uiSvg(UI_EMO[m[1]]);f.append(e);a=UI_RE.lastIndex}
  if(a<s.length)f.append(s.slice(a));p.replaceChild(f,t)}
function uiSweep(n){if(n.nodeType===3){uiSwap(n);return}if(n.nodeType!==1)return;UI_RE.lastIndex=0;if(!UI_RE.test(n.textContent))return;const L=[],w=document.createTreeWalker(n,4);while(w.nextNode())L.push(w.currentNode);L.forEach(uiSwap)}
addEventListener('load',()=>{uiSweep(document.body);
  // 畫面更新前就換好，不會先閃一下表情符號
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')uiSwap(m.target);else for(const n of m.addedNodes)uiSweep(n)}}).observe(document.body,{childList:true,subtree:true,characterData:true})});
/* 畫布上的文字：開頭的表情符號畫成線條圖示，後面接文字，整組置中 */
function uiText(g,s,x,y,px,col){UI_RE.lastIndex=0;const m=UI_RE.exec(s),ic=m&&m.index===0?UI_EMO[m[1]]:null,t=ic?s.slice(UI_RE.lastIndex).trim():s,w=g.measureText(t).width,k=px*1.25,gap=ic?k+px*.25:0;
  g.save();g.textAlign='left';g.lineJoin=g.lineCap='round';g.strokeStyle='#000';g.lineWidth=3;g.fillStyle=col;const l=x-(w+gap)/2;g.strokeText(t,l+gap,y);g.fillText(t,l+gap,y);
  if(ic){const p=new Path2D(UI_ICON[ic]);g.translate(l,y-px*.98);g.scale(k/24,k/24);g.strokeStyle='#000';g.lineWidth=5.5;g.stroke(p);g.strokeStyle=UI_TINT[m[1]]||col;g.lineWidth=2.4;g.stroke(p)}g.restore()}
