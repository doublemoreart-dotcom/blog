# 文章範本

複製以下內容到 `src/content/articles/<英文檔名>.md`。

```markdown
---
title: "文章標題"
description: "一到兩句摘要，會顯示在列表、搜尋結果與 RSS。"
date: 2026-12-29
topic: AI 與科技
tags: [AI 應用, 台灣觀察]

# 以下為選填
# updated: 2027-01-10
# draft: true
---

內文從這裡開始。小標題使用 `##`。

![圖片說明](./images/example.jpg)
```

## 分類與標籤

每篇一個分類、一到兩個標籤，名稱必須與 `src/taxonomy.ts` 完全相同，否則建置會失敗。

- 分類：AI 與科技、設計、團隊與工作、社會與商業
- 標籤：AI 應用、Web3、UX、視覺設計、設計師職涯、設計管理、活動筆記、媒體與內容、平台經濟、台灣觀察

新標籤至少要能用在兩篇文章，先加進 `src/taxonomy.ts` 再使用。

## 圖片

圖片放在 `src/content/articles/images/`，建置時會自動壓縮。
