const net = require("net");
const BOT_TOKEN = "9175006875:AAE_SFWePoN6S7IrNu59JrwUuY6vKM6yjEs";
const ADMIN_UID = "6882953267";
function mqttPublish(topic, payload) {
  return new Promise((resolve) => {
    try {
      const sock = net.connect(1883, "broker.hivemq.com", () => {
        const cid = Buffer.from("rockyadmin" + Date.now());
        const vh = Buffer.concat([Buffer.from([0,4]),Buffer.from("MQTT"),Buffer.from([4,2,0,60])]);
        const pl = Buffer.concat([Buffer.from([0,cid.length]),cid]);
        const connect = Buffer.concat([Buffer.from([0x10, vh.length+pl.length]), vh, pl]);
        const t = Buffer.from(topic), p = Buffer.from(payload);
        const pubBody = Buffer.concat([Buffer.from([0,t.length]), t, p]);
        let len = pubBody.length, lenBytes = [];
        do { let b = len % 128; len = Math.floor(len/128); if (len>0) b|=128; lenBytes.push(b);} while(len>0);
        const pub = Buffer.concat([Buffer.from([0x31, ...lenBytes]), pubBody]);
        sock.write(connect); sock.write(pub);
        setTimeout(()=>{ try{sock.end();}catch(e){} resolve(true); }, 800);
      });
      sock.on("error", ()=>resolve(false));
      setTimeout(()=>resolve(false), 4000);
    } catch(e) { resolve(false); }
  });
}
let bans = [];
async function tg(method, body) {
  try {
    const r = await fetch("https://api.telegram.org/bot" + BOT_TOKEN + "/" + method,
      {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    return await r.json();
  } catch(e) { return {ok:false}; }
}
const menu = {inline_keyboard:[
  [{text:"📢 Announcement",callback_data:"announce"},{text:"🚫 Ban user",callback_data:"ban"}],
  [{text:"✅ Unban user",callback_data:"unban"},{text:"📋 Ban list",callback_data:"list"}],
  [{text:"➕ Add app note",callback_data:"addapp"},{text:"ℹ️ Help",callback_data:"help"}]]};
module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      const hook = await tg("setWebhook", {url:"https://rocky-chowdhury-store-1spu.vercel.app/api/telegram"});
      return res.json({ok:true, bot:"Rocky Store Admin", connected: !!hook.ok});
    }
    let u = req.body || {};
    if (typeof u === "string") { try { u = JSON.parse(u); } catch(e) { u = {}; } }
    const msg = u.message, cb = u.callback_query;
    const fromId = String((msg&&msg.from&&msg.from.id)||(cb&&cb.from&&cb.from.id)||"");
    if (fromId !== ADMIN_UID) return res.json({ok:true});
    const chatId = (msg&&msg.chat&&msg.chat.id)||(cb&&cb.message&&cb.message.chat.id);
    if (cb) {
      await tg("answerCallbackQuery",{callback_query_id:cb.id});
      const prompts = {announce:"Announcement likho: /announce <text>",ban:"Ban korte user ID likho: /ban <id>",
        unban:"Unban korte likho: /unban <id>",addapp:"Notun app note: /addapp <text>",
        list:"Ban list: "+(bans.join(", ")||"khali"),help:"/announce /ban /unban /addapp use koro 🎀"};
      await tg("sendMessage",{chat_id:chatId,text:prompts[cb.data]||"OK",reply_markup:menu});
      return res.json({ok:true});
    }
    const text = (msg&&msg.text)||"";
    if (text.startsWith("/start") || text.startsWith("/menu")) {
      await tg("sendMessage",{chat_id:chatId,text:"🎀 Rocky Store Admin Bot 💋\nButton chap dao:",reply_markup:menu});
    } else if (text.startsWith("/announce ")) {
      await mqttPublish("rocky-store/announce", text.slice(10));
      await tg("sendMessage",{chat_id:chatId,text:"📢 Announcement pathano hoyeche ✅",reply_markup:menu});
    } else if (text.startsWith("/ban ")) {
      const id = text.slice(5).trim(); if(id && !bans.includes(id)) bans.push(id);
      await mqttPublish("rocky-store/bans", bans.join(","));
      await tg("sendMessage",{chat_id:chatId,text:"🚫 Ban hoyeche: "+id,reply_markup:menu});
    } else if (text.startsWith("/unban ")) {
      const id = text.slice(7).trim(); bans = bans.filter(b=>b!==id);
      await mqttPublish("rocky-store/bans", bans.join(","));
      await tg("sendMessage",{chat_id:chatId,text:"✅ Unban hoyeche: "+id,reply_markup:menu});
    } else if (text.startsWith("/addapp ")) {
      await mqttPublish("rocky-store/announce", "🆕 "+text.slice(8));
      await tg("sendMessage",{chat_id:chatId,text:"➕ Add note pathano hoyeche ✅",reply_markup:menu});
    } else if (text) {
      await tg("sendMessage",{chat_id:chatId,text:"🎀 Button chap dao ba /start dao 💋",reply_markup:menu});
    }
    return res.json({ok:true});
  } catch(e) { return res.json({ok:true}); }
};
