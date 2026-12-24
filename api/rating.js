// Real star rating from the app's Google Play page
const apps = require("../apps.json");

module.exports = async (req, res) => {
  const app = apps.find((a) => a.id === req.query.id);
  if (!app) return res.status(404).json({});
  let rating = null;
  try {
    const r = await fetch(`https://play.google.com/store/apps/details?id=${app.id}&hl=en&gl=US`);
    const m = (await r.text()).match(/"ratingValue":"?([\d.]+)/);
    if (m) rating = Number(m[1]).toFixed(1);
  } catch (e) {}
  const age = rating ? 86400 : 300;
  res.setHeader("Cache-Control", `public, max-age=${age}, s-maxage=${age}`);
  res.status(200).json({ rating });
};
