import{readFile}from'node:fs/promises';
/* 臨時拍照用：SHOTJS=檔案，內容是在頁面裡執行的非同步函式本體；OUT=輸出檔 */
export const cases=[{name:'拍照',mobile:!!process.env.MOB,async run(pg){await pg.size(...(process.env.SZ||'900,560').split(',').map(Number));await pg.load();await pg.play();
  const r=await pg.eval('(async()=>{T.calm();T.pad();'+await readFile(process.env.SHOTJS,'utf8')+'})()');if(r!==undefined)console.log(JSON.stringify(r));await pg.sleep(+process.env.WAIT||1500);await pg.shot(process.env.OUT)}}];
