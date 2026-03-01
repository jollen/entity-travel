# travel-writer-site（static-html）

這是一個可直接部署的靜態網站專案，定位為「旅遊作家網站」。不依賴框架，僅使用原生 HTML/CSS/JS。

## 本機預覽
- `python3 -m http.server 8080`
然後開 `http://localhost:8080/`

## 內容新增（最小流程）
1. 在 `posts/<slug>/index.html` 新增文章頁（照既有結構）
2. 在 `data/posts.json` 增加一筆文章 metadata
3. 首頁、目的地頁、文章頁列表會自動讀取 `data/posts.json`

## 與 evolve 整合
本專案已包含 `agentic.project.json`（type=static-html）。
你可以把它放到 `out/<project>/`，然後執行：

- `LLM_RAW_LOG=1 node ../../scripts/evolve.js --patch --refine 2 --evolutions 3 --riskLevel low --hint "新增標籤頁"`

或直接用 spec：

- `node ../../scripts/evolve.js --patch --refine 2 --riskLevel low --spec "Feature: 新增標籤頁 ..."`
