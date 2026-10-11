(() => {
  const { el } = FC;
  const $ = (id) => document.getElementById(id);
  const form = $("log-form");

  $("exercise-options").replaceChildren(...EXERCISES.map((ex) => el("option", { value: ex.name })));
  $("date").value = FC.today();
  $("date").max = FC.today();

  const preset = new URLSearchParams(location.search).get("exercise");
  if (preset) {
    $("exercise").value = preset;
    $("sets").focus();
  }

  function validate(entry) {
    if (!entry.date) return "Choose a date.";
    if (entry.date > FC.today()) return "The date cannot be in the future.";
    if (!entry.exercise) return "Enter an exercise name.";
    if (!Number.isInteger(entry.sets) || entry.sets < 1 || entry.sets > 20) return "Sets must be a whole number from 1 to 20.";
    if (!Number.isInteger(entry.reps) || entry.reps < 1 || entry.reps > 200) return "Reps must be a whole number from 1 to 200.";
    if (!(entry.weight >= 0) || entry.weight > 2000) return "Weight must be between 0 and 2000 lb.";
    return "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = $("exercise").value.trim();
    const known = EXERCISES.find((ex) => ex.name.toLowerCase() === typed.toLowerCase());
    const entry = {
      date: $("date").value,
      exercise: known ? known.name : typed,
      sets: Number($("sets").value),
      reps: Number($("reps").value),
      weight: Number($("weight").value),
      notes: $("notes").value.trim()
    };

    const error = validate(entry);
    $("form-error").textContent = error;
    if (error) return;

    FC.add(entry);
    $("exercise").value = "";
    $("notes").value = "";
    $("exercise").focus();
    render();
  });

  function render() {
    const workouts = FC.load();
    const filter = $("filter");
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

    $("history-empty").hidden = workouts.length > 0;
    $("clear-row").hidden = workouts.length === 0;
    $("history").replaceChildren(...days.map((day) => dayCard(day, bests)));
  }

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

  $("filter").addEventListener("change", render);
  $("clear").addEventListener("click", () => {
    if (confirm("Delete every logged workout? This cannot be undone.")) {
      FC.clear();
      render();
    }
  });

  render();
})();
