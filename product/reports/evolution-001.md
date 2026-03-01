# Evolution: 新增目的地索引頁 (destinations/index.html)

日期: 2026-03-01

目的: 新增一個輕量的目的地索引頁面，解決目前 header 中指向 /destinations/index.html 的死鏈，並提供讀者以「目的地」為單位瀏覽文章的入口。

變更摘要:
- 新增檔案: destinations/index.html
- 重新使用現有資源: /assets/destinations.js、/assets/site.css、/rss.xml（不修改）

為何要做這個改動:
- 提升可發現性：讓讀者可從目的地維度瀏覽文章。
- 低風險、可回滾：新增一個頁面，若需回滾只要移除該檔即可。
- 漸進式增強：HTML 提供語意結構，client-side JS 負責從 /rss.xml 聚合並渲染內容。

接受條件（驗收標準）:
- /destinations/index.html 檔案已新增且可被 static-html verifier 讀取。
- 檔案使用相對/絕對路徑引用現有資產 (/assets/site.css、/assets/destinations.js)。
- 啟用 JS 時，/assets/destinations.js 能從 /rss.xml 讀取資料並在頁面上渲染（手動驗證）。
- 變更小且可一次回滾。

變更檔案列表:
- destinations/index.html (新增)

驗證結果: pending（請執行 static-html verifier 檢查 entry 與資產引用）

備註:
- 此次改動遵循小步可回滾原則，僅新增 1 個主要頁面與報告檔案與 metrics 更新。
