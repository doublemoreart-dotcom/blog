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
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
