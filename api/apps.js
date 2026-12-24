const apps = require("../apps.json");
const LOGO = "https://i.imgur.com/v5bWHvm.jpeg";
const VIDEO = "https://i.imgur.com/d6zegif.mp4";

module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Vary", "Accept");

  if ((req.headers.accept || "").includes("text/html")) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rocky Chowdhury API</title><link rel="icon" href="${LOGO}">
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;background:#c2185b;color:#fff;font-family:cursive}
video{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}
img{width:180px;height:180px;border-radius:50%;object-fit:cover;border:5px solid #ff9ecb;animation:s 6s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}h1,p{text-shadow:0 2px 8px #000}</style>
<video id="v" autoplay loop muted playsinline preload="auto"><source src="/bg.mp4" type="video/mp4"><source src="${VIDEO}" type="video/mp4"></video>
<img src="${LOGO}" alt="Rocky Chowdhury"><h1>Rocky Chowdhury API</h1><p>${apps.length} apps available</p><p id="t">Tap anywhere for sound</p>
<script>const v=document.getElementById("v"),go=()=>{v.muted=false;v.play().then(()=>t.hidden=true).catch(()=>{v.muted=true;v.play()})};go();addEventListener("click",go)</script>`);
  }
  res.status(200).json({ owner: "Rocky Chowdhury", logo: LOGO, song: VIDEO, count: apps.length, apps });
};
