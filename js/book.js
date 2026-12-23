'use strict';
/* 合成書：列出所有配方，可以搜尋；材料夠的話點一下自動排進合成格 */
let bookOn=false,bookSel=null;
function invCount(id){let n=0;for(const s of inv)if(s&&asId(s.id,id))n+=s.n;return n}
function needOf(rc){const need=new Map();for(const row of rc.pat)for(const ch of row)if(ch!==' '){const id=rc.key[ch];need.set(id,(need.get(id)||0)+1)}return need}
function canMake(rc){if(!survival())return true;for(const[id,n]of needOf(rc))if(invCount(id)+cgrid.reduce((a,s)=>a+(s&&asId(s.id,id)?s.n:0),0)<n)return false;return true}
function fits(rc){return rc.pat.length<=craftSize&&rc.pat[0].length<=craftSize}
function renderBook(){
  const box=$('#book');box.hidden=!bookOn||!!(curFurn||curChest||curTrade||curEnch);if(box.hidden)return;
  const q=$('#bookq').value.trim(),list=$('#blist'),want=[];
  const seen=new Set();
  RECIPES.forEach((rc,i)=>{const nm=iname(rc.out);if(q&&!nm.includes(q)&&![...needOf(rc).keys()].some(id=>iname(id).includes(q)))return;
    const key=rc.out+'|'+rc.pat.join('/')+'|'+JSON.stringify(rc.key);if(seen.has(key))return;seen.add(key);
    want.push([i,rc,nm])});
  // 配方沒增減就沿用原本的格子、只改亮暗：不用每動一次背包就重建兩百多格，手指按著的那格也不會被換掉
  const old=new Map([...list.children].map(c=>[+c.dataset.r,c]));let same=old.size===want.length&&want.every(w=>old.has(w[0]));
  if(!same){list.innerHTML='';old.clear();for(const[i,rc,nm]of want){const d=document.createElement('div');d.dataset.r=i;d.title=nm;
    d.innerHTML=iconImg(rc.out,40,list.childElementCount<21)+(rc.n>1?`<b>${rc.n}</b>`:'');list.append(d);old.set(i,d)}}
  for(const[i,rc]of want){const c='rcell'+(canMake(rc)?'':' dim')+(fits(rc)?'':' big')+(bookSel===i?' sel':''),d=old.get(i);if(d.className!==c)d.className=c}
  const sel=RECIPES[bookSel];
  $('#binfo').innerHTML=sel?`<b>${iname(sel.out)}${sel.n>1?' ×'+sel.n:''}</b>：`+[...needOf(sel)].map(([id,n])=>`${iname(id)}×${n}`).join('、')+(fits(sel)?'':'（要用工作台）')+(canMake(sel)?'':'　<i>材料不夠</i>'):'點一下配方：材料夠就會自動排進合成格。'}
function useRecipe(i){const rc=RECIPES[i];bookSel=i;
  if(!fits(rc)){toast('這個要在工作台上做');renderBook();return}
  if(!canMake(rc)){renderBook();return}
  // 先把合成格裡的東西收回背包
  for(let k=0;k<9;k++)if(cgrid[k]){const l=addItem(cgrid[k].id,cgrid[k].n,cgrid[k].d,cgrid[k].e);if(l>0)spawnItem(cgrid[k].id,l,P.p.x,P.p.y+1.4,P.p.z);cgrid[k]=null}
  const W=craftSize;
  for(let r=0;r<rc.pat.length;r++)for(let c=0;c<rc.pat[r].length;c++){const ch=rc.pat[r][c];if(ch===' ')continue;let id=rc.key[ch];
    if(survival()){let j=inv.findIndex(s=>s&&s.id===id&&s.d==null&&!s.e);if(j<0)j=inv.findIndex(s=>s&&asId(s.id,id)&&s.d==null&&!s.e);if(j<0)continue;id=inv[j].id;inv[j].n--;if(inv[j].n<=0)inv[j]=null}
    cgrid[r*W+c]={id,n:1}}
  snd('pop');renderInv()}
$('#bookbtn').addEventListener('click',()=>{bookOn=!bookOn;$('#bookbtn').classList.toggle('on',bookOn);renderBook()});
$('#bookq').addEventListener('input',renderBook);
$('#bookq').addEventListener('keydown',e=>e.stopPropagation());
$('#blist').addEventListener('click',e=>{const d=e.target.closest('.rcell');if(d)useRecipe(+d.dataset.r)});
