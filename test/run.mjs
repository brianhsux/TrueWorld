/* 自動測試：在背景開 Chrome 實際跑遊戲，不需要安裝任何套件（Node 22 以上＋Google Chrome）。
   用法：node test/run.mjs [遊戲資料夾] [--quick] [--only=關鍵字]
   --quick 只確認能啟動、進入遊戲、沒有錯誤（用來檢查內嵌後的部署版）
   Chrome 不在預設位置時用環境變數 CHROME 指定。題目寫在 cases.mjs */
import{spawn}from'node:child_process';import{createServer}from'node:http';import{readFile,writeFile,mkdtemp,rm}from'node:fs/promises';
import{existsSync}from'node:fs';import{tmpdir,loadavg,cpus}from'node:os';import{join,resolve,extname,sep}from'node:path';import{fileURLToPath}from'node:url';
import{cases}from'./cases.mjs';
const args=process.argv.slice(2),quick=args.includes('--quick'),only=(args.find(a=>a.startsWith('--only='))||'').slice(7);
const root=resolve(args.find(a=>!a.startsWith('--'))||fileURLToPath(new URL('..',import.meta.url)));
/* 電腦很忙時（負載超過核心數）等久一點，最多四倍；只影響失敗前等多久 */
const slowBy=()=>Math.min(4,Math.max(1,loadavg()[0]/cpus().length));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=resolve(join(root,p));
  if(!f.startsWith(root+sep)){s.writeHead(403).end();return}
  try{const b=await readFile(f);s.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'}).end(b)}catch{s.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=[process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p));
if(!chrome){console.error('找不到 Chrome，請用環境變數 CHROME 指定路徑');process.exit(2)}
const prof=await mkdtemp(join(tmpdir(),'blockwild-test-'));
const proc=spawn(chrome,[...(process.getuid&&process.getuid()===0?['--no-sandbox']:[]),'--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--mute-audio','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling','--enable-unsafe-swiftshader','about:blank'],{stdio:['ignore','ignore','pipe']});
let ws,fails=0,loads=0;
for(const g of ['SIGINT','SIGTERM'])process.once(g,async()=>{await cleanup();process.exit(130)});
async function cleanup(){try{ws&&ws.close()}catch{}const gone=proc.exitCode!==null?0:new Promise(r=>proc.once('exit',r));proc.kill();await Promise.race([gone,sleep(5000)]);server.close();server.closeAllConnections();await rm(prof,{recursive:true,force:true,maxRetries:5}).catch(()=>{})}
try{
  const url=await new Promise((ok,no)=>{let b='';proc.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0])});proc.once('exit',()=>no(new Error('Chrome 沒有啟動：'+b.slice(-400))));setTimeout(()=>no(new Error('Chrome 啟動逾時')),20000).unref()});
  ws=new WebSocket(url);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
  let seq=0;const wait=new Map(),pages=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const w=wait.get(m.id);wait.delete(m.id);if(w)m.error?w.no(new Error(m.error.message)):w.ok(m.result);return}
    const pg=pages.get(m.sessionId);if(!pg)return;
    if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;pg.errors.push(d.exception?.description||d.text)}
    if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')pg.errors.push(m.params.args.map(a=>a.description||a.value).join(' '))};
  const send=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++seq,t=setTimeout(()=>{wait.delete(id);no(new Error(method+' 超過 90 秒沒有回應'))},90000);
    wait.set(id,{ok:v=>{clearTimeout(t);ok(v)},no:v=>{clearTimeout(t);no(v)}});ws.send(JSON.stringify({id,method,params,sessionId}))});
  /* 每一題用全新的瀏覽器環境，存檔互不影響 */
  let hosts=0;
  async function open(mobile){const base=`http://t${++hosts}.localhost:${port}/`; // 每題不同網域，Chrome 會各開一個程序，不互搶執行緒
    const{browserContextId}=await send('Target.createBrowserContext'),{targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId,newWindow:true}),{sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
    const S=(m,p)=>send(m,p,sessionId),pg={errors:[],sleep,close:()=>send('Target.disposeBrowserContext',{browserContextId})};pages.set(sessionId,pg);
    await S('Runtime.enable');await S('Page.enable');await S('Emulation.setFocusEmulationEnabled',{enabled:true}); // 不在最前面的分頁也照常更新畫面
    
    await S('Emulation.setDeviceMetricsOverride',mobile?{width:375,height:812,deviceScaleFactor:1,mobile:true}:{width:1024,height:700,deviceScaleFactor:1,mobile:false});
    if(mobile){await S('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await S('Emulation.setEmitTouchEventsForMouse',{enabled:false})}
    pg.size=async(width,height,ins)=>{await S('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:!!mobile});if(ins){const[top,right,bottom,left]=ins;await S('Emulation.setSafeAreaInsetsOverride',{insets:{top,right,bottom,left}})}};
    pg.shot=async f=>{const r=await S('Page.captureScreenshot',{format:'jpeg',quality:70});await writeFile(f,Buffer.from(r.data,'base64'))};
    pg.eval=async(fn,...a)=>{const src=typeof fn==='string'?fn:`(${fn})(...${JSON.stringify(a)})`;const r=await S('Runtime.evaluate',{expression:src,awaitPromise:true,returnByValue:true});
      if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
    pg.until=async(expr,what=expr,ms=30000)=>{if(typeof what==='number'){ms=what;what=String(expr)}/* 第二個寫成數字就是等待時間 */ms*=slowBy();const t=Date.now();for(;;){let v;try{v=await pg.eval(expr)}catch{}if(v)return v;if(Date.now()-t>ms)throw new Error('等不到：'+what);await sleep(100)}};
    pg.load=async(full,coach)=>{const n=++loads;// 固定種子，每次測的地形都一樣；視野縮短，載入比較快（full 用玩家實際的設定）
      await S('Page.navigate',{url:`${base}?seed=20261222&t=${n}`});await pg.until(`typeof BOOT==='object'&&BOOT.released&&new URLSearchParams(location.search).get('t')==='${n}'`,'遊戲啟動',30000);
      await pg.eval(`localStorage.setItem('coach','${coach?0:1}')`);if(!full)await pg.eval(`R=3;if(${!process.env.SHOTS}){const f=renderer.setPixelRatio.bind(renderer);renderer.setPixelRatio=()=>f(.3);applyGfx()}`); // 測試不看畫質，解析度調低快很多
      await pg.until('ready&&todo.length>0&&pending===0','世界載入完成',30000);await pg.eval(HELPERS)};
    // 直接開頁面，不等遊戲啟動；before 會在頁面的程式之前執行，用來模擬特殊環境
    pg.raw=async before=>{await S('Page.addScriptToEvaluateOnNewDocument',{source:before});await S('Page.navigate',{url:base})};
    pg.play=async()=>{await pg.eval(m=>{(m?$('#play'):$('#playdrag')).click()},mobile);await pg.until('ui===null','進入遊戲')};
    pg.wheel=(x,y,deltaY)=>S('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:0,deltaY});
    // 點一下：按下和放開連著送出，電腦忙的時候才不會變成長按
    /* 自己標明按下和放開差 50 毫秒：電腦很忙時兩個事件會隔很久才送到，被當成長按 */
    pg.tap=p=>{const t=Date.now()/1000,pts=[{x:p[0],y:p[1]}];return Promise.all([S('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts,timestamp:t-.05}),S('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:t})])};
    pg.touch=(type,...pts)=>S('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
    return pg}
  const HELPERS=`globalThis.T={
    // 直接推進 n 幀，不等畫面更新；畫圖很慢，所以每次只畫最後一幀，其他照常計算
    step(n,each){const raf=window.requestAnimationFrame,rf=renderFrame;window.requestAnimationFrame=()=>0;try{for(let i=0;i<n;i++){renderFrame=i===n-1?rf:()=>{};each&&each();frame(last+33)}}finally{window.requestAnimationFrame=raf;renderFrame=rf}},
    calm(){mode='survival';P.fly=false;P.hp=20;P.food=20;clearMobs();for(const k in keys)keys[k]=false},
    // 在空中蓋一塊石頭平台，回傳中心座標
    pad(y=70){const x=Math.floor(P.p.x),z=Math.floor(P.p.z);batch(()=>{for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)for(let c=-6;c<8;c++){const v=c<0?STONE:AIR;if(getBlock(x+a,y+c,z+b)!==v)setBlock(x+a,y+c,z+b,v)}});P.p.set(x+.5,y,z+.5);P.v.set(0,0,0);P.fallY=null;return[x,y,z]}};0`;
  const list=quick?cases.filter(c=>c.quick):cases.filter(c=>c.name.includes(only));if(!list.length)throw new Error('沒有符合的測試');
  /* 一般題目同時跑 5 題（環境變數 JOBS 可調）；第一題（能不能啟動）沒過就不用跑其他的 */
  const one=async c=>{const t=Date.now(),extra=[];let pg,err;
    try{pg=await open(c.mobile);await c.run(pg,async m=>{const q=await open(m);extra.push(q);return q});for(const q of extra){const t=await q.eval('[...tickTold]');if(t.length||q.errors.length)throw new Error('第二個頁面出錯：'+t.join('、')+'\n'+q.errors.join('\n'))}const told=await pg.eval('typeof tickTold==="undefined"?[]:[...tickTold]');if(told.length)throw new Error('這些功能在主迴圈出錯：'+told.join('、')+'\n'+pg.errors.join('\n'));if(pg.errors.length)throw new Error('主控台有錯誤：\n'+[...new Set(pg.errors)].slice(0,5).join('\n'))}catch(e){err=e}
    if(pg)await pg.close().catch(()=>{});for(const q of extra)await q.close().catch(()=>{});if(err)fails++;
    console.log(`${err?'✗':'✓'} ${c.name}（${((Date.now()-t)/1000).toFixed(1)} 秒）${err?'\n    '+String(err.message||err).split('\n').slice(0,process.env.ALL?999:12).join('\n    '):''}`);return!err};
  const T0=Date.now(),rest=[...list];
  if(only||await one(rest.shift())){
    // solo：看手勢時間長短的題目單獨跑，免得電腦忙的時候誤判
    for(const c of rest.filter(c=>c.solo)){await one(c);rest.splice(rest.indexOf(c),1)}
    const pool=async(L,n)=>{await Promise.all(Array.from({length:n},async()=>{while(L.length)await one(L.shift())}))},lay=c=>c.name.startsWith('手機排版');
    // 排版題不畫 3D，多半在等，可以多跑幾題
    await pool(rest.filter(c=>!lay(c)),+process.env.JOBS||(slowBy()>3?3:5));await pool(rest.filter(lay),6)}else if(rest.length)console.log(`- 第一題沒過，跳過其他 ${rest.length} 題`);
  console.log(fails?`\n${fails} 題沒過，共 ${list.length} 題`:`\n全部通過，共 ${list.length} 題，${((Date.now()-T0)/1000).toFixed(0)} 秒`)
}catch(e){fails++;console.error('測試無法執行：'+(e.message||e))}finally{await cleanup()}
process.exit(fails?1:0);
