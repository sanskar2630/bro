const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { WebSocketServer } = require("ws");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, "public");
const rooms = new Map();
const mime = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".json":"application/json" };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/health") {
    res.writeHead(200, {"content-type":"application/json"}); res.end(JSON.stringify({ok:true, rooms:rooms.size})); return;
  }
  let rel;
  try { rel = decodeURIComponent(url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "")); }
  catch { res.writeHead(400); res.end("Bad URL"); return; }
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT,"index.html")) { res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, {"content-type":mime[path.extname(file)] || "application/octet-stream", "cache-control":"no-store"});
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });
function send(ws, data) { if (ws.readyState === 1) ws.send(JSON.stringify(data)); }
function leave(ws) {
  const room = rooms.get(ws.room);
  if (!room) return;
  room.delete(ws);
  for (const peer of room) send(peer, {type:"peer-left"});
  if (!room.size) rooms.delete(ws.room);
  ws.room = null;
}
wss.on("connection", ws => {
  ws.on("message", raw => {
    let m; try { m = JSON.parse(raw.toString()); } catch { return; }
    if (m.type === "join") {
      const code = String(m.room || "").trim().toUpperCase().slice(0,12);
      if (!/^[A-Z0-9-]{3,12}$/.test(code)) return send(ws,{type:"error",message:"Room code must be 3–12 letters/numbers."});
      leave(ws);
      let room = rooms.get(code);
      if (!room) { room = new Set(); rooms.set(code, room); }
      if (room.size >= 2) return send(ws,{type:"error",message:"Room is full (2 players in this prototype)."});
      ws.room = code; room.add(ws);
      send(ws,{type:"joined",room:code,role:room.size===1?"host":"guest"});
      if (room.size === 2) for (const peer of room) send(peer,{type:"peer-ready"});
      return;
    }
    if (["offer","answer","ice"].includes(m.type) && ws.room) {
      const room = rooms.get(ws.room);
      if (!room) return;
      for (const peer of room) if (peer !== ws) send(peer,m);
    }
  });
  ws.on("close", () => leave(ws));
});
server.listen(PORT, "0.0.0.0", () => console.log(`Sanskar Studios 3D multiplayer listening on ${PORT}`));
