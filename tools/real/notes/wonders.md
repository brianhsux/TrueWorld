# wonders：古代七大奇蹟復原（wonder1、wonder2）

檔案：`game/js/realwonders.js`，和 `DONE.js` 相同。頂層名稱都用 `rwo` 或 `RWM` 開頭（避開羊毛方塊 `RWOOL`）。

這七個（吉薩金字塔除外）都已經不在了，所以**沒有一個是「照實物量」的**。
「查證」= 2026-12-25 搜尋結果裡看到的數字；「記憶」= 沒有在搜尋結果裡看到；「想像」= 沒有可靠資料，自己設計的。
沒有使用任何人的模型、復原圖或文字；釉磚動物是自己畫的小圖。

## 和其他世界重疊的地方
- 宙斯神殿：`realgreeceb.js` 已經有一座。
- 伊絲塔門：`realsilk.js` 已經有一座。
- 這次任務點名要做，所以另外寫了一版，沒有共用程式碼。要精簡的話，可以刪掉其中一邊。

## wonder1（R=620、H=112）
| 地標 | 資料 | 遊戲 | 來源與想像 |
|---|---|---|---|
| 太陽神銅像 | 高約 33（70 肘），台座約 15、直徑至少 18 | 腳到頭頂約 33，台座 15、寬約 21 | 查證。**姿勢、光芒頭冠、披布、確切位置都是想像**；不跨港口 |
| 阿提米絲神殿 | 普林尼：425×225 呎（約 129.5×68.6）、127 根柱子、高約 18 | 129×69、柱高 18、127 根（程式數過） | 查證。考古量到的較小（約 105×55 或 115×55）；**內部柱子的排法、女神像、顏色是想像** |
| 宙斯神殿 | 64.12×27.68、6×13 根、柱高 10.53 | 65×29、6×13 根、柱高 11 | 查證 |
| 宙斯坐像 | 確切高度不明，約 12 | 含底座約 13 | 查證是「約 40 呎」；**細節是想像** |
| 摩索拉斯陵墓 | 總高約 45（普林尼：140 呎）、36 根柱子、24 階、四馬戰車；底約 32×26 | 總高約 45、36 根（程式數過）、底座 39×33 往上縮 | 查證。**24 階併成 8 格；台座的分層和雕像位置是想像** |

## wonder2（R=640、H=128）
| 地標 | 資料 | 遊戲 | 來源與想像 |
|---|---|---|---|
| 亞歷山卓燈塔 | 高 103～118、底約 30 見方、方形／八角形／圓形三段、有斜坡 | 總高 103、底 31 見方 | 查證。各段高度 57／28／10 是記憶；**頂端神像、窗戶、院子是想像** |
| 伊絲塔門 | 前門約 11.5～15，後門明顯更高、沒有數字 | 前門牆 13、塔 16；後門牆 20、塔 27 | 前門查證；**後門高度是推測** |
| 空中花園 | 狄奧多羅斯：像劇場一樣往上，高約 20 | 121 見方、五層、高 25 | 高度查證；120 見方是記憶。**遺址沒有找到，是否存在也有爭議，整座是想像** |
| 巴比倫塔廟 | 底約 91 見方、泥板記載高約 91、七層；學者認為實際可能約 66 | 底 91 見方、頂 90、六層加神殿 | 底和總高查證；第一、二層高度 33／18 是記憶。**照泥板的高度做，顏色和上層階梯是想像** |

## 走法
- 燈塔：另外把光柱拿掉測過，只靠斜坡和階梯也能從地面走到燈室。
- 塔廟：從大階梯可以一路走到頂端神殿。

## 沒做的部分
- 地標之間的距離和方位不是真的；希臘四個、亞歷山卓和巴比倫各放在同一個世界。
- 吉薩金字塔沒有重做（`realegypt.js` 已經有）。
- 神殿的浮雕、山牆雕像只用色塊帶過；陵墓的雕像只放了少數。
- 空中花園的水車或螺旋抽水機沒有做。
- 蓋造時間只在 node 量過，沒有在遊戲裡量。

## 參考網頁
- 太陽神銅像：https://EN.wikipedia.com/wiki/Colossus_of_Rhodes 、 https://www.worldhistory.org/Colossus_of_Rhodes/
- 阿提米絲神殿：https://www.worldhistory.org/Temple_of_Artemis_at_Ephesus/ 、 https://penelope.uchicago.edu/encyclopaedia_romana/greece/paganism/artemis.html
- 宙斯：https://en.wikipedia.org/wiki/Temple_of_Zeus,_Olympia 、 https://www.worldhistory.org/Statue_of_Zeus_at_Olympia/
- 陵墓：https://www.worldhistory.org/Mausoleum_at_Halicarnassus/ 、 https://livius.org/articles/place/halicarnassus-bodrum/mausoleum-of-halicarnassus
- 燈塔：https://en.wikipedia.org/wiki/Lighthouse_of_Alexandria 、 https://structurae.net/en/structures/lighthouse-of-alexandria
- 伊絲塔門：https://Www.Wikipedia.org/wiki/Ishtar_Gate 、 https://worldhistory.org/Ishtar_Gate
- 空中花園：https://www.worldhistory.org/Hanging_Gardens_of_Babylon/
- 塔廟：https://www.Wikipedia.com/wiki/Etemenanki 、 https://archeologie.culture.gouv.fr/orient-cuneiforme/en/what-it-tells-us-0
