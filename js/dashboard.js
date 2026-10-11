(() => {
  const { el } = FC;
  const $ = (id) => document.getElementById(id);

  function render() {
    const workouts = FC.load();
    const hasData = workouts.length > 0;
    $("empty").hidden = hasData;
    $("dashboard").hidden = !hasData;
    if (!hasData) return;

    const days = FC.byDay(workouts);
    const weeks = FC.weeklyVolume(workouts, 8);
    const thisMonday = FC.toISO(FC.weekStart(new Date()));
    const thisWeek = weeks[weeks.length - 1].value;
    const lastWeek = weeks[weeks.length - 2].value;

    $("stat-week").textContent = days.filter((day) => day.date >= thisMonday).length;
    $("stat-volume").textContent = Math.round(thisWeek).toLocaleString();
    $("stat-volume-note").textContent = lastWeek > 0
      ? `lb lifted (last week ${Math.round(lastWeek).toLocaleString()})`
      : "lb lifted";
    $("stat-streak").textContent = FC.weekStreak(workouts);
    $("stat-total").textContent = days.length;
    $("stat-total-note").textContent = `since ${FC.formatDate(days[days.length - 1].date, { month: "short", day: "numeric" })}`;

    const last = FC.daysAgo(days[0].date);
    $("hero-text").textContent = last === 0
      ? "Nice work today. Your latest session is logged below."
      : `Your last workout was ${last === 1 ? "yesterday" : `${last} days ago`}. Ready for the next one?`;

    Charts.bar($("volume-chart"), weeks, "Bar chart of total training volume for each of the last 8 weeks", " lb");

    renderProgressPicker(workouts);
    renderRecent(days);
    renderTip(workouts);
    renderBests(workouts);
  }

  function renderProgressPicker(workouts) {
    const select = $("progress-exercise");
    const previous = select.value;
    const counts = new Map();
    for (const entry of workouts) {
      if (entry.weight > 0) counts.set(entry.exercise, (counts.get(entry.exercise) || 0) + 1);
    }
    const names = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
    select.replaceChildren(...names.map((name) => el("option", { value: name }, name)));
    if (names.includes(previous)) select.value = previous;
    renderProgress();
  }

  function renderProgress() {
    const name = $("progress-exercise").value;
    const chart = $("progress-chart");
    const note = $("progress-note");
    if (!name) {
      chart.replaceChildren();
      note.textContent = "Log an exercise with weight to see your strength trend.";
      return;
    }
    const perDay = new Map();
    for (const entry of FC.load()) {
      if (entry.exercise === name) perDay.set(entry.date, Math.max(perDay.get(entry.date) || 0, entry.weight));
    }
    const data = [...perDay.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, value]) => ({ label: FC.formatDate(date, { month: "short", day: "numeric" }), value }));

    Charts.line(chart, data, `Line chart of the heaviest ${name} weight logged over time`, " lb");
    const change = data[data.length - 1].value - data[0].value;
    note.textContent = data.length > 1
      ? `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)} lb since your first logged ${name}.`
      : "Log this exercise again to see a trend.";
  }

  function renderRecent(days) {
    $("recent").replaceChildren(...days.slice(0, 5).map((day) => {
      const total = day.entries.reduce((sum, entry) => sum + FC.volume(entry), 0);
      return el("li", {},
        el("div", {},
          el("strong", {}, FC.formatDate(day.date)),
          el("span", { class: "muted" }, day.entries.map((entry) => entry.exercise).join(", "))
        ),
        el("span", { class: "badge" }, `${Math.round(total).toLocaleString()} lb`)
      );
    }));
  }

  function renderTip(workouts) {
    const next = Coach.nextWorkout(workouts);
    $("tip-text").textContent = `Train ${next.group.toLowerCase()} next, because ${next.reason}.`;
    $("tip-list").replaceChildren(...next.exercises.map((line) => el("li", {}, line)));
  }

  function renderBests(workouts) {
    const bests = [...FC.personalBests(workouts).values()]
      .filter((entry) => entry.weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 6);
    $("bests").replaceChildren(...bests.map((entry) => el("tr", {},
      el("td", {}, entry.exercise),
      el("td", { class: "num" }, `${entry.weight} lb`),
      el("td", { class: "num" }, String(entry.reps))
    )));
  }

  $("progress-exercise").addEventListener("change", renderProgress);
  $("load-sample").addEventListener("click", () => {
    FC.loadSample();
    render();
  });

  render();
})();
