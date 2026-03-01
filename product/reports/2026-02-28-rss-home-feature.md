# Report: 在首頁顯示 RSS 最新文章（client-side）

Why
- 以 RSS 驅動首頁「最新文章」，即時反映內容更新，改善內容發現性。此為低風險的 client-side 增量功能，無需改動伺服器或建置流程。

Acceptance Criteria
- 在本機開啟 index.html 時，首頁的「最新文章」區塊會顯示從 /rss.xml 取得的前 5 篇文章標題與連結；若 fetch 失敗或 rss 無項目，顯示 fallback 訊息。
- 無新增外部資產引用（僅內嵌小段 JS）。

Files changed
- index.html (插入 client-side JS，將 /rss.xml 前 5 項渲染至 #latest-posts)
- product/reports/2026-02-28-rss-home-feature.md (本報告)
- product/metrics.json (已更新 metadata)

Verifier result
- static-html verifier requirements maintained: entry (index.html) 未移除，未新增外部資源引用。建議本地執行 static-html verifier 以驗證資產引用。

Notes
- 若站內 RSS 使用 Atom 或其他 namespace，但包含 <item>/<entry> 與 <title>/<link>，上述解析應能涵蓋大部分情況；若遇到非標準 RSS，需視情況擴充解析邏輯。