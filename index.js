const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys");

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("session");
  const qrcode = require("qrcode-terminal");


  const sock = makeWASocket({
    auth: state,
    browser: ["Ubuntu", "Chrome", "22.04"], // fake browser info
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

   if (qr) {
  qrcode.generate(qr, { small: true });
}

    if (connection === "close") {
      console.log("❌ Connection closed. Restarting...");
      startBot();
    } else if (connection === "open") {
      console.log("✅ AOS Bot is online!");
    }
  });

  sock.ev.on("messages.upsert", async (m) => {
    const msg = m.messages[0];
    if (!msg.message) return;
    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;

    if (text === ".ping") {
      await sock.sendMessage(from, { text: "🏓 Pong! AOS Bot is alive." });
    }

    if (text === ".menu") {
      await sock.sendMessage(from, { text: "📜 AOS Bot Menu:\n\n1. .ping - Check bot\n2. .menu - Show commands" });
    }
  });
}

startBot();
