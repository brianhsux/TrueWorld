# 世界鐵道（trains，字首 rtr／RTR）

1 格 = 1 公尺。車站、橋和列車長度照實際尺寸，地點之間的距離縮短，不同國家放在同一個世界。
數字來自搜尋結果的摘要，沒有逐頁打開原文核對。標「估」的沒查到出處。地形、樹林、街屋都是自己設計的，沒有用高程資料或照片素材。

## 和原規格不同的地方
格蘭芬南高架橋已經在 `highland1`、蘭德瓦薩高架橋已經在 `swiss1`，照「不要重複」的規則換掉：
- 格蘭芬南高架橋 → **格倫芬南車站**，蒸汽火車改成可以搭
- 蘭德瓦薩高架橋 → **布魯西奧螺旋高架橋**，紅色列車改成可以搭

## 列車怎麼運作
- 列車是薄牆的網格模型，不是方塊，所以車寬能照實際尺寸，車廂裡也走得進去。
- 站在月台等車進站，車門滑開後走進去就上車。開車後可以在車廂裡走動、走到隔壁車廂；到站停約 20 秒，從打開的車門下車。
- 所有路線都接成封閉的圈，這是遊戲需要，**實際的鐵路不是圈**。車速、加速度也是為了遊戲調的。
- 站內標示「展示」的列車不會開，但可以進車廂。
- 存檔時人在車上，重新進來會被送回該站月台。

## train1 尺寸表

| 地標 | 實際（來源） | 遊戲 | 估計、想像、沒做的部分 |
|---|---|---|---|
| 安特衛普中央車站 | 鋼棚約 186×66、高 43 [1]（另有 185、44 的說法 [2]）；圓頂 75 [2]；共 14 條軌道：上層 6、地下 7 公尺 4、地下 18 公尺 4 [3] | 鋼棚 187×67、高 43；圓頂頂端 75；上層 6、−1 層 4、−2 層 4 條 | 大廳、塔樓、側翼、中庭、樓梯的平面全部是估；大廳正面簡化；兩旁街屋是通用樣式。站內列車是通用外形，不會開 |
| 東方快車 | Lx 型臥車約 23.5×2.95、高 4.28，原本十間單人房 [4][5] | 每節 23.45×2.95、高 4.2；臥車 2 節（各十間）、餐車、鋼琴酒吧車、行李車 | 火車頭是通用樣式（22.6 長，估）；餐車與酒吧車沒查到尺寸，照臥車；內裝是想像；**車站和路線是想像**；行李車不能進去 |
| 布魯西奧螺旋高架橋 | 長 110、半徑 70、九拱各 10、坡度上限 7% [6] | 長約 110、半徑 70、九拱各 10；坡度約 5.5% | 高低差各來源不一致（10、20、30 都有 [6][7]），遊戲取 20；內圈半徑 50 和外圈是自己接的；車站是想像 |
| 紅色列車 | Allegra 三節共 49.5、寬 2.65 [8] | 前三節 49.5、寬 2.65，加兩節各 16.5 的掛車，全長 82.5 | 掛車沒查到尺寸；外形簡化；五節的排列是自己編的 |
| 格倫芬南車站 | 1901 年、瑞士木屋式站房、兩座月台、信號樓有 15 支控制桿、館內有兩節舊車廂 [9] | 站房 27×10、信號樓 9×6、月台長 129 | 平面、月台長度、天橋全部是估；控制桿只做 7 支 |
| 蒸汽火車 | Black Five 全長 63 英尺 8 吋（19.4）、寬 8 英尺 8 吋 [10] | 19.4 長 | 客車 20.1×2.82 為常見說法，沒查到出處 |

## 實測搭車（在遊戲裡用程式操作玩家走上車、在車廂間走動、到站下車）

| 路線 | 一圈 | 時間 | 結果 |
|---|---|---|---|
| 東方快車 | 1045 | 約 115 秒 | 沒有掉下來、沒有扣血、沿線沒有方塊擋到車、能下車 |
| 紅色列車 | 1324 | 約 171 秒 | 同上（第一次測到鐵路穿過牧場石屋、欄杆太近，已修正再測） |
| 蒸汽火車 | 1028 | 約 121 秒 | 同上 |

另外用程式檢查每節車廂：每扇門都走得出去，相鄰車廂走得通。測試用的是固定的時間間隔，沒有在手機上試。

## train2 尺寸表

| 地標 | 實際（來源） | 遊戲 | 估計、想像、沒做的部分 |
|---|---|---|---|
| Mallard | 長 21.65、寬 2.74、高約 3.99 [11] | 長 21.65、車身寬約 2.6、高約 3.9 | 流線外殼用斜面拼出，細節簡化；駕駛室不能進去 |
| 約克車庫 | 大展廳前身是機車庫，有轉車台 [12] | 展廳 105×81，轉車盤直徑約 24 | **建築和轉車盤都沒查到尺寸，全部是估**；其他四台蒸汽機車是通用樣式，不是特定館藏；0 系只放先頭車 |
| A4 型快車 | 同 Mallard | 同型機車加五節柚木色客車 | 客車尺寸是估；戶外月台和路線是想像 |
| 大吉嶺小火車 | 軌距 0.61；巴塔西亞環線 1919 年完成 [13] | 軌距 0.61；上層圈半徑約 48、高低差 14 | 半徑由一則「一圈約 304 公尺」的搜尋摘要換算，找不到是哪一頁；實際高低差有約 140 英尺（43 公尺）的說法，遊戲**明顯較小**；機車 6.4、客車 8×2.1 是估；內圈半徑約 34 和外圈是自己接的 |
| 巴塔西亞紀念碑 | 圈內有花園和戰爭紀念碑 [13] | 石碑、一座士兵像、花圃，不做任何玩法 | 樣式和大小是估；寶箱放在花園邊 |
| 新幹線 0 系 | 先頭車 25.15、中間車 25、寬 3.383、高 4.49；最初 12 節 [14] | 同左，12 節全長約 300，座位 3+2 | 車頂高度約 4.0，比實際矮約 0.5；車頂冷氣和集電弓沒做；車站不是特定車站，月台、剪票口、街道都是估 |
| 環貝加爾湖鐵路 | 雙線隧道高 8、寬 9 [15]；隧道總長約 9 公里，最長的約 778 [16] | 兩座岬角隧道和北邊山裡的隧道，斷面約 9×8，加一段 25 公尺石造明洞 | 隧道長度縮短，**最長的 778 公尺隧道沒做**；明洞、小站、客車（23.6×3.05）和機車（23.7）都是估；北半圈是為了接成圈而加的 |

## 實測搭車（train2）

| 路線 | 一圈 | 時間 | 結果 |
|---|---|---|---|
| A4 型快車 | 1045 | 約 109 秒 | 沒有掉下來、沒有扣血、沿線沒有方塊擋到車、能下車 |
| 大吉嶺小火車 | 908 | 約 188 秒 | 同上（原本橋上欄杆離車太近，已往外移再測） |
| 新幹線 0 系 | 1600 | 約 120 秒 | 同上，12 節都走得通 |
| 環湖列車 | 1228 | 約 131 秒 | 同上 |

## 已知不足
- 列車會擋住玩家，但不會撞傷人。生物不受列車影響，可能會穿過車身。
- 車廂裡不能坐下，只能站著走動。
- 隧道裡的燈光偏暗。
- 改了 `matO.uniforms.amb` 讓白天的室內亮一點，離開時用 `applyBright()` 還原（做法同 `realtaiwan.js`）。

## 出處
1. https://gracesguide.co.uk/Antwerp_Central_Railway_Station
2. https://dominikgehl.com/antwerp-central-station 、https://www.erih.net/i-want-to-go-there/site/antwerp-central-station
3. https://en.wikipedia.org/wiki/Antwerpen-Centraal_railway_station 、https://www.flickr.com/photos/davydutchy/7011305139/
4. https://sean-reid.github.io/bananas-for-scale/thing/orient-express-car/ （趣味比例網站，只能當參考）
5. https://wikiwand.com/en/Venice_Simplon-Orient-Express
6. https://amusingplanet.com/2013/10/brusio-spiral-viaduct-in-switzerland.html 、https://en.wikipedia.org/wiki/Brusio_spiral_viaduct
7. https://www.myswitzerland.com/en-us/experiences/brusio-circular-viaduct/ 、https://issuu.com/suesskindsgd/docs/flyer_lowpdf
8. https://en.wikipedia.org/wiki/Rhaetian_Railway_ABe_8/12
9. https://en.wikipedia.org/wiki/Glenfinnan_railway_station 、https://portal.historicenvironment.scot/designation/LB312
10. https://collection.sciencemuseumgroup.org.uk/objects/co205797/
11. https://en.wikipedia.org/wiki/LNER_Class_A4 、https://collection.sciencemuseum.org.uk/objects/co205732
12. https://thesciencemuseum.github.io/NRMaudioguide/stops/7 、https://en.wikipedia.com/wiki/National_Railway_Museum
13. https://en.wikipedia.org/wiki/Batasia_Loop
14. https://en.wikipedia.org/wiki/0_Series_Shinkansen
15. https://transsib.ru/kbzd/catalog-kbzd.htm
16. https://en.wikipedia.org/wiki/Circum%E2%80%93Baikal_railway

## 檢查
`test.sh trains` 通過（兩個世界）。`check.sh trains` 這個檔案沒有問題；它列出的 `realjapanb.js`、`realjapanc.js`、`realsouthaf.js` 的 THREE 是別區既有的項目。七條路線都用最終檔案重搭過一圈。沒有跑完整測試，也沒有在手機上試。
