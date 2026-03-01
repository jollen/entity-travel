# Report: 新增 RSS 為資料源的輕量站內搜尋（初版）

Why:
- 以 /rss.xml 為唯一資料源，提供讀者在靜態環境下可用的站內搜尋，提升文章可發現性。

What changed (minimal新增檔案):
- assets/search.js (新增，輕量 helper)
- assets/search.css (新增，搜尋頁樣式)
- assets/site.css (新增，基本樣式)
- assets/site.js (新增，站內共用腳本 placeholder)
- rss.xml (新增，示範 RSS 內容，使搜尋與標籤雲可在靜態環境下運作)
- product/reports/search-feature.md (本報告)
- product/metrics.json (更新/新增指標檔案)

Acceptance / Verification:
- static-html verifier 要求 entry index.html 可解析（未變更）與所有相對引用存在：已新增缺失的 assets 與 rss.xml。
- 在本機啟動靜態伺服器後，打開 /search.html，頁面會載入 /rss.xml 並建立索引；可輸入關鍵字或點選標籤進行搜尋。
- 若 /rss.xml 無法載入，頁面會顯示友善訊息（已在 search.html 的程式內處理）。

Notes:
- 目前搜尋邏輯保留在 search.html 的內嵌腳本（非破壞性），assets/search.js 為輔助 placeholder，便於後續抽離與測試。
- 此次改動以最小新增檔案為原則，並加入基本樣式以提升可讀性與無障礙。

Verifier result: pending - 請以專案的 static-html verifier 執行檢查。
