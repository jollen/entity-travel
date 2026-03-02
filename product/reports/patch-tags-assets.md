# Patch Report — 修正 tags 頁面資源參照（最小修補）

Why
- static-html verifier 報告：tags/* 頁面含有相對參照如 "../assets/..." 或 "assets/..."，在非 root 路徑部署時會導致缺失（404）。
- 此修補風險低、可回滾，能讓 tags 頁面正常載入樣式與互動，迅速通過 verifier。

What
- 新增檔案： tags/index.html
  - 使用絕對路徑引用資源（/assets/site.css、/assets/site.js、/assets/tag-cloud.js）以避免相對路徑錯誤。
  - 提供最低限度的標籤列表區塊與無障礙導覽選單。

Acceptance
- static-html verifier 不再回報 tags/* 指向 ../assets/* 或 assets/* 的 missing references；tags/index.html 可正確載入 /assets/ 下的 CSS/JS。

Files changed
- created: tags/index.html
- created: product/reports/patch-tags-assets.md
- created: product/metrics.json

Verifier
- 請執行 static-html verifier（entry: index.html）以確認沒有缺失的資源引用。 

Rollback
- 可經由移除 tags/index.html 或還原至先前 commit 回滾（本次改動僅新增檔案）。
