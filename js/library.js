// exercise library page - search + muscle group filter
const { el } = FC;
let activeGroup = "All";

// ---- muscle group buttons ----
function renderChips() {
  document.getElementById("groups").replaceChildren(...["All", ...MUSCLE_GROUPS].map((group) =>
    el("button", {
      class: "chip", type: "button", "aria-pressed": String(group === activeGroup),
      onclick: () => { activeGroup = group; renderChips(); render(); }
    }, group)
  ));
}

// ---- exercise card ----
function card(exercise) {
  const question = `How do I do a ${exercise.name} with good form?`;
  return el("article", { class: "card exercise" },
    el("h2", {}, exercise.name),
    el("div", { class: "exercise-tags" },
      el("span", { class: "badge badge-accent" }, exercise.group),
      el("span", { class: "badge" }, exercise.equipment),
      el("span", { class: "badge" }, exercise.level)
    ),
    el("p", {}, exercise.summary),
    el("details", {},
      el("summary", {}, "How to do it"),
      el("ol", {}, ...exercise.steps.map((step) => el("li", {}, step))),
      el("h3", {}, "Form cues"),
      el("ul", {}, ...exercise.cues.map((cue) => el("li", {}, cue))),
      el("h3", {}, "Common mistakes"),
      el("ul", {}, ...exercise.mistakes.map((mistake) => el("li", {}, mistake)))
    ),
    el("div", { class: "exercise-actions" },
      el("a", { class: "btn btn-small", href: `log.html?exercise=${encodeURIComponent(exercise.name)}` }, "Log this"),
      el("a", { class: "btn btn-secondary btn-small", href: `assistant.html?q=${encodeURIComponent(question)}` }, "Ask the coach")
    )
  );
}

// ---- search and filter ----
// runs on every keystroke
function render() {
  const query = document.getElementById("search").value.trim().toLowerCase();
  const matches = EXERCISES.filter((exercise) => {
    const inGroup = activeGroup === "All" || exercise.group === activeGroup;
    const text = [exercise.name, exercise.group, exercise.equipment, exercise.level, ...exercise.aliases].join(" ").toLowerCase();
    return inGroup && text.includes(query);
  });
  document.getElementById("library").replaceChildren(...matches.map(card));
  document.getElementById("no-results").hidden = matches.length > 0;
  document.getElementById("count").textContent = `${matches.length} exercise${matches.length === 1 ? "" : "s"}`;
}

document.getElementById("search").addEventListener("input", render);
renderChips();
render();
