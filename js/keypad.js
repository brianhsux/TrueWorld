'use strict';
/* 密碼盤：掛在牆上，輸入正確才通電，會連牆壁後面和旁邊的東西一起通電；旁邊的門要輸入密碼才能開。
   meta：位 0–1 朝向（和梯子一樣：0 +z、1 −x、2 −z、3 +x），位 4 通電。密碼在 ST.kyp[座標]={c:密碼, m:1 一直開著}
   計數器：後面每通電一次就加一，數到設定的次數會往前送電一秒並歸零。
   meta：位 0–1 輸出方向（同中繼器），位 2 後面現在有電，位 4 正在輸出，位 5–11 數字。次數在 ST.kyc[座標] */
const KYF=[[0,1],[-1,0],[0,-1],[1,0]],kypOn=new Set(),kypT=new Map();let kypK=null,kypMode='',kypIn='',kypNew=0,kypMsg='',kypHold=0,kypScan=0;
const kypSt=()=>ST.kyp&&typeof ST.kyp==='object'?ST.kyp:(ST.kyp={}),kycSt=()=>ST.kyc&&typeof ST.kyc==='object'?ST.kyc:(ST.kyc={});
/* 正面朝 +z 的方塊轉到第 s 個方向 */
const kyRot=(L,s)=>s?L.map(([a,b,c,d,e,f,t])=>s===1?[1-f,b,a,1-c,e,d,t]:s===2?[1-d,b,1-f,1-a,e,1-c,t]:[c,b,1-d,f,e,1-a,t]):L;
function kypParts(m){const L=[[.2,.12,0,.8,.9,.1,362],[.28,.72,.1,.6,.82,.12,372],[.66,.73,.1,.73,.8,.125,m&16?367:364]];for(let r=0;r<4;r++)for(let c=0;c<3;c++)L.push([.28+c*.16,.18+r*.13,.1,.4+c*.16,.27+r*.13,.13,r===0&&c===2?367:r===0&&c===0?365:371]);return kyRot(L,m&3)}
const KYSEG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'],KYBOX={a:[.06,.44,.24,.5],b:[.24,.27,.3,.48],c:[.24,.04,.3,.25],d:[.06,.02,.24,.08],e:[0,.04,.06,.25],f:[0,.27,.06,.48],g:[.06,.23,.24,.29]};
function kycParts(m){const n=(m>>5)%100,L=[[.04,0,.04,.96,.12,.96,362],[.08,.12,.3,.92,.9,.74,381],[.42,.12,.04,.58,.2,.3,m&16?364:372],[.42,.12,.74,.58,.2,.96,m&4?364:372]];[n/10|0,n%10].forEach((d,i)=>{for(const k of KYSEG[d]){const q=KYBOX[k],x=.16+i*.38;L.push([x+q[0],.24+q[1]*1.1,.74,x+q[2],.24+q[3]*1.1,.765,364])}});return kyRot(L,m&3)}
/* ---- 電 ---- */
const kypWall=(x,y,z,m)=>{const f=KYF[m&3];return[x-f[0],y,z-f[1]]};
/* 這一格隔著牆有沒有通電的密碼盤 */
function kypNear(x,y,z){if(!kypOn.size)return false;for(const k of kypOn){const[a,b,c]=k.split(',').map(Number);if(Math.abs(a-x)+Math.abs(b-y)+Math.abs(c-z)>3||getBlock(a,b,c)!==KEYPAD)continue;const w=kypWall(a,b,c,meta.get(k)|0);if(Math.abs(w[0]-x)+Math.abs(w[1]-y)+Math.abs(w[2]-z)===1)return true}return false}
function kypSet(x,y,z,on,hold){const k=MK(x,y,z),m=meta.get(k)|0;if(on){kypOn.add(k);if(hold)kypT.set(k,hold)}else{kypOn.delete(k);kypT.delete(k)}if(!!(m&16)===on)return;meta.set(k,on?m|16:m&~16);setBlock(x,y,z,KEYPAD);recompute(x,y,z);recompute(...kypWall(x,y,z,m));dirtySave=true}
/* 門旁邊有沒有密碼盤（隔著牆也算）；有的話不能直接用手開 */
function kypGuard(x,y,z){for(const Y of[y,y+1])for(const[a,b,c]of N6){const X=x+a,Q=Y+b,Z=z+c,n=getBlock(X,Q,Z);if(n===KEYPAD)return true;if(!SOLID[n])continue;for(let s=0;s<4;s++){const f=KYF[s];if(getBlock(X+f[0],Q,Z+f[1])===KEYPAD&&((meta.get(MK(X+f[0],Q,Z+f[1]))|0)&3)===s)return true}}return false}
function kypBroken(k,h){const w=kypWall(h.x,h.y,h.z,meta.get(k)|0);kypOn.delete(k);kypT.delete(k);delete kypSt()[k];setTimeout(()=>recompute(...w),0)}
/* 計數器 */
function kycPow(x,y,z){const k=MK(x,y,z),m=meta.get(k)|0,d=GDIR[m&3],bx=x-d[0],bz=z-d[1],on=getBlock(bx,y,bz)===WIRE_ON||!!srcOn(bx,y,bz,x,y,z);if(on===!!(m&4))return;let v=on?m|4:m&~4;if(on){const T=kycSt()[k]|0;let n=(m>>5)+1;if(T&&n>=T){n=0;kycOut(x,y,z,v&31,n);achieve('count');return}v=v&31|(n%100)<<5}meta.set(k,v);setBlock(x,y,z,COUNTR);dirtySave=true}
function kycOut(x,y,z,m,n){const k=MK(x,y,z);meta.set(k,m&15|16|n<<5);setBlock(x,y,z,COUNTR);kypT.set(k,1);recompute(x,y,z);dirtySave=true}
function tickKyp(dt){for(const[k,t]of[...kypT]){if(t-dt>0){kypT.set(k,t-dt);continue}kypT.delete(k);const[x,y,z]=k.split(',').map(Number),b=getBlock(x,y,z);if(b===KEYPAD){kypSet(x,y,z,false);snd('click')}else if(b===COUNTR){meta.set(k,(meta.get(k)|0)&~16);setBlock(x,y,z,COUNTR);recompute(x,y,z);dirtySave=true}}
  // 重新載入之後把還通著電的接回來
  if((kypScan-=dt)<=0){kypScan=1;for(const[x,y,z]of rcL[KEYPAD]){const k=MK(x,y,z);if(getBlock(x,y,z)!==KEYPAD||!((meta.get(k)|0)&16)||kypOn.has(k))continue;kypOn.add(k);const c=kypSt()[k];if(!c||!c.m)kypT.set(k,1)}for(const[x,y,z]of rcL[COUNTR]){const k=MK(x,y,z);if(getBlock(x,y,z)===COUNTR&&(meta.get(k)|0)&16&&!kypT.has(k))kypT.set(k,.5)}}}
/* ---- 面板 ---- */
function kypUse(h){kypK=[h.x,h.y,h.z];kypIn='';kypMsg='';kypNew=0;if(h.b===COUNTR){if(copGuest()){toast('計數器只有開房間的人能設定');return}kypMode='count'}else{kypMode=copGuest()||kypCode(MK(h.x,h.y,h.z))?'enter':'set';kypHold=0}setUI('kyp')}
/* 輸入對不對；對的話通電。客人輸入的由主人判斷 */
/* 自己設的密碼，或謎題遺跡裡的 */
const kypCode=k=>kypSt()[k]||pzlCode(k);
function kypTry(x,y,z,c){const k=MK(x,y,z),q=kypCode(k);if(getBlock(x,y,z)!==KEYPAD||!q||q.c!==c)return false;if(q.m)kypSet(x,y,z,!((meta.get(k)|0)&16));else kypSet(x,y,z,true,3);achieve('keypad');pzlSolved(k);return true}
function kypDone(ok){if(!ok){kypMsg='密碼不對';kypIn='';if(ac)try{tone(200,150,.22,'square',.05)}catch(e){}buzz(60);renderKyp();return}snd('xp');if(kypNew&&!copGuest()){kypMode='set';kypNew=0;kypIn='';kypMsg='';renderKyp();return}setUI(null);toast('密碼正確')}
function kypKey(v){if(kypMode==='count'){const k=MK(...kypK),S=kycSt(),m=meta.get(k)|0;if(v==='zero'){meta.set(k,m&31);setBlock(...kypK,COUNTR)}else S[k]=clamp((S[k]|0)+(+v),0,99);dirtySave=true;snd('click');renderKyp();return}
  if(v==='chg'){kypNew^=1;kypMsg=kypNew?'先輸入現在的密碼':'';renderKyp();return}if(v==='h0'||v==='h1'){kypHold=+v[1];renderKyp();return}
  if(v==='del')kypIn=kypIn.slice(0,-1);else if(v==='ok'){if(!kypIn)return;if(kypMode==='set'){kypSt()[MK(...kypK)]={c:kypIn,m:kypHold};dirtySave=true;snd('levelup');setUI(null);toast('密碼設好了');return}if(copGuest()){copSend({k:'kp',p:kypK,c:kypIn});kypMsg='…';renderKyp();return}if(kypNew){kypDone(kypSt()[MK(...kypK)].c===kypIn);return}kypDone(kypTry(...kypK,kypIn));return}
  else if(kypIn.length<6){kypIn+=v;kypMsg='';if(ac)try{tone(620+ +v*45,620+ +v*45,.06,'square',.03)}catch(e){}}renderKyp()}
function kypGot(m){if(m.k==='kr'){if(!copHost()&&ui==='kyp')kypDone(!!m.ok);return}if(copHost()&&copXYZ(m.p)&&m.p.every(Number.isInteger)&&copP.p.distanceTo(new THREE.Vector3(...m.p))<9)copSend({k:'kr',ok:kypTry(...m.p,String(m.c).slice(0,6))})}
function renderKyp(){const b=$('#kypbody'),cur=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.v;$('#kyptitle').textContent=kypMode==='count'?'計數器':kypMode==='set'?'設定密碼':'密碼盤';
  if(kypMode==='count'){const k=MK(...kypK),n=(meta.get(k)|0)>>5,T=kycSt()[k]|0;b.innerHTML=`<p class="kypnum" aria-live="polite">現在數到 <b>${n}</b></p><p class="hint">${T?'後面通電 '+T+' 次，就會往前送電一秒並歸零。':'只計數，不送電。設定次數之後才會送電。'}</p><div class="kyprow">${[-10,-1,1,10].map(v=>`<button type="button" data-v="${v}" ${v<0&&!T||v>0&&T>=99?'disabled':''}>${v>0?'+':'−'}${Math.abs(v)}</button>`).join('')}</div><p class="kypnum">次數 <b>${T||'不設定'}</b></p><button type="button" class="kypw" data-v="zero" ${n?'':'disabled'}>歸零</button>`}
  else{const pz=pzlCode(MK(...kypK)),g=copGuest()||!!pz,set=kypMode==='set';b.innerHTML=`${pz?`<p class="hint">${pz.q}</p>`:''}<div class="kypscr" role="status" aria-label="${kypMsg||'已輸入 '+kypIn.length+' 位'}">${kypMsg?`<span>${kypMsg}</span>`:set?`<b>${kypIn||'<i>1 到 6 個數字</i>'}</b>`:`<b>${'●'.repeat(kypIn.length)||'<i>請輸入密碼</i>'}</b>`}</div><div class="kypgrid">${[1,2,3,4,5,6,7,8,9,'del',0,'ok'].map(v=>`<button type="button" data-v="${v}" class="${v==='ok'?'ok':v==='del'?'del':''}" aria-label="${v==='ok'?'確定':v==='del'?'刪除':v}">${v==='ok'?'<svg viewBox="0 0 24 24"><path d="M5 13l5 5L20 7"/></svg>':v==='del'?'<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 9.5l5 5M17 9.5l-5 5"/></svg>':v}</button>`).join('')}</div>`+(set?`<div class="kyprow two"><button type="button" data-v="h0" aria-pressed="${!kypHold}" class="${kypHold?'':'on'}">通電 3 秒</button><button type="button" data-v="h1" aria-pressed="${!!kypHold}" class="${kypHold?'on':''}">輸入一次開、再輸入關</button></div>`:g?'':`<button type="button" class="kypw${kypNew?' on':''}" data-v="chg" aria-pressed="${!!kypNew}">改密碼</button>`)}
  if(cur!=null){const f=b.querySelector(`[data-v="${cur}"]`);if(f&&!f.disabled)f.focus({preventScroll:true})}}
{const box=document.createElement('div');box.id='kypbox';box.className='ov';box.hidden=true;box.innerHTML='<div class="board"><div class="ckhead"><h2 id="kyptitle">密碼盤</h2><button id="kypclose" type="button" aria-label="關閉">✕</button></div><div id="kypbody"></div></div>';$('#letterbox').after(box);$('#kypclose').addEventListener('click',()=>setUI(null));$('#kypbody').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled&&kypK)kypKey(b.dataset.v)});
  addEventListener('keydown',e=>{if(ui!=='kyp'||kypMode==='count'||e.repeat&&e.code!=='Backspace')return;const v=/^[0-9]$/.test(e.key)?e.key:e.key==='Backspace'?'del':e.key==='Enter'?'ok':'';if(v){e.preventDefault();e.stopPropagation();if(document.activeElement)document.activeElement.blur();kypKey(v)}},true)}
addEventListener('load',()=>{const su=setUI;setUI=function(u,...r){if(u==='kyp')renderKyp();return su(u,...r)};const tg=tickGates;tickGates=function(dt){tg(dt);tickKyp(dt)};const nw=newWorld;newWorld=function(...a){kypOn.clear();kypT.clear();return nw(...a)}});
