# A Night on the Water

亞亞 × Danny × Jonathan｜遊艇生日邀請函

- 2027 年 1 月 9 日（六）18:45 集合（台北時間）。
- 在忠孝碼頭集合，詳細登船資訊將由主辦人另行通知。
- Dress Code：全白服裝。

## 本機查看

將整個資料夾放到 `C:\Users\User\Desktop\invite`，雙擊 `index.html` 即可觀看。
若電腦已安裝 Node.js，也可在此資料夾執行 `node preview.cjs`，開啟 `http://127.0.0.1:8766`。

## 修改內容

在 `config.js` 修改主辦人、活動名稱、集合時間、地點、地圖連結（`mapUrl`）、集合備註、行事曆描述與出席回覆連結。
日期保留 `+08:00`，避免國外朋友的手機顯示錯誤的活動時間。畫面固定使用台北時間，行事曆使用對應的 UTC 時間。

封面字母 `YDJ`、詩句、Dress Code 段落，以及分享用的 HTML meta 資訊位於 `index.html`。
想變更全站顏色、字體、動畫或尺寸，編輯 `style.css`。

`rsvpUrl` 預設空白，因此不顯示回覆按鈕。填入你自己的 HTTPS Google 表單等連結後才會顯示。這是靜態網站，不會自行收集出席資料。

## 發布到 GitHub Pages

1. 在 GitHub 建立 repository，例如 `birthday-invite`。
2. 將本資料夾「裡面的檔案」上傳到 repository 根目錄，確保 `index.html` 在最外層，保留 `assets` 子資料夾與 `.nojekyll`。
3. 到 repository 的 Settings → Pages，選擇 Deploy from a branch、`main`、`/ (root)`，儲存。
4. 等待發布完成，從 Pages 的 Visit site 開啟正式網址。一般專案網址形式為 `https://你的帳號.github.io/birthday-invite/`。
5. 用手機開啟正式網址測試拆信、地圖與行事曆，再分享給朋友。

無須 npm install、建置或後端服務。所有資產使用相對路徑，可放在 GitHub Pages 的專案子路徑。
GitHub Free 通常使用公開 repository；發布的邀請函為公開網址。目前已發布於 https://danny0103.github.io/ydj-yacht-invitation/ 。

官方說明：https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## 包含的體驗

- 珍珠白／霧紫信封、浮雕枝葉、封蠟與三階段拆信動畫。
- 原創 SVG 遊艇插畫、水面微光與緩慢漂浮。
- 手機優先排版、滑動進場、重播開場。
- 派對倒數、Google Maps 地圖、ICS 行事曆下載。
- HTTPS 上線後，使用手機原生分享，或複製網址。
- 支援鍵盤、可見焦點與「減少動態效果」設定。

Google Fonts 用於中英文字體；無網路時有系統字體替代。無影片檔、追蹤碼、付費素材或框架依賴。

## 驗證範圍

已檢查 JavaScript 語法、檔案引用、活動時區與行事曆內容，以及拆信／重播狀態邏輯。
此工作階段的本機瀏覽器連線受限，尚未完成實際瀏覽器畫面與真機觸控驗證。請依上方方式開啟查看。


## 人物捲動動畫

`scroll-crew.js` 控制每一段位置、動作、黑白衣服與指向；`app.js` 量測網頁上的船、日期、按鈕及照片位置，捲動時更新人物。人物動作不使用時間循環，因此往回捲動會倒轉；雙手抬起只出現在頁尾參加按鈕。

人物素材位於 `assets/crew-white-actions.webp`（坐姿、側指、下指、跑步）、`assets/crew-black-actions.webp`（站、坐、跳）、`assets/crew-classic.webp`（招手、跳舞、最後抬起）。每張圖由左到右都是亞亞、Danny、Jonathan。

驗證動畫場景、黑白換裝、只在結尾抬手及倒轉行為：

```powershell
node tests/scroll-crew.test.cjs
```

「同意參加」開啟 `config.js` 的 LINE 群組連結，不會自行記錄報名資料。
