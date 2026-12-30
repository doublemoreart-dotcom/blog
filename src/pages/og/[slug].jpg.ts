import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { coverOf, getArticles } from '../../articles';

// 社群平台的分享縮圖：文章第一張圖完整放進 1200×630，空白處補網站底色。
export async function getStaticPaths() {
  const articles = await getArticles();
  return articles.flatMap((article) => {
    const cover = coverOf(article);
    return cover ? [{ params: { slug: article.id }, props: { cover } }] : [];
  });
}

export const GET: APIRoute = async ({ props }) => {
  const image = await sharp(`src/content/articles/images/${props.cover}`)
    .rotate()
    .resize(1200, 630, { fit: 'contain', background: '#07100f' })
    .flatten({ background: '#07100f' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
