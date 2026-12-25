# 兩河流域與特洛伊 `realmesop.js`

單檔、兩個世界：`mesop1`（真實比例・兩河流域）、`troy1`（真實比例・特洛伊與安納托利亞）。頂層名稱一律 `rms`/`RMS` 開頭。1 格 = 1 公尺。
尺寸只看過公開網頁的搜尋摘要。「估計」是照外觀抓的；「記憶值」是沒有查到來源的數字；「復原想像」是現場已經沒有、照考古復原或傳說補的。沒有使用外部圖檔、模型或高程資料，地形是公式，地標之間的距離是縮短的。

## 沒有重複做的
- 烏爾塔廟：`realsilk.js` 已經有了（`ziggur`），所以沒有做。
- 以弗所圖書館：`realeasteu.js` 已經有了（`celsus`），照任務改做佩加蒙劇場。

## mesop1（H 96、R 600、G 20）
| 地標 | 實際（公尺） | 遊戲（格） | 復原想像 |
|---|---|---|---|
| nerg 尼尼微城門（以內爾加勒門為主） | 牆厚約 15、門樓高約 30 | 牆厚 15、高 18（估計），門樓 28＋城垛 | 整座都是當年樣貌；彩色釉磚帶、藍色城垛是想像。人面飛牛的大小是估計 |
| pal 浮雕宮殿（辛那赫里布西南宮） | 全宮約 503×242；浮雕板約 2.4 高 | **只做一個庭院和周圍的廳，97×77**；浮雕帶 3 高 | 房間配置、天花板、家具、色帶都是想像。浮雕用石塊花紋代表，只有一面牆做了動物圖樣 |
| taq 泰西封大拱 | 高約 37、跨距約 26、深約 50（也有說 43.5 或 48）、拱腳厚 7、拱頂厚 1 | 高 37、跨距約 27、深 47、拱腳厚 7 | 現場北側牆面已倒塌，這裡兩側都補齊；牆面寬 93 是估計。王座和地毯是想像 |
| mud 沼澤蘆葦屋 | 會客屋的總長寬高沒查到；拱用約 10 公尺長的蘆葦束，數目是奇數；一般小屋約 2×6×3 | 會客屋約 8×31、11 道拱、高 6（估計）；小屋約 4×7×3 | 島的形狀是示意 |

## troy1（H 128、R 600、G 20）
| 地標 | 實際（公尺） | 遊戲（格） | 復原想像 |
|---|---|---|---|
| troy 特洛伊第六期 | 城牆周長約 550；石牆高約 6、厚 4～5，上層再加 3～4；最大的塔約 18×8；五座城門 | 周長約 550、石牆 6＋泥磚 4、塔 17×9、五座門 | 房屋和平台的配置是示意；現場只剩下部石牆 |
| horse 木馬 | 傳說，沒有實物 | 約 12 寬、18 長、21 高 | **全部是想像** |
| lion 哈圖沙獅門 | 尺寸沒查到；13 世紀前、兩側方塔、拋物線形門道 | 估計：門道寬約 5、高約 6，塔高 14 | 泥磚上層是復原；真實的一頭獅子頭已殘缺，這裡兩頭都做完整 |
| gobe 哥貝克力石陣 | 圍欄直徑 10～30；D 圍欄中央石柱約 5～5.5、共 13 根 | 四個圍欄直徑約 14～20，最大的中央柱高約 6、共 13 根 | 其他三個的柱數和位置是示意；動物浮雕只用深色方塊代表；木棧道是示意，沒有做現代遮棚 |
| perg 佩加蒙劇場 | 看台高 36～37、寬 80、約 78 排 | 高 36、寬約 80、**36 排**（一格一階） | 平台只做約 90 長；山頂的圖拉真神廟是復原，大小是估計 |

## 尺寸來源
- 尼尼微城門 https://www.learningsites.com/Nineveh/NergalGate_Nineveh_home.php 、https://madainproject.com/gates_of_nineveh
- 西南宮 https://oracc.museum.upenn.edu/rinap/rinap3/rinap31introduction/buildingactivitiesatnineveh/index.html 、浮雕板 https://www.britishmuseum.org/collection/object/W_1856-0909-14_6
- 泰西封 https://en.wikipedia.org/wiki/Taq_Kasra 、https://curiosmos.com/archway-of-ctesiphon/
- 蘆葦屋 https://en.wikipedia.org/wiki/Mudhif 、https://www.penn.museum/sites/expedition?p=5434
- 特洛伊 https://archaeology.org/travel/interactivemap-troy/ 、https://digi.ub.uni-heidelberg.de/diglit/tsuntas1897/0425
- 哈圖沙 https://www.worldhistory.org/image/22288/lion-gate-hattusa/
- 哥貝克力 https://penn.museum/documents/publications/expedition/59-3/human-history.pdf 、https://dx.doi.org/10.1017/S0959774319000660
- 佩加蒙 https://ancienttheatrearchive.com/theatre/pergamum-modern-bergama 、https://whitman.edu/theatre/theatretour/pergamum/commentary/pergamum.commentary.htm

## 已知不足
- 沒有人物、敵人、新方塊、新物品、新生物、小遊戲或 Boss。沒有在手機上跑過。
- 哈圖沙的耶爾卡珀土堤和地道沒有做。

## 成就與工具
- `rmsall1`（兩河流域通行證）、`rmsall2`（特洛伊通行證）。
- `quick.js`（純 Node 走一遍）、`ids.sh`（掃未定義方塊）、`chk.py`（語法、重複、未定義常數）。
