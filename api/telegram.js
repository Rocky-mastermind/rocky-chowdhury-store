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
        sock.write(connect);
        sock.once("data", () => { sock.write(pub);
          setTimeout(()=>{ try{sock.end();}catch(e){} resolve(true); }, 800); });
      });
      sock.on("error", ()=>resolve(false));
      setTimeout(()=>resolve(false), 4000);
    } catch(e) { resolve(false); }
  });
}

function mqttFetchUsers() {
  return new Promise((resolve) => {
    const users = [];
    try {
      const sock = net.connect(1883, "broker.hivemq.com", () => {
        const cid = Buffer.from("rockyadmin" + Date.now());
        const vh = Buffer.concat([Buffer.from([0,4]),Buffer.from("MQTT"),Buffer.from([4,2,0,60])]);
        const pl = Buffer.concat([Buffer.from([0,cid.length]),cid]);
        sock.write(Buffer.concat([Buffer.from([0x10, vh.length+pl.length]), vh, pl]));
        const topic = Buffer.from("rocky-store/users-list/#");
        const subBody = Buffer.concat([Buffer.from([0,1,0,topic.length]), topic, Buffer.from([0])]);
        sock.write(Buffer.concat([Buffer.from([0x82, subBody.length]), subBody]));
      });
      let buf = Buffer.alloc(0);
      sock.on("data", (d) => {
        buf = Buffer.concat([buf, d]);
        while (buf.length > 2) {
          const type = buf[0] >> 4;
          let len = 0, mult = 1, i = 1;
          while (i < buf.length) { const b = buf[i++]; len += (b & 127) * mult; mult *= 128; if (!(b & 128)) break; }
          if (buf.length < i + len) break;
          const body = buf.slice(i, i + len);
          buf = buf.slice(i + len);
          if (type === 3 && body.length > 2) {
            const tl = body.readUInt16BE(0);
            const topic = body.slice(2, 2 + tl).toString();
            const payload = body.slice(2 + tl).toString();
            const id = topic.split("/").pop();
            const name = payload.split("\t")[0];
            if (id && name && !users.find(u => u.id === id)) users.push({id, name});
          }
        }
      });
      sock.on("error", () => resolve(users));
      setTimeout(() => { try{sock.end();}catch(e){} resolve(users); }, 3500);
    } catch(e) { resolve(users); }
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
const replyKeyboard = {keyboard:[
    [{text:"👥 Users"},{text:"📊 Stats"}],
    [{text:"🚫 Ban list"},{text:"✏️ Rename"}],
    [{text:"🔴 App OFF"},{text:"🟢 App ON"}],
    [{text:"➡️ More"},{text:"⬅️ Back"}]],resize_keyboard:true};
const replyKeyboard2 = {keyboard:[
    [{text:"🔒 Community Lock"},{text:"🔓 Community Unlock"}],
    [{text:"🤖 AI OFF"},{text:"🤖 AI ON"}],
    [{text:"📞 Call OFF"},{text:"📞 Call ON"}],
    [{text:"📢 Announcement"},{text:"➕ Add app"}],
    [{text:"⬅️ Back"}]],resize_keyboard:true};
const menu = {inline_keyboard:[
  [{text:"📢 Announcement",callback_data:"announce"},{text:"🚫 Ban user",callback_data:"ban"}],
  [{text:"✅ Unban user",callback_data:"unban"},{text:"📋 Ban list",callback_data:"list"}],
  [{text:"➕ Add app note",callback_data:"addapp"},{text:"ℹ️ Help",callback_data:"help"}],
  [{text:"👥 Users (name dekhe ban)",callback_data:"users"},{text:"✏️ Rename user",callback_data:"rename"}],
    [{text:"🔴 App OFF (maintenance)",callback_data:"maint_on"},{text:"🟢 App ON",callback_data:"maint_off"}],
    [{text:"📊 Stats",callback_data:"stats"},{text:"🎀 Menu",callback_data:"menu"}],
    [{text:"🔒 Community Lock",callback_data:"community_lock"},{text:"🔓 Community Unlock",callback_data:"community_unlock"}],
    [{text:"🤖 AI OFF",callback_data:"ai_off"},{text:"🤖 AI ON",callback_data:"ai_on"}],
    [{text:"📞 Call OFF",callback_data:"call_off"},{text:"📞 Call ON",callback_data:"call_on"}]]};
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
      if (cb.data === "users") {
        const users = await mqttFetchUsers();
        if (!users.length) {
          await tg("sendMessage",{chat_id:chatId,text:"👥 Ekhono kono user joma hoy nai. User Community te name+photo dile ekhane ashbe 🎀",reply_markup:menu});
        } else {
          const rows = users.slice(0,30).map(u => [{text:"🚫 Ban: "+u.name, callback_data:"banid:"+u.id}]);
          await tg("sendMessage",{chat_id:chatId,text:"👥 Community users ("+users.length+")\nName dekhe ban korte button chap dao:",reply_markup:{inline_keyboard:rows}});
        }
        return res.json({ok:true});
      }
      if (cb.data.startsWith("banid:")) {
        const id = cb.data.slice(6); if(id && !bans.includes(id)) bans.push(id);
        await mqttPublish("rocky-store/bans", bans.join(","));
        await tg("sendMessage",{chat_id:chatId,text:"🚫 Ban hoyeche ✅ Unban korte /unban "+id,reply_markup:menu});
        return res.json({ok:true});
      }
      if (cb.data === "maint_on" || cb.data === "maint_off") {
        await mqttPublish("rocky-store/maintenance", cb.data === "maint_on" ? "on" : "off");
        await tg("sendMessage",{chat_id:chatId,text:cb.data==="maint_on"?"🔴 App OFF kore deoya hoyeche, sobar app e owner inbox dekhabe":"🟢 App ON kore deoya hoyeche, sob cholbe",reply_markup:menu});
        return res.json({ok:true});
      }
      const ctl = {community_lock:["rocky-store/control/community","lock","🔒 Community lock hoyeche"],
        community_unlock:["rocky-store/control/community","unlock","🔓 Community unlock hoyeche"],
        ai_off:["rocky-store/control/ai","off","🤖 AI OFF hoyeche"],
        ai_on:["rocky-store/control/ai","on","🤖 AI ON hoyeche"],
        call_off:["rocky-store/control/call","off","📞 Call OFF hoyeche"],
        call_on:["rocky-store/control/call","on","📞 Call ON hoyeche"]};
      if (ctl[cb.data]) {
        await mqttPublish(ctl[cb.data][0], ctl[cb.data][1]);
        await tg("sendMessage",{chat_id:chatId,text:ctl[cb.data][2],reply_markup:menu});
        return res.json({ok:true});
      }
      if (cb.data === "stats") {
        const us = await mqttFetchUsers();
        await tg("sendMessage",{chat_id:chatId,text:"📊 Rocky Store Stats\n👥 Users: "+us.length+"\n🚫 Banned: "+bans.length,reply_markup:menu});
        return res.json({ok:true});
      }
      const prompts = {announce:"Announcement likho: /announce <text>",ban:"Ban korte user ID likho: /ban <id>",
        unban:"Unban korte likho: /unban <id>",addapp:"Notun app note: /addapp <text>",
        list:"Ban list: "+(bans.join(", ")||"khali"),help:"/announce /ban /unban /addapp /rename use koro 🎀",rename:"Likho: /rename <id> <notun name>"};
      await tg("sendMessage",{chat_id:chatId,text:prompts[cb.data]||"OK",reply_markup:menu});
      return res.json({ok:true});
    }
    const text = (msg&&msg.text)||"";
    const rk = {"🔴 App OFF":["rocky-store/maintenance","on","🔴 App OFF hoyeche"],
      "🟢 App ON":["rocky-store/maintenance","off","🟢 App ON hoyeche"],
      "🔒 Community Lock":["rocky-store/control/community","lock","🔒 Community lock"],
      "🔓 Community Unlock":["rocky-store/control/community","unlock","🔓 Community unlock"],
      "🤖 AI OFF":["rocky-store/control/ai","off","🤖 AI OFF"],
      "🤖 AI ON":["rocky-store/control/ai","on","🤖 AI ON"],
      "📞 Call OFF":["rocky-store/control/call","off","📞 Call OFF"],
      "📞 Call ON":["rocky-store/control/call","on","📞 Call ON"]};
    if (text === "➡️ More") {
      await tg("sendMessage",{chat_id:chatId,text:"➡️ Next part:",reply_markup:replyKeyboard2});
      return res.json({ok:true});
    }
    if (text === "⬅️ Back") {
      await tg("sendMessage",{chat_id:chatId,text:"[ CONTROL PANEL CLOSED ]",reply_markup:{remove_keyboard:true}});
      return res.json({ok:true});
    }
    if (rk[text]) {
      await mqttPublish(rk[text][0], rk[text][1]);
      await tg("sendMessage",{chat_id:chatId,text:rk[text][2],reply_markup:replyKeyboard});
      return res.json({ok:true});
    }
    if (text === "👥 Users") {
      const us = await mqttFetchUsers();
      if (!us.length) {
        await tg("sendMessage",{chat_id:chatId,text:"Ekhono kono user joma hoy nai",reply_markup:replyKeyboard});
      } else {
        const rows = us.slice(0,30).map(u => [
          {text:"🚫 Ban: "+u.name, callback_data:"banid:"+u.id},
          {text:"✅ Unban: "+u.name, callback_data:"unbanid:"+u.id}]);
        await tg("sendMessage",{chat_id:chatId,
          text:"👥 Community users ("+us.length+")\nName dekhe Ban/Unban chap dao:",
          reply_markup:{inline_keyboard:rows}});
      }
      return res.json({ok:true});
    }
    if (text === "📊 Stats" || text === "🎀 Menu") {
      const us = await mqttFetchUsers();
      await tg("sendMessage",{chat_id:chatId,
        text:"📊 Rocky Store Stats\n👥 Users: "+us.length+"\n🚫 Banned: "+bans.length,
        reply_markup:replyKeyboard});
      return res.json({ok:true});
    }
    if (text.startsWith("/start") || text.startsWith("/menu")) {
      await tg("sendMessage",{chat_id:chatId,text:"[ SYSTEM ONLINE ]\nROCKY STORE ADMIN BOT RUNNING DONE ✅\nFULL CONTROL ACCESS GRANTED - ALVEE EVAN",reply_markup:replyKeyboard});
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
    } else if (text.startsWith("/rename ")) {
      const parts = text.slice(8).trim().split(/\s+/);
      const id = parts.shift(); const newName = parts.join(" ");
      if (id && newName) {
        await mqttPublish("rocky-store/rename/" + id, newName);
        await mqttPublish("rocky-store/users-list/" + id, newName);
        await tg("sendMessage",{chat_id:chatId,text:"✏️ Name change hoyeche: "+newName+" ✅",reply_markup:menu});
      } else {
        await tg("sendMessage",{chat_id:chatId,text:"Likho: /rename <id> <notun name>",reply_markup:menu});
      }
    } else if (text.startsWith("/addapp ")) {
      await mqttPublish("rocky-store/announce", "🆕 "+text.slice(8));
      await tg("sendMessage",{chat_id:chatId,text:"➕ Add note pathano hoyeche ✅",reply_markup:menu});
    } else if (text) {
      await tg("sendMessage",{chat_id:chatId,text:"🎀 Button chap dao ba /start dao 💋",reply_markup:menu});
    }
    return res.json({ok:true});
  } catch(e) { return res.json({ok:true}); }
};
