// 名稱 → 網址代稱。發布後改代稱會讓舊網址失效。
export const topics = {
  'AI 與科技': 'ai-tech',
  設計: 'design',
  團隊與工作: 'team-work',
  社會與商業: 'society-business',
} as const;

export const tags = {
  'AI 應用': 'ai-applications',
  Web3: 'web3',
  UX: 'ux',
  視覺設計: 'visual-design',
  藝術: 'art',
  影視: 'film-tv',
  設計師職涯: 'design-careers',
  設計管理: 'design-management',
  活動筆記: 'event-notes',
  媒體與內容: 'media-content',
  平台經濟: 'platform-economy',
  消費與品牌: 'consumer-brands',
  台灣觀察: 'taiwan',
} as const;

export type Topic = keyof typeof topics;
export type Tag = keyof typeof tags;

export const topicNames = Object.keys(topics) as [Topic, ...Topic[]];
export const tagNames = Object.keys(tags) as [Tag, ...Tag[]];
