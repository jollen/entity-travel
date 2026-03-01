# Evolution report — 新增目的地索引（destinations）

- date: 2026-03-01T00:00:00Z
- author: agentic-evolver
- why: 因為使用者常以目的地搜尋靈感，且專案已有 /rss.xml 作為輕量資料來源；本次以最小改動新增靜態目的地頁（client-side RSS 解析）。

acceptance:
- 新增 /destinations/index.html，可由瀏覽器開啟且不回 404。
- 頁面啟動後會嘗試 fetch('/rss.xml')，顯示「載入中…」-> 成功後依 RSS <category> 分群（若無 category，嘗試從 item 標題推斷）並列出該分類下的文章連結；若 RSS 無法載入，顯示友善錯誤訊息。
- static-html verifier 應通過（entry 未變更，且新檔案在 agentic.project.json.snapshot.include 範圍內）。

files changed:
- + destinations/index.html (新增)
- + product/reports/2026-03-01-destinations-feature.md (本報告檔案)
- + product/metrics.json (更新/新增，記錄此次 patch 指標)

verifier:
- note: 此報告產出時未執行遠端 verifier。預期 verifier 可通過：index.html（entry）未修改；新檔案為靜態頁面且不參考不存在的資源（所有外部連結指向現有路徑或 RSS）。

notes:
- 以最小改動為原則，所有行為皆在 client-side 執行，避免新增後端或建置步驟。
- 若需更強的目的地抽取，可在下一輪增加輕量後處理器或把目的地清單放入 data/*.json 以利索引與排序。
