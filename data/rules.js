// OsteoSafe classification rules
export const RULES = {
  avoid: [
    { terms:["forward fold","forward bend","toe touch","touch your toes","bend forward","rounding your back","spinal flexion","crunch","sit-up","situp","sit up"],
      reason:"This move includes forward spinal flexion, which increases vertebral fracture risk in osteoporosis.",
      guideline:"Spine-sparing guidelines advise against unsupported forward bending because it loads the front of the vertebrae, the site most prone to compression fracture." },
    { terms:["twist","russian twist","windmill","rotate your torso","spinal rotation"],
      reason:"This move combines spinal twisting with loading, which raises fracture risk at the vertebrae.",
      guideline:"Guidelines flag combined flexion-and-rotation loading as higher-risk than either movement alone." },
    { terms:["jump","burpee","box jump","plyometric","high impact","hop"],
      reason:"This is a high-impact, jumping movement, which can be too much sudden load for fragile bone.",
      guideline:"High-impact loading is generally reserved for people with confirmed higher bone density; unsupervised jumping is commonly listed as a movement to avoid." }
  ],
  modify: [
    { terms:["lunge","squat","deadlift","overhead press","deep knee bend"],
      reason:"This can be safe with a shallower range of motion and support nearby — as written, the depth or load may be more than advised.",
      guideline:"Strength movements are usually kept safe by limiting range of motion and using a chair or wall for balance support." },
    { terms:["run","jog","treadmill"],
      reason:"Running is weight-bearing, which is good for bones, but the repeated impact should be introduced gradually and with supportive footwear.",
      guideline:"Weight-bearing cardio is encouraged; guidelines suggest a gradual ramp-up and checking with a clinician first if falls are a concern." }
  ],
  safe: [
    { terms:["wall push","balance","standing march","weight-bearing walk","resistance band","posture","shoulder blade","heel raise","tai chi","standing march","calf raise","wall sit (light)"],
      reason:"This is a supported, low-impact movement commonly listed as safe in osteoporosis exercise guidance.",
      guideline:"Balance and posture work with external support is a cornerstone of osteoporosis-safe exercise programs." }
  ]
};
