# Patch Report: 輕量目的地行程預覽（itineraries）

- date: 2026-03-01
- why: 從現有的 /rss.xml 輕量抽取文章標題/描述/分類，於首頁「目的地精選」顯示可收合的行程預覽，提升首頁實用性與互動。
- acceptance:
  - static-html verifier: index.html 存在，且相對引用 /assets/itineraries.js 可存取。
  - 功能驗收: 在本機或預覽環境開啟 index.html，若 /rss.xml 可取則會在「目的地精選」顯示 0..6 張行程卡片（每張含標題、短摘錄、分類、展開按鈕與閱讀連結）；若 RSS 無法取得則顯示友善錯誤訊息。
  - 無破壞: 未修改既有 DOM 結構（僅新增行程渲染），不應影響搜尋、標籤雲或最新文章區。

- files changed:
  - added: assets/itineraries.js
  - added: product/reports/itineraries-patch-1.md
  - added: product/metrics.json

- verifier result: pending (請執行 static-html verifier)

- notes:
  - 為最小改動只新增前端 JS；樣式採用現有 class 與 minimal 視覺標記（避免影響整體版面）。
  - 若需更明確的視覺樣式，可在後續 patch 將樣式併入 assets/site.css（或新增 assets/itineraries.css）。
