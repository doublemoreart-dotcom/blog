import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const topics = ['AI', '設計', '社會與商業'] as const;

const articles = defineCollection({
  // 檔名就是網址；底線開頭的檔案不會發布。
  loader: glob({ pattern: '[^_]*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(topics),
    // 有填：列表直接連到外部文章。沒填：在站內產生全文頁。
    externalUrl: z.url().optional(),
    // 站內全文若已先在別處發表，填原始網址，避免搜尋引擎視為重複內容。
    canonicalUrl: z.url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
