# 越南與緬甸（vietnam，字首 rvn）
1 格 1 公尺。地標之間的距離縮短，放在同一張地圖；山的高度也縮短。程式與圖案都是自己寫的，沒有下載素材，尺寸取自公開網頁。

## hoian1（越南）
| 地標 | 資料 | 遊戲裡 | 備註 |
|---|---|---|---|
| 日本橋 | 長 18，寬 3（另一來源 4.2） | 橋身長 19 格、走道 3 格 | 屋頂高度、小廟大小是估的 |
| 會安老街 | 沒查到 | 街距 42 公尺 | 街道排列是示意，不是真實地圖；含福建會館（估） |
| 順化午門 | 台基長 57.77、側長 27.6、高近 5，全高 14.8 | 59 × 28，台基 5，全高約 17（含屋脊裝飾） | 五座門；比資料高約 2 格，屋頂分法簡化 |
| 太和殿 | 80 根柱；另有來源寫 1,360 平方公尺 | 殿身 45 × 31、80 根柱 | 長寬是估的 |
| 旗台、皇城牆 | 沒查到 | 三層台＋旗桿共 54；城牆 320 × 250 | 估的；皇城只做前半的一部分 |
| 美山聖地 | A1 塔 24 公尺，來源弱，且 A1 已毀 | 最高的塔 28（含塔剎） | 塔高和位置是估的，參考 B、C、D 組，不是測繪圖 |
| 河內火車街 | 兩側房屋距離 4～5（另有說 2） | 5 格 | 只做 200 公尺；米軌查不到來源佐證 |
| 佛手橋 | 長 150（另有 148.6），寬 5，8 跨 | 弧長約 150、寬 5、7 座橋墩 | 手的大小是估的；真實海拔 1,400，這裡的山只有 64 |

## bagan1（緬甸）
| 地標 | 資料 | 遊戲裡 | 備註 |
|---|---|---|---|
| 阿難陀寺 | 主體 53 見方、總長 88、高 51、立佛 9.5、座 2.4 | 53、89、51；佛像連座約 12 | 兩圈迴廊 |
| 他冰瑜寺 | 高 61.3、底邊約 58 | 61；主體 49、含門廊 59 | 上層只能到平台，沒有上層佛堂 |
| 仰光大金塔 | 高 99（不含寶傘）、周長 433、方台 6.4、山丘 51 | 99、方台 6、山丘 51 | 99 已含頂端；另有來源寫周長 460；小塔在門口留空，少於 64 座；平台 274×209 取自 1910 年資料 |
| 烏本橋 | 長 1,209（1.2 公里）、1,086 根柱 | 1,209 | 全長可走，寫在 `col`；柱距、寬度、水面上高度是估的；涼亭 4 座 |
| 茵萊湖 | 湖長約 22 公里；跳貓寺柱高 8 呎 | 一座村子 | 房屋和寶塔大小是估的 |
| 平原小塔 | — | 高 13～21 | 隨機分布，不對應真實的塔 |

## 給合併的人
- 兩個世界：H 160 和 192。單一地標最多約 12 萬次 `p()`，建造最久 26 ms。
- 大金塔的 `br` 是 262（南面長梯），只有 `pad:5` 的小塔種在 `trees` 裡。
- 已知限制：烏本橋很窄，遠景每 8 格取樣，太遠時看不到；走近就會出現。

## 來源
- 日本橋 https://en.wikipedia.org/wiki/Japanese_Bridge 、https://waytovietnam.com/travel-guides/vietnam-tourist-attractions/japanese-covered-bridge.htm
- 午門 https://wikiwand.com/vi/Ng%E1%BB%8D_M%C3%B4n_(Ho%C3%A0ng_th%C3%A0nh_Hu%E1%BA%BF) 、https://loigiaihay.com/van-ban-ngo-mon-theo-le-dinh-phuc-a166321.html
- 太和殿 https://artsandculture.google.com/story/WQLy5ELTLuXLLQ
- 美山 https://vietnamspot.ru/en/blog/hoi-an-my-son 、https://smarthistory.org/my-son-hindu-temple-complex
- 火車街 https://en.wikipedia.org/wiki/Hanoi_Train_Street 、https://authentiktravel.com/the-train-street-in-hanoi-an-unparalleled-ride
- 佛手橋 https://en.wikipedia.org/wiki/Golden_Bridge_(Vietnam) 、https://www.vietnamairlines.com/en/useful-information/travel-guide/golden-bridge-vietnam
- 阿難陀寺 https://en.wikipedia.org/wiki/Ananda_Temple 、https://www.penang-traveltips.com/myanmar/bagan/ananda-temple.htm
- 他冰瑜寺 https://en.wikipedia.org/wiki/Thatbyinnyu_Temple 、https://renown-travel.com/burma/bagan/thatbyinnyu-temple.html
- 大金塔 https://en.wikipedia.org/wiki/Shwedagon_Pagoda 、https://www.lonelyplanet.com/asia/attractions/shwedagon-paya/a/poi-sig/1092872/355738 、https://digi.ub.uni-heidelberg.de/diglit/fergusson1910bd2/0390/text_ocr
- 烏本橋 https://en.wikipedia.org/wiki/U_Bein_Bridge
- 茵萊湖 https://en.wikipedia.org/wiki/Inle_Lake 、https://www.audleytravel.com/us/myanmar/places-to-go/inle-lake
