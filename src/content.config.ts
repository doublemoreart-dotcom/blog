import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { tagNames, topicNames } from './taxonomy';

const articles = defineCollection({
  // 檔名就是網址；底線開頭的檔案不會發布。
  loader: glob({ pattern: '[^_]*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    // 列表與文末導覽改用的標題，用在開頭相同的系列文章。
    listTitle: z.string().optional(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    // 過高主圖的裁切位置：預設靠上，主體在中間的圖用 center。
    lead: z.enum(['center']).optional(),
    topic: z.enum(topicNames),
    tags: z.array(z.enum(tagNames)).min(1).max(2),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
