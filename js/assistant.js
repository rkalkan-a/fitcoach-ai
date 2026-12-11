// AI assistant page (chat + injury check-in)
const { el } = FC;
const CHAT_KEY = "fitcoach.chat";
const GREETING = "Hi, I'm your FitCoach. Ask me about exercise form, an ache or injury, or what to train next. I use your workout log to keep my advice specific to you.";

const log = document.getElementById("chat-log");
let messages = loadChat();
let busy = false;

// ---- chat history ----
// kept in sessionStorage so it clears when the tab is closed
function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveChat() {
  try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages)); } catch {}
}

// ---- formatting replies ----
// messages are built with DOM nodes instead of innerHTML so typed text can't inject html
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
    part.startsWith("**") && part.endsWith("**") ? el("strong", {}, part.slice(2, -2)) : part
  );
}

// very basic markdown: paragraphs, bullet lists, numbered lists
function format(text) {
  const nodes = [];
  let currentList = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*]\s+(.*)/);
    const numbered = line.match(/^\d+[.)]\s+(.*)/);
    if (bullet || numbered) {
      const tag = bullet ? "ul" : "ol";
      if (!currentList || currentList.tagName.toLowerCase() !== tag) {
        currentList = el(tag);
        nodes.push(currentList);
      }
      currentList.append(el("li", {}, ...inline((bullet || numbered)[1])));
      continue;
    }
    currentList = null;
    if (!line) continue;
    const italic = line.match(/^_(.*)_$/);
    nodes.push(italic ? el("p", { class: "disclaimer" }, italic[1]) : el("p", {}, ...inline(line)));
  }
  return nodes;
}

// one chat bubble. user messages go in as plain text
function bubble(message) {
  if (message.role === "user") return el("div", { class: "msg msg-user" }, message.content);
  if (message.role === "note") return el("div", { class: "msg msg-note" }, message.content);
  return el("div", { class: "msg msg-coach" }, ...format(message.content));
}

// ---- drawing the chat ----
function render() {
  log.replaceChildren(bubble({ role: "assistant", content: GREETING }), ...messages.map(bubble));
  if (busy) {
    log.append(el("div", { class: "msg msg-coach typing", "aria-label": "Coach is typing" }, el("span"), el("span"), el("span")));
  }
  log.scrollTop = log.scrollHeight;
  document.getElementById("send").disabled = busy;
  document.getElementById("mode").textContent = Coach.getKey() ? "Live AI: Claude" : "Built-in coach";
}

// ---- sending a question ----
async function ask(text) {
  const question = text.trim();
  if (!question || busy) return;
  messages.push({ role: "user", content: question });
  busy = true;
  render();

  const workouts = FC.load();
  let reply;
  // use Claude if a key is saved, otherwise the built-in coach answers
  if (Coach.getKey()) {
    try {
      const history = messages.filter((m) => m.role !== "note").map(({ role, content }) => ({ role, content }));
      reply = await Coach.claudeReply(history, workouts);
    } catch (error) {
      const reason = error.status === 401
        ? "The API key was rejected. Check it in Settings."
        : `Could not reach the live AI (${error.message}).`;
      messages.push({ role: "note", content: `${reason} Answering with the built-in coach instead.` });
    }
  } else {
    await new Promise((resolve) => setTimeout(resolve, 450));
  }

  messages.push({ role: "assistant", content: reply || Coach.builtInReply(question, workouts) });
  busy = false;
  saveChat();
  render();
}

// ---- chat buttons ----
document.getElementById("chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("chat-input");
  ask(input.value);
  input.value = "";
  input.focus();
});

// one listener for all the suggestion chips
document.getElementById("suggestions").addEventListener("click", (event) => {
  if (event.target.matches(".chip")) ask(event.target.textContent);
});

document.getElementById("new-chat").addEventListener("click", () => {
  messages = [];
  saveChat();
  render();
});

// ---- injury check-in ----
// fill the body part dropdown
document.getElementById("area").replaceChildren(...Object.keys(Coach.BODY_AREAS).map((area) =>
  el("option", { value: area }, area[0].toUpperCase() + area.slice(1))
));

document.getElementById("severity").addEventListener("input", () => {
  document.getElementById("severity-value").textContent = document.getElementById("severity").value;
});

// turns the check-in into a normal chat question
document.getElementById("checkin-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const details = document.getElementById("details").value.trim();
  ask(`My ${document.getElementById("area").value} hurts, about ${document.getElementById("severity").value}/10.${details ? ` ${details}` : ""} What should I change in my training?`);
  document.getElementById("details").value = "";
  document.getElementById("chat-input").focus();
});

// ---- API key settings popup ----
const settings = document.getElementById("settings");

document.getElementById("open-settings").addEventListener("click", () => {
  document.getElementById("api-key").value = Coach.getKey();
  settings.returnValue = "";
  settings.showModal();
});

settings.addEventListener("close", () => {
  if (settings.returnValue === "save") Coach.setKey(document.getElementById("api-key").value.trim());
  render();
});

document.getElementById("remove-key").addEventListener("click", () => {
  Coach.setKey("");
  settings.close("removed");
});

render();

// other pages can link here with ?q=some question
const preset = new URLSearchParams(location.search).get("q");
if (preset) {
  history.replaceState(null, "", location.pathname);
  ask(preset);
}
