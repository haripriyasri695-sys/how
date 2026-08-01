// Vyapari Voice Support server. Run: node server.js
// Keep OPENAI_API_KEY here on the server only—never put it in app.js.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const root = __dirname;
const orders = {
  "ORD-1024": { customer: "Ananya", product: "Cotton Kurta", status: "Out for delivery", eta: "today before 7 PM" },
  "ORD-2048": { customer: "Rahul", product: "Steel Water Bottle", status: "Processing", eta: "tomorrow" }
};

function send(res, status, body, contentType = "application/json") {
  res.writeHead(status, { "Content-Type": contentType, "Cache-Control": "no-store" });
  res.end(Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body));
}
function demoAnswer(message) {
  const lower = message.toLowerCase();
  const id = Object.keys(orders).find(key => lower.includes(key.toLowerCase()));
  if (id) { const o = orders[id]; return { reply: `Order <b>${id}</b> for ${o.customer}: ${o.product} is <b>${o.status}</b>. Expected delivery: ${o.eta}.`, escalate: false }; }
  if (/return|refund|replace|రిటర్న్|వాపసు|वापस/.test(lower)) return { reply: "I can help with a return. Please share your order ID and the reason for returning it.", escalate: false };
  if (/available|stock|product|ఉందా|స్టాక్|उपलब्ध/.test(lower)) return { reply: "Yes—our popular items are currently in stock. Tell me the product name and I’ll check it precisely.", escalate: false };
  if (/order|track|delivery|where|ఎప్పుడు|ఆర్డర్|कहाँ/.test(lower)) return { reply: "Please share your order ID—for example <b>ORD-1024</b>—so I can check it.", escalate: false };
  return { reply: "I’ve sent this issue to the shop owner, who will follow up shortly.", escalate: true };
}

async function aiAnswer(message, language) {
  if (!process.env.OPENAI_API_KEY) return demoAnswer(message);
  const languageNames = { en: "English", te: "Telugu", hi: "Hindi" };
  const instructions = `You are Vyapari Voice Support, a concise customer-support agent for a small Indian shop. Reply in ${languageNames[language] || "English"}. Use the order records below only when the customer names a matching order ID. Do not invent order status, policies, refunds, or stock facts. If you cannot resolve the request from the records, reply that it has been escalated to the shop owner and put the exact token [ESCALATE] at the very end. Keep replies under 70 words. You may use simple HTML <b> tags.\n\nOrder records:\n${JSON.stringify(orders)}`;
  const apiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-5.6-luna", instructions, input: message, store: false })
  });
  if (!apiResponse.ok) throw new Error(`OpenAI request failed (${apiResponse.status})`);
  const data = await apiResponse.json();
  const raw = data.output_text || "I’m sorry, I could not prepare a reply.";
  return { reply: raw.replace(/\s*\[ESCALATE\]\s*$/i, ""), escalate: /\[ESCALATE\]\s*$/i.test(raw) };
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/status") {
    return send(res, 200, { aiEnabled: Boolean(process.env.OPENAI_API_KEY) });
  }
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 20_000) req.destroy(); });
    req.on("end", async () => {
      try {
        const { message, language } = JSON.parse(body);
        if (typeof message !== "string" || !message.trim()) return send(res, 400, { error: "A message is required." });
        send(res, 200, await aiAnswer(message.trim(), language));
      } catch (error) { console.error(error.message); send(res, 500, { error: "Unable to contact support right now." }); }
    });
    return;
  }
  if (req.method !== "GET") return send(res, 405, "Method not allowed", "text/plain");
  const requested = req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "");
  const filePath = path.resolve(root, requested);
  if (!filePath.startsWith(root + path.sep)) return send(res, 403, "Forbidden", "text/plain");
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
  fs.readFile(filePath, (err, file) => err ? send(res, 404, "Not found", "text/plain") : send(res, 200, file, types[path.extname(filePath)] || "application/octet-stream"));
});
server.listen(PORT, "0.0.0.0", () => console.log(`Vyapari Voice Support is running at http://localhost:${PORT}`));
