# bavaria 地區（`real/bavaria/game/js/realbavaria.js`，定案版 `DONE.js`）

全域名稱字首：`rbv`/`RBV`（巴伐利亞和共用）、`rbm`/`RBM`（莫斯科）。沒有改其他檔案。
**載入順序**：排在 `realgermany.js`、`realaustria.js`、`realpoland.js` 後面，共用它們的小工具（`rde*`、`rau*`、`rpo*`）。
標「估計」的是查不到可靠數字、照照片比例推算的；「憑記憶」是我知道但這次沒查到來源的。全部用程式蓋出來，沒有使用任何下載的模型、貼圖或圖片。

## 世界一：`bavaria1`（H 288、地面 24、R 640）
| 代號 | 地標 | 實際尺寸 | 遊戲尺寸 |
|---|---|---|---|
| munrat | 慕尼黑瑪利亞廣場與新市政廳 | 正面約 100、塔高 85 | 正面 101、塔 85；深 70、簷高 24、舊市政廳塔 55 為估計 |
| munfrk | 慕尼黑聖母教堂 | 長 109、寬 40、塔 98.57 和 98.45 | 長 109、寬 41、兩塔 98；中殿高 31 為估計 |
| rothen | 羅騰堡老城 | 城牆約 3.4～4 公里、高約 9、42～46 座塔 | 牆高 9，一圈縮小成約 650 公尺；市政廳塔 60、西貝爾塔、教堂塔為估計 |
| heidel | 海德堡城堡 | 河谷上方 80 | 80；平面、樓高、塔、大酒桶（8.5×7，憑記憶）為估計 |
| altbr | 海德堡老橋 | 長 200、寬 7、雙塔 28、九個拱 | 長約 200、橋面 7（連欄杆 9）、雙塔 28 |
| nurnb | 紐倫堡城堡 | 城堡岩 200×50、辛威爾塔 41、深井約 50 | 201×51、塔 41、井深 47；岩高 26、其他房子為估計 |
| zugval | 楚格峰纜車谷站 | 尺寸為估計 | 29×19 |
| zugsp | 楚格峰山頂車站 | 海拔 2962、十字架 4.88、纜車支柱 127 | 只做最上面 190 公尺；十字架約 5、支柱約 127；車站為估計 |

## 世界二：`moscow1`（H 144、地面 40、R 620）
| 代號 | 地標 | 實際尺寸 | 遊戲尺寸 |
|---|---|---|---|
| bolsh | 莫斯科大劇院 | 正面八根柱子；觀眾廳約 25×26×21（憑記憶） | 觀眾廳約 27×28×21；外觀 73×96、高約 37 為估計 |
| metro | 共青團地鐵站（環線） | 大廳長 190、寬 10～11、高 9、68 根柱；深約 37（憑記憶） | 191×11×9、深 35；電扶梯做成樓梯 |
| kazan | 喀山克里姆林 | 蘇尤姆別卡塔 58、傾斜約 1.8；救世主塔約 46；清真寺圓頂高 36 直徑 17、宣禮塔 55 | 58 傾斜 2、47、36／17、55；城牆縮小成 225×121，牆高和主教座堂為估計 |
| kizhi | 基日島木教堂 | 主顯聖容教堂高 37、22 個圓頂、約 29×20；代禱教堂 27（另有資料 32）、28×8；鐘樓 30 | 37／22 個、31×23；27、28×9、九個圓頂；鐘樓約 30 |
| baikal | 貝加爾湖冰面 | 薩滿岩近岸 30、遠的 42；冰厚約 0.5～2 | 30／42、冰厚 2 |

宗教與聖地：教堂和清真寺只做外觀與參拜大廳。薩滿岩是當地的聖地，不做攀爬路線，也不放寶箱。

## 尺寸來源
- 慕尼黑：muenchen.de、munich.travel、Wikipedia「New Town Hall (Munich)」「Frauenkirche, Munich」
- 羅騰堡：rothenburg.de、meer.com、travelsignposts.com 等
- 海德堡：Wikipedia「Old Bridge (Heidelberg)」「Heidelberg Castle」、structurae.net、heidelberg.de
- 紐倫堡：nuernberg.de、schloss.bayern.de
- 楚格峰：zugspitze.de（十字架、支柱）
- 大劇院：bolshoi.ru、artsandculture.google.com（柱子和戰車）
- 地鐵：orlova-center.ru、gameasphalt.ru、Wikipedia「Komsomolskaya (Koltsevaya line)」；其中一份的大廳長度可能是在說同名的另一個車站
- 喀山：kazan-kremlin.ru、Wikipedia「Söyembikä Tower」、rusmania.com
- 基日島：Wikipedia「Kizhi Pogost」、whc.unesco.org
- 貝加爾湖：Wikipedia「Shaman Rock」「Lake Baikal」、petapixel.com
都是從搜尋結果的摘要讀到的，沒有逐頁打開原文核對。

## 已知不足
- 各地之間的距離都縮短，實際相隔幾十到幾千公里。
- 沒有做導覽員；街屋只有外觀；纜車、列車和鐘琴不會動。
- 楚格峰只有山頂一段，走上去的山路是為了遊戲加的。基日島實際要搭船，這裡做了木棧橋。

## 測過什麼、沒測什麼
- `test.sh bavaria` 通過；定案版兩個世界各換三組種子，模擬 13 個地標、寶箱和 12 條主要步行路線（包括走上楚格峰、海德堡城堡、走下地鐵站），75 項全過。
- `check.sh bavaria` 在定案前一版跑過，這個檔案沒有問題，只報了 `realjapanb.js`、`realjapanc.js` 的 `THREE`；定案版另外用同樣規則的快速檢查確認過。
- 沒有測：走遍後的成就和獎勵、手機效能（`bavaria1` 高 288）、多人連線。
