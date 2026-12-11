// dashboard page - stats, charts and recent workouts
const { el } = FC;

// ---- main render ----
// empty state if there's no data, otherwise fill in every card
function render() {
  const workouts = FC.load();
  const hasData = workouts.length > 0;
  document.getElementById("empty").hidden = hasData;
  document.getElementById("dashboard").hidden = !hasData;
  if (!hasData) return;

  const days = FC.byDay(workouts);
  const weeks = FC.weeklyVolume(workouts, 8);
  const thisMonday = FC.toISO(FC.weekStart(new Date()));
  const thisWeek = weeks[weeks.length - 1].value;
  const lastWeek = weeks[weeks.length - 2].value;

  document.getElementById("stat-week").textContent = days.filter((day) => day.date >= thisMonday).length;
  document.getElementById("stat-volume").textContent = Math.round(thisWeek).toLocaleString();
  document.getElementById("stat-volume-note").textContent = lastWeek > 0
    ? `lb lifted (last week ${Math.round(lastWeek).toLocaleString()})`
    : "lb lifted";
  document.getElementById("stat-streak").textContent = FC.weekStreak(workouts);
  document.getElementById("stat-total").textContent = days.length;
  document.getElementById("stat-total-note").textContent = `since ${FC.formatDate(days[days.length - 1].date, { month: "short", day: "numeric" })}`;

  const last = FC.daysAgo(days[0].date);
  document.getElementById("hero-text").textContent = last === 0
    ? "Nice work today. Your latest session is logged below."
    : `Your last workout was ${last === 1 ? "yesterday" : `${last} days ago`}. Ready for the next one?`;

  Charts.bar(document.getElementById("volume-chart"), weeks, "Bar chart of total training volume for each of the last 8 weeks", " lb");

  renderProgressPicker(workouts);
  renderRecent(days);
  renderTip(workouts);
  renderBests(workouts);
}

// ---- strength progress chart ----
// exercise dropdown, most logged first
function renderProgressPicker(workouts) {
  const select = document.getElementById("progress-exercise");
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

// line chart for whichever exercise is picked in the dropdown
function renderProgress() {
  const name = document.getElementById("progress-exercise").value;
  const chart = document.getElementById("progress-chart");
  const note = document.getElementById("progress-note");
  if (!name) {
    chart.replaceChildren();
    note.textContent = "Log an exercise with weight to see your strength trend.";
    return;
  }
  // use the heaviest set from each day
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

// ---- recent workouts ----
function renderRecent(days) {
  document.getElementById("recent").replaceChildren(...days.slice(0, 5).map((day) => {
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

// ---- next workout tip (uses Coach.nextWorkout) ----
function renderTip(workouts) {
  const next = Coach.nextWorkout(workouts);
  document.getElementById("tip-text").textContent = `Train ${next.group.toLowerCase()} next, because ${next.reason}.`;
  document.getElementById("tip-list").replaceChildren(...next.exercises.map((line) => el("li", {}, line)));
}

// ---- personal bests table ----
function renderBests(workouts) {
  const bests = [...FC.personalBests(workouts).values()]
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6);
  document.getElementById("bests").replaceChildren(...bests.map((entry) => el("tr", {},
    el("td", {}, entry.exercise),
    el("td", { class: "num" }, `${entry.weight} lb`),
    el("td", { class: "num" }, String(entry.reps))
  )));
}

// ---- event listeners ----
document.getElementById("progress-exercise").addEventListener("change", renderProgress);
document.getElementById("load-sample").addEventListener("click", () => {
  FC.loadSample();
  render();
});

render();
