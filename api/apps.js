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
@keyframes s{to{transform:rotate(360deg)}}h1,p{text-shadow:0 2px 8px #000}#sky{position:fixed;inset:0;z-index:-2;overflow:hidden;background:linear-gradient(160deg,#0b1026,#1a1445 55%,#0a1d37)}
#sky i{position:absolute;width:130vmax;height:130vmax;border-radius:50%;left:-60vmax;top:-60vmax;background:radial-gradient(circle,rgba(139,92,246,.55),transparent 60%);animation:drift 14s ease-in-out infinite alternate}
#sky i:nth-child(2){left:auto;right:-70vmax;top:-20vmax;background:radial-gradient(circle,rgba(56,189,248,.42),transparent 60%);animation-duration:18s}
#sky i:nth-child(3){top:auto;bottom:-75vmax;left:-30vmax;background:radial-gradient(circle,rgba(244,114,182,.4),transparent 60%);animation-duration:22s}
#sky b{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 110px,#cfe8ff,transparent),radial-gradient(2px 2px at 150px 60px,#ffe9b0,transparent);background-size:190px 170px;animation:twinkle 3s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(22vw,16vh) scale(1.15)}}
@keyframes twinkle{from{opacity:.25}to{opacity:.85}}
body{background:#0b1026;color:#c4b5fd}
video#v{inset:auto;left:0;bottom:0;width:1px;height:1px;opacity:0}
img{border-color:#c4b5fd;box-shadow:0 0 36px #8b5cf6}
</style>
<div id="sky" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<video id="v" autoplay loop muted playsinline preload="auto"><source src="/bg.mp4" type="video/mp4"><source src="${VIDEO}" type="video/mp4"></video>
<img src="${LOGO}" alt="Rocky Chowdhury"><h1>Rocky Chowdhury API</h1><p>${apps.length} apps available</p><p id="t">Tap anywhere for sound</p>
<script>const v=document.getElementById("v"),go=()=>{v.muted=false;v.play().then(()=>t.hidden=true).catch(()=>{v.muted=true;v.play()})};go();addEventListener("click",go)</script>`);
  }
  res.status(200).json({ owner: "Rocky Chowdhury", logo: LOGO, song: VIDEO, count: apps.length, apps });
};
