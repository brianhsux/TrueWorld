'use strict';
/* 手機快速合成：打開合成書時，合成格換成一張配方卡——列出每種材料「有／需要」，直接按「做」或「全部做」，成品進背包。
   做得出來的排前面；點材料可以跳到那個材料的配方。滑鼠操作維持原本的合成格 */
const qcPlain=id=>inv.reduce((a,s)=>a+(s&&s.id===id&&s.d==null&&!s.e?s.n:0),0);
function qcMax(rc){if(!survival())return 64;let m=Infinity;for(const[id,n]of needOf(rc))m=Math.min(m,Math.floor(qcPlain(id)/n));return m}
/* 一次「全部做」的次數：最多一組，也不超過背包放得下的量。不能堆疊的東西一次只做一個 */
function qcAll(rc){const mx=maxStack(rc.out);if(mx<2)return 1;let room=0;for(const s of inv)room+=!s?mx:s.id===rc.out&&s.d==null&&!s.e?mx-s.n:0;return Math.max(1,Math.min(qcMax(rc),Math.floor(mx/rc.n),Math.floor(room/rc.n)))}
function qcMake(rc,times){if(!fits(rc))return 0;const t=Math.min(times,qcMax(rc));if(t<1)return 0;
  if(survival())for(const[id,n]of needOf(rc)){let k=n*t;for(let i=35;i>=0&&k>0;i--){const s=inv[i];if(!s||s.id!==id||s.d!=null||s.e)continue;const u=Math.min(s.n,k);s.n-=u;k-=u;if(s.n<=0)inv[i]=null}}
  const s=mkStack(rc.out,rc.n*t),l=addItem(s.id,s.n,s.d);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d);
  ST.crafts+=t;snd('craft');buzz(10);dirtySave=true;renderInv();drawBar();return t}
addEventListener('load',()=>{const card=document.createElement('div');card.id='qc';$('#craftbox').after(card);let rank=null,rq='';
  const on=()=>touchMode&&bookOn&&(survival()||craftSize===3)&&!(curFurn||curChest||curTrade||curEnch);
  const recipeFor=id=>{let b=-1;RECIPES.forEach((r,i)=>{if(r.out===id&&(b<0||!canMake(RECIPES[b])&&canMake(r)))b=i});return b};
  const _use=useRecipe;useRecipe=function(i){if(!on())return _use(i);bookSel=i;renderBook()};
  const _render=renderBook;renderBook=function(){
    if(on())for(let k=0;k<9;k++)if(cgrid[k]){const s=cgrid[k];cgrid[k]=null;const l=addItem(s.id,s.n,s.d,s.e);if(l>0)spawnItem(s.id,l,P.p.x,P.p.y+1.4,P.p.z,undefined,undefined,undefined,s.d,s.e)}
    _render();const o=on();$('#inv').classList.toggle('qcon',o);if(!o){rank=null;return}
    // 排序只在打開或搜尋時決定，做東西時清單不會跳動
    const list=$('#blist'),cells=[...list.children],q=$('#bookq').value+craftSize;
    if(!rank||rq!==q){rq=q;rank=new Map(cells.map(c=>[c.dataset.r,+c.dataset.r+(c.classList.contains('dim')?2e4:c.classList.contains('big')?1e4:0)]))}
    const by=[...cells].sort((a,b)=>(rank.get(a.dataset.r)??9e4)-(rank.get(b.dataset.r)??9e4));if(by.some((c,j)=>c!==cells[j]))list.append(...by);
    const rc=RECIPES[bookSel];if(!rc){card.className='empty';card.innerHTML='<p>點一個配方，看需要哪些材料。<br>亮的現在就能做。</p>';return}
    const free=!survival(),m=qcMax(rc),fit=fits(rc),all=m>0?qcAll(rc):0;card.className=fit&&m>0?'':'no';
    card.innerHTML=`<div class="qh"><img src="${iconURL(rc.out,48)}" alt=""><b>${iname(rc.out)}${rc.n>1?' ×'+rc.n:''}</b></div><div class="qm">`+
      [...needOf(rc)].map(([id,n])=>{const h=qcPlain(id),lack=!free&&h<n,r=recipeFor(id);return`<button type="button" class="${lack?'lack':''}" ${r>=0?`data-r="${r}"`:'disabled'}><img src="${iconURL(id,40)}" alt=""><span>${iname(id)}<small>${free?n:Math.min(h,999)+' / '+n}</small></span></button>`}).join('')+
      `</div><div class="qb">`+(!fit?'<p>要在工作台上做</p>':m<1?'<p>材料不夠</p>':`<button type="button" class="btn2 qgo" data-n="1">做 ${rc.n} 個</button>`+(all>1?`<button type="button" class="btn2 qgo" data-n="${all}">全部做 ${all*rc.n} 個</button>`:''))+'</div>'};
  card.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.n){const rc=RECIPES[bookSel];qcMake(rc,+b.dataset.n)}else if(b.dataset.r){bookSel=+b.dataset.r;if($('#bookq').value){$('#bookq').value=''}renderBook();const s=$('#blist .sel');if(s)s.scrollIntoView({block:'nearest'})}});
  // 背包和工作台各自記住要看配方還是合成格；按鈕上寫的是按下去會看到什麼
  const bb=$('#bookbtn'),key=()=>'qc'+craftSize,label=()=>{if(touchMode)bb.textContent=bookOn?(craftSize===2?'裝備欄':'合成格'):'合成書';bb.classList.toggle('on',bookOn&&!touchMode)};
  bb.addEventListener('click',()=>{if(touchMode)localStorage.setItem(key(),bookOn?1:0);label()});
  const _open=openInv;openInv=function(size,f,c){rank=null;if(touchMode&&!f&&!c&&!curTrade&&!curEnch){bookOn=localStorage.getItem('qc'+size)!=='0'}
    const r=_open.apply(this,arguments);if(touchMode)$('#inv').classList.toggle('bookopen',bookOn&&!$('#inv').classList.contains('palonly'));label();return r}});
