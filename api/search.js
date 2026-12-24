// Free app catalog (Apple iTunes Search API, no key needed)
module.exports = async (req, res) => {
  const q = String(req.query.q || "games").slice(0, 50);
  try {
    const r = await fetch(`https://itunes.apple.com/search?entity=software&country=us&limit=100&term=${encodeURIComponent(q)}`);
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    res.setHeader("Cache-Control", "s-maxage=86400");
    res.status(200).json({
      apps: data.results.map((a) => ({
        name: a.trackName,
        icon: a.artworkUrl512,
        category: a.primaryGenreName,
        type: (a.genres || []).includes("Games") ? "game" : "app",
      })),
    });
  } catch (e) {
    res.status(502).json({ apps: [] });
  }
};
