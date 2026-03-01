# Report: 新增搜尋結果頁（search-results.html）

Why
- 補足 header 與搜尋流程的末端：現有站內搜尋建議會導向 /search-results.html，但該檔案缺失。新增一個輕量、可回滾的搜尋結果頁，直接以 /rss.xml 作為索引來源，降低風險且立即可驗證。

What / Acceptance
- 新增檔案：search-results.html
- 使用者可透過瀏覽器開啟 /search-results.html?q=關鍵字，頁面會 fetch('/rss.xml') 並顯示至少一筆與關鍵字匹配的項目（標題與連結）。
- 不修改既有資產引用；仍引用 /assets/site.css 與 /assets/site.js。
- static-html verifier 需求維持：index.html 仍存在，資產路徑未破壞。

Files changed
- + search-results.html
- + product/metrics.json
- + product/reports/2026-03-01-add-search-results.md

Verifier result
- pending — 建議部署或在本機以簡單伺服器啟動後以瀏覽器檢查：
  - 開啟 /search-results.html?q=某字，確定載入 /rss.xml 並顯示結果。

Rollout / Rollback
- 小檔案新增，風險低。若需回滾，移除 search-results.html 即可恢復原狀。

Notes
- 此實作維持最小改動原則（single new file + report/metrics），並遵循只在專案目錄內新增檔案的規範。
