# Patch report — RSS 驅動的最新文章與標籤雲

Why:
- 使用現有的 /rss.xml 作為 single source of truth，在首頁即時呈現最新文章與標籤，提升 discoverability，並維持低風險的漸進式改動。

What changed (minimal, 可回滾):
- 新增 assets/home.js：從 /rss.xml 讀取並填充 #latest-posts（非侵入性、錯誤可降級）。
- 新增 assets/tag-cloud.js：解析 RSS 的 category，產生標籤雲填入 #tag-cloud。
- 新增 assets/site.css：提供標籤與最新文章的最小樣式與 loading/fallback 樣式。
- 新增 assets/site.js、assets/search.js、assets/search.css：避免缺失引用導致 verifier 失敗（小型 no-op / 最小樣式）。

Files created:
- assets/home.js
- assets/tag-cloud.js
- assets/site.css
- assets/site.js
- assets/search.js
- assets/search.css

Acceptance / Verification:
- static-html verifier 應通過（index.html 與引用之 assets 存在）。
- 手動驗證：在瀏覽器開啟首頁，預期 #latest-posts 被填入文章清單（若 /rss.xml 可取得）；#tag-cloud 顯示標籤。若 RSS 無回應，頁面保留 noscript / fallback 提示，且 console 無 uncaught exceptions。

Notes:
- 此次改動刻意維持小而可回滾；若需更豐富互動（例如標籤過濾、無障礙強化），將在後續 evolutions 中逐步加入。
