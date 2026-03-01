# Patch Report: destinations index

why:
- 新增一個輕量的目的地索引頁，從 sitemap.xml 擷取以 /destinations/ 開頭的頁面，提供訪客快速瀏覽目的地清單，提升可用性與 SEO 覆蓋。

what / acceptance:
- 新增檔案：destinations/index.html（非空檔），並在頁面中引用 /assets/destinations.js。
- 新增檔案：assets/destinations.js，會 fetch('/sitemap.xml')、解析 <loc>、過濾以 /destinations/ 為前綴的條目並渲染為連結；fetch 失敗時顯示友善提示「無法載入目的地清單，請稍後再試」。
- static-html verifier 應能通過資源引用檢查（index.html header 已有導覽連向 /destinations/index.html）。

files changed:
- + destinations/index.html
- + assets/destinations.js
- + product/reports/destinations-index.md
- + product/metrics.json

verifier result: pending (請執行 static-html verifier 確認 entry 與資源引用)。

notes:
- 此改動遵守小步可回滾原則（4 個新增檔案），如需撤回可刪除上述檔案。
- 下一步（roadmap）：若希望更友善的顯示，可以把 sitemap 解析結果緩存在 /data/ 或加入簡單摘要（從頁面 meta 描述擷取）。
