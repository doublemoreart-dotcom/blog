# dinopeng.com/blog

Dino's Blog，Dino Peng 的個人文章庫，發布於 <https://dinopeng.com/blog/>。使用 Astro 產生靜態網頁，合併到 `main` 後由 GitHub Actions 自動上線。

## 新增文章

在 `src/content/articles/` 新增一個 Markdown 檔，檔名使用英文小寫與連字號。範本見 [docs/article-template.md](docs/article-template.md)。

每個檔案會產生一個全文頁 `/blog/<檔名>/`。文章與圖片都存放在這個 repo，不依賴其他平台。

- 從精選移除：刪除該檔案與它的圖片。
- 文章發布後不要改檔名，否則舊網址會失效。
- `draft: true` 只會讓文章不出現在網站上。這個 repo 是公開的，草稿內容仍看得到。

## 本機操作

需要 Node.js 22.23.4 以上。

```bash
npm ci
npm run dev    # http://localhost:4321/blog/
npm test       # 建置並檢查連結、RSS
```

## 結構

- `src/content/articles/`：文章，每篇一個檔案；圖片在 `images/`
- `src/taxonomy.ts`：分類與標籤清單，以及它們的網址代稱
- `src/content.config.ts`：欄位規則
- `src/pages/`：列表、分類頁、標籤頁、文章頁、404、RSS
- `src/styles/global.css`：樣式，色彩沿用首頁
- `astro.config.mjs`：`base` 必須與 repo 名稱 `blog` 相同
