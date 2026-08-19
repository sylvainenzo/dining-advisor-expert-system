import { el, titleCase } from "../utils/dom.js";
import { getAllMeals, filterMeals } from "../utils/recommend.js";
import { CATEGORIES, DIET_TYPES, GOALS, BUDGETS } from "../data/meals.js";
import { mealCard } from "../components/mealCard.js";

export function renderDatabase(app, params, query) {
  const filters = {
    search: query.get("q") || "",
    goal: query.get("goal") || "all",
    mealType: query.get("type") || "all",
    dietType: query.get("diet") || "all",
    budget: query.get("budget") || "all",
    maxCalories: "",
    minProtein: "",
    maxPrepTime: "",
  };

  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "Meal Database"));
  wrap.appendChild(el("p", { class: "muted mb-24" }, "Search and filter 23+ meals by goal, macros, diet, budget and prep time."));

  const section = el("div", { class: "container section-tight" });
  app.appendChild(section);

  const filterBar = el("div", { class: "filter-bar" });
  section.appendChild(filterBar);

  const resultsBar = el("div", { class: "results-bar" });
  const grid = el("div", { class: "grid-4" });
  section.appendChild(resultsBar);
  section.appendChild(grid);

  function selectField(label, options, key, allLabel = "All") {
    const group = el("div", { class: "filter-group" }, [el("label", {}, label)]);
    const sel = el(
      "select",
      {
        onchange: (e) => { filters[key] = e.target.value; update(); },
      },
      [el("option", { value: "all" }, allLabel), ...options.map((o) => el("option", { value: o }, titleCase(o)))]
    );
    sel.value = filters[key];
    group.appendChild(sel);
    return group;
  }

  function numberField(label, key, placeholder) {
    const group = el("div", { class: "filter-group" }, [el("label", {}, label)]);
    const input = el("input", {
      type: "number", placeholder,
      oninput: (e) => { filters[key] = e.target.value; update(); },
    });
    group.appendChild(input);
    return group;
  }

  const searchRow = el("div", { class: "search-row" }, [
    el("div", { class: "search-input-wrap" }, [
      el("span", { class: "si-icon" }, "🔍"),
      (() => {
        const input = el("input", {
          type: "text", placeholder: "Search meals or ingredients (e.g. chicken, rice, salmon)...",
          oninput: (e) => { filters.search = e.target.value; update(); },
        });
        input.value = filters.search;
        return input;
      })(),
    ]),
  ]);
  filterBar.appendChild(searchRow);

  const toggles = el("div", { class: "filter-toggles" }, [
    selectField("Fitness Goal", GOALS, "goal"),
    selectField("Meal Type", CATEGORIES, "mealType"),
    selectField("Diet Type", DIET_TYPES, "dietType"),
    selectField("Budget", BUDGETS, "budget"),
    numberField("Max Calories", "maxCalories", "e.g. 600"),
    numberField("Min Protein (g)", "minProtein", "e.g. 25"),
    numberField("Max Time (min)", "maxPrepTime", "e.g. 30"),
  ]);
  filterBar.appendChild(toggles);

  const clearBtn = el("button", { class: "btn btn-ghost btn-sm mt-16", onclick: () => resetFilters() }, "Clear all filters");
  filterBar.appendChild(clearBtn);

  function resetFilters() {
    Object.assign(filters, { search: "", goal: "all", mealType: "all", dietType: "all", budget: "all", maxCalories: "", minProtein: "", maxPrepTime: "" });
    filterBar.querySelectorAll("select").forEach((s) => (s.value = "all"));
    filterBar.querySelectorAll('input[type=text]').forEach((i) => (i.value = ""));
    filterBar.querySelectorAll('input[type=number]').forEach((i) => (i.value = ""));
    update();
  }

  function update() {
    const meals = getAllMeals();
    const results = filterMeals(meals, filters);
    resultsBar.innerHTML = "";
    resultsBar.appendChild(el("span", { class: "muted" }, `${results.length} meal${results.length !== 1 ? "s" : ""} found`));

    grid.innerHTML = "";
    if (!results.length) {
      grid.classList.remove("grid-4");
      grid.appendChild(
        el("div", { class: "empty-state", style: "grid-column: 1/-1;" }, [
          el("div", { class: "es-icon" }, "🥗"),
          el("h3", {}, "No meals match your filters"),
          el("p", {}, "Try widening your search or clearing a filter."),
        ])
      );
    } else {
      grid.classList.add("grid-4");
      results.forEach((m) => grid.appendChild(mealCard(m)));
    }
  }

  update();
}
