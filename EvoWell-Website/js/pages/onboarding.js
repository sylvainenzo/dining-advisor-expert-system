import { el } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { calcTargets } from "../utils/calculations.js";
import { recommendDailyPlan } from "../utils/recommend.js";
import { navigate } from "../utils/router.js";
import { toast } from "../utils/toast.js";

const GOAL_OPTIONS = [
  { key: "muscle-gain", icon: "💪", label: "Muscle Gain", desc: "Build lean muscle mass" },
  { key: "fat-loss", icon: "🔥", label: "Fat Loss", desc: "Lose fat, keep muscle" },
  { key: "maintenance", icon: "⚖️", label: "Maintenance", desc: "Stay at current weight" },
  { key: "general-fitness", icon: "🏃", label: "General Fitness", desc: "Support an active life" },
];
const ACTIVITY_OPTIONS = [
  { key: "sedentary", icon: "🛋️", label: "Sedentary", desc: "Little or no exercise" },
  { key: "light", icon: "🚶", label: "Lightly Active", desc: "Exercise 1–3 days/week" },
  { key: "moderate", icon: "🏋️", label: "Moderately Active", desc: "Exercise 3–5 days/week" },
  { key: "active", icon: "🏃‍♂️", label: "Very Active", desc: "Exercise 6–7 days/week" },
];
const DIET_OPTIONS = [
  { key: "no-preference", icon: "🍽️", label: "No Preference", desc: "Open to anything" },
  { key: "high-protein", icon: "🥩", label: "High Protein", desc: "Protein-forward meals" },
  { key: "vegetarian", icon: "🥦", label: "Vegetarian", desc: "No meat or fish" },
  { key: "vegan", icon: "🌱", label: "Vegan", desc: "Fully plant-based" },
  { key: "low-carb", icon: "🥗", label: "Low Carb", desc: "Reduced carbohydrates" },
  { key: "balanced", icon: "🍎", label: "Balanced", desc: "A bit of everything" },
];
const BUDGET_OPTIONS = [
  { key: "low", icon: "💵", label: "Low Budget", desc: "Student / budget friendly" },
  { key: "medium", icon: "💰", label: "Medium Budget", desc: "Moderate spending" },
  { key: "high", icon: "💎", label: "High Budget", desc: "Premium ingredients ok" },
];
const FOOD_CHIPS = ["Chicken", "Beef", "Fish", "Eggs", "Rice", "Beans", "Plantain", "Dairy", "Peanuts", "Gluten", "Shellfish", "Pork", "Tofu", "Spicy Food"];
const CHIP_CYCLE = [null, "like", "dislike", "allergy"];
const CHIP_LABEL = { like: "♥ Like", dislike: "✕ Dislike", allergy: "⚠ Allergy" };

const TOTAL_STEPS = 6;

export function renderOnboarding(app, params, query) {
  const state = {
    step: 1,
    name: "", age: "", gender: "male", heightCm: "", weightKg: "",
    goal: query.get("goal") || "",
    activityLevel: "",
    dietPreference: "",
    budget: "",
    chipState: {},
    customLikes: "", customDislikes: "", customAllergies: "",
  };

  const shell = el("div", { class: "onboard-shell" });
  app.appendChild(shell);

  function draw() {
    window.scrollTo({ top: 0 });
    shell.innerHTML = "";
    const track = el("div", { class: "progress-track" });
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const bar = el("span", {}, [el("i")]);
      if (i <= state.step) bar.firstChild.style.width = "100%";
      track.appendChild(bar);
    }
    shell.appendChild(track);
    shell.appendChild(el("div", { class: "step-label" }, `Step ${state.step} of ${TOTAL_STEPS}`));

    const body = el("div", { class: "form-card" });
    body.appendChild(stepContent());
    shell.appendChild(body);

    const actions = el("div", { class: "onboard-actions" }, [
      state.step > 1
        ? el("button", { class: "btn btn-light", onclick: () => { collect(); state.step--; draw(); } }, "← Back")
        : el("span"),
      state.step < TOTAL_STEPS
        ? el("button", { class: "btn btn-primary", onclick: () => next() }, "Continue →")
        : el("button", { class: "btn btn-accent btn-lg", onclick: () => finish() }, "See My Dashboard →"),
    ]);
    shell.appendChild(actions);
  }

  function collect() {
    const s = shell;
    const get = (sel) => s.querySelector(sel);
    if (state.step === 1) {
      state.name = get("#ob-name")?.value ?? state.name;
      state.age = get("#ob-age")?.value ?? state.age;
      state.gender = get("#ob-gender")?.value ?? state.gender;
      state.heightCm = get("#ob-height")?.value ?? state.heightCm;
      state.weightKg = get("#ob-weight")?.value ?? state.weightKg;
    }
    if (state.step === 6) {
      state.customLikes = get("#ob-likes")?.value ?? state.customLikes;
      state.customDislikes = get("#ob-dislikes")?.value ?? state.customDislikes;
      state.customAllergies = get("#ob-allergies")?.value ?? state.customAllergies;
    }
  }

  function validateStep() {
    if (state.step === 1) {
      if (!state.name.trim()) return "Please enter your name.";
      if (!state.age || state.age < 12 || state.age > 100) return "Please enter a valid age (12–100).";
      if (!state.heightCm || state.heightCm < 100 || state.heightCm > 250) return "Please enter a valid height in cm.";
      if (!state.weightKg || state.weightKg < 30 || state.weightKg > 300) return "Please enter a valid weight in kg.";
    }
    if (state.step === 2 && !state.goal) return "Please select a fitness goal.";
    if (state.step === 3 && !state.activityLevel) return "Please select your activity level.";
    if (state.step === 4 && !state.dietPreference) return "Please select a diet preference.";
    if (state.step === 5 && !state.budget) return "Please select a budget.";
    return null;
  }

  function next() {
    collect();
    const err = validateStep();
    if (err) { toast(err, "error"); return; }
    state.step++;
    draw();
  }

  function finish() {
    collect();
    const err = validateStep();
    if (err) { toast(err, "error"); return; }

    const likes = [...Object.entries(state.chipState).filter(([, v]) => v === "like").map(([k]) => k), ...splitCsv(state.customLikes)];
    const dislikes = [...Object.entries(state.chipState).filter(([, v]) => v === "dislike").map(([k]) => k), ...splitCsv(state.customDislikes)];
    const allergies = [...Object.entries(state.chipState).filter(([, v]) => v === "allergy").map(([k]) => k), ...splitCsv(state.customAllergies)];

    const profile = {
      name: state.name.trim(),
      age: Number(state.age),
      gender: state.gender,
      heightCm: Number(state.heightCm),
      weightKg: Number(state.weightKg),
      goal: state.goal,
      activityLevel: state.activityLevel,
      dietPreference: state.dietPreference,
      budget: state.budget,
      likes, dislikes, allergies,
      createdAt: new Date().toISOString(),
    };
    store.setProfile(profile);

    const targets = calcTargets({
      gender: profile.gender, weightKg: profile.weightKg, heightCm: profile.heightCm,
      age: profile.age, activityLevel: profile.activityLevel, goal: profile.goal,
    });
    const plan = recommendDailyPlan(profile, targets);
    store.setDashboardPlan({ ...plan, generatedFor: new Date().toDateString() });
    store.addProgressEntry({ date: new Date().toISOString().slice(0, 10), weight: profile.weightKg });

    toast(`Welcome to EvoWell, ${profile.name.split(" ")[0]}!`);
    navigate("/dashboard");
  }

  function splitCsv(str) {
    return str.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  }

  function optionGrid(options, selectedKey, onPick) {
    return el(
      "div",
      { class: "option-grid" },
      options.map((o) =>
        el(
          "button",
          {
            type: "button",
            class: `option-card${selectedKey === o.key ? " selected" : ""}`,
            onclick: () => { onPick(o.key); draw(); },
          },
          [el("div", { class: "oc-icon" }, o.icon), el("strong", {}, o.label), el("span", {}, o.desc)]
        )
      )
    );
  }

  function stepContent() {
    if (state.step === 1) {
      return el("div", {}, [
        el("h3", {}, "Let's get to know you"),
        el("p", { class: "muted" }, "This helps us calculate accurate calorie and macro targets."),
        el("div", { class: "field" }, [el("label", { for: "ob-name" }, "Full Name"), el("input", { id: "ob-name", type: "text", value: state.name, placeholder: "e.g. Amara Ngu" })]),
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [el("label", { for: "ob-age" }, "Age"), el("input", { id: "ob-age", type: "number", value: state.age, placeholder: "25" })]),
          el("div", { class: "field" }, [
            el("label", { for: "ob-gender" }, "Gender"),
            (() => {
              const sel = el("select", { id: "ob-gender" }, [
                el("option", { value: "male" }, "Male"),
                el("option", { value: "female" }, "Female"),
              ]);
              sel.value = state.gender;
              return sel;
            })(),
          ]),
        ]),
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [el("label", { for: "ob-height" }, "Height (cm)"), el("input", { id: "ob-height", type: "number", value: state.heightCm, placeholder: "175" })]),
          el("div", { class: "field" }, [el("label", { for: "ob-weight" }, "Weight (kg)"), el("input", { id: "ob-weight", type: "number", value: state.weightKg, placeholder: "70" })]),
        ]),
      ]);
    }
    if (state.step === 2) {
      return el("div", {}, [
        el("h3", {}, "What's your fitness goal?"),
        el("p", { class: "muted" }, "We'll tailor your calories and meals around this."),
        optionGrid(GOAL_OPTIONS, state.goal, (k) => (state.goal = k)),
      ]);
    }
    if (state.step === 3) {
      return el("div", {}, [
        el("h3", {}, "How active are you?"),
        el("p", { class: "muted" }, "This affects your total daily energy expenditure (TDEE)."),
        optionGrid(ACTIVITY_OPTIONS, state.activityLevel, (k) => (state.activityLevel = k)),
      ]);
    }
    if (state.step === 4) {
      return el("div", {}, [
        el("h3", {}, "Any dietary preference?"),
        optionGrid(DIET_OPTIONS, state.dietPreference, (k) => (state.dietPreference = k)),
      ]);
    }
    if (state.step === 5) {
      return el("div", {}, [
        el("h3", {}, "What's your food budget?"),
        el("p", { class: "muted" }, "We'll prioritize meals that fit your budget."),
        optionGrid(BUDGET_OPTIONS, state.budget, (k) => (state.budget = k)),
      ]);
    }
    // step 6
    return el("div", {}, [
      el("h3", {}, "Food preferences & allergies"),
      el("p", { class: "muted" }, "Tap a food to cycle: like → dislike → allergy → clear."),
      el(
        "div",
        { class: "pref-chip-grid mb-24" },
        FOOD_CHIPS.map((food) => {
          const key = food.toLowerCase();
          const chip = el("button", {
            type: "button",
            class: "pref-chip",
            "data-state": state.chipState[key] || "",
            onclick: () => {
              const cur = state.chipState[key] || null;
              const idx = CHIP_CYCLE.indexOf(cur);
              const nextState = CHIP_CYCLE[(idx + 1) % CHIP_CYCLE.length];
              if (nextState) state.chipState[key] = nextState;
              else delete state.chipState[key];
              draw();
            },
          }, state.chipState[key] ? `${food} · ${CHIP_LABEL[state.chipState[key]]}` : food);
          return chip;
        })
      ),
      el("div", { class: "field" }, [el("label", { for: "ob-likes" }, "Other foods you like (comma separated)"), el("input", { id: "ob-likes", type: "text", value: state.customLikes, placeholder: "e.g. mango, salmon" })]),
      el("div", { class: "field" }, [el("label", { for: "ob-dislikes" }, "Other foods you dislike"), el("input", { id: "ob-dislikes", type: "text", value: state.customDislikes, placeholder: "e.g. mushrooms" })]),
      el("div", { class: "field" }, [el("label", { for: "ob-allergies" }, "Allergies / cannot eat"), el("input", { id: "ob-allergies", type: "text", value: state.customAllergies, placeholder: "e.g. shellfish" })]),
    ]);
  }

  draw();
}
