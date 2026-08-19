import { el } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { getAllMeals } from "../utils/recommend.js";
import { toast } from "../utils/toast.js";

const CATEGORY_RULES = [
  { cat: "Protein", keys: ["chicken", "beef", "fish", "egg", "shrimp", "turkey", "salmon", "cod", "tuna", "tilapia", "meat", "tripe", "goat", "pork"] },
  { cat: "Vegetables", keys: ["spinach", "kale", "broccoli", "pepper", "onion", "tomato", "lettuce", "cucumber", "carrot", "celery", "greens", "leaves", "waterleaf", "zucchini", "cauliflower", "green beans", "asparagus", "sukuma"] },
  { cat: "Fruits", keys: ["banana", "berries", "berry", "lemon", "plantain", "avocado", "mango"] },
  { cat: "Carbohydrates", keys: ["rice", "yam", "cocoyam", "potato", "pasta", "bread", "oats", "flour", "quinoa", "tortilla", "fufu", "cornmeal"] },
  { cat: "Dairy", keys: ["yogurt", "milk", "cheese", "parmesan"] },
  { cat: "Spices", keys: ["garlic", "ginger", "thyme", "curry", "paprika", "crayfish", "spice", "cumin", "chili", "herb", "salt", "pepper sauce", "suya", "shito"] },
];
function categorize(name) {
  const n = name.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keys.some((k) => n.includes(k))) return rule.cat;
  }
  return "Other";
}
const ORDER = ["Protein", "Vegetables", "Fruits", "Carbohydrates", "Dairy", "Spices", "Other"];
const ICONS = { Protein: "🍗", Vegetables: "🥬", Fruits: "🍌", Carbohydrates: "🍚", Dairy: "🥛", Spices: "🧂", Other: "🛒" };

function buildShoppingList() {
  const weekPlan = store.getWeekPlan();
  const dashboardPlan = store.getDashboardPlan();
  const meals = getAllMeals();
  const mealIds = new Set();

  Object.values(weekPlan || {}).forEach((day) => Object.values(day || {}).forEach((id) => id && mealIds.add(id)));
  if (dashboardPlan) Object.values(dashboardPlan).forEach((id) => typeof id === "string" && mealIds.add(id));

  const grouped = {};
  mealIds.forEach((id) => {
    const meal = meals.find((m) => m.id === id);
    if (!meal) return;
    meal.ingredients.forEach((ing) => {
      const cat = categorize(ing.name);
      grouped[cat] = grouped[cat] || {};
      const key = ing.name.toLowerCase();
      if (!grouped[cat][key]) grouped[cat][key] = { name: ing.name, qtys: [] };
      grouped[cat][key].qtys.push(ing.qty);
    });
  });
  return grouped;
}

export function renderShoppingList(app) {
  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "Shopping List"));
  wrap.appendChild(el("p", { class: "muted" }, "Automatically generated from your weekly meal plan and today's dashboard plan."));

  const section = el("div", { class: "container section-tight", style: "max-width:760px;" });
  app.appendChild(section);

  function draw() {
    section.innerHTML = "";
    const grouped = buildShoppingList();
    const hasItems = Object.keys(grouped).length > 0;

    if (!hasItems) {
      section.appendChild(
        el("div", { class: "empty-state" }, [
          el("div", { class: "es-icon" }, "🛒"),
          el("h3", {}, "Your shopping list is empty"),
          el("p", {}, "Add meals to your weekly plan or generate today's dashboard plan to build a shopping list."),
          el("a", { href: "#/planner", class: "btn btn-primary" }, "Go to Weekly Planner"),
        ])
      );
      return;
    }

    const checked = store.getShoppingChecked();
    const toolbar = el("div", { class: "flex-between mb-24" }, [
      el("span", { class: "muted" }, `${Object.values(grouped).reduce((n, g) => n + Object.keys(g).length, 0)} items across ${Object.keys(grouped).length} categories`),
      el("button", { class: "btn btn-ghost btn-sm", onclick: () => { store.setShoppingChecked({}); draw(); toast("Checklist reset"); } }, "Reset checklist"),
    ]);
    section.appendChild(toolbar);

    ORDER.filter((cat) => grouped[cat]).forEach((cat) => {
      const items = Object.values(grouped[cat]).sort((a, b) => a.name.localeCompare(b.name));
      const catBlock = el("div", { class: "shop-cat" }, [
        el("h3", {}, [`${ICONS[cat]} ${cat}`, el("span", { class: "tag", style: "margin-left:auto;" }, String(items.length))]),
      ]);
      items.forEach((item) => {
        const key = item.name.toLowerCase();
        const isChecked = !!checked[key];
        const row = el("div", { class: `shop-item${isChecked ? " checked" : ""}` }, [
          el("input", {
            type: "checkbox", checked: isChecked ? "checked" : false,
            onchange: (e) => {
              const c = store.getShoppingChecked();
              c[key] = e.target.checked;
              store.setShoppingChecked(c);
              row.classList.toggle("checked", e.target.checked);
            },
          }),
          el("span", { class: "si-name" }, item.name),
          el("span", { class: "si-qty" }, item.qtys.join(" + ")),
        ]);
        catBlock.appendChild(row);
      });
      section.appendChild(catBlock);
    });
  }

  draw();
}
