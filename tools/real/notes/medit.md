# medit：克羅埃西亞一帶與西班牙（croatia1、spain1）

檔案：`game/js/realmedit.js`，和 `DONE.js` 相同。頂層名稱都用 `rmd`／`RMD` 開頭。
測試：2026-12-25 14:33 重跑，`check.sh` 無重複函式，`test.sh` 全部通過。

「查證」= 2026-12-25 搜尋結果裡看到的數字；「記憶」= 沒有在搜尋結果裡看到；「估計」= 自己抓的。
只參考公開網頁上的尺寸數字，沒有使用任何人的模型、圖片或文字。

## croatia1（R=760、H=176）
| 地標 | 實際（公尺） | 遊戲 | 來源 |
|---|---|---|---|
| 杜布羅夫尼克城牆 | 周長約 1940、最高約 25、陸側厚 4～6 | 周長約 1280、高 15～28、厚 5 | 查證；**周長偏短**，外形簡化成圓角長方形 |
| Stradun 大街 | 約 300 | 約 305 | 查證（約數） |
| 鐘樓 | 31 | 31 | 記憶 |
| 明切塔 | 查不到可靠數字 | 高 26（在 20 高的台地上） | 估計 |
| 戴克里先宮 | 約 215×180、鐘樓 57 | 217×181、鐘樓 57 | 鐘樓查證；平面是記憶 |
| 莫斯塔爾古橋 | 拱跨 28.7、寬 4、離水約 20 | 拱跨 29、寬 5（含欄杆）、拱底離水約 20 | 查證 |
| 布萊德湖小島 | 鐘塔 52、99 階 | 鐘塔 52、石梯 31 格長（不是 99 階） | 查證 |
| 布萊德城堡 | 懸崖約 130 | 130 | 記憶 |
| 十六湖 | 大瀑布 78 | 78；湖只做 6 層，每層高 7 | 瀑布查證；其餘估計 |

莫斯塔爾在波士尼亞與赫塞哥維納、布萊德湖在斯洛維尼亞，所以世界名稱寫「克羅埃西亞與鄰居」。

## spain1（R=760、H=176）
| 地標 | 實際（公尺） | 遊戲 | 來源 |
|---|---|---|---|
| 西班牙廣場 | 直徑約 170（米其林寫 200）、塔約 73～80 | 建築內側直徑 156、外側 192、塔 74 | 查證；資料互相不一致 |
| 西班牙廣場運河 | 515 | 約 190 的半圓 | 查證；**偏短** |
| 希拉達塔 | 13.6 見方、高約 104 | 13 見方、104；塔內是真的坡道 | 查證 |
| 塞維利亞主教座堂 | 約 126×83 | 127×83 | 記憶 |
| 塞哥維亞水道橋 | 長 813～818、最高 28.5（含約 6 地基）、167 拱 | 長 819、高 28、約 117 個上層拱 | 查證 |
| 塞哥維亞城堡 | 護城壕 26；塔高沒有可靠數字 | 護城壕 26；胡安二世塔高 36 | 壕查證；塔估計 |
| 托雷多主教座堂 | 120×59、塔 92 | 121×59、塔 92 | 查證 |
| 托雷多城堡 | 約 60 見方 | 61 見方 | 記憶 |
| 隆達新橋 | 長 66、高 98 | 長 69、高 98 | 查證；寬度 13 是估計 |
| 風車 | 孔蘇埃格拉 12 座 | 12 座，每座直徑約 9 | 記憶；大小估計 |

## 沒做的部分
- 地標之間的距離不是真的，方位也沒有照實際。
- 杜布羅夫尼克的聖羅倫斯堡、港口、大教堂沒做；塞維利亞黃金塔、隆達鬥牛場沒做。
- 街屋是程式排出來的，不是真實街道圖。
- 蓋造時間只在 node 量過（最大的戴克里先宮約 0.11 秒），沒有在遊戲裡量。
- 13:36 之後改過峭壁材質、風車葉片和托雷多紅瓦，測試有過，但沒有重拍照片。

## 參考網頁
- https://citywallsdubrovnik.hr/the-city-walls/ 、 https://en.wikipedia.org/wiki/Cathedral_of_Saint_Domnius
- https://structurae.net/en/structures/mostar-bridge 、 https://en.wikipedia.org/wiki/Stari_Most
- https://www.bled.si/en/what-to-see-do/attractions/17 、 https://www.nationalgeographic.com/travel/article/everything-you-should-know-about-plitvice-lakes-national-park-croatia
- https://legacy.visitasevilla.es/en/history/plaza-de-espana 、 https://en.wikipedia.org/wiki/Giralda
- https://en.wikipedia.org/wiki/Aqueduct_of_Segovia 、 https://www.spain.info/es/lugares-interes/catedral-toledo/
- https://structurae.net/en/structures/puente-nuevo 、 https://www.miradormadrid.com/alcazar-de-segovia/
