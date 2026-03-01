# Patch report — 新增標籤索引功能 (2026-02-28)

Why:
- 增加站內導覽與發現性，從現有 rss.xml 抽取標籤（低風險、易回滾）。

Acceptance / What changed:
- 新增 /tags/index.html：列出從 /rss.xml 解析出的所有標籤與文章數，點選標籤會導向 /search.html?q=<tag>。
- tags 頁提供可及性提示（aria-label / role / aria-current 在選單中）。
- 首頁已具備標籤雲（先前存在），此 patch 僅新增標籤索引頁與報告/metrics 文件。

Files changed:
- created: tags/index.html
- created: product/metrics.json
- created: product/reports/2026-02-28-tags-feature.md

Verifier:
- static-html entry remains index.html. Asset references unchanged. Please run verifier to confirm (verifier: static-html).

Notes:
- 若需要在所有頁面同步顯示 "標籤" 選單的 aria-current 或相同結構，可在後續小 patch 裡統一更新 header 模組。
