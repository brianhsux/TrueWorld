'use strict';
/* 分享世界：暫停選單的「🔗 分享這個世界」會產生帶世界種子的連結（手機用系統分享面板，桌面複製到剪貼簿）。
   朋友打開 ?seed=數字 的連結：第一次玩的人直接進到同一個世界；已有存檔的人不會被覆蓋，只會把種子填好並提示怎麼前往 */
const SH_PUBLIC='https://brianhsux.github.io/TrueWorld/';
const shUrlSeed=(()=>{const v=new URLSearchParams(location.search).get('seed');return v&&/^\d+$/.test(v)?(+v)>>>0:null})();
const shHadSave=!!localStorage.getItem('blockwild-save-v1');
function shareLink(){const h=location.hostname;const base=/github\.io$|^localhost$|^127\./.test(h)?location.origin+location.pathname:SH_PUBLIC;return base+'?seed='+seed}
async function shareWorld(){const url=shareLink(),text='來方塊荒原玩我的世界！（種子 '+seed+'）';
  if(navigator.share&&document.body.classList.contains('touch')){try{await navigator.share({title:'方塊荒原',text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);msg('已複製分享連結：'+url)}catch(_){msg('分享連結：'+url);const i=$('#shareurl');i.hidden=false;i.value=url;i.select()}}
addEventListener('load',()=>{
  const b=document.createElement('button');b.id='sharebtn';b.className='btn2 alt';b.textContent='🔗 分享這個世界';b.hidden=true;
  ($('#photobtn')||$('#playdrag')).after(b);b.addEventListener('click',shareWorld);
  const i=document.createElement('input');i.id='shareurl';i.readOnly=true;i.hidden=true;i.setAttribute('aria-label','分享連結');b.after(i);
  setInterval(()=>{b.hidden=typeof started==='undefined'||!started},1000);
  if(shUrlSeed!==null&&shUrlSeed!==seed){
    if(!shHadSave){newWorld(shUrlSeed);$('#seed').value=seed;msg('🔗 已進入朋友分享的世界（種子 '+seed+'）')}
    else{$('#seed').value=shUrlSeed;msg('🔗 這是朋友分享的世界（種子 '+shUrlSeed+'）：到設定按「建立新世界」就能前往（會取代目前的世界）')}}});
