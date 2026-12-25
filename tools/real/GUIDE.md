# 真實比例名勝：分區製作說明

遊戲「方塊荒原」是瀏覽器裡的方塊沙盒。玩家用「魔法畫冊」走進主題世界。使用者要的是**真實比例、身歷其境，不要縮小版**：1 格 = 1 公尺。

## 你的工作資料夾
repo 根目錄的 `index.html` 是部署用的內嵌版，開發請用 `dev.html`（分開載入的版本）。先執行 `bash tools/real/setup.sh <地區>`：它會在 `/tmp/real/<地區>` 建一份可以開發的遊戲，並在 `index.html` 掛上 `js/real<地區>.js`。
**只交一個遊戲檔案：`js/real<地區>.js`**，加上 `tools/real/notes/<地區>.md`。不要改 repo 裡的其他檔案。

先讀：`js/realparis.js`、`js/realrome.js`、`js/realamerica.js`（完成的範例）、`js/themes.js`（框架）、`js/farview.js`（遠景）、`js/core.js` 裡的方塊清單（`defB(`）。

## 規則
- **查證實際尺寸**再蓋（可以上網查），長、寬、高都照 1:1。在檔案的註解和 NOTES.md 寫出每個地標的「實際尺寸／遊戲尺寸」。真的放不下的（例如整座大山），不要縮小：只做能做到 1:1 的那一部分（例如山頂、立面、一段城牆），並在 `d` 或 `h` 裡誠實說明。
- 不求數量，求像、求細節、求走進去的臨場感：立面的窗戶、柱列、線腳、屋頂、雕像、室內空間、地面鋪面、周圍街道、行道樹、路燈、河流。空曠的地面很出戲，地標周圍要有相稱的環境。做完一個就拍照看，不像就改。
- 建築要能走進去、能到達高處（樓梯、`LADDER`、`GLIFT` 升降光柱：一直柱 GLIFT 方塊，站進去往上，中途樓層旁邊開口就能走出去）。
- 每個世界一個 `thmAdd({...})`。`k` 用小寫英數且全遊戲唯一（結尾加 1，例如 `rome1`），`real:1`，`H` 是 16 的倍數、最高 640（只給需要的高度，越高越吃記憶體），`R` 世界半徑（最多 1500），`G` 地面高度（建議 12，才有空間往上），`marks` 地標。同一個檔案可以有一到兩個世界。
- `marks` 每個 `{k,n,h 提示,u,w,r 整平與判定的半徑,br 建築超出 r 時的實際半徑,a:[du,dw] 前往時站的位置（要露天的地面；高處才寫第三個數字）,lod:4,g 地面高度（可省）}`。建築範圍一定要在 `br`（或 `r+12`）之內，否則會被切掉。地標之間照 1:1 蓋，互相的距離可以縮短，但不要重疊。
- 蓋法 `build(p)`：`p(u,y,w,方塊,meta)`、`p.box(u0,y0,w0,u1,y1,w1,方塊)`、`p.room`（中空）、`p.disc(u,y,w,r,k|fn,內半徑)`、`p.cone`、`p.lad(u,y0,y1,w,meta)`、`p.chest(u,y,w,面向,等級)`。座標相對地標中心，y=0 是地面。其他可用的全域工具：`gtBall`（橢球）、`twRoof`（四坡屋頂）、`woDome`（洋蔥頂）、`ncPic`（像素圖案）、`hash(a,b,c)`（固定亂數 0~1）。
- 大建築請算好公式，不要逐格硬寫；巨大的實心體改成空心殼（內部不填），一個地標最好在 150 萬次 `p()` 以內、蓋好 0.4 秒內。`col(u,w,set)` 每一柱都會呼叫，要快；同一柱要從 y=0（BEDROCK）填到地面。
- 方塊常數：`BXCO+k` 水泥（0 白 1 淺灰 2 灰 3 黑 4 紅 5 橘 6 黃 7 綠 8 淺藍 9 藍 10 紫 11 粉紅 12 棕）、`BXWD+0/8/16/24` 原木、各 +1 是木板、+2 是樓梯、`BXPN` 玻璃片、`BXPN+1` 鐵欄杆、`BXWA+n` 矮牆、`BXST+n` 樓梯、`SGLASS+k`（0 紅 1 黃 2 藍 3 綠 4 黑）、`SANDSTONE CSAND STONE COBBLE SBRICK MOSSY BRICK TERRA RSAND CALCITE PRISM IRONBLK GOLDL KWARA SHOJI TATAM COPG CU0..CU3 LITW GLASS TGLS NEOB+k GLOW SEALAN LANTERN CHOJI TWLAN LPOST LHEAD ROAD ROADL FENCE LEAVES PINE PINKLEAF GRASS SAND WATER CHAIN BELL BOOKSH BED DTAB BARREL` 等。**不能新增方塊或物品**（編號會存進玩家存檔）。`QUARTZ` 是物品不是方塊。
- 梯子 meta：0 靠北 z−1、2 靠南 z+1、3 靠西 x−1、1 靠東 x+1。寶箱面向：5 南、4 北、1 東、0 西。每個地標至少一個寶箱，要走得到。
- 可以加一到兩種友善的動物或當地人（用 `MOBDEF`，寫法參考 `js/wonder.js`、`js/taiwan.js`；要一起加 `BCW`，能摸的加 `TAPFRIEND`；代號不可以用 `tw` 開頭）。不要做小遊戲、不要做頭目。成就用 `ACHV.push(['代號','名稱','說明'])`，每個世界放一個「全部到過」就好。
- 所有檔案共用同一個全域範圍：頂層名稱一律加你地區的專用字首（例如 `ukT`、`ukCol`、`UKB`），先 `grep` 確認沒人用。`'use strict';` 開頭、單檔、註解用中文，風格跟現有檔案一樣精簡。
- 遊戲內文字用台灣繁體中文，不要提鍵盤或滑鼠按鍵。宗教場所要尊重，不放敵人和惡搞內容。

## 工具（在 repo 根目錄執行）
需要 Node 22 以上和 Chrome 或 Chromium。沒有的話先安裝（例如 `npx playwright install --with-deps chromium`），並設定環境變數 `CHROME` 為執行檔路徑。
- `bash tools/real/check.sh <地區>`：語法、重複名稱。要看到 `CHECK-DONE` 而且沒有錯。
- `bash tools/real/test.sh <地區>`：自動檢查出生點、每個地標走得到、寶箱拿得到、蓋章。一定要全部通過。
- `bash tools/real/photo.sh <地區> <世界代號> 名稱 u,w,du,y,dw,看向高度,時間`：拍一張，相機在 (u+du, 地面+y, w+dw) 看向 (u, 看向高度, w)；時間 0 日出、.2 白天、.5 日落、.75 半夜。用 Read 看印出來的路徑。每個地標至少看遠景、門口平視、室內。

## 完成的標準
1. 檢查和測試通過，照片看起來確實像本尊。
2. `tools/real/notes/<地區>.md`：地標清單、實際尺寸／遊戲尺寸、已知不足。
3. 先求 2～3 個地標做到好就交第一版：把這兩個檔案 commit 到自己的分支 `real-<地區>` 並 push。之後繼續加地標和細節，每個通過測試的階段都再 commit、push 一次。**不要推到 main，不要開 PR，不要合併**，合併由主 session 做。
4. 台灣時間 2026-12-25 15:10（07:10 UTC）前停止新增並推最後一版，用 `date -u` 看時間。
