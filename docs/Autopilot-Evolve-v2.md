# Autopilot Evolve v2（無 hint / 無 spec 的有機生長）

本專案預設啟用 autopilot：

- 每輪 evolve：更新 `product/metrics.json`（文章數、標籤數、目的地數、updatedAt）
- 每 3 輪 evolve：自動更新 `product/roadmap.md`（寫出接下來 3 輪的具體工作）

## 為什麼要這樣做？
當你不提供 `--hint` / `--spec` 時，LLM 需要「方向（vision）」與「下一步（roadmap）」才能穩定產生新增功能為主的演化結果。
Autopilot 讓 roadmap 不會過期，metrics 讓提案更貼近專案現況。

## 設定位置
`agentic.project.json`：

```json
"evolution": {
  "autopilot": true,
  "updateRoadmapEvery": 3,
  "updateMetricsEvery": 1
}
```

## 建議的跑法
```bash
node ../../scripts/evolve.js --patch --refine 2 --evolutions 6 --riskLevel low
```

跑完後請直接打開：

- `product/reports/LATEST-evolution.md`

（這個檔案會指向最新一份 timestamp report）
