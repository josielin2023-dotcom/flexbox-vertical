import { list } from '@vercel/blob';

/* "vertical/1730000000000-標題~房仲.jpg" → { title, agent }
   舊照片沒有「~」，agent 會是空字串 */
function parse(pathname) {
  const base = pathname
    .replace(/^vertical\//, '')
    .replace(/^\d+-/, '')
    .replace(/\.[^.]+$/, '');
  const [title, agent = ''] = base.split('~');
  return { title, agent };
}

export default async function handler(req, res) {
  try {
    const { blobs } = await list({ prefix: 'vertical/', limit: 1000 });
    const photos = blobs.filter(b => !b.pathname.endsWith('/'));
    // 新的在前面（由新到舊）
    photos.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(
      photos.map(b => ({ url: b.url, ...parse(b.pathname), time: b.uploadedAt }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}