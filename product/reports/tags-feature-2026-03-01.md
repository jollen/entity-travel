# Patch report: 新增標籤索引頁（tags）

- Why: 導航列已連到 /tags/index.html，但專案尚未提供標籤頁。以 RSS 動態產生標籤索引，讓讀者能快速以標籤為入口瀏覽文章。
- What: 新增兩個檔案：
  - tags/index.html：語意化、可存取的標籤頁，會載入 /assets/tags.js
  - assets/tags.js：client-side，fetch /rss.xml，解析 <category>，呈現標籤清單（連到 /search.html?tag=...）
- Files changed:
  - + tags/index.html
  - + assets/tags.js
- Verifier expectations:
  - tags/index.html 存在且能被靜態驗證（index.html 仍為 entry）
  - assets/tags.js 被引用且存在（相對路徑正確）
- Acceptance checklist (手動/自動可檢查):
  - /tags/index.html 檔案存在（pass）
  - 載入時會嘗試 fetch /rss.xml；若失敗會顯示友善錯誤（實作）
  - 成功時顯示標籤列表，點選標籤導向 /search.html?tag=<encoded tag>（實作）

Notes:
- 小步修補，僅新增 2 種檔案（+ 本報告），易回滾。
- 若未提供 rss.xml 或格式不含 <category>，頁面會顯示提示文字。
