// Free app catalog (Apple iTunes Search API, no key needed)
// Returns full Play-Store-style details: icon, developer, rating,
// reviews, size, age, description and screenshots.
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
        developer: a.artistName || "",
        rating: a.averageUserRating ? Number(a.averageUserRating).toFixed(1) : null,
        reviews: a.userRatingCount || 0,
        size: Number(a.fileSizeBytes) || 0,
        age: a.contentAdvisoryRating || "Everyone",
        description: a.description || "",
        screenshots: (a.screenshotUrls || []).slice(0, 8),
      })),
    });
  } catch (e) {
    res.status(502).json({ apps: [] });
  }
};
