// exercise data used by the library, log and assistant
const EXERCISES = [
  {
    name: "Bench Press", group: "Chest", equipment: "Barbell", level: "Intermediate",
    aliases: ["bench"],
    summary: "The classic horizontal press for chest, front shoulders and triceps.",
    steps: [
      "Lie on the bench with your eyes under the bar and feet flat on the floor.",
      "Grip slightly wider than shoulder width, squeeze your shoulder blades together and unrack.",
      "Lower the bar under control to your mid-chest with elbows about 45 degrees from your sides.",
      "Press back up until your arms are straight, keeping your hips on the bench."
    ],
    cues: ["Shoulder blades pinned back and down the whole set", "Wrists stacked over elbows", "Push your feet into the floor"],
    mistakes: ["Flaring elbows straight out to the sides", "Bouncing the bar off the chest"]
  },
  {
    name: "Incline Dumbbell Press", group: "Chest", equipment: "Dumbbells", level: "Beginner",
    aliases: ["incline press", "incline bench"],
    summary: "A pressing variation that shifts emphasis to the upper chest.",
    steps: [
      "Set the bench to roughly 30 degrees and sit back with a dumbbell on each thigh.",
      "Kick the dumbbells up to shoulder height with palms facing forward.",
      "Press up and slightly together until your arms are straight.",
      "Lower slowly until your upper arms are just below parallel to the floor."
    ],
    cues: ["Keep a small arch and chest up", "Control the way down for two seconds"],
    mistakes: ["Setting the bench too steep so it becomes a shoulder press", "Letting the dumbbells drift behind your head"]
  },
  {
    name: "Push-Up", group: "Chest", equipment: "Bodyweight", level: "Beginner",
    aliases: ["pushup", "push up", "press-up"],
    summary: "A bodyweight press you can do anywhere and scale up or down easily.",
    steps: [
      "Start in a high plank with hands just outside shoulder width.",
      "Brace your abs and squeeze your glutes so your body forms one straight line.",
      "Lower your chest to just above the floor, elbows angled back.",
      "Push the floor away until your arms are straight."
    ],
    cues: ["Body moves as one plank", "Elbows at about 45 degrees"],
    mistakes: ["Hips sagging toward the floor", "Half reps that stop well above the floor"]
  },
  {
    name: "Deadlift", group: "Back", equipment: "Barbell", level: "Advanced",
    aliases: ["deadlifts", "conventional deadlift"],
    summary: "A full-body pull that builds the back, glutes and hamstrings.",
    steps: [
      "Stand with the bar over your mid-foot, feet hip width apart.",
      "Hinge down and grip the bar just outside your legs, shins touching the bar.",
      "Lift your chest, flatten your back and take the slack out of the bar.",
      "Push the floor away and stand tall, then lower the bar by hinging at the hips."
    ],
    cues: ["Bar stays in contact with your legs", "Back flat from start to finish", "Squeeze the bar before you pull"],
    mistakes: ["Rounding the lower back", "Jerking the bar off the floor"]
  },
  {
    name: "Barbell Row", group: "Back", equipment: "Barbell", level: "Intermediate",
    aliases: ["bent over row", "bent-over row", "rows"],
    summary: "A horizontal pull for the lats, mid-back and rear shoulders.",
    steps: [
      "Hinge forward with a flat back until your torso is about 45 degrees to the floor.",
      "Grip the bar just wider than your knees with arms hanging straight.",
      "Pull the bar to your lower ribs, driving your elbows back.",
      "Lower under control without standing up between reps."
    ],
    cues: ["Lead with the elbows, not the hands", "Keep your torso still"],
    mistakes: ["Using a hip swing to heave the weight", "Shrugging the shoulders toward the ears"]
  },
  {
    name: "Pull-Up", group: "Back", equipment: "Bodyweight", level: "Intermediate",
    aliases: ["pullup", "pull up", "chin-up", "chin up"],
    summary: "A vertical pull that builds the lats and biceps using your own bodyweight.",
    steps: [
      "Hang from the bar with hands just outside shoulder width, palms facing away.",
      "Pull your shoulders down away from your ears to start the rep.",
      "Drive your elbows to your ribs until your chin clears the bar.",
      "Lower all the way to straight arms under control."
    ],
    cues: ["Chest up toward the bar", "Full hang at the bottom of every rep"],
    mistakes: ["Kicking or swinging to get over the bar", "Stopping short of a full hang"]
  },
  {
    name: "Lat Pulldown", group: "Back", equipment: "Cable machine", level: "Beginner",
    aliases: ["pulldown", "pull down"],
    summary: "A machine version of the pull-up that is easy to load and learn.",
    steps: [
      "Sit with your thighs locked under the pad and grip the bar wider than your shoulders.",
      "Lean back slightly and lift your chest.",
      "Pull the bar to your upper chest, elbows pointing down.",
      "Let the bar rise slowly until your arms are straight."
    ],
    cues: ["Pull your elbows to your back pockets", "Keep your chest tall"],
    mistakes: ["Leaning far back and turning it into a row", "Pulling the bar behind the neck"]
  },
  {
    name: "Seated Cable Row", group: "Back", equipment: "Cable machine", level: "Beginner",
    aliases: ["cable row", "seated row"],
    summary: "A supported row that is gentle on the lower back.",
    steps: [
      "Sit tall with knees slightly bent and feet on the platform.",
      "Hold the handle with straight arms and shoulders relaxed forward.",
      "Pull the handle to your stomach and squeeze your shoulder blades together.",
      "Reach forward slowly without rounding your lower back."
    ],
    cues: ["Tall posture throughout", "Pause for a second at your stomach"],
    mistakes: ["Rocking back and forth for momentum", "Shrugging on every rep"]
  },
  {
    name: "Back Squat", group: "Legs", equipment: "Barbell", level: "Intermediate",
    aliases: ["squat", "squats", "barbell squat"],
    summary: "The foundational lower-body lift for quads, glutes and core.",
    steps: [
      "Set the bar across your upper back and step back with feet shoulder width apart.",
      "Take a big breath and brace your midsection.",
      "Sit down and back until your hips are at least level with your knees.",
      "Drive up through your whole foot, keeping your chest up."
    ],
    cues: ["Knees track over your toes", "Brace before every rep", "Whole foot stays on the floor"],
    mistakes: ["Knees caving inward on the way up", "Heels lifting off the floor"]
  },
  {
    name: "Goblet Squat", group: "Legs", equipment: "Dumbbell or kettlebell", level: "Beginner",
    aliases: [],
    summary: "A beginner-friendly squat that teaches an upright torso.",
    steps: [
      "Hold one dumbbell vertically against your chest with both hands.",
      "Stand with feet a little wider than your hips, toes turned out slightly.",
      "Squat down between your knees, keeping your elbows inside your thighs.",
      "Stand up by pushing the floor away."
    ],
    cues: ["Keep the weight glued to your chest", "Elbows brush the inside of your knees"],
    mistakes: ["Letting the chest drop forward", "Cutting the depth short"]
  },
  {
    name: "Romanian Deadlift", group: "Legs", equipment: "Barbell or dumbbells", level: "Intermediate",
    aliases: ["rdl", "rdls", "stiff leg deadlift"],
    summary: "A hip hinge that targets the hamstrings and glutes.",
    steps: [
      "Stand tall holding the weight in front of your thighs, knees soft.",
      "Push your hips straight back and slide the weight down your legs.",
      "Stop when you feel a strong hamstring stretch, usually around mid-shin.",
      "Squeeze your glutes to bring your hips forward and stand tall."
    ],
    cues: ["Hips go back, not down", "Weight stays close to your legs"],
    mistakes: ["Turning it into a squat by bending the knees", "Rounding the back to reach lower"]
  },
  {
    name: "Lunge", group: "Legs", equipment: "Bodyweight or dumbbells", level: "Beginner",
    aliases: ["lunges", "walking lunge", "split squat"],
    summary: "A single-leg exercise that builds balance along with leg strength.",
    steps: [
      "Stand tall with feet hip width apart.",
      "Take a long step forward and lower until both knees are bent to about 90 degrees.",
      "Keep your front heel down and your torso upright.",
      "Push through the front foot to return to standing, then switch sides."
    ],
    cues: ["Step long enough that your front knee stays over your ankle", "Torso tall"],
    mistakes: ["Front knee collapsing inward", "Slamming the back knee into the floor"]
  },
  {
    name: "Leg Press", group: "Legs", equipment: "Machine", level: "Beginner",
    aliases: [],
    summary: "A machine press that loads the legs with less demand on the back.",
    steps: [
      "Sit with your back and hips flat against the pad, feet shoulder width on the platform.",
      "Release the safeties and lower the platform until your knees are near 90 degrees.",
      "Press back up without locking your knees hard.",
      "Re-engage the safeties before you get out."
    ],
    cues: ["Hips stay down on the seat", "Push through your whole foot"],
    mistakes: ["Going so deep that your lower back rounds off the pad", "Snapping the knees into lockout"]
  },
  {
    name: "Hip Thrust", group: "Legs", equipment: "Barbell", level: "Intermediate",
    aliases: ["glute bridge", "hip thrusts"],
    summary: "A glute-focused lift with very little stress on the lower back.",
    steps: [
      "Sit with your upper back against a bench and the bar over your hips.",
      "Plant your feet so your shins are vertical at the top of the rep.",
      "Drive your hips up until your body is flat from shoulders to knees.",
      "Pause, then lower your hips under control."
    ],
    cues: ["Chin tucked, ribs down", "Squeeze your glutes hard at the top"],
    mistakes: ["Arching the lower back to finish the rep", "Feet too far forward so the hamstrings take over"]
  },
  {
    name: "Calf Raise", group: "Legs", equipment: "Bodyweight or machine", level: "Beginner",
    aliases: ["calf raises", "calves"],
    summary: "A simple isolation exercise for the calves.",
    steps: [
      "Stand with the balls of your feet on a step and heels hanging off.",
      "Lower your heels for a full stretch.",
      "Rise up as high as you can onto your toes.",
      "Pause at the top, then lower slowly."
    ],
    cues: ["Full stretch and full squeeze", "Slow on the way down"],
    mistakes: ["Bouncing through short reps", "Rolling onto the outside of the feet"]
  },
  {
    name: "Overhead Press", group: "Shoulders", equipment: "Barbell", level: "Intermediate",
    aliases: ["ohp", "shoulder press", "military press"],
    summary: "A standing press that builds the shoulders and triceps.",
    steps: [
      "Hold the bar at your collarbone with hands just outside your shoulders.",
      "Squeeze your glutes and brace your abs.",
      "Press the bar straight up, moving your head back slightly to clear your chin.",
      "Finish with the bar over the middle of your foot and lower under control."
    ],
    cues: ["Ribs down, glutes tight", "Bar travels in a straight line"],
    mistakes: ["Leaning back and turning it into an incline press", "Pressing the bar out in front of you"]
  },
  {
    name: "Lateral Raise", group: "Shoulders", equipment: "Dumbbells", level: "Beginner",
    aliases: ["lateral raises", "side raise"],
    summary: "An isolation exercise for the side of the shoulder.",
    steps: [
      "Stand with a light dumbbell in each hand at your sides.",
      "Lean forward very slightly with a soft bend in your elbows.",
      "Raise your arms out to the sides until they reach shoulder height.",
      "Lower slowly for two to three seconds."
    ],
    cues: ["Lead with your elbows", "Stop at shoulder height"],
    mistakes: ["Going too heavy and swinging the weight", "Shrugging the shoulders up"]
  },
  {
    name: "Face Pull", group: "Shoulders", equipment: "Cable machine", level: "Beginner",
    aliases: ["face pulls"],
    summary: "A rear-shoulder and upper-back exercise that supports healthy shoulders.",
    steps: [
      "Set a rope attachment at upper-chest height and grab it with thumbs pointing back.",
      "Step back until your arms are straight and the cable is tight.",
      "Pull the rope toward your face while spreading your hands apart.",
      "Finish with your elbows high, then return slowly."
    ],
    cues: ["Pull the rope apart as you pull it in", "Elbows at or above shoulder height"],
    mistakes: ["Using too much weight and leaning back", "Pulling to the chest instead of the face"]
  },
  {
    name: "Barbell Curl", group: "Arms", equipment: "Barbell", level: "Beginner",
    aliases: ["bicep curl", "biceps curl", "curls", "curl"],
    summary: "A straightforward biceps builder.",
    steps: [
      "Stand tall holding the bar with palms up, hands shoulder width apart.",
      "Keep your elbows pinned to your sides.",
      "Curl the bar up to shoulder height.",
      "Lower all the way to straight arms under control."
    ],
    cues: ["Elbows stay by your ribs", "No swinging"],
    mistakes: ["Rocking the torso to lift the bar", "Stopping the lowering phase halfway"]
  },
  {
    name: "Hammer Curl", group: "Arms", equipment: "Dumbbells", level: "Beginner",
    aliases: ["hammer curls"],
    summary: "A neutral-grip curl for the biceps and forearms that is easy on the wrists.",
    steps: [
      "Hold a dumbbell in each hand with palms facing each other.",
      "Keep your elbows still at your sides.",
      "Curl the dumbbells up without rotating your wrists.",
      "Lower slowly to straight arms."
    ],
    cues: ["Thumbs point up the whole time", "Upper arms stay still"],
    mistakes: ["Letting the elbows drift forward", "Using momentum"]
  },
  {
    name: "Triceps Pushdown", group: "Arms", equipment: "Cable machine", level: "Beginner",
    aliases: ["tricep pushdown", "pushdown", "tricep extension"],
    summary: "A cable isolation exercise for the triceps.",
    steps: [
      "Attach a rope or bar to a high pulley and grip it with elbows bent.",
      "Tuck your elbows against your sides.",
      "Push down until your arms are fully straight.",
      "Let the handle rise slowly to chest height."
    ],
    cues: ["Only your forearms move", "Lock out and squeeze"],
    mistakes: ["Leaning over the handle to use bodyweight", "Elbows flaring out"]
  },
  {
    name: "Dips", group: "Arms", equipment: "Bodyweight", level: "Intermediate",
    aliases: ["dip", "tricep dips"],
    summary: "A bodyweight press for the triceps, chest and shoulders.",
    steps: [
      "Support yourself on parallel bars with straight arms.",
      "Lean forward slightly and bend your elbows to lower yourself.",
      "Stop when your upper arms are about parallel to the floor.",
      "Press back up to straight arms."
    ],
    cues: ["Shoulders stay down away from your ears", "Control the bottom position"],
    mistakes: ["Dropping too deep and straining the shoulders", "Shrugging at the top"]
  },
  {
    name: "Plank", group: "Core", equipment: "Bodyweight", level: "Beginner",
    aliases: ["planks"],
    summary: "A static hold that trains the core to resist movement.",
    steps: [
      "Set your forearms on the floor with elbows under your shoulders.",
      "Step your feet back so your body forms a straight line.",
      "Squeeze your glutes and pull your ribs toward your hips.",
      "Hold while breathing steadily."
    ],
    cues: ["Straight line from head to heels", "Keep breathing"],
    mistakes: ["Hips sagging or piking up", "Holding your breath"]
  },
  {
    name: "Hanging Leg Raise", group: "Core", equipment: "Pull-up bar", level: "Advanced",
    aliases: ["leg raise", "leg raises", "knee raise"],
    summary: "A demanding lower-abdominal exercise performed from a hang.",
    steps: [
      "Hang from a bar with straight arms and legs together.",
      "Tilt your pelvis back and raise your legs in front of you.",
      "Lift until your legs are at least parallel to the floor.",
      "Lower slowly without swinging."
    ],
    cues: ["Curl your hips up, do not just lift your legs", "Slow on the way down"],
    mistakes: ["Swinging for momentum", "Using only the hip flexors with no pelvic tilt"]
  },
  {
    name: "Dead Bug", group: "Core", equipment: "Bodyweight", level: "Beginner",
    aliases: ["dead bugs", "deadbug"],
    summary: "A gentle core exercise that is often recommended for back-friendly training.",
    steps: [
      "Lie on your back with arms straight up and knees bent to 90 degrees above your hips.",
      "Press your lower back into the floor.",
      "Slowly lower your right arm and left leg toward the floor.",
      "Return to the start and repeat on the other side."
    ],
    cues: ["Lower back stays flat on the floor", "Move slowly and breathe out as you extend"],
    mistakes: ["Letting the lower back arch", "Rushing the reps"]
  }
];

// used for the library filter and the next workout suggestion
const MUSCLE_GROUPS = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core"];
