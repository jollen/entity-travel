# 參與 evolve 指南（static-html）

## 一句話參與（hint）
```bash
LLM_RAW_LOG=1 node ../../scripts/evolve.js --patch --refine 2 --evolutions 3 --riskLevel low --hint "新增標籤頁：/tags/index.html，並在導覽列加入入口"
```

## 你主導（spec）
```bash
node ../../scripts/evolve.js --patch --refine 2 --riskLevel low --spec "Feature: 新增標籤頁
User flow: 從文章點標籤 → 進入標籤頁 → 看到該標籤文章列表
Acceptance Criteria:
- 新增 /tags/index.html 與 /tags/<tag>.html（或 query 版）
- 文章頁顯示標籤並可點擊
- 導覽列新增「標籤」入口
Verification: static-html verifier（entry HTML + asset reference checks）
"
```

## Patch 的語意（edits 錨點）
本系統採用「錨點 find/replace」的增量 patch：
- remove：replace = ""
- insert：replace 需包含原 find 內容（再前/後加文字）
- 若 find 找不到或不唯一，patch 會失敗並不寫入半套內容
