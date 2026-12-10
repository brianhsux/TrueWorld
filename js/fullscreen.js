'use strict';
/* 全螢幕：選單裡的「⛶ 全螢幕」按鈕（瀏覽器支援才顯示；iPhone 的 Safari 不支援，可改用「加入主畫面」）。
   進入全螢幕後按鈕文字改成「離開全螢幕」；手機橫放時順便嘗試鎖定橫向 */
addEventListener('load',()=>{
  // 把拍照、分享、全螢幕三顆按鈕收成一排
  const row=document.createElement('div');row.id='quickrow';const first=$('#photobtn')||$('#sharebtn');if(first){first.before(row);for(const id of ['#photobtn','#sharebtn']){const x=$(id);if(x)row.appendChild(x)}}
  if($('#shareurl'))row.after($('#shareurl'));
  const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;if(!req||document.fullscreenEnabled===false)return;
  const b=document.createElement('button');b.id='fsbtn';b.className='btn2 alt';row.appendChild(b);
  const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  const paint=()=>{b.textContent=isFs()?'⛶ 離開全螢幕':'⛶ 全螢幕'};paint();
  b.addEventListener('click',async()=>{try{if(isFs())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else{await req.call(el,{navigationUI:'hide'})}}catch(e){msg('這個瀏覽器不允許全螢幕')}paint()});
  document.addEventListener('fullscreenchange',paint);document.addEventListener('webkitfullscreenchange',paint)});
