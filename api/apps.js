const apps = require("../apps.json");
const LOGO = "https://i.imgur.com/v5bWHvm.jpeg";

module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Vary", "Accept");
  const id = req.query.id;
  const list = id ? apps.filter((a) => a.id === id) : apps;

  // Browser-e khulle logo page, code theke call korle JSON
  if ((req.headers.accept || "").includes("text/html")) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rocky Chowdhury API</title><link rel="icon" href="${LOGO}">
<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#ffd6ea;color:#c2185b;font-family:cursive">
<img src="${LOGO}" alt="logo" style="width:180px;height:180px;border-radius:50%;object-fit:cover;margin:auto">
<h1>Rocky Chowdhury API 🎀</h1><p>${list.length} apps available 💗</p></body>`);
  }
  res.status(200).json({ owner: "Rocky Chowdhury", logo: LOGO, count: list.length, apps: list });
};
