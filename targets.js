// Weekly targets. Edit this file after a review; it is the only place hit-markers read.
//
// TARGET_META is what the phone shows, so a stale file is obvious.
// weekOf is the Monday those numbers are for (YYYY-MM-DD). updated is the day
// you edited the file. Change updated on every edit, including a second edit
// the same day (2026-12-21b), or an open draft will keep the previous suggestions.
// Also update any dose line in data.js that still quotes the old weight or reps,
// and bump the CACHE name in sw.js in the same change.
//
// One group per session. The key inside the group is the exercise name.
// Leave an exercise out and the card just shows its dose, with no hit marker.
// The same name can differ by session (Day A dead bug is not the travel dead bug).
//
// Fields:
//   sets            how many sets have to hit for the "On target" badge
//   setsHigh        optional extra set (2–3 shows 3 rows; the third is optional)
//   reps            reps to hit. repsHigh is the top of a range (8–10)
//   seconds         same idea for timed holds. secondsHigh optional
//   rounds          interval rounds. minutes for a timed session
//   weight          kg to hit. weightHigh is a range (10–12). A single weight
//                   also overrides last time when the session is prefilled
//   each            "side" | "arm" | "way" when one logged number can be the
//                   total for both sides. 8 per arm logged as 8 hits. Logged as
//                   16 (both arms added together) also hits, it does not count
//                   as beating 8. Only used for single-arm and alternating work
//
// Beating means more weight than the target (or the top of the range), or more
// reps/time than the target (or the top of the range), while the other side
// still meets it.
// These numbers were last edited on 10 Dec 2026 (week of 7 Dec). The 13 Dec and
// 20 Dec reviews were not written into this file.
window.TARGET_META = {
  weekOf: '2026-12-07',
  updated: '2026-12-10',
};
window.TARGETS = {
  dayA: {
    "Single-arm incline dumbbell press": { sets: 4, reps: 10, weight: 17.5, each: "arm" },
    "Chest-supported row": { sets: 4, reps: 12, weight: 22 },
    "Flat barbell bench press": { sets: 3, reps: 8, weight: 45 },
    "Flat or high-to-low cable fly": { sets: 3, reps: 12, weight: 7.5, weightHigh: 10 },
    "KB halos": { sets: 3, reps: 8, each: "way" },
    "KB pullovers": { sets: 3, reps: 10 },
    "KB single-arm floor press": { sets: 3, reps: 12, weight: 16, each: "arm" },
    "Dead bug": { sets: 3, reps: 10, each: "side" },
    "Prone Y-T-W raises (bodyweight)": { sets: 2, reps: 8 },
    "Grounded rotation (seated, tall-kneeling or quadruped)": { sets: 2, setsHigh: 3, reps: 8, each: "side" },
  },
  dayB: {
    "Lat pulldown or assisted pull-up": { sets: 4, reps: 8, repsHigh: 10, weight: 45 },
    "Strict pull-up": { sets: 4, reps: 6 },
    "Seated dumbbell shoulder press": { sets: 3, reps: 12, weight: 12 },
    "Single-arm kettlebell row": { sets: 3, reps: 10, weight: 22, each: "arm" },
    "Straight-arm cable pulldown": { sets: 3, reps: 12, weight: 17.5 },
    "Cable external rotation": { sets: 3, reps: 15, each: "arm" },
    "Face pull": { sets: 3, reps: 12, weight: 22.5 },
    "KB side bends": { sets: 3, seconds: 30, each: "side" },
    "Hollow hold": { sets: 3, seconds: 30 },
    "Single-arm plank": { sets: 3, seconds: 30 },
    "Inverted-row isometric holds": { sets: 3, seconds: 10, secondsHigh: 15 },
    "Suitcase or farmer carry": { sets: 3, seconds: 30, secondsHigh: 40, each: "side" },
  },
  dayC: {
    "Paused flat dumbbell press": { sets: 4, reps: 8, weight: 22 },
    "Archer push-ups": { sets: 3, reps: 6, each: "side" },
    "Pike push-ups": { sets: 3, reps: 10 },
    "Light chest-supported dumbbell row": { sets: 3, reps: 20, weight: 10, weightHigh: 12 },
    "Band pull-aparts": { sets: 3, reps: 20 },
    "Seated cable row": { sets: 3, reps: 10, weight: 40 },
    "KB lateral-to-front raise": { sets: 3, reps: 12, weight: 4 },
    "Goblet curl to pullover": { sets: 3, reps: 10, weight: 16 },
    "Rope triceps pushdown": { sets: 3, reps: 10 },
    "Bird dog": { sets: 3, reps: 10, each: "side" },
    "Light glute bridge": { sets: 3, reps: 10, repsHigh: 12 },
  },
  intervals: {
    "Seated battle ropes": { sets: 4, seconds: 45, secondsHigh: 50 },
    "SkiErg intervals": { sets: 1, rounds: 4 },
    "Straight-arm cable pulldown (paddle stroke)": { sets: 3, reps: 15 },
  },
  mobility: {
    "Grounded rotation (seated, tall-kneeling or quadruped)": { sets: 2, setsHigh: 3, reps: 8, each: "side" },
    "Dead hang": { sets: 3, seconds: 40 },
  },
  travelKB: {
    "Single-arm kettlebell row": { sets: 3, reps: 8, repsHigh: 10, each: "arm" },
    "KB floor press or push-ups": { sets: 3, reps: 8, repsHigh: 10, each: "arm" },
    "Light goblet squat or reverse lunge": { sets: 3, reps: 8 },
    "Light glute bridge": { sets: 3, reps: 10, repsHigh: 12 },
    "Suitcase or farmer carry": { sets: 3, seconds: 30, secondsHigh: 40, each: "side" },
    "Grounded rotation (seated, tall-kneeling or quadruped)": { sets: 2, reps: 8, each: "side" },
    "Dead bug": { sets: 2, reps: 8, repsHigh: 10, each: "side" },
  },
  yoga: {
    "Yoga session": { sets: 1, minutes: 30, minutesHigh: 45 },
  },
};
