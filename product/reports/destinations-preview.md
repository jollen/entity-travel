# Report: destinations-preview feature

Why:
- 使用現有的 RSS 與 sitemap 資源，在首頁加入輕量的「目的地精選」區域，可提升內容發現性而不改動產生流程。

What I changed:
- 新增 /assets/destinations-preview.js：客戶端腳本，會在首頁 (#destinations-preview) 解析 /rss.xml，若 RSS 不足則回退 /sitemap.xml，並顯示最多 6 項目的地摘要（標題、目的地 tag、連結）。

Files changed:
- assets/destinations-preview.js (新增)
- product/reports/destinations-preview.md (新增)
- product/metrics.json (新增/更新)

Acceptance / Verification:
- index.html 已引用 /assets/destinations-preview.js（defer），static-html verifier 應不再報錯資源缺失。
- 行為：若 /rss.xml 可取得且含 category，會以 category 為主要判斷來源，顯示最多 6 項；若 RSS 無法取得或不足，會嘗試 /sitemap.xml；若兩者皆失敗則顯示替代文字「無可顯示的目的地」。

Notes:
- 變更小且可回滾：僅新增一支腳本與紀錄。若需更複雜的分類或樣式，可在下一輪演化中調整 CSS 或以 data/posts.json 為主要索引來源。

