export default {
  async scheduled(event, env, ctx) {
    const TARGET_URL = "https://fast.prod.page";

    // ~35% Wahrscheinlichkeit pro Minute = zufälliges Intervall von ca. 1 bis 5 Minuten
    if (Math.random() < 0.35) {
      ctx.waitUntil(
        (async () => {
          // 1. Normaler HTTPS-Ping
          try {
            const httpRes = await fetch(TARGET_URL, {
              method: "GET",
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) KeepAlive/1.0"
              }
            });
            console.log(`1. HTTPS-Ping erfolgreich (Status: ${httpRes.status})`);
          } catch (err) {
            console.error("1. Fehler beim HTTPS-Ping:", err);
          }

          // 2. WebSocket-Ping (WSS-Handshake)
          try {
            const wsRes = await fetch(TARGET_URL, {
              headers: {
                "Upgrade": "websocket",
                "Connection": "Upgrade"
              }
            });

            const ws = wsRes.webSocket;
            if (ws) {
              ws.accept();
              console.log("2. WSS-Handshake erfolgreich!");
              ws.close(1000, "Keepalive");
            } else {
              console.log(`2. WSS-Upgrade fehlgeschlagen (Status: ${wsRes.status})`);
            }
          } catch (err) {
            console.error("2. Fehler beim WSS-Ping:", err);
          }
        })()
      );
    } else {
      console.log("Minute übersprungen (Zufalls-Intervall).");
    }
  }
};
