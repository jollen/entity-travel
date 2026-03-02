# Patch: 新增 search-results.html

Why:
- 原始專案在導覽列含有 /search-results.html 的連結，但專案中缺少該檔案，導致 verifier 報錯。
- 使用現有的 /rss.xml 作為輕量索引，可快速提供 client-side 搜尋結果頁，風險低且容易回滾。

Acceptance:
- 已新增 /search-results.html，會讀取 URL 參數 q，並使用 /rss.xml 進行 client-side 篩選；RSS 無法取得時顯示提示。
- 無需新增 server 端依賴，可直接回滾（刪除該檔案）。

Files changed:
- + search-results.html

Verifier:
- static-html verifier 檢查入口（index.html）未被修改；新增檔案放在專案根目錄，且僅引用現有的 /assets/site.css 與 /assets/site.js。

Notes:
- 小步提交，僅新增單一功能頁面與紀錄檔，方便回滾與後續改進。
