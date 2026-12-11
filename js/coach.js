// coach logic. built-in answers work offline, Claude is used if an API key is saved
const Coach = (() => {
  const KEY_STORAGE = "fitcoach.apiKey";
  const MODEL = "claude-opus-5-5";

  // ---- injury data ----
  // what to skip and what to do instead for each body part
  const BODY_AREAS = {
    shoulder: {
      words: ["shoulder", "rotator"],
      avoid: ["Overhead Press", "Dips", "Bench Press with a wide grip"],
      swap: ["Push-Up on handles or an incline", "Seated Cable Row", "Face Pull with light weight", "Lateral Raise only below shoulder height"],
      tip: "Keep pressing in a pain-free range with elbows tucked about 45 degrees, and add light Face Pulls to warm up."
    },
    knee: {
      words: ["knee", "patella"],
      avoid: ["Deep Back Squat", "Lunge", "jumping"],
      swap: ["Hip Thrust", "Romanian Deadlift", "Leg Press in a shallow range", "Goblet Squat to a box"],
      tip: "Shorten the range of motion to what is pain-free and slow the lowering phase to three seconds."
    },
    "lower back": {
      words: ["lower back", "low back", "back", "spine", "lumbar"],
      avoid: ["Deadlift", "Barbell Row", "heavy Back Squat"],
      swap: ["Seated Cable Row", "Lat Pulldown", "Leg Press", "Hip Thrust", "Dead Bug", "Plank"],
      tip: "Choose exercises where your torso is supported, and brace your midsection before every rep."
    },
    elbow: {
      words: ["elbow", "forearm"],
      avoid: ["Barbell Curl", "Dips", "heavy Triceps Pushdown"],
      swap: ["Hammer Curl with light weight", "Push-Up", "Seated Cable Row with a neutral grip"],
      tip: "Neutral (palms facing each other) grips are usually kinder to irritated elbows. Lower the weight and raise the reps."
    },
    wrist: {
      words: ["wrist", "hand"],
      avoid: ["Barbell Curl", "Push-Up on flat palms", "front-rack positions"],
      swap: ["Hammer Curl", "Push-Up on handles or dumbbells", "machine and cable exercises"],
      tip: "Keep your wrist straight and stacked over your elbow; handles and dumbbells let it stay neutral."
    },
    hip: {
      words: ["hip", "groin", "glute"],
      avoid: ["Deep Back Squat", "Lunge", "wide-stance work"],
      swap: ["Leg Press in a comfortable range", "Hip Thrust if pain-free", "Calf Raise", "upper-body training"],
      tip: "Narrow your stance, reduce depth, and stop a rep before any pinching feeling."
    },
    ankle: {
      words: ["ankle", "foot", "achilles", "calf"],
      avoid: ["Calf Raise", "Lunge", "running and jumping"],
      swap: ["Leg Press", "Hip Thrust", "seated upper-body work"],
      tip: "Stick to seated or supported leg work until you can walk normally without pain."
    },
    neck: {
      words: ["neck", "trap"],
      avoid: ["Overhead Press", "heavy Deadlift", "shrugging movements"],
      swap: ["Seated Cable Row", "Lat Pulldown to the chest", "Leg Press"],
      tip: "Keep your chin tucked and your eyes forward instead of looking up during lifts."
    }
  };

  // pain words = injury question, red flags = tell them to see a doctor
  const PAIN_WORDS = /\b(hurt|hurts|hurting|pain|painful|sore|soreness|injur\w*|ache|aches|aching|tweak\w*|strain\w*|sprain\w*|pinch\w*|tight|stiff)\b/i;
  const RED_FLAGS = /\b(numb\w*|tingl\w*|swollen|swelling|pop|popped|popping|sharp|can'?t (move|walk|lift)|shooting)\b/i;

  // ---- reading the message ----
  // finds the exercise in the message. longest name wins so "romanian deadlift" beats "deadlift"
  function findExercise(text) {
    const lower = text.toLowerCase();
    let best = null;
    for (const exercise of EXERCISES) {
      for (const name of [exercise.name, ...exercise.aliases]) {
        const pattern = new RegExp(`\\b${name.toLowerCase().replace(/[-\s]/g, "[-\\s]?")}s?\\b`);
        if (pattern.test(lower) && (!best || name.length > best.length)) best = { exercise, length: name.length };
      }
    }
    return best ? best.exercise : null;
  }

  // which body part they mentioned
  function findArea(text) {
    const lower = text.toLowerCase();
    for (const [area, info] of Object.entries(BODY_AREAS)) {
      if (info.words.some((word) => lower.includes(word))) return area;
    }
    return null;
  }

  // gets the pain number from "4/10" or "4 out of 10"
  function findSeverity(text) {
    const match = text.match(/(\d{1,2})\s*(?:\/|out of)\s*10/i);
    return match ? Math.min(10, Number(match[1])) : null;
  }

  // most recent time they logged this exercise
  function lastEntry(workouts, exerciseName) {
    return workouts
      .filter((entry) => entry.exercise === exerciseName)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
  }

  function list(items) {
    return items.map((item) => `- ${item}`).join("\n");
  }

  // ---- next workout suggestion ----
  // suggests the muscle group that has gone the longest without training
  // then adds 5 lb to last time's weight
  function nextWorkout(workouts) {
    const lastTrained = {};
    for (const entry of workouts) {
      const group = FC.groupOf(entry.exercise);
      if (group && (!lastTrained[group] || entry.date > lastTrained[group])) lastTrained[group] = entry.date;
    }
    const ranked = MUSCLE_GROUPS
      .map((group) => ({ group, days: lastTrained[group] ? FC.daysAgo(lastTrained[group]) : Infinity }))
      .sort((a, b) => b.days - a.days);
    const target = ranked[0];

    const exercises = EXERCISES.filter((ex) => ex.group === target.group).slice(0, 4).map((ex) => {
      const last = lastEntry(workouts, ex.name);
      if (!last) return `${ex.name}: 3 sets of 8-10 with a weight you could lift 12 times`;
      if (last.weight === 0) return `${ex.name}: 3 sets, aim for one more rep than last time (${last.sets}x${last.reps})`;
      return `${ex.name}: 3 sets of ${last.reps} at ${last.weight + 5} lb (last time ${last.sets}x${last.reps} at ${last.weight} lb)`;
    });

    const reason = target.days === Infinity
      ? `you have not logged any ${target.group.toLowerCase()} work yet`
      : target.days === 0
        ? `it is your least recently trained group (you trained everything recently, so keep it light)`
        : `it has been ${target.days} day${target.days === 1 ? "" : "s"} since you trained it`;

    return { group: target.group, reason, exercises };
  }

  // ---- answers ----
  // injury: warning first if it's serious, then what to skip and what to do instead
  function injuryAnswer(text) {
    const area = findArea(text);
    const severity = findSeverity(text);
    const serious = RED_FLAGS.test(text) || (severity !== null && severity >= 7);
    const parts = [];

    if (serious) {
      parts.push("**That sounds like more than normal training soreness.** Stop training the area and get it checked by a doctor or physical therapist before you load it again. Sharp pain, swelling, numbness, or pain at 7/10 or higher are not things to train through.");
    }
    if (!area) {
      parts.push("Tell me where it hurts (shoulder, knee, lower back, elbow, wrist, hip, ankle or neck) and how bad it is out of 10, and I can suggest specific swaps.");
      parts.push("In general:\n" + list([
        "Stop any exercise that causes sharp or worsening pain",
        "Train the body parts that feel fine",
        "Return with lighter weight and a shorter range of motion once daily activities are pain-free"
      ]));
      return parts.join("\n\n");
    }

    const info = BODY_AREAS[area];
    parts.push(`Here is how I would work around a sore **${area}**${severity !== null ? ` at ${severity}/10` : ""}:`);
    parts.push(`**Skip for now**\n${list(info.avoid)}`);
    parts.push(`**Try instead**\n${list(info.swap)}`);
    parts.push(`**Technique tip:** ${info.tip}`);
    if (!serious) {
      parts.push(severity !== null && severity <= 3
        ? "**Rest:** Mild discomfort usually settles in a few days. Keep moving, drop the weight by about 20%, and stop any set where the pain climbs above 3/10."
        : "**Rest:** Give the area 3-5 days away from the movements that aggravate it, then return at about half your usual weight. If it is not improving within a week or two, see a physical therapist.");
    }
    parts.push("_I am a training aid, not a medical professional._");
    return parts.join("\n\n");
  }

  // how to do an exercise, plus their last logged session for it
  function formAnswer(exercise, workouts) {
    const last = lastEntry(workouts, exercise.name);
    const parts = [
      `**${exercise.name}** (${exercise.group}, ${exercise.equipment})`,
      exercise.steps.map((step, i) => `${i + 1}. ${step}`).join("\n"),
      `**Cues to remember**\n${list(exercise.cues)}`,
      `**Common mistakes**\n${list(exercise.mistakes)}`
    ];
    if (last) {
      parts.push(`Your last logged session was ${last.sets}x${last.reps} at ${FC.formatWeight(last.weight)} on ${FC.formatDate(last.date)}. If form breaks down before the last rep, lower the weight by 10% and build back up.`);
    }
    return parts.join("\n\n");
  }

  // other exercises for the same muscle group
  function substituteAnswer(exercise) {
    const options = EXERCISES.filter((ex) => ex.group === exercise.group && ex.name !== exercise.name);
    return `Good ${exercise.group.toLowerCase()} alternatives to **${exercise.name}**:\n${list(options.map((ex) => `${ex.name} (${ex.equipment}, ${ex.level.toLowerCase()})`))}\n\nPick one that uses equipment you have and feels comfortable, and keep the sets and reps the same.`;
  }

  // "what should I train next"
  function nextAnswer(workouts) {
    if (!workouts.length) {
      return "You have not logged any workouts yet, so start with a simple full-body session:\n" + list([
        "Goblet Squat: 3 sets of 10",
        "Push-Up: 3 sets of as many good reps as you can",
        "Lat Pulldown: 3 sets of 10",
        "Plank: 3 holds of 30 seconds"
      ]) + "\n\nLog it on the Workout Log page and I will tailor the next suggestion to your history.";
    }
    const next = nextWorkout(workouts);
    return `I would train **${next.group}** next, because ${next.reason}.\n\n${list(next.exercises)}\n\nAdd weight only if every rep last time felt solid.`;
  }

  // workout count, streak, this week's volume and best lifts
  function progressAnswer(workouts) {
    if (!workouts.length) return "There is nothing to review yet. Log a workout and I can summarize your progress.";
    const days = FC.byDay(workouts);
    const weeks = FC.weeklyVolume(workouts, 2);
    const bests = [...FC.personalBests(workouts).values()]
      .filter((entry) => entry.weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 5)
      .map((entry) => `${entry.exercise}: ${entry.weight} lb x ${entry.reps}`);
    const change = weeks[0].value > 0 ? Math.round(((weeks[1].value - weeks[0].value) / weeks[0].value) * 100) : null;
    const parts = [
      `You have logged **${days.length} workout${days.length === 1 ? "" : "s"}** and are on a **${FC.weekStreak(workouts)}-week** streak.`,
      `This week's volume is ${Math.round(weeks[1].value).toLocaleString()} lb${change !== null ? ` (${change >= 0 ? "+" : ""}${change}% vs last week so far)` : ""}.`
    ];
    if (bests.length) parts.push(`**Best lifts**\n${list(bests)}`);
    return parts.join("\n\n");
  }

  // same push/pull/legs plan every time
  function planAnswer() {
    return "A simple, effective weekly structure:\n\n" +
      "**3 days a week (great for beginners)**\n" + list([
        "Day 1 - Push: Bench Press, Overhead Press, Triceps Pushdown",
        "Day 2 - Pull: Deadlift or Lat Pulldown, Barbell Row, Barbell Curl",
        "Day 3 - Legs: Back Squat, Romanian Deadlift, Plank"
      ]) + "\n\n" + list([
        "3 sets of 6-10 reps for big lifts, 10-15 for smaller ones",
        "Rest at least one day between sessions",
        "When you hit the top of the rep range on every set, add 5 lb next time"
      ]);
  }

  // ---- offline coach ----
  // order matters here - pain questions get checked first.
  // first rule that matches wins, if nothing matches it lists what it can help with
  function builtInReply(text, workouts) {
    const exercise = findExercise(text);
    if (PAIN_WORDS.test(text) || RED_FLAGS.test(text)) return injuryAnswer(text);
    if (exercise && /\b(substitut\w*|alternative\w*|instead|replace|swap)\b/i.test(text)) return substituteAnswer(exercise);
    if (/\b(next|today|tomorrow)\b/i.test(text) && /\b(train|workout|work out|do|lift)\b/i.test(text)) return nextAnswer(workouts);
    if (/\b(progress|how am i doing|summary|stats|improv\w*)\b/i.test(text)) return progressAnswer(workouts);
    if (exercise) return formAnswer(exercise, workouts);
    if (/\b(plan|routine|split|program|schedule|structure)\b/i.test(text)) return planAnswer();
    return "I can help with:\n" + list([
      "Exercise form, for example \"How do I squat correctly?\"",
      "Aches and injuries, for example \"My shoulder hurts when I bench, 4/10\"",
      "What to train next based on your log",
      "A progress summary or a weekly plan",
      "Substitutes, for example \"What can I do instead of deadlifts?\""
    ]);
  }

  // ---- live AI (Claude) ----
  // api key is saved in localStorage
  function getKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ""; } catch { return ""; }
  }

  function setKey(key) {
    try {
      if (key) localStorage.setItem(KEY_STORAGE, key);
      else localStorage.removeItem(KEY_STORAGE);
    } catch {}
  }

  // instructions for Claude, including their recent workouts
  function systemPrompt(workouts) {
    const recent = [...workouts]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 40)
      .map((e) => `${e.date} | ${e.exercise} | ${e.sets}x${e.reps} | ${FC.formatWeight(e.weight)}${e.notes ? ` | note: ${e.notes}` : ""}`)
      .join("\n");
    return [
      "You are FitCoach, the AI personal trainer inside a workout-tracking web app. You help everyday gym-goers with exercise form, workout structure, what to train next, and working around aches and injuries.",
      "Ground your advice in the user's logged workouts below whenever they are relevant, and refer to specific numbers from the log.",
      "You are not a medical professional. For pain that is sharp, severe (7/10 or more), or comes with swelling, numbness or loss of movement, tell the user to stop and see a doctor or physical therapist. Otherwise suggest modifications, substitute exercises and sensible rest.",
      "Keep replies short and practical for a chat window. Use plain text with short paragraphs, '- ' bullet lists and **bold** for key terms. Do not use headings or tables.",
      `Today's date: ${FC.today()}. Weights are in pounds.`,
      `Exercises in the app's library: ${EXERCISES.map((ex) => ex.name).join(", ")}.`,
      `User's recent workout log (newest first):\n${recent || "No workouts logged yet."}`
    ].join("\n\n");
  }

  // sends the chat to the Anthropic API. if it fails, assistant.js uses the offline coach instead
  async function claudeReply(history, workouts) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": getKey(),
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "server-side-fallback-2026-07-01",
        // needed to call the API straight from the browser
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        fallbacks: "default",
        system: systemPrompt(workouts),
        messages: history
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error?.message || `Request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    if (data.stop_reason === "refusal") {
      return "I am not able to help with that request. Try asking about exercise form, your training plan, or working around an injury.";
    }
    return data.content.filter((block) => block.type === "text").map((block) => block.text).join("\n").trim();
  }

  return { builtInReply, claudeReply, nextWorkout, getKey, setKey, BODY_AREAS };
})();
