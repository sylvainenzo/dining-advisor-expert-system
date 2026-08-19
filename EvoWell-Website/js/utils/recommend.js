import { MEALS } from "../data/meals.js";
import { store } from "./state.js";

// Merge base meals with admin-added/edited meals (admin entries override base
// meals sharing the same id), minus admin-deleted ones.
export function getAllMeals() {
  const admin = store.getAdminMeals();
  const deleted = new Set(store.getDeletedMealIds());
  const map = new Map(MEALS.map((m) => [m.id, m]));
  admin.forEach((m) => map.set(m.id, m));
  deleted.forEach((id) => map.delete(id));
  return Array.from(map.values());
}

function textContains(meal, term) {
  const t = term.toLowerCase();
  return (
    meal.name.toLowerCase().includes(t) ||
    meal.ingredients.some((i) => i.name.toLowerCase().includes(t))
  );
}

export function filterMeals(meals, f = {}) {
  return meals.filter((m) => {
    if (f.search && !textContains(m, f.search)) return false;
    if (f.goal && f.goal !== "all" && !m.fitnessGoals.includes(f.goal)) return false;
    if (f.mealType && f.mealType !== "all" && m.category !== f.mealType) return false;
    if (f.dietType && f.dietType !== "all" && !m.dietType.includes(f.dietType)) return false;
    if (f.budget && f.budget !== "all" && m.budget !== f.budget) return false;
    if (f.cuisine && f.cuisine !== "all" && m.cuisine !== f.cuisine) return false;
    if (f.maxCalories && m.calories > Number(f.maxCalories)) return false;
    if (f.minProtein && m.protein < Number(f.minProtein)) return false;
    if (f.maxPrepTime && m.prepTime + m.cookTime > Number(f.maxPrepTime)) return false;
    return true;
  });
}

function hasBlockedFood(meal, terms = []) {
  if (!terms.length) return false;
  const hay = (meal.name + " " + meal.ingredients.map((i) => i.name).join(" ")).toLowerCase();
  return terms.some((term) => term && hay.includes(term.toLowerCase()));
}

function likeScore(meal, likes = []) {
  if (!likes.length) return 0;
  const hay = (meal.name + " " + meal.ingredients.map((i) => i.name).join(" ")).toLowerCase();
  return likes.reduce((acc, term) => acc + (term && hay.includes(term.toLowerCase()) ? 1 : 0), 0);
}

const BUDGET_RANK = { low: 0, medium: 1, high: 2 };

// Score a meal's fit against a user profile — higher is better.
export function scoreMeal(meal, profile) {
  let score = 0;
  if (profile.goal && meal.fitnessGoals.includes(profile.goal)) score += 5;
  if (profile.dietPreference && profile.dietPreference !== "no-preference" && meal.dietType.includes(profile.dietPreference)) score += 4;
  if (profile.budget && BUDGET_RANK[meal.budget] <= BUDGET_RANK[profile.budget]) score += 2;
  score += likeScore(meal, profile.likes) * 2;
  return score;
}

// Filter out meals with allergies/dislikes, then rank by fit-to-profile score.
export function recommendMeals(profile, { category = null, limit = 12 } = {}) {
  const excluded = [...(profile.allergies || []), ...(profile.dislikes || [])];
  let pool = getAllMeals().filter((m) => !hasBlockedFood(m, excluded));
  if (category) pool = pool.filter((m) => m.category === category);
  return pool
    .map((m) => ({ meal: m, score: scoreMeal(m, profile) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.meal);
}

// Build one day's plan (breakfast/lunch/snack/dinner) that best fits the user's
// calorie & macro targets while respecting goal/diet/budget/allergies.
export function recommendDailyPlan(profile, targets) {
  const slots = ["breakfast", "lunch", "snack", "dinner"];
  const slotShare = { breakfast: 0.25, lunch: 0.32, snack: 0.13, dinner: 0.3 };
  const plan = {};
  for (const slot of slots) {
    const candidates = recommendMeals(profile, { category: slot, limit: 20 });
    const targetCal = targets.calories * slotShare[slot];
    const best = candidates
      .map((m) => ({ meal: m, diff: Math.abs(m.calories - targetCal), score: scoreMeal(m, profile) }))
      .sort((a, b) => a.diff - b.diff || b.score - a.score)[0];
    plan[slot] = best ? best.meal.id : candidates[0]?.id || null;
  }
  return plan;
}

export function planTotals(planObj) {
  const meals = getAllMeals();
  let calories = 0, protein = 0, carbs = 0, fat = 0, cost = 0;
  Object.values(planObj || {}).forEach((id) => {
    const m = meals.find((x) => x.id === id);
    if (!m) return;
    calories += m.calories; protein += m.protein; carbs += m.carbs; fat += m.fat; cost += m.cost;
  });
  return { calories, protein, carbs, fat, cost };
}
