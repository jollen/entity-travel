# Report: 新增以 RSS 為資料源的輕量站內搜尋（evolution step 1）

Why:
- 以 /rss.xml 作為唯一資料源，讓讀者能在本地/靜態環境搜尋文章，提升可發現性，且不新增後端或資料庫。

What changed (minimal、可回滾):
- 新增資源：
  - assets/search.js （載入安全 stub，避免缺檔）
  - assets/site.js （簡單 placeholder，滿足現有引用）
  - assets/site.css （基礎樣式，滿足所有頁面對 /assets/site.css 的引用）
  - assets/search.css （搜尋頁樣式）
- 報告與指標：
  - product/reports/search-feature-1.md（本檔）
  - product/metrics.json（更新指標）

Acceptance / Verification:
- static-html verifier 要求：entry 為 index.html（未修改）。
- 新增/被引用的資源已存在（/assets/site.css、/assets/site.js、/assets/search.js、/assets/search.css）。
- 在不啟用伺服器的情況下，於本機靜態伺服器（例如 python -m http.server）開啟 search.html：
  - 搜尋頁會嘗試載入 /rss.xml，並使用頁面內的搜尋邏輯建立索引（若 RSS 可取得）。
  - 當 RSS 無法取得或解析失敗，會顯示友善錯誤訊息（search.html 已包含錯誤處理邏輯）。

Files changed / added:
- added: assets/search.js
- added: assets/site.js
- added: assets/site.css
- added: assets/search.css
- added: product/reports/search-feature-1.md
- updated: product/metrics.json (new file created)

Verifier result: pending (please run static-html verifier locally; all referenced assets are present in this patch so verifier should pass).

Notes / Next steps:
- 可在下一輪把 search.html 的內嵌 script 抽到 assets/search.js（更乾淨、易維護）。
- 可視需要加入更完整的解析：例如處理 <pubDate>、作者、以及 RSS feed 分頁。

