# 方塊荒原 TrueWorld

用 Three.js（r128）寫的瀏覽器體素沙盒遊戲，純前端。線上直接玩：https://brianhsux.github.io/TrueWorld/（手機也可以，能加入主畫面並離線開啟）。

## 特色

- 無限程序生成地形：平原、叢林、沙漠、雪原、櫻花林、火山、地獄、虛空等生態系
- 創造模式與生存模式：挖掘、合成、熔煉、附魔、釀藥、飢餓與生命值
- 紅石電路、活塞、投擲器、漏斗、礦車軌道等機械
- 上百種生物、Boss、村莊與交易、遺跡與寶藏
- 天氣、季節、極光、日蝕、流星雨等天象事件
- 成就、圖鑑與任務系統
- 洞穴生態、回響深淵、深海溝與潛水艇、虛空外島、無盡之塔等探險內容
- 可以經營自己的村莊：邀請村民、每日生產、逐級升級
- 天賦、村莊聲望、套裝效果與多種武器打法
- 魔法系統：法力值、十七種法杖咒語、元素連擊、魔法秘境維度、妖精與鬼火、法師塔
- 畫質設定：四段渲染解析度（含抗鋸齒、超取樣）與 4 倍解析度 HD 材質
- 鍵盤滑鼠與手機觸控操作

## 執行

```bash
python3 -m http.server 8766
```

然後打開 http://localhost:8766/dev.html（分開載入各個腳本，方便除錯），或 http://localhost:8766/（部署版）。

## 結構

- `index.html`：部署版，由 `dev.html` 把 `js/` 的腳本內嵌進來產生（第一次載入只需幾個請求），不要直接編輯
- `dev.html`：頁面、HUD 與遊戲指南的原始檔，依序載入 `js/` 底下的腳本
- `style.css`：介面樣式
- `js/`：各系統模組（傳統 script，依 `index.html` 的載入順序共用全域範圍）
- `sw.js`、`manifest.webmanifest`、`icons/`：離線支援與加入主畫面
- `test/`：自動測試（不會載入到遊戲裡）

## 測試

```bash
node test/run.mjs
```

會在背景開 Google Chrome 實際跑遊戲，約一分鐘，不需要安裝套件（Node 22 以上）。只跑一部分用 `--only=關鍵字`，題目寫在 `test/cases.mjs`。測試對象是 `index.html`。

## 資料來源

- 鐵力士山與少女峰的地形：瑞士聯邦地形測量局 swisstopo 公開高程資料。
- 玉山的地形：Terrain Tiles（AWS Open Data，底圖為 NASA SRTM）。
- 玉山的步道路線，以及台灣、澳門、德國、中美洲與加勒比海部分建築的輪廓：© OpenStreetMap contributors（ODbL），https://www.openstreetmap.org/copyright
