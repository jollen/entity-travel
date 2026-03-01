# 旅遊作家網站（Static HTML）

## 目標
打造一個可長期經營的旅遊作家網站：以文章內容、目的地索引、訂閱（RSS）與搜尋為核心。網站需可離線編輯、可用任何靜態主機部署。

## 風格
- 繁體中文為主
- 乾淨排版、全幅（避免左右框線/小卡）
- 文字可讀性優先：行距、段落留白、目錄導覽
- 不依賴框架；僅用原生 HTML/CSS/JS

## 核心功能（MVP）
1. 首頁：最新文章、精選目的地、訂閱入口
2. 文章頁：目錄、上一/下一篇、標籤
3. 目的地頁：整理文章、地圖連結、交通/季節/預算提示
4. RSS：rss.xml
5. sitemap.xml、robots.txt
6. 站內搜尋：前端小型索引（data/posts.json）

## 內容規格
- 文章以 `data/posts.json` 為索引
- 每篇文章有：title、slug、date、summary、tags、destination、cover（可選）
- 文章 HTML 放在 `posts/<slug>/index.html`
