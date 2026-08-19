import { el, titleCase } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { getAllMeals, recommendMeals, recommendDailyPlan, planTotals } from "../utils/recommend.js";
import { calcTargets } from "../utils/calculations.js";
import { openModal } from "../components/modal.js";
import { mealCard } from "../components/mealCard.js";
import { toast } from "../utils/toast.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SLOTS = ["breakfast", "lunch", "snack", "dinner"];
const SLOT_LABELS = { breakfast: "Breakfast", lunch: "Lunch", snack: "Snack", dinner: "Dinner" };

export function renderPlanner(app) {
  const profile = store.getProfile();
  let weekPlan = store.getWeekPlan();

  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "Weekly Meal Plan"));
  wrap.appendChild(el("p", { class: "muted" }, "Plan your 7 days. Click any slot to choose a recipe — totals update automatically."));

  const section = el("div", { class: "container section-tight" });
  app.appendChild(section);

  const toolbar = el("div", { class: "flex-gap mb-24" }, [
    el("button", { class: "btn btn-primary", onclick: () => generateWeek() }, "✨ Auto-Generate Full Week"),
    el("button", { class: "btn btn-outline", onclick: () => clearWeek() }, "Clear Week"),
    el("a", { href: "#/shopping-list", class: "btn btn-light" }, "🛒 View Shopping List"),
  ]);
  section.appendChild(toolbar);

  const grid = el("div", { class: "week-grid" });
  section.appendChild(grid);

  function generateWeek() {
    if (!profile) {
      toast("Complete onboarding first to auto-generate a plan.", "error");
      return;
    }
    const targets = calcTargets({
      gender: profile.gender, weightKg: profile.weightKg, heightCm: profile.heightCm,
      age: profile.age, activityLevel: profile.activityLevel, goal: profile.goal,
    });
    DAYS.forEach((day) => {
      weekPlan[day] = recommendDailyPlan(profile, targets);
    });
    store.setWeekPlan(weekPlan);
    draw();
    toast("Generated a full 7-day plan based on your profile");
  }

  function clearWeek() {
    weekPlan = {};
    store.setWeekPlan(weekPlan);
    draw();
    toast("Weekly plan cleared");
  }

  function pickMeal(day, slot) {
    const candidates = profile ? recommendMeals(profile, { category: slot, limit: 9 }) : getAllMeals().filter((m) => m.category === slot).slice(0, 9);
    const gridEl = el("div", { class: "grid-3" }, candidates.map((m) => {
      const card = mealCard(m, { showSave: false });
      card.addEventListener("click", () => {
        weekPlan[day] = weekPlan[day] || {};
        weekPlan[day][slot] = m.id;
        store.setWeekPlan(weekPlan);
        close();
        draw();
        toast(`${day} ${SLOT_LABELS[slot]} set to ${m.name}`);
      });
      return card;
    }));
    const content = el("div", {}, [
      el("h3", {}, `${day} — ${SLOT_LABELS[slot]}`),
      el("p", { class: "muted mb-16" }, "Choose a meal for this slot."),
      candidates.length ? gridEl : el("div", { class: "empty-state" }, "No meals match — try adjusting your profile preferences."),
    ]);
    const close = openModal(content);
  }

  function draw() {
    grid.innerHTML = "";
    const meals = getAllMeals();
    DAYS.forEach((day) => {
      const dayPlan = weekPlan[day] || {};
      const totals = planTotals(dayPlan);
      const col = el("div", { class: "day-col" }, [el("h4", {}, day)]);
      SLOTS.forEach((slot) => {
        const meal = meals.find((m) => m.id === dayPlan[slot]);
        const slotEl = el("div", { class: "day-slot", onclick: () => pickMeal(day, slot) }, [
          el("div", { class: "ds-type" }, SLOT_LABELS[slot]),
          meal
            ? el("div", {}, [el("div", { class: "ds-name" }, meal.name), el("div", { class: "ds-cal" }, `${meal.calories} kcal`)])
            : el("div", { class: "ds-cal" }, "+ Add meal"),
        ]);
        col.appendChild(slotEl);
      });
      col.appendChild(
        el("div", { class: "day-total" }, [
          "Total: ", el("strong", {}, `${totals.calories} kcal`), ` · ${totals.protein}g P · ${totals.carbs}g C · ${totals.fat}g F`,
        ])
      );
      grid.appendChild(col);
    });
  }

  draw();
}
