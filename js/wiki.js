'use strict';
/* 物品百科：每樣東西怎麼取得、能拿來做什麼。全部從遊戲自己的資料整理（配方、熔爐、釀造、料理、掉落、交易、寶箱），
   第一次打開才整理一次；資料表裡看不出來的才寫在 WKX。從選單、合成書和背包都能打開 */
const WKX={[WRUG]:'在織布機用兩塊羊毛織六塊',[VASE]:'在轆轤上捏好形狀、上釉之後燒出來',[GFISH1]:'在撈金魚攤撈到，可以養在水族箱',[GFISH2]:'在撈金魚攤撈到，比較重，可以養在水族箱',[GFISH3]:'在撈金魚攤撈到，游得很快，可以養在水族箱',[MARSHG]:'拿棉花糖對著營火使用，烤到金黃色再按一次拿起來',[MARSHB]:'棉花糖在營火上烤太久就會變這樣',[FLOUR]:'電動石磨通電後，把小麥磨成麵粉；一份小麥磨出兩份',[STOCKF]:'冬天或聖誕節，把聖誕襪掛在床附近睡一覺',[SYRUP]:'拿玻璃瓶對著楓樹樹幹用，同一棵樹一天一瓶',...Object.fromEntries([0,1,2].map(k=>[MPL+k,'長在楓樹林；工具有「絲綢之觸」才拿得到，平常會掉樹苗或木棍'])),...Object.fromEntries(WFLN.map((_,k)=>[WFL+k,'開在花海裡，摘下來就有'])),...Object.fromEntries([['紅花','黃花'],['紅花','藍花'],['薰衣草','粉紅鬱金香'],['粉紅鬱金香','橘色鬱金香'],['藍花','雛菊'],['紅花','向日葵'],['薰衣草','鈴蘭'],['雙色鬱金香','藍玫瑰']].map((p,k)=>[HYB+k,'育種：把'+p[0]+'和'+p[1]+'種在相鄰的草地上，撒骨粉或慢慢等，旁邊的空地會長出來'])),[WATER]:'用鐵桶舀起來帶走',[TALLGRASS]:'割掉會掉種子，偶爾有番茄和玉米；整株只有創造模式拿得到',[FARMLAND]:'用鋤頭翻泥土或草地',[EFRAME]:'只有地底要塞裡有，拿不走',[METEOR]:'流星雨的夜晚偶爾有隕石落下，用鐵鎬挖',[VORE]:'虛空外島，用鑽石鎬挖',[VBLOOM]:'長在虛空外島',[WBOTTLE]:'拿空瓶對著水用',[MILK]:'拿空瓶對牛用',[GHORN]:'山羊衝撞東西時可能撞掉',[BOTTLEMSG]:'偶爾被沖上海灘',[DISCX]:'下雪的日子，聖誕老人的禮物',[PFEATHER]:'傍晚火山口上空的鳳凰，靠近牠會掉一根',[KHEART]:'打倒海溝裡的海怪',[PMASK]:'打倒沙漠地宮的法老王',[FHRT]:'打倒冰封城堡的冰霜女王',[QFTH]:'打倒羽蛇神廟的羽蛇神',[TRXH]:'打倒恐龍谷的暴龍，第一次一定會掉',[DNEGG]:'恐龍谷的迅龍巢和翼龍峭壁上',[AMBER]:'挖恐龍谷的琥珀礦，寶箱裡也有',[FERN]:'恐龍谷的叢林裡',[AMBO]:'恐龍谷的琥珀礦坑',[CROIS]:'在畫中世界「歐洲名勝」的寶箱裡',[BERET]:'把歐洲護照蓋滿',[ESV]:'第一次走到艾菲爾鐵塔',[ESV+1]:'第一次走到大笨鐘',[ESV+2]:'第一次走到比薩斜塔',[ESV+3]:'第一次走到聖瓦西里大教堂',[QCRWN]:'打倒羽蛇神廟的羽蛇神，第一次一定會掉',[FCROWN]:'打倒冰封城堡的冰霜女王，第一次一定會掉',[DIARY]:'撿到第一頁日記就會有',[EDWAND]:'創造模式的物品清單裡，一次改一大片方塊用的',[REDENV]:'春節時村民會送',[COBWEB]:'廢棄礦坑裡有，挖掉會變成線；整塊只有創造模式拿得到',[SUSSAND]:'沙漠裡混在沙子中間，用刷子刷會出現東西；拿不走',[GLOWVINE]:'長在繁茂洞穴的天花板，會結莓果；整株只有創造模式拿得到',[TEGG]:'海龜在沙灘上生的，會孵出小海龜；拿不走',[EFRAME_F]:'要塞的框放上暗影之眼就會變成這樣'};
let wkM=null,wkQ='',wkC=0,wkSel=null,wkHist=[],wkFrom='menu',wkLimit=0;
const WKCAT=[['全部',CHEST],['方塊',BRICK],['食物',APPLE],['裝備',IPICK],['材料',IINGOT]];
/* 掉落表的格式有兩種：[物品,…] 或 [()=>物品,…] */
const wkId=v=>typeof v==='function'?v():v;
const wkBoxes=()=>[['地下遺跡和礦坑的箱子',LOOT],['異界堡壘的箱子',FORTLOOT],['古代魔法遺跡',ARCLOOT],['冰屋',IGLOOT],['海怪的巢穴',KRLOOT],['秘境圖書館',LLOOT],['燈塔',LHLOOT],['沙漠地宮',MZLOOT],['虛空遺塔',VTLOOT],['強盜哨塔',POLOOT],['海底遺跡',RLOOT],['海底沉船',SLOOT],['秘境天空城',CLOOT],['浮空島',SKYLOOT],['古代石像',STLOOT],['沙漠神殿',TEMPLOOT],['埋藏的寶藏',TLOOT],['叢林樹屋',THLOOT],['水晶地窖',VLOOT],['風車',WMLOOT],['女巫小屋',HUTLOOT],['回響深淵',ECLOOT],['菁英怪物',ELOOT],['考古（刷可疑的沙子）',DIGLOOT],['釣魚',FISHLOOT],['秘境釣魚',MFISHLOOT],['空島的箱子',[].concat(...Object.values(SKLOOT),SKHOME)]];
function wkBuild(){if(wkM)return wkM;const M=wkM=new Map(),g=id=>{let e=M.get(id);if(!e)M.set(id,e={rc:[],use:new Set(),get:new Map(),how:[]});return e},add=(id,kind,txt)=>{const G=g(id).get;let s=G.get(kind);if(!s)G.set(kind,s=new Set());s.add(txt)};
  RECIPES.forEach((r,i)=>{g(r.out).rc.push(i);for(const id of needOf(r).keys())g(id).use.add(r.out)});
  for(const k in SMELT){const a=+k,b=SMELT[k];add(b,'熔爐',iname(a));g(a).use.add(b)}
  for(const k in DISH){const a=+k;if(DISH[k].oven===2)continue;if(DISH[k].oven){g(a).how.push('在石窯裡烤，放的配料決定是哪一種披薩');continue}for(const[id]of DISH[k].need)g(id).use.add(a);g(a).how.push('用料理鍋煮：'+DISH[k].need.map(([id,n])=>iname(id)+'×'+n).join('、'))}
  for(const[a,n,b,m,c]of ALCH_R){add(b,'煉金台',iname(a)+'×'+n+'（法力 '+c+'）');g(a).use.add(b)}
  for(const k in POTIONS){const a=POTIONS[k].ing;add(+k,'釀造台','水瓶＋'+iname(a));g(a).use.add(+k)}
  for(const t in MOBDEF){const D=MOBDEF[t];for(const[id]of D.drops||[])if(id!=null)add(id,D.hostile?'打倒怪物':'生物',D.name)}
  for(const p in PROF)for(const[a,b]of PROF[p].trades||[]){add(b[0],'跟村民買',PROF[p].name+'（'+iname(a[0])+'×'+a[1]+'）');if(b[0]===EMERALD)g(a[0]).how2=PROF[p].name}
  for(const[n,L]of wkBoxes())for(const l of L)add(wkId(l[0]),'可能找到',n);
  // 挖方塊會掉什麼：每種方塊多試幾次（掉落有機率），和方塊本身同名的不用列
  const rs=Math.random,ac0=achieve;let q=1;achieve=()=>{};/* 試挖紫水晶簇會解成就，先關掉 */Math.random=()=>(q=q*16807%2147483647)/2147483647;try{for(let b=1;b<NB;b++){if(!BL[b]||BL[b].hard<0)continue;const seen=new Set();for(let k=0;k<50;k++)for(const d of drops(b)||[])seen.add(d[0]);for(const id of seen)if(id===b)add(id,'直接挖','挖下來就能拿到');else if(iname(id)!==BL[b].name)add(id,'挖方塊',BL[b].name)}}finally{Math.random=rs;achieve=ac0}
  for(const k in WKX){const id=+k;g(id).how.push(WKX[k])}return M}
const wkAll=()=>{const s=new Set(),L=[];for(const id of PAL)if(!s.has(id)){s.add(id);L.push(id)}return L};
/* 釣得到的魚直接用圖鑑的提示；挖不到原樣的方塊，如果絲綢之觸挖得到就說一聲 */
function wkHow(id){const e=wkBuild().get(id)||{rc:[],how:[],get:new Map()},L=[];for(const h of e.how)L.push(h);const f=SPECIES.find(s=>s[0]===id);if(f)L.push('釣魚：'+f[5]);
  for(const[k,S]of e.get)if(S.size){const a=[...S];L.push(k==='直接挖'?'挖下來就能拿到':k+'：'+a.slice(0,6).join('、')+(a.length>6?'等 '+a.length+' 種':''))}
  if(isBlock(id)&&!L.length&&!e.rc.length)L.push(SILK.has(id)?'要用「絲綢之觸」的工具挖才會原樣掉落':'只有創造模式拿得到');return L}
/* 這樣東西的數值：食物、工具、武器、盔甲、方塊 */
function wkFacts(id){const t=IT[id]||{},b=isBlock(id)?BL[id]:null,L=[];if(t.food)L.push('飽食 +'+t.food/2+' 格');if(DISH[id])for(const k in DISH[id].fx)L.push(DISH_FX[k].split('：')[0]+' '+DISH[id].fx[k]+' 秒');if(POTIONS[id])L.push(POTIONS[id].name+(POTIONS[id].t?' '+POTIONS[id].t+' 秒':''));
  if(t.tool)L.push(({pick:'鎬',axe:'斧',shovel:'鏟',sword:'武器',hoe:'鋤'})[t.tool.type]||'工具');if(t.dur)L.push('耐久 '+t.dur);if(t.armor)L.push('盔甲');if(FUEL[id])L.push('燃料 '+FUEL[id]+' 秒');if(COMPOSTABLE.has(id))L.push('可以堆肥');
  if(b){if(b.light)L.push('會發光');if(b.need&&b.tier)L.push('至少要'+['木','石','鐵','鑽石'][b.tier]+'鎬')}if((t.stack||64)<64&&!t.dur)L.push('一格放 '+t.stack+' 個');return L}
const wkBtn=id=>`<button type="button" class="wkb" data-w="${id}"><img src="${iconURL(id,40)}" alt=""><span>${iname(id)}</span></button>`;
function wkRecipe(rc){let h='';for(let r=0;r<rc.pat.length;r++)for(let c=0;c<rc.pat[0].length;c++){const ch=rc.pat[r][c],id=ch&&ch!==' '?rc.key[ch]:0;h+=id?`<button type="button" data-w="${id}" title="${iname(id)}" aria-label="${iname(id)}"><img src="${iconURL(id,40)}" alt=""></button>`:'<i></i>'}
  return`<div class="wkr"><div class="wkg" style="grid-template-columns:repeat(${rc.pat[0].length},auto)">${h}</div><b>→</b><div class="wko"><img src="${iconURL(rc.out,48)}" alt="">${rc.n>1?'<em>'+rc.n+'</em>':''}</div><small>${rc.pat.length>2||rc.pat[0].length>2?'要用工作台':'背包裡就能做'}</small></div>`}
function wkDetail(){const id=wkSel,e=wkBuild().get(id)||{rc:[],use:new Set()},how=wkHow(id),use=[...e.use],own=inv.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0),seen=new Set(),rc=e.rc.filter(i=>{const r=RECIPES[i],k=r.pat.join('/')+JSON.stringify(r.key);return!seen.has(k)&&seen.add(k)});
  return`<div class="wkh"><img src="${iconURL(id,64)}" alt=""><div><b>${iname(id)}</b><small>${[own?'身上有 '+own+' 個':'',...wkFacts(id)].filter(Boolean).join(' · ')||WKCAT[dpCat(id)][0]}</small></div></div>`+
    `<h3>怎麼取得</h3>`+rc.slice(0,3).map(i=>wkRecipe(RECIPES[i])).join('')+(rc.length>3?`<p>還有 ${rc.length-3} 種配方，在合成書裡看得到</p>`:'')+how.map(t=>`<p>${t}</p>`).join('')+(!rc.length&&!how.length?'<p>這個還沒有人知道，探險時留意一下。</p>':'')+
    (use.length?`<h3>可以做成</h3><div class="wku">${use.slice(0,24).map(wkBtn).join('')}</div>`+(use.length>24?`<p>還有 ${use.length-24} 種</p>`:''):'')}
function renderWiki(){const D=$('#wkdet'),L=$('#wklist'),on=wkSel!=null;$('#wkcat').hidden=$('#wktop').hidden=L.hidden=on;D.hidden=!on;$('#wkback').hidden=!on;if(on){D.innerHTML=wkDetail();D.scrollTop=0;return}
  const q=wkQ.trim().toLowerCase(),V=wkAll().filter(id=>(!wkC||dpCat(id)===wkC)&&(!q||iname(id).toLowerCase().includes(q)));$('#wkn').textContent=V.length+' 種';
  $('#wkcat').innerHTML=WKCAT.map((c,i)=>`<button type="button" data-c="${i}" aria-pressed="${i===wkC}"><img src="${iconURL(c[1],40)}" alt="">${c[0]}</button>`).join('');
  L.innerHTML=V.slice(0,wkLimit).map(wkBtn).join('')+(V.length>wkLimit?`<button type="button" class="wkm" data-m="1">再看 ${V.length-wkLimit} 種</button>`:'')||'<p>找不到這樣東西</p>'}
/* 打開百科；給編號就直接看那樣東西 */
function openWiki(id){wkFrom=ui==='menu'||!started?'menu':null;wkHist=[];wkSel=id??null;wkQ='';wkC=0;wkLimit=60;$('#wkq').value='';setUI('wiki');renderWiki()}
function wkGo(id){wkHist.push(wkSel);wkSel=id;renderWiki()}
function wkBack(){if(wkSel==null)return setUI(wkFrom);wkSel=wkHist.length?wkHist.pop():null;renderWiki()}
{const box=document.createElement('div');box.id='wikibox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><button id="wkback" class="btn2" type="button" aria-label="上一頁" hidden>‹ 上一頁</button><h2>物品百科</h2><button id="wikiclose" type="button" aria-label="關閉">✕</button></div><div id="wktop"><input id="wkq" type="search" placeholder="搜尋物品" aria-label="搜尋物品" autocomplete="off" enterkeyhint="done"><span id="wkn"></span></div><div id="wkcat"></div><div id="wklist"></div><div id="wkdet" hidden></div></div>';$('#letterbox').after(box);
  $('#wikiclose').addEventListener('click',()=>setUI(wkFrom));const q=$('#wkq');q.addEventListener('input',()=>{wkQ=q.value;wkLimit=60;renderWiki()});q.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='Enter'){e.preventDefault();q.blur()}e.stopPropagation()});
  box.addEventListener('click',e=>{if(e.target===box){setUI(wkFrom);return}const b=e.target.closest('button');if(!b)return;if(b.id==='wkback'){wkBack();return}const d=b.dataset;if(d.w!=null){snd('pop');wkGo(+d.w)}else if(d.c!=null){wkC=+d.c;wkLimit=60;$('#wklist').scrollTop=0;renderWiki()}else if(d.m){const t=$('#wklist').scrollTop;wkLimit+=120;renderWiki();$('#wklist').scrollTop=t}});
  // 入口：選單的圖鑑分頁、背包工具列
  addEventListener('load',()=>{const b=document.createElement('button');b.id='wkopen';b.className='btn2';b.title='物品百科';b.setAttribute('aria-label','物品百科');b.type='button';b.textContent='物品百科';$('#bookbtn').after(b);b.addEventListener('click',()=>{const id=held?held.id:bookOn&&bookSel!=null&&RECIPES[bookSel]?RECIPES[bookSel].out:null;openWiki(id)});
    const h=[...document.querySelectorAll('#menu .board [data-tab=codex]')][0];if(h){const m=document.createElement('button');m.id='wkmenu';m.className='btn2';m.type='button';m.dataset.tab='codex';m.innerHTML=`<img src="${iconURL(BOOKI,48)}" alt=""><b>物品百科</b><small>怎麼取得、能做什麼</small>`;h.before(m);m.classList.toggle('tabhide',h.classList.contains('tabhide'));m.addEventListener('click',()=>{snd('pop');openWiki()})}})}
