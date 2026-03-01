# Feature: 目的地行程預覽（從 RSS 輕量擷取）

- why: 在首頁「目的地精選」區加入可收合的「行程/小記」預覽，利用現有 /rss.xml 作為輕量資料來源，無後端依賴。小步上線、易回滾。
- acceptance: 靜態驗證（index.html 存在、相對資源可存取）；在本機開啟 index.html 時，#destinations-preview 可顯示 0..N 張行程卡片；RSS 不可得時顯示友善訊息或保留原狀；不破壞既有功能。

files changed:
- index.html (插入載入 /assets/itineraries.js)
- assets/itineraries.js (新增)

verifier:
- static-html verifier: entry=index.html (unchanged)
- expected: pass if assets/itineraries.js exists and index.html references it

notes:
- Implementation is client-side only; styles injected by JS to keep patch minimal.
- If later desired, styles can be moved into assets/site.css and refined.

