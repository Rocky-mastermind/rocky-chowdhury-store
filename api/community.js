// Rocky Community -> Telegram admin info. Separate code, index na.
const BOT_TOKEN = "9175006875:AAE_SFWePoN6S7IrNu59JrwUuY6vKM6yjEs";
const ADMIN_UID = "6882953267";
module.exports = async (req, res) => {
  try {
    if (req.method === "GET") return res.json({ok:true, api:"Rocky Community"});
    let u = req.body || {};
    if (typeof u === "string") { try { u = JSON.parse(u); } catch(e) { u = {}; } }
    const name = String(u.name || "Rocky User").slice(0, 60);
    const id = String(u.id || "").slice(0, 80);
    const model = String(u.model || "").slice(0, 80);
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    await fetch("https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({chat_id: ADMIN_UID,
        text: "👥 Community user\nName: " + name + "\nModel: " + model + "\nIP: " + ip + "\nID: " + id +
              "\nBan korte bot e 👥 Users chap dao 🎀"})
    });
    return res.json({ok:true});
  } catch(e) { return res.json({ok:true}); }
};
