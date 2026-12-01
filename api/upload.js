import { put } from '@vercel/blob';

/* 移除路徑不能用的字元（保留中文、標點、emoji），並限制長度 */
const clean = (s) =>
  String(s || '').replace(/[\/\\?#%~\u0000-\u001f]/g, '').trim().slice(0, 30);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const type = req.headers['content-type'] || '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
    return res.status(400).json({ error: '只能上傳 JPG / PNG / WebP 圖片' });
  }

  const title = clean(req.query.title);
  const agent = clean(req.query.agent);
  if (!title || !agent) {
    return res.status(400).json({ error: '請填寫廣告標題與負責房仲' });
  }

  // 標題與房仲名用「~」隔開，存在檔名裡：vertical/時間-標題~房仲.jpg
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const pathname = `vertical/${Date.now()}-${title}~${agent}.${ext}`;

  try {
    const blob = await put(pathname, req, {
      access: 'public',
      contentType: type,
      addRandomSuffix: false,   // 避免在房仲名後面被加上亂數
    });
    res.status(200).json({ url: blob.url, title, agent, time: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}