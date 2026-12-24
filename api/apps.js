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
.magic{position:absolute;text-shadow:0 0 8px currentColor,0 0 16px currentColor;animation:magic ease-in-out infinite}
@keyframes magic{0%,100%{transform:translate(0,30px) scale(.3) rotate(0);opacity:0}50%{transform:translate(18px,-30px) scale(1.2) rotate(180deg);opacity:1}}
.shoot{position:absolute;width:110px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,currentColor);opacity:0;animation:shoot linear infinite}
@keyframes shoot{0%{transform:rotate(25deg) translateX(-150px);opacity:0}5%{opacity:1}25%,100%{transform:rotate(25deg) translateX(320px);opacity:0}}
#sky i{animation:none}
#sky::after{content:"";position:absolute;right:9%;top:12%;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,#fff 0 22%,rgba(196,181,253,.55) 30%,transparent 70%)}
.magic{text-shadow:0 0 8px currentColor}
header,nav{backdrop-filter:none;background:rgba(18,18,48,.92)}
.app{content-visibility:auto;contain-intrinsic-size:auto 78px}
#sky::after{right:11%;top:13%;width:84px;height:84px;background:none;box-shadow:inset -22px -10px 0 0 #ffeaa7;transform:rotate(-12deg);filter:drop-shadow(0 0 14px #ffe08a);animation:moon 6s ease-in-out infinite alternate}
@keyframes moon{to{transform:translateY(14px) rotate(4deg)}}
#sky::before{content:"";position:absolute;z-index:1;left:-60%;width:160%;top:20%;height:170px;background:radial-gradient(ellipse 90px 26px at 25% 40%,rgba(220,225,255,.28),transparent),radial-gradient(ellipse 130px 34px at 62% 70%,rgba(220,225,255,.2),transparent),radial-gradient(ellipse 70px 22px at 85% 25%,rgba(255,215,240,.22),transparent);animation:cloud 40s linear infinite alternate}
@keyframes cloud{to{transform:translateX(55%)}}
#sky b::after{content:"";position:absolute;inset:0;background-image:radial-gradient(2px 2px at 40px 90px,#fff,transparent),radial-gradient(1px 1px at 100px 20px,#ffd9f0,transparent),radial-gradient(1.5px 1.5px at 130px 140px,#fff,transparent);background-size:160px 190px;animation:twinkle 2s ease-in-out .9s infinite alternate}
body{background:#000}
#sky{background:linear-gradient(#000 0%,#02030a 60%,#070b1c 100%)}
#sky i,#sky::before{display:none}
#sky::after{right:9%;top:12%;width:100px;height:100px;border-radius:50%;transform:none;filter:none;background:radial-gradient(circle at 32% 35%,rgba(150,150,140,.55) 0 9%,transparent 11%),radial-gradient(circle at 62% 58%,rgba(150,150,140,.5) 0 13%,transparent 15%),radial-gradient(circle at 45% 76%,rgba(150,150,140,.45) 0 7%,transparent 9%),radial-gradient(circle at 70% 28%,rgba(150,150,140,.4) 0 6%,transparent 8%),radial-gradient(circle at 40% 40%,#fffef5,#e8e4cf 70%,#c9c5ae);box-shadow:0 0 25px 6px rgba(255,252,220,.55),0 0 80px 30px rgba(200,210,255,.2)}
#sky canvas{position:absolute;inset:0;width:100%;height:100%}
</style>
<div id="sky" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<script>
(()=>{const sky=document.getElementById("sky");
for(let layer=0;layer<3;layer++){const c=document.createElement("canvas"),x=c.getContext("2d"),r=Math.min(devicePixelRatio||1,2),w=screen.width,h=screen.height;
c.width=w*r;c.height=h*r;x.scale(r,r);
for(let i=0;i<(layer?90:420);i++){x.globalAlpha=.35+Math.random()*.65;x.fillStyle=["#fff","#fff","#cfe0ff","#fff1c4"][i%4];x.beginPath();x.arc(Math.random()*w,Math.random()*h,Math.random()*(layer?1.5:.9)+.25,0,7);x.fill()}
if(layer)c.style.animation="twinkle "+(layer*1.3)+"s ease-in-out infinite alternate";
sky.prepend(c)}})();
</script>
<script>
(()=>{const sky=document.getElementById("sky"),colors=["#fff","#ffe9a8","#f9a8d4","#a5b4fc","#7dd3fc"];
function spark(cls,i){const s=document.createElement("span");s.className=cls;
const c=colors[i%colors.length];s.style.color=c;s.style.left=Math.random()*100+"%";s.style.top=Math.random()*(cls==="shoot"?45:100)+"%";
s.style.animationDelay=-Math.random()*8+"s";s.style.animationDuration=(cls==="shoot"?5:4)+Math.random()*5+"s";
if(cls==="magic"){s.textContent=["✦","✧","•","✨"][i%4];s.style.fontSize=8+Math.random()*18+"px"}sky.append(s)}
for(let i=0;i<24;i++)spark("magic",i);for(let i=0;i<2;i++)spark("shoot",i)})();
</script>
<audio id="v" src="${VIDEO}" loop preload="auto"></audio>
<img src="${LOGO}" alt="Rocky Chowdhury"><h1>Rocky Chowdhury API</h1><p>${apps.length} apps available</p><p id="t">Tap anywhere for sound</p>
<script>const v=document.getElementById("v"),go=()=>{v.muted=false;v.play().then(()=>t.hidden=true).catch(()=>{})};go();addEventListener("click",go)</script>`);
  }
  res.status(200).json({ owner: "Rocky Chowdhury", logo: LOGO, song: VIDEO, count: apps.length, apps });
};
