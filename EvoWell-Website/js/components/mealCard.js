import { el, titleCase, fmtMoney, onImgError } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { navigate } from "../utils/router.js";

export function mealCard(meal, { showSave = true } = {}) {
  const saved = store.getSavedMeals().includes(meal.id);
  const img = el("img", { src: meal.image, alt: meal.name, loading: "lazy" });
  img.addEventListener("error", () => onImgError(img));

  const saveBtn = el(
    "button",
    {
      class: `mc-save${saved ? " saved" : ""}`,
      "aria-label": "Save meal",
      onclick: (e) => {
        e.stopPropagation();
        const isSaved = store.toggleSavedMeal(meal.id);
        saveBtn.classList.toggle("saved", isSaved);
        toast(isSaved ? "Saved to your meals" : "Removed from saved meals");
      },
    },
    saved ? "♥" : "♡"
  );

  const card = el("div", { class: "meal-card", role: "button", tabindex: "0" }, [
    el("div", { class: "mc-img" }, [
      img,
      el("div", { class: "mc-badges" }, [
        el("span", { class: "tag" }, titleCase(meal.category)),
        meal.cuisine !== "International" ? el("span", { class: "tag tag-orange" }, meal.cuisine) : null,
      ]),
      showSave ? saveBtn : null,
    ]),
    el("div", { class: "mc-body" }, [
      el("h4", {}, meal.name),
      el("div", { class: "mc-meta" }, [
        el("span", {}, `⏱ ${meal.prepTime + meal.cookTime} min`),
        el("span", {}, `📊 ${meal.difficulty}`),
        el("span", {}, `🎯 ${titleCase(meal.fitnessGoals[0])}`),
      ]),
      el("div", { class: "mc-macros" }, [
        el("div", { class: "mc-macro" }, [el("strong", {}, meal.calories), el("span", {}, "kcal")]),
        el("div", { class: "mc-macro" }, [el("strong", {}, `${meal.protein}g`), el("span", {}, "protein")]),
        el("div", { class: "mc-macro" }, [el("strong", {}, `${meal.carbs}g`), el("span", {}, "carbs")]),
        el("div", { class: "mc-macro" }, [el("strong", {}, `${meal.fat}g`), el("span", {}, "fat")]),
      ]),
      el("div", { class: "mc-footer" }, [
        el("span", { class: "mc-cost" }, fmtMoney(meal.cost)),
        el("a", { href: `#/recipe/${meal.id}`, class: "btn btn-light btn-sm" }, "View Recipe"),
      ]),
    ]),
  ]);

  card.addEventListener("click", (e) => {
    if (e.target.closest("a") || e.target.closest("button")) return;
    navigate(`/recipe/${meal.id}`);
  });
  card.addEventListener("keypress", (e) => {
    if (e.key === "Enter") navigate(`/recipe/${meal.id}`);
  });

  return card;
}
