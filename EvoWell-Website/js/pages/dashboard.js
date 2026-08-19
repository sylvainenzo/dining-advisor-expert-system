import { el, onImgError, fmtMoney, titleCase } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { calcTargets, GOAL_INFO } from "../utils/calculations.js";
import { getAllMeals, recommendMeals, recommendDailyPlan, planTotals } from "../utils/recommend.js";
import { toast } from "../utils/toast.js";
import { openModal } from "../components/modal.js";
import { mealCard } from "../components/mealCard.js";

const SLOT_LABELS = { breakfast: "Breakfast", lunch: "Lunch", snack: "Snack", dinner: "Dinner" };

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function renderDashboard(app) {
  const profile = store.getProfile();

  if (!profile) {
    app.appendChild(
      el("div", { class: "container section text-center" }, [
        el("div", { class: "empty-state" }, [
          el("div", { class: "es-icon" }, "📋"),
          el("h3", {}, "Let's build your plan"),
          el("p", {}, "Complete a quick 2-minute questionnaire to unlock your personalized dashboard."),
          el("a", { href: "#/onboarding", class: "btn btn-primary btn-lg" }, "Start Onboarding"),
        ]),
      ])
    );
    return;
  }

  let plan = store.getDashboardPlan() || recommendDailyPlan(profile, calcTargets({
    gender: profile.gender, weightKg: profile.weightKg, heightCm: profile.heightCm,
    age: profile.age, activityLevel: profile.activityLevel, goal: profile.goal,
  }));
  store.setDashboardPlan(plan);

  const targets = calcTargets({
    gender: profile.gender, weightKg: profile.weightKg, heightCm: profile.heightCm,
    age: profile.age, activityLevel: profile.activityLevel, goal: profile.goal,
  });
  const progress = store.getProgress();
  const currentWeight = progress.length ? progress[progress.length - 1].weight : profile.weightKg;

  const wrap = el("div", { class: "container section-tight" });
  app.appendChild(wrap);

  function draw() {
    wrap.innerHTML = "";
    const totals = planTotals(plan);

    wrap.appendChild(
      el("div", { class: "dash-hero" }, [
        el("div", {}, [
          el("h1", {}, `${greeting()}, ${profile.name.split(" ")[0]}`),
          el("p", {}, `Goal: ${GOAL_INFO[profile.goal]?.label || titleCase(profile.goal)} · Today's plan is ${totals.calories} / ${targets.calories} kcal`),
        ]),
        el("a", { href: "#/planner", class: "btn btn-light" }, "View Weekly Plan"),
      ])
    );

    wrap.appendChild(
      el("div", { class: "stat-grid" }, [
        stat("⚖️", `${currentWeight}kg`, "Current Weight"),
        stat("🎯", GOAL_INFO[profile.goal]?.label || titleCase(profile.goal), "Goal"),
        stat("🔥", `${targets.calories}`, "Daily Calories"),
        stat("🥩", `${targets.protein}g`, "Protein Target"),
        stat("🍞", `${targets.carbs}g / ${targets.fat}g`, "Carbs / Fat"),
      ])
    );

    wrap.appendChild(el("h2", { class: "mt-32 mb-16" }, "Today's Meal Plan"));
    const slots = ["breakfast", "lunch", "snack", "dinner"];
    const meals = getAllMeals();
    wrap.appendChild(
      el(
        "div",
        { class: "meal-plan-row" },
        slots.map((slot) => {
          const meal = meals.find((m) => m.id === plan[slot]);
          return planCard(slot, meal);
        })
      )
    );

    wrap.appendChild(
      el("div", { class: "flex-between mt-32", style: "margin-top:32px;" }, [])
    );
  }

  function stat(icon, value, label) {
    return el("div", { class: "stat-card" }, [
      el("div", { class: "stat-icon" }, icon),
      el("strong", {}, value),
      el("span", {}, label),
    ]);
  }

  function planCard(slot, meal) {
    if (!meal) {
      return el("div", { class: "plan-meal-card" }, [
        el("div", { class: "pmc-slot" }, SLOT_LABELS[slot]),
        el("div", { class: "pmc-body" }, [el("p", {}, "No meal found matching your preferences."), el("button", { class: "btn btn-outline btn-sm", onclick: () => replaceMeal(slot) }, "Choose a Meal")]),
      ]);
    }
    const img = el("img", { src: meal.image, alt: meal.name, loading: "lazy" });
    img.addEventListener("error", () => onImgError(img));
    const saved = store.getSavedMeals().includes(meal.id);
    const saveBtn = el("button", { class: `btn btn-light btn-sm${saved ? " saved" : ""}` }, saved ? "♥ Saved" : "♡ Save");
    saveBtn.addEventListener("click", () => {
      const isSaved = store.toggleSavedMeal(meal.id);
      saveBtn.textContent = isSaved ? "♥ Saved" : "♡ Save";
      toast(isSaved ? "Saved to your meals" : "Removed from saved meals");
    });

    return el("div", { class: "plan-meal-card" }, [
      el("div", { class: "pmc-slot" }, SLOT_LABELS[slot]),
      el("div", { class: "pmc-img" }, [img]),
      el("div", { class: "pmc-body" }, [
        el("h4", {}, meal.name),
        el("div", { class: "mc-macros mt-8" }, [
          macro(meal.calories, "kcal"), macro(`${meal.protein}g`, "protein"), macro(`${meal.carbs}g`, "carbs"), macro(`${meal.fat}g`, "fat"),
        ]),
        el("div", { class: "mc-footer mt-8" }, [el("span", { class: "mc-cost" }, fmtMoney(meal.cost)), el("span", { class: "muted" }, `⏱ ${meal.prepTime + meal.cookTime}m`)]),
        el("div", { class: "pmc-actions" }, [
          el("a", { href: `#/recipe/${meal.id}`, class: "btn btn-primary btn-sm" }, "View Recipe"),
          el("button", { class: "btn btn-outline btn-sm", onclick: () => replaceMeal(slot) }, "Replace"),
          saveBtn,
        ]),
      ]),
    ]);
  }

  function macro(val, label) {
    return el("div", { class: "mc-macro" }, [el("strong", {}, val), el("span", {}, label)]);
  }

  function replaceMeal(slot) {
    const candidates = recommendMeals(profile, { category: slot, limit: 9 });
    const grid = el("div", { class: "grid-3" }, candidates.map((m) => {
      const card = mealCard(m, { showSave: false });
      card.addEventListener("click", () => {
        plan[slot] = m.id;
        store.setDashboardPlan(plan);
        close();
        draw();
        toast(`${SLOT_LABELS[slot]} updated to ${m.name}`);
      });
      return card;
    }));
    const content = el("div", {}, [
      el("h3", {}, `Replace ${SLOT_LABELS[slot]}`),
      el("p", { class: "muted mb-16" }, "Pick a meal that fits your goal, diet and budget."),
      grid.children.length ? grid : el("div", { class: "empty-state" }, "No alternative meals found."),
    ]);
    const close = openModal(content);
  }

  draw();
}
