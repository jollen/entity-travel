# Report: 新增 client-side 搜尋（以 /rss.xml 作索引）

Why

- 在現有 search.html 上新增一個低風險的 client-side 搜尋功能，使用站內已存在的 /rss.xml 作為內容索引來源，避免引入後端。

What / Acceptance

- 開啟 /search.html 時：若有 query string (?q=關鍵字)，會自動填入搜尋框並顯示結果。
- 頁面載入後（JS 啟用）會取用 /rss.xml，對 title、description、category 做文字比對並呈現結果。
- 若 fetch /rss.xml 失敗或解析錯誤，會呈現友善 fallback 訊息；若使用者關閉 JS，search.html 帶有 <noscript> 提示（不破壞原 HTML）。

Files changed

- 新增 assets/search.js：實作 RSS 解析、搜尋邏輯、結果渲染、query param 支援、無障礙提示。
- 新增 product/reports/search-feature-2026-02-28.md（本檔案）。
- 新增/更新 product/metrics.json（紀錄本次變更摘要）。

Verifier

- static-html verifier 要求：被引用的資產路徑存在。search.html 已經引用 /assets/search.js，故此 patch 新增該檔案以通過資產檢查。

Notes

- 保持變動小且可回滾：僅新增第三方檔案，不改動既有 HTML 結構。
- 若未來需要更進一步：可在 site.css 加入輕量樣式以及支援高亮搜尋字詞。
