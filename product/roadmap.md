# Roadmap（以 evolve 迭代為單位）

## 下一步（建議 3 輪）
- R1：新增標籤頁
  - 檔案：`tags/index.html`、（可選）`tags/<tag>.html` 或 query-based
  - 變更：從 `data/posts.json` 反向索引 tags，提供文章列表
  - 驗收：可從文章標籤點擊進入標籤頁；標籤頁列表正確

- R2：目的地資料檔與自動生成
  - 檔案：`data/destinations.json`、更新 `destinations/index.html`
  - 變更：目的地清單由資料檔渲染，顯示文章數與簡介
  - 驗收：新增一個目的地資料後，列表頁可顯示且可連到目的地頁

- R3：文章導覽（上一篇/下一篇）＋目錄（TOC）
  - 檔案：`assets/site.js`、文章模板頁（既有 posts）
  - 變更：依 date 排序建立 prev/next，並在文章頁顯示；TOC 以 h2/h3 生成
  - 驗收：文章頁有導覽連結；TOC 可點擊跳轉

## 長期
- 相片集（lightbox）與圖說
- 路線卡（交通、季節、預算）
- RSS/sitemap 自動生成腳本（如需）
