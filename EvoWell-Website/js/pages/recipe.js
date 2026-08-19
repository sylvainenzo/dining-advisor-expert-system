import { el, onImgError, fmtMoney, titleCase } from "../utils/dom.js";
import { getAllMeals } from "../utils/recommend.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { openModal } from "../components/modal.js";
import { mealCard } from "../components/mealCard.js";
import { navigate } from "../utils/router.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function renderRecipe(app, params) {
  const meal = getAllMeals().find((m) => m.id === params.id);

  if (!meal) {
    app.appendChild(
      el("div", { class: "container section text-center" }, [
        el("div", { class: "empty-state" }, [
          el("div", { class: "es-icon" }, "🔎"),
          el("h3", {}, "Recipe not found"),
          el("a", { href: "#/meals", class: "btn btn-primary mt-16" }, "Browse Meal Database"),
        ]),
      ])
    );
    return;
  }

  const wrap = el("div", { class: "container section-tight" });
  app.appendChild(wrap);

  wrap.appendChild(
    el("a", { href: "#/meals", class: "muted", style: "display:inline-block;margin-bottom:20px;font-weight:600;" }, "← Back to Meal Database")
  );

  const img = el("img", { src: meal.image, alt: meal.name, loading: "lazy" });
  img.addEventListener("error", () => onImgError(img));

  let saved = store.getSavedMeals().includes(meal.id);
  const saveBtn = el("button", { class: "btn btn-outline" }, saved ? "♥ Saved" : "♡ Save Recipe");
  saveBtn.addEventListener("click", () => {
    saved = store.toggleSavedMeal(meal.id);
    saveBtn.textContent = saved ? "♥ Saved" : "♡ Save Recipe";
    toast(saved ? "Saved to your recipes" : "Removed from saved recipes");
  });

  const shareBtn = el("button", { class: "btn btn-light" }, "🔗 Share Recipe");
  shareBtn.addEventListener("click", async () => {
    const url = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: meal.name, text: `Check out ${meal.name} on EvoWell`, url }); } catch {}
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      toast("Recipe link copied to clipboard");
    } else {
      toast("Copy this page's URL to share");
    }
  });

  const addPlanBtn = el("button", { class: "btn btn-primary" }, "＋ Add to Meal Plan");
  addPlanBtn.addEventListener("click", () => openAddToPlanModal(meal));

  wrap.appendChild(
    el("div", { class: "recipe-head" }, [
      el("div", { class: "recipe-img" }, [img]),
      el("div", {}, [
        el("div", { class: "flex-gap mb-16" }, [
          el("span", { class: "tag" }, titleCase(meal.category)),
          meal.cuisine !== "International" ? el("span", { class: "tag tag-orange" }, meal.cuisine) : null,
          ...meal.fitnessGoals.map((g) => el("span", { class: "tag-outline tag" }, titleCase(g))),
        ]),
        el("h1", {}, meal.name),
        el("p", {}, `A ${meal.difficulty.toLowerCase()}-difficulty ${meal.category} recipe, ready in about ${meal.prepTime + meal.cookTime} minutes.`),
        el("div", { class: "recipe-stats" }, [
          recStat("🔥", meal.calories, "Calories"),
          recStat("🥩", `${meal.protein}g`, "Protein"),
          recStat("🍞", `${meal.carbs}g`, "Carbs"),
          recStat("🥑", `${meal.fat}g`, "Fat"),
          recStat("⏱", `${meal.prepTime}m / ${meal.cookTime}m`, "Prep / Cook"),
          recStat("💵", fmtMoney(meal.cost), "Est. Cost"),
        ]),
        el("div", { class: "flex-gap mt-24" }, [addPlanBtn, saveBtn, shareBtn]),
      ]),
    ])
  );

  const totalMacroCals = meal.protein * 4 + meal.carbs * 4 + meal.fat * 9;
  wrap.appendChild(
    el("div", { class: "recipe-body" }, [
      el("div", {}, [
        el("h3", {}, "Ingredients"),
        el("ul", { class: "ingredient-list" }, meal.ingredients.map((i) => el("li", {}, [el("span", {}, i.name), el("span", {}, i.qty)]))),
        el("h3", { class: "mt-32" }, "Nutrition Breakdown"),
        el("div", { class: "nutrition-bars" }, [
          nutrientBar("Protein", meal.protein, (meal.protein * 4) / totalMacroCals, "var(--color-forest)"),
          nutrientBar("Carbs", meal.carbs, (meal.carbs * 4) / totalMacroCals, "var(--color-orange)"),
          nutrientBar("Fat", meal.fat, (meal.fat * 9) / totalMacroCals, "var(--color-danger)"),
        ]),
      ]),
      el("div", {}, [
        el("h3", {}, "Step-by-Step Instructions"),
        el("ol", { class: "instruction-list" }, meal.instructions.map((step) => el("li", {}, el("p", { class: "mb-0" }, step)))),
      ]),
    ])
  );

  wrap.appendChild(el("h2", { class: "mt-32 mb-16" }, "You might also like"));
  const related = getAllMeals().filter((m) => m.id !== meal.id && (m.category === meal.category || m.cuisine === meal.cuisine)).slice(0, 4);
  wrap.appendChild(el("div", { class: "grid-4" }, related.map((m) => mealCard(m))));
}

function recStat(icon, val, label) {
  return el("div", { class: "stat-card" }, [el("div", { class: "stat-icon" }, icon), el("strong", {}, val), el("span", {}, label)]);
}
function nutrientBar(label, grams, ratio, color) {
  const pct = Math.round((ratio || 0) * 100);
  return el("div", { class: "nb-row" }, [
    el("span", { class: "nb-label" }, label),
    el("span", { class: "nb-track" }, [el("i", { style: `width:${pct}%; background:${color};` })]),
    el("span", { class: "nb-val" }, `${grams}g`),
  ]);
}

function openAddToPlanModal(meal) {
  const daySelect = el("select", {}, DAYS.map((d) => el("option", { value: d }, d)));
  const content = el("div", {}, [
    el("h3", {}, `Add "${meal.name}" to your week`),
    el("p", { class: "muted mb-16" }, `This will be added as your ${titleCase(meal.category)} for the selected day.`),
    el("div", { class: "field" }, [el("label", {}, "Day of week"), daySelect]),
    el("button", {
      class: "btn btn-primary btn-block mt-16",
      onclick: () => {
        const weekPlan = store.getWeekPlan();
        const day = daySelect.value;
        weekPlan[day] = weekPlan[day] || {};
        weekPlan[day][meal.category] = meal.id;
        store.setWeekPlan(weekPlan);
        toast(`Added to ${day}'s ${titleCase(meal.category)}`);
        close();
      },
    }, "Add to Plan"),
    el("a", { href: "#/planner", class: "btn btn-ghost btn-block mt-8" }, "Go to Weekly Planner"),
  ]);
  const close = openModal(content);
}
