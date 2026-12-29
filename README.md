# dinopeng.com/blog

Dino Peng 的文章精選，發布於 <https://dinopeng.com/blog/>。使用 Astro 產生靜態網頁，合併到 `main` 後由 GitHub Actions 自動上線。

## 新增文章

在 `src/content/articles/` 新增一個 Markdown 檔，檔名使用英文小寫與連字號。範本見 [docs/article-template.md](docs/article-template.md)。

| 類型 | 做法 | 結果 |
|---|---|---|
| 外部文章 | 填 `externalUrl`，不寫內文 | 列表直接連到原文 |
| 站內全文 | 不填 `externalUrl`，在下方寫內文 | 產生 `/blog/<檔名>/` |

- 從精選移除：刪除該檔案。
- 站內全文發布後不要改檔名，否則舊網址會失效。
- 全文若已先在別處發表，填 `canonicalUrl` 指向原文。
- `draft: true` 只會讓文章不出現在網站上。這個 repo 是公開的，草稿內容仍看得到。

## 本機操作

需要 Node.js 22.23.4 以上。

```bash
npm ci
npm run dev    # http://localhost:4321/blog/
npm test       # 建置並檢查連結、RSS
```

## 結構

- `src/content/articles/`：文章，每篇一個檔案
- `src/content.config.ts`：欄位規則與主題清單
- `src/pages/`：列表、文章頁、404、RSS
- `src/styles/global.css`：樣式，色彩沿用首頁
- `astro.config.mjs`：`base` 必須與 repo 名稱 `blog` 相同
