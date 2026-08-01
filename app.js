// This small in-memory database lets us make a realistic demo before adding a backend.
const orders = {
  "ORD-1024": { name: "Ananya", product: "Cotton Kurta", status: "Out for delivery", eta: "today, before 7 PM" },
  "ORD-2048": { name: "Rahul", product: "Steel Water Bottle", status: "Processing", eta: "tomorrow" }
};

const copy = {
  en: { welcome: "Namaste! I’m your Vyapari support assistant. I can track an order, check availability, or help with a return.", order: (o,id) => `Order ${id} for ${o.name}: ${o.product} is <b>${o.status}</b>. Expected delivery: ${o.eta}.`, stock: "Yes—our popular items are currently in stock. Tell me the product name and I’ll check it precisely.", return: "I can help with a return. Please share your order ID and the reason for returning it.", unknown: "I want to make sure this is handled correctly. I’ve sent this to the shop owner, who will follow up shortly.", voice: "Listening… speak now.", voiceUnsupported: "Voice input is not supported in this browser. You can type your question instead." },
  te: { welcome: "నమస్కారం! నేను మీ Vyapari support assistant ని. మీ order ను track చేయగలను, product availability చూడగలను, లేదా return లో సహాయం చేయగలను.", order: (o,id) => `${id} order లో ${o.name} గారి ${o.product} ప్రస్తుతం <b>${o.status}</b>. Delivery: ${o.eta}.`, stock: "అవును—మా popular products ప్రస్తుతం stock లో ఉన్నాయి. ఏ product కావాలో చెప్పండి.", return: "Return లో సహాయం చేస్తాను. దయచేసి మీ order ID మరియు return reason పంపండి.", unknown: "ఇది సరిగ్గా పరిష్కారం కావాలంటే owner కి పంపుతున్నాను. వారు త్వరలో మీకు reply ఇస్తారు.", voice: "వింటున్నాను… ఇప్పుడు మాట్లాడండి.", voiceUnsupported: "ఈ browser లో voice input లేదు. దయచేసి మీ ప్రశ్నను type చేయండి." },
  hi: { welcome: "नमस्ते! मैं आपका Vyapari support assistant हूँ। मैं order track, product availability और return में मदद कर सकता हूँ।", order: (o,id) => `${id} order में ${o.name} का ${o.product} अभी <b>${o.status}</b> है। Delivery: ${o.eta}.`, stock: "हाँ—हमारे popular products अभी stock में हैं। Product का नाम बताइए।", return: "मैं return में मदद करता हूँ। अपना order ID और return का कारण भेजिए।", unknown: "इसको सही तरह से solve करने के लिए मैंने shop owner को भेज दिया है। वे जल्दी reply करेंगे।", voice: "सुन रहा हूँ… अब बोलिए।", voiceUnsupported: "इस browser में voice input available नहीं है। अपनी बात type कीजिए।" }
};

const messages = document.querySelector("#messages");
const input = document.querySelector("#message-input");
const language = document.querySelector("#language");
const tickets = document.querySelector("#tickets");
const ticketCount = document.querySelector("#ticket-count");
const appStatus = document.querySelector("#app-status");
let escalationCount = 0;
const t = () => copy[language.value];

function addMessage(text, role = "assistant") {
  const bubble = document.createElement("div");
  bubble.className = `message ${role}`;
  bubble.innerHTML = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}
function createTicket(question) {
  if (tickets.querySelector(".empty-state")) tickets.innerHTML = "";
  escalationCount += 1; ticketCount.textContent = escalationCount;
  const ticket = document.createElement("article");
  ticket.className = "ticket";
  ticket.innerHTML = `<strong>Customer needs help</strong><p>${question}</p><button type="button">Mark resolved</button>`;
  ticket.querySelector("button").onclick = () => { ticket.remove(); escalationCount -= 1; ticketCount.textContent = escalationCount; if (!tickets.children.length) tickets.innerHTML = '<p class="empty-state">No escalations yet. You’re all caught up.</p>'; };
  tickets.prepend(ticket);
}
function demoReply(question) {
  const normalized = question.toLowerCase();
  const id = Object.keys(orders).find(orderId => normalized.includes(orderId.toLowerCase()));
  if (id || /order|track|delivery|where|ఎప్పుడు|ఆర్డర్|कहाँ|ऑर्डर/.test(normalized)) {
    if (id) return t().order(orders[id], id);
    return "Please share your order ID (for example: <b>ORD-1024</b>) so I can check it.";
  }
  if (/available|stock|product|ఉందా|స్టాక్|उपलब्ध|स्टॉक/.test(normalized)) return t().stock;
  if (/return|refund|replace|రిటర్న్|వాపసు|वापस|रिफंड/.test(normalized)) return t().return;
  createTicket(question); return t().unknown;
}
async function send(question) {
  if (!question.trim()) return;
  addMessage(question, "user");
  input.value = "";
  const typing = document.createElement("div");
  typing.className = "message assistant"; typing.textContent = "Typing…";
  messages.appendChild(typing); messages.scrollTop = messages.scrollHeight;
  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question, language: language.value })
    });
    if (!response.ok) throw new Error("The support service is unavailable.");
    const data = await response.json();
    typing.remove(); addMessage(data.reply);
    if (data.escalate) createTicket(question);
  } catch (error) {
    // Opening index.html directly has no server, so the original demo still works.
    typing.remove();
    window.setTimeout(() => addMessage(demoReply(question)), 180);
  }
}

document.querySelector("#chat-form").addEventListener("submit", e => { e.preventDefault(); send(input.value); });
document.querySelectorAll("[data-question]").forEach(button => button.addEventListener("click", () => send(button.dataset.question)));
language.addEventListener("change", () => addMessage(t().welcome));

fetch("/api/status")
  .then(response => response.json())
  .then(({ aiEnabled }) => {
    appStatus.innerHTML = aiEnabled
      ? "<span></span> AI mode · OpenAI connected"
      : "<span></span> Demo mode · No API needed";
  })
  .catch(() => { appStatus.innerHTML = "<span></span> Demo mode · No API needed"; });

document.querySelector("#voice-button").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return addMessage(t().voiceUnsupported);
  const recognizer = new Recognition(); recognizer.lang = language.value === "te" ? "te-IN" : language.value === "hi" ? "hi-IN" : "en-IN";
  const button = document.querySelector("#voice-button"); button.classList.add("listening"); document.querySelector("#voice-hint").textContent = t().voice;
  recognizer.onresult = event => send(event.results[0][0].transcript);
  recognizer.onend = () => { button.classList.remove("listening"); document.querySelector("#voice-hint").textContent = "Tip: Try “Where is ORD-1024?”"; };
  recognizer.start();
});

addMessage(t().welcome);
