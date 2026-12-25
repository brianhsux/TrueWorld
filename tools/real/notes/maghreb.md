# 突尼西亞與利比亞 `realmaghreb.js`

單檔、兩個世界：`tunis1`（真實比例・突尼西亞）、`libya1`（真實比例・利比亞）。頂層名稱一律 `rmb`/`RMB` 開頭。1 格 = 1 公尺。
尺寸只看過公開網頁的搜尋摘要。「估計」是照外觀抓的；「記憶值」是沒有查到來源的數字。沒有使用外部圖檔、模型或高程資料，地形都是公式；地標之間的距離是縮短的。

## tunis1（H 96、R 600、G 20）
| 地標 | 實際（公尺） | 遊戲（格） |
|---|---|---|
| jem 埃爾傑姆競技場 | 147.9×122.2、高 36、場地 64×39、三層、每層 64 拱 | 約 148×123、高 36、場地 64×39、64 拱；缺口的位置和大小是示意 |
| bath 迦太基安東尼浴場 | 冷水廳 47×22（另有來源說 42 長）、留存一根約 15 高的柱子 | 47×22、柱 15；其餘房間的配置是示意 |
| sidi 西迪布賽 | 沒查到 | 估計；街長約 92、高差 12 |
| kair 凱魯萬大清真寺 | 周長約 405、中庭 67×52、宣禮塔底邊 10.67、17 廊 8 間；塔高 31.5（記憶值） | 77×135（周長約 420）、中庭約 71×54、塔底邊 11、高 33（含頂飾） |
| cave 馬特馬塔地穴屋 | 天井直徑 5～10、深最多約 9 | 三個天井，直徑約 11～13、深 8 |

## libya1（H 96、R 600、G 20）
| 地標 | 實際（公尺） | 遊戲（格） |
|---|---|---|
| arch 塞維魯凱旋門 | 四面拱門、八根科林斯柱；尺寸沒查到 | 估計：13 見方、高約 18。沒有做浮雕 |
| thea 大萊普提斯劇場 | 直徑只查到一個旅遊部落格寫 70，來源薄弱 | 直徑約 71、看台高 18（估計）；舞台列柱是示意 |
| ghad 加達梅斯老城 | 房子多為四層、巷子有頂蓋 | **只做兩層加屋頂平台**，81×81 的規則格子；真實巷子是彎的，範圍也大得多 |
| timg 提姆加德（阿爾及利亞） | 凱旋門高約 12、中間門洞高 6、兩側 3.75 | 高 12、門洞 6 和 4；街區只做一小部分，殘牆是示意 |
| gab 加布倫綠洲湖 | 長約 300（使用者投稿）、最深 7.5 | 長約 300、寬約 136（估計）、最深約 7 |

## 尺寸來源
- 競技場 https://www.patrimoinedetunisie.com.tn/en/monuments/the-amphitheatre-of-thysdrus-el-jem/
- 浴場 https://en.wikipedia.org/wiki/Baths_of_Antoninus 、https://www.lonelyplanet.com/points-of-interest/antonine-baths/1000397
- 清真寺 https://en.wikipedia.org/wiki/Great_Mosque_of_Kairouan 、https://patrimoinedetunisie.com.tn/en/monuments/the-great-mosque-of-kairouan
- 地穴屋 https://socks-studio.com/2023/03/26/matmata-underground-dwellings-for-an-extreme-climate/ 、https://en.wikipedia.org/wiki/Matmata,_Tunisia
- 凱旋門 https://www.wikiwand.com/en/articles/Arch_of_Septimius_Severus_(Leptis_Magna) ；劇場年代 https://livius.org/articles/place/lepcis-magna/photos/lepcis-magna-theater
- 加達梅斯 https://en.wikipedia.org/wiki/Old_town_of_Ghadames
- 提姆加德 https://en.wikipedia.org/wiki/Arch_of_Trajan_(Timgad)
- 加布倫 https://en.wikipedia.org/wiki/Gaberoun 、https://coord.info/WMG074

## 已知不足
- 任務寫的「藍色水井綠洲」沒有明確對應的地點，用加布倫湖（烏巴里沙海）代表，另外擺了一口水井。
- 清真寺只有建築，沒有人物和敵人。
- 沒有新方塊、新物品、新生物、小遊戲或 Boss。沒有在手機上跑過。

## 成就與工具
- `rmball1`（突尼西亞通行證）、`rmball2`（利比亞通行證）。
- `quick.js`（純 Node 走一遍）、`ids.sh`（掃未定義方塊）。

## 給其他區的提醒：`BXWD+10`、`BXWD+11` 不是整塊木頭
`BXWD+10` 是松木階梯、`BXWD+11` 是松木台階（半格高），拿來當牆或柱子會透空。整塊的是 `BXWD+8`（松木原木）、`BXWD+9`（松木板）。
我之前做的 caucasus、eastaf、japand、levant、silk、easteu 都有用到 10 或 11，其中不少是當牆、柱子或樑，還沒改。改了可能影響走路路線，要重跑 `test.sh`。
