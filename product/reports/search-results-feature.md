# Feature: 新增淺量級搜尋結果頁

Why
- 在現有站內快速建議之外，使用者需求可直接取得「搜尋結果頁」並分享帶有 q= 的 URL。此功能低風險，並且重用 /rss.xml 作為輕量索引。

What
- 新增兩個檔案：
  - /search-results.html （頁面入口）
  - /assets/search-results.js （client-side 邏輯）

Acceptance / Verification
- index.html 中指向 /search-results.html 的連結不會造成 404（新檔已新增）。
- 開啟 /search-results.html?q=關鍵字 時，會嘗試讀取 /rss.xml（或使用 window.__rssSearchIndex），並以標題、描述、標籤與日期顯示結果。頁面會在 RSS 無法取得時顯示可理解錯誤訊息與返回首頁連結。
- 搜尋輸入與結果列表有適當 ARIA（role=list / role=listitem、aria-live），具備分頁（上一頁/下一頁）與簡單排序（相關性 / 日期）。

Files changed
- 新增 search-results.html
- 新增 assets/search-results.js
- 新增 product/reports/search-results-feature.md
- 新增 product/metrics.json (更新)

Verifier result
- 請以 static-html verifier 驗證 entry index.html 與新增檔案的資源引用。若 rss.xml 可取得，則搜尋行為可手動測試。
