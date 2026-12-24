// Gets the real app icon from its Google Play page
const apps = require("../apps.json");

module.exports = async (req, res) => {
  const app = apps.find((a) => a.id === req.query.id);
  if (!app) return res.status(404).end();
  let url = `https://www.google.com/s2/favicons?sz=128&domain=${app.domain}`;
  let cache = 300;
  try {
    const r = await fetch(`https://play.google.com/store/apps/details?id=${app.id}&hl=en&gl=US`);
    const html = await r.text();
    const m = html.match(/property="og:image" content="(https:\/\/play-lh\.googleusercontent\.com\/[^"=]+)/);
    if (m) {
      url = `${m[1]}=s180-rw`;
      cache = 604800;
    }
  } catch (e) {}
  res.setHeader("Cache-Control", `public, max-age=${cache}, s-maxage=${cache}`);
  res.writeHead(302, { Location: url });
  res.end();
};
