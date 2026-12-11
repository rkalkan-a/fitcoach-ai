// localStorage helpers and stats used by every page
const FC = (() => {
  const KEY = "fitcoach.workouts.v1";

  // ---- saving and loading workouts ----
  // everything is stored in localStorage as one JSON array
  function load() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
    }
  }

  // each entry gets a random id so it can be deleted later
  function add(entry) {
    const list = load();
    list.push({ ...entry, id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}` });
    save(list);
  }

  function remove(id) {
    save(load().filter((entry) => entry.id !== id));
  }

  function clear() {
    save([]);
  }

  // ---- date helpers ----
  // dates are saved as YYYY-MM-DD strings
  function toISO(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function fromISO(iso) {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function today() {
    return toISO(new Date());
  }

  // weeks start on Monday
  function weekStart(date) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start;
  }

  function formatDate(iso, options = { weekday: "short", month: "short", day: "numeric" }) {
    return fromISO(iso).toLocaleDateString(undefined, options);
  }

  function daysAgo(iso) {
    return Math.round((fromISO(today()) - fromISO(iso)) / 86400000);
  }

  // ---- stats ----
  // volume = sets x reps x weight
  function volume(entry) {
    return entry.sets * entry.reps * entry.weight;
  }

  function formatWeight(weight) {
    return weight > 0 ? `${weight} lb` : "Bodyweight";
  }

  function groupOf(exerciseName) {
    const match = EXERCISES.find((ex) => ex.name.toLowerCase() === exerciseName.toLowerCase());
    return match ? match.group : null;
  }

  // groups entries by date, newest day first
  function byDay(list) {
    const days = new Map();
    for (const entry of list) {
      if (!days.has(entry.date)) days.set(entry.date, []);
      days.get(entry.date).push(entry);
    }
    return [...days.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, entries]) => ({ date, entries }));
  }

  // heaviest entry for each exercise
  function personalBests(list) {
    const bests = new Map();
    for (const entry of list) {
      const best = bests.get(entry.exercise);
      if (!best || entry.weight > best.weight) bests.set(entry.exercise, entry);
    }
    return bests;
  }

  // total volume for each of the last few weeks (bar chart)
  function weeklyVolume(list, count = 8) {
    const thisWeek = weekStart(new Date());
    const weeks = [];
    for (let i = count - 1; i >= 0; i--) {
      const start = new Date(thisWeek);
      start.setDate(start.getDate() - i * 7);
      weeks.push({ start, value: 0 });
    }
    for (const entry of list) {
      const start = weekStart(fromISO(entry.date)).getTime();
      const week = weeks.find((w) => w.start.getTime() === start);
      if (week) week.value += volume(entry);
    }
    return weeks.map((week) => ({
      label: week.start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      value: week.value
    }));
  }

  // counts back one week at a time until a week has no workouts
  function weekStreak(list) {
    const trained = new Set(list.map((entry) => weekStart(fromISO(entry.date)).getTime()));
    const cursor = weekStart(new Date());
    if (!trained.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 7);
    let streak = 0;
    while (trained.has(cursor.getTime())) {
      streak++;
      cursor.setDate(cursor.getDate() - 7);
    }
    return streak;
  }

  // ---- sample data ----
  // fake push/pull/legs data for the demo button
  function loadSample() {
    const plan = [
      { offset: 0, lifts: [["Bench Press", 3, 8, 135, 5], ["Overhead Press", 3, 8, 75, 2.5], ["Incline Dumbbell Press", 3, 10, 40, 2.5], ["Triceps Pushdown", 3, 12, 40, 2.5]] },
      { offset: 2, lifts: [["Deadlift", 3, 5, 185, 10], ["Barbell Row", 3, 8, 95, 5], ["Lat Pulldown", 3, 10, 100, 5], ["Barbell Curl", 3, 10, 50, 2.5]] },
      { offset: 4, lifts: [["Back Squat", 3, 6, 155, 10], ["Romanian Deadlift", 3, 8, 115, 5], ["Leg Press", 3, 10, 200, 10], ["Plank", 3, 1, 0, 0]] }
    ];
    const list = [];
    const now = fromISO(today());
    const firstMonday = weekStart(now);
    firstMonday.setDate(firstMonday.getDate() - 7 * 7);

    for (let week = 0; week < 8; week++) {
      for (const day of plan) {
        const date = new Date(firstMonday);
        date.setDate(date.getDate() + week * 7 + day.offset);
        if (date > now) continue;
        for (const [exercise, sets, reps, weight, step] of day.lifts) {
          list.push({
            id: `sample-${week}-${day.offset}-${exercise}`,
            date: toISO(date),
            exercise,
            sets,
            reps,
            weight: weight + week * step,
            notes: ""
          });
        }
      }
    }
    save(list);
  }

  // ---- DOM helper ----
  // shortcut for creating elements: el("p", { class: "muted" }, "text")
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
      else node.setAttribute(name, value);
    }
    node.append(...children);
    return node;
  }

  return {
    load, add, remove, clear, loadSample,
    today, toISO, fromISO, weekStart, formatDate, daysAgo,
    volume, formatWeight, groupOf, byDay, personalBests, weeklyVolume, weekStreak,
    el
  };
})();
