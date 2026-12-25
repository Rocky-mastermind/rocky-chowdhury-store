// Find an app's Android package id from its name, so the Install
// button can open the visitor's own official store (Google Play,
// V-Appstore, Galaxy Store, ...) on the exact app page.
module.exports = async (req, res) => {
  const name = String(req.query.name || "").slice(0, 80);
  if (!name) return res.status(400).json({ id: null });
  let id = null;
  try {
    const r = await fetch(
      `https://play.google.com/store/search?c=apps&q=${encodeURIComponent(name)}&hl=en&gl=US`,
      { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 14)" } }
    );
    const m = (await r.text()).match(/details\?id=([a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+)/);
    if (m) id = m[1];
  } catch (e) {}
  res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
  res.status(200).json({ id });
};
