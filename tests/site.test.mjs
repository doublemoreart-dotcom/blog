import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), 'utf8');
const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'));

test('產生必要檔案', () => {
  for (const file of ['index.html', '404.html', 'rss.xml', 'sitemap-index.xml', 'favicon.png']) {
    assert.ok(existsSync(new URL(file, dist)), `缺少 ${file}`);
  }
});

test('站內連結與資源都在 /blog/ 底下且存在', () => {
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      assert.ok(url.startsWith('/blog/'), `${page}：${url} 不在 /blog/ 底下`);
      const path = decodeURIComponent(url.slice('/blog/'.length));
      const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
      assert.ok(existsSync(new URL(file, dist)), `${page}：找不到 ${url}`);
    }
  }
});

test('頁內錨點都有對應的標題', () => {
  for (const page of pages) {
    const html = read(page);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes(`id="${decodeURIComponent(id)}"`), `${page}：找不到 #${decodeURIComponent(id)}`);
    }
  }
});

test('分類加總等於文章總數，且每篇文章都有標籤', () => {
  const count = (path) => read(path).match(/class="entry"/g)?.length ?? 0;
  const list = (dir) => pages.filter((page) => page.startsWith(`${dir}/`));
  const total = count('index.html');
  assert.equal(list('topics').reduce((sum, page) => sum + count(page), 0), total);
  assert.ok(list('tags').every((page) => count(page) > 0), '有空的標籤頁');
  const tagged = new Set(list('tags').flatMap((page) => [...read(page).matchAll(/<h4><a href="([^"]+)"/g)].map(([, url]) => url)));
  assert.equal(tagged.size, total);
});

test('列表與 RSS 收錄相同數量的文章', () => {
  const listed = read('index.html').match(/class="entry"/g)?.length ?? 0;
  const feed = read('rss.xml').match(/<item>/g)?.length ?? 0;
  assert.ok(listed > 0, '列表是空的');
  assert.equal(feed, listed);
});

test('每篇文章都能分享自己的網址，且分享縮圖存在', () => {
  const articles = [...read('index.html').matchAll(/<h4><a href="\/blog\/([^"]+)\/"/g)].map(([, slug]) => slug);
  assert.ok(articles.length > 0);
  for (const slug of articles) {
    const html = read(`${slug}/index.html`);
    const url = encodeURIComponent(`https://dinopeng.com/blog/${slug}/`);
    for (const host of ['www.facebook.com', 'social-plugins.line.me', 'www.threads.com', 'x.com', 'www.linkedin.com']) {
      assert.ok(html.split('href="').some((part) => part.startsWith(`https://${host}/`) && part.split('"')[0].includes(url)), `${slug}：缺少 ${host}`);
    }
    const image = html.match(/property="og:image" content="https:\/\/dinopeng\.com([^"]+)"/)?.[1];
    assert.ok(image, `${slug}：缺少分享縮圖`);
    if (image.startsWith('/blog/')) assert.ok(existsSync(new URL(decodeURIComponent(image.slice(6)), dist)), `${slug}：找不到 ${image}`);
  }
});

test('每一頁都有 Google Analytics 追蹤碼', () => {
  for (const page of pages.filter((file) => !/^google[0-9a-f]+\.html$/.test(file))) {
    assert.equal(read(page).split('"G-58P1G2HS6C"').length, 2, `${page}：追蹤碼應該剛好一組`);
  }
});
