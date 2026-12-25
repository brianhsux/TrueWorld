# atlantic：葡萄牙（portugal1）與愛爾蘭（ireland1）

1 格 = 1 公尺。地標本身照實際大小，彼此距離縮短；周圍地形和街區是示意，不是實際街道圖。
「查到」有出處；「估」= 沒查到數字，照照片比例做，不能當成精確尺寸。

## 葡萄牙（10 個地標）
| 地標 | 實際尺寸 | 遊戲尺寸 | 依據 |
|---|---|---|---|
| 路易一世大橋 | 上層 385.25 長、拱跨 172、拱高 44.6 | 385、172、約 45 | 查到（structurae；維基另有 395.25 的說法）；離水高度、寬度、橋塔為估 |
| 聖胡斯塔升降機 | 高 45、空橋 25 長、離地約 32 | 45、25、32 | 查到；平面寬度估 |
| 貝倫塔 | 塔樓高 30 | 本體 30（塔尖 31） | 查到（維基）；稜堡和塔寬為估 |
| 熱羅尼莫斯修道院 | 立面約 300、教堂 92×23、拱頂 25、迴廊 55×55 | 立面 301、教堂 93×23、拱頂約 24、迴廊 55×55 | 常見說法，搜尋兩次都沒查到出處 |
| 牧師塔 | 75～76 | 75 | 查到（visitportugal、Infopédia） |
| 萊羅書店 | 彩色天窗 8×3.5 | 8×3 | 天窗查到；房子大小估 |
| 佩納宮、卡爾莫遺址、主教座堂 | 沒查到 | — | 估；佩納宮格局大幅簡化 |
| 28 號電車 | 車長約 8.4、寬約 2.4 | 會動的車 8.2×2.3；停在起站的 10×4（才走得進去） | 沒查證 |

## 愛爾蘭（6 個地標）
| 地標 | 實際尺寸 | 遊戲尺寸 | 依據 |
|---|---|---|---|
| 莫赫懸崖 | 最高 214、海蝕柱 67 | 214（從海面算）、67 | 查到（cliffsofmoher.ie、維基）；只做約 700 公尺的一段，真的約 14 公里 |
| 奧布萊恩塔 | 沒查到塔本身的高度 | 約 12～14 | 估 |
| 巨人堤道 | 約 4 萬根、最高約 12 | 最高約 12 | 高度查到；真的石柱直徑約半公尺，這裡一格一根，粗一倍、數量少很多 |
| 半便士橋 | 跨 43、寬 3.66、拱起 3.35 | 43（連橋頭 49）、5（走道 3）、3 | 查到（structurae、Grace's Guide） |
| 三一學院長廳 | 長約 65、寬 12.2 | 內部 67、寬 13（連書架） | 長度查到；寬、高、鐘樓為估 |
| 布拉尼城堡 | 底 18.3×11.9、高約 27 | 19×13、27 | 查到（WikiTree、維基）；舊塔位置和高度簡化 |
| 酒館街 | — | — | 估；沒有使用真實店名 |

## 會動的東西和生物
- 葡萄牙：4 輛 28 號電車在斜坡街來回（前面有人會停）、斗羅河上 4 艘運酒帆船。
- 新生物：`ratgal` 幸運花公雞、`ratpuf` 海鸚（都不會攻擊人）；愛爾蘭牧場用現成的羊。
- 成就：`ratall`、`ratirl`。

## 引擎注意
- 包了 `fvLand`、`fvTick`，只對這兩個世界生效：遠景另外畫有顏色的房子，並先蓋好所有地標。
- `ireland1` 的 H 是 256（懸崖需要），區塊比別區高，產生會慢一些。

## 出處
https://structurae.net/en/structures/dom-luis-i-bridge ・ https://en.wikipedia.org/wiki/Dom_Lu%C3%ADs_I_Bridge ・ https://en.wikipedia.org/wiki/Santa_Justa_Lift ・ https://www.wikipedia.org/wiki/Bel%C3%A9m_Tower ・ https://www.visitportugal.com/pt-pt/node/135585 ・ https://www.infopedia.pt/$igreja-dos-clerigos ・ https://gulfnews.com/uae/why-a-million-tourists-visit-one-bookshop-in-portugal-each-year-1.65369610 ・ https://www.cliffsofmoher.ie/about-the-cliffs-of-moher/ ・ https://wikipedia.com/wiki/Cliffs_of_Moher ・ https://mathshistory.st-andrews.ac.uk/Gaz/Giants_Causeway/ ・ https://structurae.net/en/structures/ha-penny-bridge ・ https://gracesguide.co.uk/Liffey_Bridge ・ https://www.tcd.ie/library/old-library/long-room/ ・ https://en.wikipedia.org/wiki/Blarney_Castle

## 已知不足
- 佩納宮、奧布萊恩塔、主教座堂是照印象和比例做的，格局比真的簡單。
- 酒館室內偏暗（光線只從正上方來），已加燈。
- 遊戲實拍沒近看的：牧師塔、卡爾莫遺址內部、起站的電車車廂；只用離線預覽或走路檢查確認過。電車和帆船有拍到畫面，但沒有實際站在前面試電車會不會停。
- 兩種新生物沒有在遊戲裡親眼看過，只確認載入沒有錯誤。
