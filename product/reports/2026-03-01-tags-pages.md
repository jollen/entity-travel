# 2026-03-01 — 新增輕量標籤頁

Why
- verifier 與 recent logs 指出 tags/index.html 連到 /tags/coffee/、/tags/walks/ 等頁面，但對應靜態檔案缺失，造成 broken references。為了快速修復並提供使用者標籤入口，新增四個輕量標籤頁作為占位與功能驗證。

What / Acceptance
- 已新增以下檔案：
  - tags/coffee/index.html
  - tags/walks/index.html
  - tags/itineraries/index.html
  - tags/transport/index.html
- 每頁會在載入時向 /rss.xml 查詢並篩選 category 等於頁面 slug（coffee / walks / itineraries / transport），至少能顯示對應文章清單（若 RSS 有對應項）。
- 所有資源引用均使用絕對 /assets/ 路徑，避免相對路徑錯誤。

Files changed
- 新增 6 檔：4 個 tags 頁面 + 本報告檔 + product/metrics.json

Verifier
- static-html verifier 預設 entry 為 index.html（未變更）。
- 目標：通過 static-html 的 entry & asset reference checks（確保新增頁面引用的 /assets/* 檔案存在且路徑為絕對）。

Notes
- 這些頁面為最小可驗證實作，內容與行為保持簡潔，方便後續以範本或自動化腳本批量產生更多標籤頁。
