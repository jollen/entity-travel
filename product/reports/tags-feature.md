# Report: 新增標籤索引頁（/tags/）

Why:
- Navbar 已連到 /tags/，但 repository 未提供頁面，static-html verifier 報 missing。
- 使用 RSS 作為唯一資料來源，低風險、可回滾。

What changed:
- 新增 tags/index.html（語意化、SEO 友善、含 noscript fallback）
- 新增 assets/tags.js（client-side renderer，從 /rss.xml 建立標籤清單）

Acceptance / Verification:
- static-html verifier 不應再報 missing for /tags/index.html。
- 在瀏覽器載入 /tags/ 時，會顯示標籤清單或友善訊息；在無 JS 時顯示 noscript 說明。
- 所有資源使用絕對或以 / 開頭的路徑，且 assets/tags.js 已加入。

Files changed:
- + tags/index.html
- + assets/tags.js

Notes:
- 試圖以 HEAD 檢查 /tags/{slug}/ 是否存在；若不可檢查或回傳 404，會將連結改為 /search.html?q={tag}（容錯處理）。

