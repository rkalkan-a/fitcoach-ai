// workout log page
const { el } = FC;
const form = document.getElementById("log-form");

// ---- form setup ----
// autocomplete list and today's date
document.getElementById("exercise-options").replaceChildren(...EXERCISES.map((ex) => el("option", { value: ex.name })));
document.getElementById("date").value = FC.today();
document.getElementById("date").max = FC.today();

// the library page links here with ?exercise=Name
const preset = new URLSearchParams(location.search).get("exercise");
if (preset) {
  document.getElementById("exercise").value = preset;
  document.getElementById("sets").focus();
}

// ---- validation ----
// returns an error message, or "" if the entry is fine
function validate(entry) {
  if (!entry.date) return "Choose a date.";
  if (entry.date > FC.today()) return "The date cannot be in the future.";
  if (!entry.exercise) return "Enter an exercise name.";
  if (!Number.isInteger(entry.sets) || entry.sets < 1 || entry.sets > 20) return "Sets must be a whole number from 1 to 20.";
  if (!Number.isInteger(entry.reps) || entry.reps < 1 || entry.reps > 200) return "Reps must be a whole number from 1 to 200.";
  if (!(entry.weight >= 0) || entry.weight > 2000) return "Weight must be between 0 and 2000 lb.";
  return "";
}

// ---- saving a workout ----
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const typed = document.getElementById("exercise").value.trim();
  // fix capitalization so "bench press" and "Bench Press" count as the same lift
  const known = EXERCISES.find((ex) => ex.name.toLowerCase() === typed.toLowerCase());
  const entry = {
    date: document.getElementById("date").value,
    exercise: known ? known.name : typed,
    sets: Number(document.getElementById("sets").value),
    reps: Number(document.getElementById("reps").value),
    weight: Number(document.getElementById("weight").value),
    notes: document.getElementById("notes").value.trim()
  };

  const error = validate(entry);
  document.getElementById("form-error").textContent = error;
  if (error) return;

  FC.add(entry);
  document.getElementById("exercise").value = "";
  document.getElementById("notes").value = "";
  document.getElementById("exercise").focus();
  render();
});

// ---- workout history ----
function render() {
  const workouts = FC.load();
  const filter = document.getElementById("filter");
  const selected = filter.value;

  const names = [...new Set(workouts.map((entry) => entry.exercise))].sort();
  filter.replaceChildren(
    el("option", { value: "" }, "All exercises"),
    ...names.map((name) => el("option", { value: name }, name))
  );
  filter.value = names.includes(selected) ? selected : "";

  const bests = FC.personalBests(workouts);
  const visible = filter.value ? workouts.filter((entry) => entry.exercise === filter.value) : workouts;
  const days = FC.byDay(visible);

  document.getElementById("history-empty").hidden = workouts.length > 0;
  document.getElementById("clear-row").hidden = workouts.length === 0;
  document.getElementById("history").replaceChildren(...days.map((day) => dayCard(day, bests)));
}

// one card per day with a table of that day's exercises
function dayCard(day, bests) {
  const total = day.entries.reduce((sum, entry) => sum + FC.volume(entry), 0);
  const rows = day.entries.map((entry) => {
    const isBest = entry.weight > 0 && bests.get(entry.exercise).id === entry.id;
    const name = el("td", {}, entry.exercise);
    if (isBest) name.append(" ", el("span", { class: "badge badge-accent" }, "Best"));
    if (entry.notes) name.append(el("div", { class: "muted" }, entry.notes));
    return el("tr", {},
      name,
      el("td", { class: "num" }, `${entry.sets} × ${entry.reps}`),
      el("td", { class: "num" }, FC.formatWeight(entry.weight)),
      el("td", { class: "num" },
        el("button", {
          class: "icon-btn", type: "button", "aria-label": `Delete ${entry.exercise} on ${FC.formatDate(day.date)}`,
          onclick: () => { FC.remove(entry.id); render(); }
        }, "✕")
      )
    );
  });

  return el("article", { class: "card day-card" },
    el("h3", {},
      FC.formatDate(day.date, { weekday: "long", month: "long", day: "numeric" }),
      el("span", {}, `${day.entries.length} exercise${day.entries.length === 1 ? "" : "s"} · ${Math.round(total).toLocaleString()} lb volume`)
    ),
    el("div", { class: "table-wrap" },
      el("table", {},
        el("thead", {}, el("tr", {},
          el("th", { scope: "col" }, "Exercise"),
          el("th", { scope: "col", class: "num" }, "Sets × Reps"),
          el("th", { scope: "col", class: "num" }, "Weight"),
          el("th", { scope: "col", class: "num" }, el("span", { class: "visually-hidden" }, "Delete"))
        )),
        el("tbody", {}, ...rows)
      )
    )
  );
}

// ---- event listeners ----
document.getElementById("filter").addEventListener("change", render);
document.getElementById("clear").addEventListener("click", () => {
  if (confirm("Delete every logged workout? This cannot be undone.")) {
    FC.clear();
    render();
  }
});

render();
