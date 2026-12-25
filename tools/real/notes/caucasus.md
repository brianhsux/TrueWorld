# 喬治亞與亞塞拜然 `realcaucasus.js`

單檔、兩個世界：`georgia1`（真實比例・喬治亞與葉里溫）、`baku1`（真實比例・巴庫）。頂層名稱一律 `rgz`/`RGZ` 開頭。1 格 = 1 公尺。
尺寸只看過公開網頁的搜尋摘要，沒有逐頁讀測量資料。「記憶值」是沒有查到來源的數字，「估計」是照外觀抓的。沒有使用任何外部圖檔或模型，全部是程式蓋的。

## georgia1（H 224、R 760、G 20）
| 地標 | 實際（公尺） | 遊戲（格） |
|---|---|---|
| baths 硫磺浴場 | 沒查到 | 估計；八個磚圓頂、地下浴池、藍磁磚的彩繪浴場 |
| old 老街 | 沒有固定尺寸 | 長約 97；木陽台老屋、歪斜鐘塔 |
| narikala 納里卡拉要塞 | 母親像 20（記憶值） | 要塞平面是估計；母親像約 20（不含底座） |
| peace 和平橋 | 長 150（記憶值） | 151 |
| metekhi 梅特希教堂 | 沒查到 | 估計 23×17 |
| gergeti 格爾蓋蒂教堂 | 海拔 2170；平面沒查到 | 估計 21×15；**只比起點高 76** |
| svan 石塔村 | 塔約 5×5、高 20～25、3～5 層 | 7×7（下寬上收）、20～25；14 座塔 |
| vardzia 瓦爾齊亞 | 崖長約 500、最多 19 層（也有說 13 層）；教堂 8.2×14.5 | **長最多 190**、13 層；教堂內部 9×15、高約 9 |
| cascade 級聯階梯 | 長 302、寬 50、高約 118、572 階 | 302、51、115、115 階（每階 1 格高）；頂端紀念柱 50 是記憶值 |

## baku1（H 256、R 640、G 16）
| 地標 | 實際（公尺） | 遊戲（格） |
|---|---|---|
| flame 火焰塔 | 182／165／161 | 182／165／161；平面是估計；電梯到約六成高的觀景層 |
| maiden 少女塔 | 高 29.5、直徑 16.5、牆厚 5（都是記憶值） | 約 29、17、5 |
| shirvan 希爾凡沙宮殿 | 宣禮塔約 22（記憶值），其餘沒查到 | 24（含尖頂）；配置是示意 |
| gate 雙城門 | 沒查到 | 估計；城牆 129 長、10 高 |
| heydar 阿利耶夫文化中心 | 高 74；平面沒查到 | 約 73；約 185×90 是估計 |
| eye 摩天輪 | 高 60、30 個車廂 | 約 60、30 |
| carpet 地毯博物館 | 沒查到 | 估計 69 長、27 高 |
| venice 小威尼斯 | 沒查到 | 估計 93×39 |

## 尺寸來源
- 格爾蓋蒂 https://en.wikipedia.org/wiki/Gergeti_Trinity_Church
- 斯瓦涅季石塔 https://en.wikipedia.org/wiki/Svan_towers 、https://madloba.info/en/blog/sights-of-georgia/svan-towers/
- 瓦爾齊亞 https://en.wikipedia.org/wiki/Vardzia 、https://www.ancient-origins.net/node/14619
- 級聯階梯 https://en.wikipedia.org/wiki/Yerevan_Cascade
- 火焰塔 https://en.wikipedia.org/wiki/Flame_Towers
- 阿利耶夫文化中心 https://www.skyscrapercenter.com/building/heydar-aliyev-center/50920
- 海濱大道、摩天輪 https://www.wikipedia.com/wiki/Baku_Boulevard

## 已知不足
- 各地的距離都不是真的。葉里溫在亞美尼亞，放在同一個世界，說明有寫。
- 海濱大道實際長好幾公里（說法從 3.7 到 16 公里以上），只做三小段。
- 級聯階梯裡的手扶梯沒有做，平台後方有小展廳。巴庫國旗桿、纜車沒有做。
- 摩天輪不會轉，也不能搭。
- 巴庫街區的樓房是公式排的實心外殼，不能進去。
- 沒有在手機上跑過。沒有新方塊、新物品、新生物、小遊戲或 Boss。教堂、清真寺和陵墓沒有敵人。

## 成就與工具
- `rgzall1`（高加索通行證）、`rgzall2`（巴庫通行證）。
- `caucasus/quick.js`（純 Node 走路檢查）、`caucasus/ids.sh`（掃兩個世界的未定義方塊）、`caucasus/ids1.sh`（只掃 georgia1）。
