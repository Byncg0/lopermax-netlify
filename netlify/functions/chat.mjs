const box = document.getElementById("box");
const form = document.getElementById("form");
const input = document.getElementById("input");
const send = document.getElementById("send");
const previewPane = document.getElementById("previewPane");
const previewFrame = document.getElementById("preview-frame");
const previewCode = document.getElementById("preview-code");
const tabView = document.getElementById("tabView");
const tabCode = document.getElementById("tabCode");

let history = [];
let busy = false;
let currentCode = "<!DOCTYPE html><html><body style='font-family:sans-serif;padding:24px'><h2>Lopermax Live Preview</h2><p>Ask Lopermax to build any HTML/JS app or game and it will run right here!</p></body></html>";

function openPreview(code) {
  if (code) currentCode = code;
  previewFrame.srcdoc = currentCode;
  previewCode.textContent = currentCode;
  previewPane.classList.add("open");
}

document.getElementById("togglePreview").onclick = () => {
  if (previewPane.classList.contains("open")) previewPane.classList.remove("open");
  else openPreview();
};
document.getElementById("closePreview").onclick = () => previewPane.classList.remove("open");

tabView.onclick = () => {
  tabView.classList.add("active");
  tabCode.classList.remove("active");
  previewFrame.style.display = "block";
  previewCode.style.display = "none";
};
tabCode.onclick = () => {
  tabCode.classList.add("active");
  tabView.classList.remove("active");
  previewFrame.style.display = "none";
  previewCode.style.display = "block";
};
document.getElementById("copyPreview").onclick = function () {
  navigator.clipboard?.writeText(currentCode);
  this.textContent = "✓ Copied";
  setTimeout(() => (this.textContent = "▢ Copy"), 1500);
};

function welcome() {
  box.innerHTML = `<div class="welcome" id="welcome">
    <h1>What can I help with?</h1>
    <p>Ask Lopermax to build an HTML game, UI, or app to see it live.</p>
  </div>`;
}

function renderBotContent(container, text) {
  const fence = String.fromCharCode(96, 96, 96);
  const parts = text.split(fence);
  let foundRunnable = null;

  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      if (part) {
        const span = document.createElement("span");
        span.textContent = part;
        container.appendChild(span);
      }
      return;
    }

    const firstNewline = part.indexOf("\n");
    const lang = (firstNewline > -1 ? part.slice(0, firstNewline) : "code").trim().toLowerCase() || "code";
    const code = (firstNewline > -1 ? part.slice(firstNewline + 1) : part).trim();

    const card = document.createElement("div");
    card.className = "code-card";

    const head = document.createElement("div");
    head.className = "code-head";
    const langLabel = document.createElement("span");
    langLabel.textContent = lang.toUpperCase();
    head.appendChild(langLabel);

    const btnGroup = document.createElement("div");
    btnGroup.className = "actions";

    const copyBtn = document.createElement("button");
    copyBtn.className = "copy";
    copyBtn.textContent = "▢ Copy";
    copyBtn.onclick = () => {
      navigator.clipboard?.writeText(code);
      copyBtn.textContent = "✓ Copied";
      setTimeout(() => (copyBtn.textContent = "▢ Copy"), 1500);
    };
    btnGroup.appendChild(copyBtn);

    if (lang === "html" || lang === "htm" || code.includes("<html") || code.includes("<div") || code.includes("<canvas")) {
      foundRunnable = code;
      const runBtn = document.createElement("button");
      runBtn.className = "prev-open-btn";
      runBtn.textContent = "▶ Run Preview";
      runBtn.onclick = () => openPreview(code);
      btnGroup.appendChild(runBtn);
    }

    head.appendChild(btnGroup);
    const pre = document.createElement("pre");
    pre.className = "code-body";
    pre.textContent = code;

    card.append(head, pre);
    container.appendChild(card);
  });

  if (foundRunnable) openPreview(foundRunnable);
}

function addMessage(type, text) {
  document.getElementById("welcome")?.remove();
  const msg = document.createElement("div");
  msg.className = "message " + type;

  const name = document.createElement("div");
  name.className = "name";
  name.textContent = type === "user" ? "You" : "✦ Lopermax";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  msg.append(name, bubble);

  if (type === "user") {
    bubble.textContent = text;
  } else {
    renderBotContent(bubble, text);
    const copy = document.createElement("button");
    copy.className = "copy";
    copy.textContent = "▢ Copy Reply";
    copy.onclick = () => {
      navigator.clipboard?.writeText(text);
      copy.textContent = "✓ Copied";
    };
    msg.appendChild(copy);
  }
  box.append(msg);
  box.scrollTop = box.scrollHeight;
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text || busy) return;

  input.value = "";
  busy = true;
  send.disabled = true;
  addMessage("user", text);

  const thinking = document.createElement("div");
  thinking.className = "message bot";
  thinking.textContent = "✦ Lopermax is thinking...";
  box.append(thinking);
  box.scrollTop = box.scrollHeight;

  try {
    const res = await fetch("/.netlify/functions/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history, message: text }),
    });
    if (!res.ok) throw new Error("Network error");

    const data = await res.json();
    if (typeof data.reply !== "string") throw new Error("Invalid reply");

    thinking.remove();
    addMessage("bot", data.reply);

    history.push(
      { role: "user", parts: [{ text }] },
      { role: "model", parts: [{ text: data.reply }] }
    );
  } catch (error) {
    thinking.remove();
    addMessage("bot", "I couldn't connect to Lopermax. Please try again.");
    console.error(error);
  } finally {
    busy = false;
    send.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

function newChat() {
  if (busy) return;
  history = [];
  previewPane.classList.remove("open");
  welcome();
  input.focus();
}

document.getElementById("new").onclick = newChat;
document.getElementById("mobileNew").onclick = newChat;
