(() => {
  const { el } = FC;
  const $ = (id) => document.getElementById(id);
  const CHAT_KEY = "fitcoach.chat";
  const GREETING = "Hi, I'm your FitCoach. Ask me about exercise form, an ache or injury, or what to train next. I use your workout log to keep my advice specific to you.";

  const log = $("chat-log");
  let messages = loadChat();
  let busy = false;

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

  function inline(text) {
    return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
      part.startsWith("**") && part.endsWith("**") ? el("strong", {}, part.slice(2, -2)) : part
    );
  }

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

  function bubble(message) {
    if (message.role === "user") return el("div", { class: "msg msg-user" }, message.content);
    if (message.role === "note") return el("div", { class: "msg msg-note" }, message.content);
    return el("div", { class: "msg msg-coach" }, ...format(message.content));
  }

  function render() {
    log.replaceChildren(bubble({ role: "assistant", content: GREETING }), ...messages.map(bubble));
    if (busy) {
      log.append(el("div", { class: "msg msg-coach typing", "aria-label": "Coach is typing" }, el("span"), el("span"), el("span")));
    }
    log.scrollTop = log.scrollHeight;
    $("send").disabled = busy;
    $("mode").textContent = Coach.getKey() ? "Live AI: Claude" : "Built-in coach";
  }

  async function ask(text) {
    const question = text.trim();
    if (!question || busy) return;
    messages.push({ role: "user", content: question });
    busy = true;
    render();

    const workouts = FC.load();
    let reply;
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

  $("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("chat-input");
    ask(input.value);
    input.value = "";
    input.focus();
  });

  $("suggestions").addEventListener("click", (event) => {
    if (event.target.matches(".chip")) ask(event.target.textContent);
  });

  $("new-chat").addEventListener("click", () => {
    messages = [];
    saveChat();
    render();
  });

  $("area").replaceChildren(...Object.keys(Coach.BODY_AREAS).map((area) =>
    el("option", { value: area }, area[0].toUpperCase() + area.slice(1))
  ));

  $("severity").addEventListener("input", () => {
    $("severity-value").textContent = $("severity").value;
  });

  $("checkin-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const details = $("details").value.trim();
    ask(`My ${$("area").value} hurts, about ${$("severity").value}/10.${details ? ` ${details}` : ""} What should I change in my training?`);
    $("details").value = "";
    $("chat-input").focus();
  });

  const settings = $("settings");

  $("open-settings").addEventListener("click", () => {
    $("api-key").value = Coach.getKey();
    settings.returnValue = "";
    settings.showModal();
  });

  settings.addEventListener("close", () => {
    if (settings.returnValue === "save") Coach.setKey($("api-key").value.trim());
    render();
  });

  $("remove-key").addEventListener("click", () => {
    Coach.setKey("");
    settings.close("removed");
  });

  render();

  const preset = new URLSearchParams(location.search).get("q");
  if (preset) {
    history.replaceState(null, "", location.pathname);
    ask(preset);
  }
})();
