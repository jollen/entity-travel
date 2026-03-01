# Patch report: RSS-driven 最新文章 與 標籤雲

Why:
- 依據 evolution_spec：利用現有 /rss.xml 作為可信資料源，在前端解析並填充首頁的「最新文章」與「標籤雲」，提升發現性與互動，且屬於低風險小幅改動。

What changed (minimal, incremental):
- 新增 assets/home.js：載入 /rss.xml，並填入 #latest-posts（最多 5 篇）。
- 新增 assets/tag-cloud.js：從 /rss.xml 聚合 category，生成標籤雲連結至 /tags/<tag>.html。
- 新增 product/reports/rss-tagcloud.md（此檔案）以紀錄本次改動。
- 新增 product/metrics.json（初始執行資料）。

Files changed:
- assets/home.js (new)
- assets/tag-cloud.js (new)
- product/reports/rss-tagcloud.md (new)
- product/metrics.json (new)

Acceptance / Verification notes:
- static-html verifier 要求：index.html 需引用的資產存在。index.html 已經含有 /assets/home.js 與 /assets/tag-cloud.js，故本 patch 新增了對應檔案以通過 verifier 的資產存在檢查。
- 行為驗收（瀏覽器）：
  - 若 /rss.xml 可取得且含有 <item>：#latest-posts 會顯示至少 1 筆（實際會顯示最多 5 筆）；驗收時請確認 RSS 有 3 筆以上文章以通過 acceptance 条件。
  - #tag-cloud 會顯示從 RSS category 聚合出的標籤，按次數使用字體大小表示，連結至 /tags/<tag>.html。
  - 若 RSS 無法載入或解析失敗，兩個區塊會顯示友善回退文字（「最新文章暫時無法載入。」「標籤暫時無法載入。」），且不會拋出未捕捉錯誤。
  - 程式碼會嘗試在 DOMContentLoaded 後啟動；並以 try/catch 包裹所有網路與解析工作以防止未捕捉的 Promise rejection。

Notes / Next steps:
- 若希望標籤連回 /posts?tag= 的路由，或希望提供 tag 頁面產生器，可在下一輪 evolution 新增 /tags/index.html 與 /tags/<tag>.html 範本。
- 若 RSS 條目不含 category，可在 RSS 產生端補上或在前端 fallback 至 data/posts.json（如有）以豐富標籤資訊。

Report generated: 2026-03-01T00:00:00Z
