import { el, titleCase, fmtMoney, onImgError } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { getAllMeals } from "../utils/recommend.js";
import { CATEGORIES, DIET_TYPES, GOALS, BUDGETS } from "../data/meals.js";
import { openModal } from "../components/modal.js";
import { toast } from "../utils/toast.js";

const SECTIONS = [
  { key: "overview", label: "Overview", icon: "📊" },
  { key: "meals", label: "Meals", icon: "🍽️" },
  { key: "users", label: "Users" , icon: "👥" },
];

function slugify(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36).slice(-4);
}

export function renderAdmin(app, params, query) {
  let active = query.get("tab") || "overview";

  const shell = el("div", { class: "admin-shell" });
  app.appendChild(shell);

  const sidebar = el("div", { class: "admin-sidebar" });
  const main = el("div", { class: "admin-main" });
  shell.appendChild(sidebar);
  shell.appendChild(main);

  function drawSidebar() {
    sidebar.innerHTML = "";
    sidebar.appendChild(el("div", { style: "color:#fff;font-family:var(--font-display);font-weight:800;padding:0 14px 18px;font-size:1.05rem;" }, "Admin Panel"));
    SECTIONS.forEach((s) => {
      sidebar.appendChild(
        el("a", { href: "#", class: active === s.key ? "active" : "", onclick: (e) => { e.preventDefault(); active = s.key; drawSidebar(); drawMain(); } }, `${s.icon} ${s.label}`)
      );
    });
  }

  function drawMain() {
    main.innerHTML = "";
    if (active === "overview") return drawOverview();
    if (active === "meals") return drawMeals();
    if (active === "users") return drawUsers();
  }

  function drawOverview() {
    const meals = getAllMeals();
    const users = store.getUsers() || [];
    const premiumUsers = users.filter((u) => u.premium).length;
    main.appendChild(el("h1", {}, "Overview"));
    main.appendChild(
      el("div", { class: "admin-stat-grid" }, [
        overviewStat("🍽️", meals.length, "Total Meals"),
        overviewStat("🥑", meals.filter((m) => m.dietType.includes("vegetarian") || m.dietType.includes("vegan")).length, "Vegetarian Options"),
        overviewStat("👥", users.length, "Registered Users"),
        overviewStat("💎", premiumUsers, "Pro Subscribers"),
      ])
    );
    main.appendChild(
      el("div", { class: "form-card" }, [
        el("h3", {}, "Welcome, Admin"),
        el("p", {}, "Manage the EvoWell meal library and view registered users from this panel. Created by Enzo."),
      ])
    );
  }

  function overviewStat(icon, value, label) {
    return el("div", { class: "stat-card" }, [el("div", { class: "stat-icon" }, icon), el("strong", {}, value), el("span", {}, label)]);
  }

  function drawUsers() {
    const users = store.getUsers() || [];
    main.appendChild(el("div", { class: "admin-toolbar" }, [el("h1", { class: "mb-0" }, "Users"), el("span", { class: "muted" }, `${users.length} total`)]));
    if (!users.length) {
      main.appendChild(el("div", { class: "empty-state" }, "No users have signed up yet."));
      return;
    }
    main.appendChild(
      el("table", { class: "data-table" }, [
        el("thead", {}, el("tr", {}, [el("th", {}, "Name"), el("th", {}, "Email"), el("th", {}, "Joined"), el("th", {}, "Plan")])),
        el("tbody", {}, users.map((u) => el("tr", {}, [
          el("td", {}, u.name),
          el("td", {}, u.email),
          el("td", {}, new Date(u.joined).toLocaleDateString()),
          el("td", {}, [el("span", { class: `tag${u.premium ? " tag-orange" : ""}` }, u.premium ? "PRO" : "FREE")]),
        ]))),
      ])
    );
  }

  function drawMeals() {
    const meals = getAllMeals();
    main.appendChild(
      el("div", { class: "admin-toolbar" }, [
        el("h1", { class: "mb-0" }, "Meals"),
        el("button", { class: "btn btn-primary", onclick: () => openMealForm() }, "＋ Add Meal"),
      ])
    );
    main.appendChild(
      el("table", { class: "data-table" }, [
        el("thead", {}, el("tr", {}, ["", "Name", "Category", "Cal", "Protein", "Cost", "Budget", ""].map((h) => el("th", {}, h)))),
        el("tbody", {}, meals.map((m) => {
          const img = el("img", { src: m.image, alt: m.name });
          img.addEventListener("error", () => onImgError(img));
          return el("tr", {}, [
            el("td", {}, img),
            el("td", {}, m.name),
            el("td", {}, titleCase(m.category)),
            el("td", {}, `${m.calories}`),
            el("td", {}, `${m.protein}g`),
            el("td", {}, fmtMoney(m.cost)),
            el("td", {}, titleCase(m.budget)),
            el("td", {}, el("div", { class: "table-actions" }, [
              el("button", { onclick: () => openMealForm(m) }, "Edit"),
              el("button", { onclick: () => deleteMeal(m) }, "Delete"),
            ])),
          ]);
        })),
      ])
    );
  }

  function deleteMeal(meal) {
    if (!confirm(`Delete "${meal.name}"? This cannot be undone.`)) return;
    const deleted = store.getDeletedMealIds();
    deleted.push(meal.id);
    store.setDeletedMealIds(deleted);
    const admin = store.getAdminMeals().filter((m) => m.id !== meal.id);
    store.setAdminMeals(admin);
    toast(`Deleted "${meal.name}"`);
    drawMain();
  }

  function openMealForm(existing) {
    const isEdit = !!existing;
    const f = existing
      ? { ...existing, dietType: [...existing.dietType], fitnessGoals: [...existing.fitnessGoals], tags: [...(existing.tags || [])] }
      : { id: "", name: "", image: "", category: "lunch", cuisine: "International", dietType: [], fitnessGoals: [], calories: "", protein: "", carbs: "", fat: "", prepTime: "", cookTime: "", difficulty: "Easy", budget: "low", cost: "", tags: [], ingredients: [], instructions: [] };

    const nameInput = el("input", { type: "text", value: f.name, placeholder: "Meal name" });
    const imageInput = el("input", { type: "text", value: f.image, placeholder: "https://images.unsplash.com/..." });
    const categorySel = selectEl(CATEGORIES, f.category);
    const budgetSel = selectEl(BUDGETS, f.budget);
    const difficultySel = selectEl(["Easy", "Medium", "Hard"], f.difficulty);

    const calInput = numInput(f.calories);
    const proInput = numInput(f.protein);
    const carbInput = numInput(f.carbs);
    const fatInput = numInput(f.fat);
    const prepInput = numInput(f.prepTime);
    const cookInput = numInput(f.cookTime);
    const costInput = el("input", { type: "number", step: "0.1", value: f.cost });
    const tagsInput = el("input", { type: "text", value: (f.tags || []).join(", "), placeholder: "e.g. Budget Friendly, High Protein" });

    const dietChecks = DIET_TYPES.map((d) => checkboxRow(d, f.dietType.includes(d)));
    const goalChecks = GOALS.map((g) => checkboxRow(g, f.fitnessGoals.includes(g)));

    const ingredientsArea = el("textarea", { rows: 5, placeholder: "Rice | 2 cups\nChicken thighs | 4 pieces" }, (f.ingredients || []).map((i) => `${i.name} | ${i.qty}`).join("\n"));
    const instructionsArea = el("textarea", { rows: 6, placeholder: "One instruction step per line" }, (f.instructions || []).join("\n"));

    const content = el("div", {}, [
      el("h3", {}, isEdit ? `Edit "${existing.name}"` : "Add New Meal"),
      fieldRow("Name", nameInput),
      fieldRow("Image URL", imageInput),
      el("div", { class: "field-row" }, [labelField("Category", categorySel), labelField("Budget", budgetSel)]),
      fieldRow("Difficulty", difficultySel),
      el("div", { class: "field-row" }, [labelField("Calories", calInput), labelField("Protein (g)", proInput)]),
      el("div", { class: "field-row" }, [labelField("Carbs (g)", carbInput), labelField("Fat (g)", fatInput)]),
      el("div", { class: "field-row" }, [labelField("Prep Time (min)", prepInput), labelField("Cook Time (min)", cookInput)]),
      fieldRow("Estimated Cost ($)", costInput),
      fieldRow("Tags (comma separated)", tagsInput),
      el("div", { class: "field" }, [el("label", {}, "Diet Types"), el("div", { class: "flex-gap" }, dietChecks.map((c) => c.node))]),
      el("div", { class: "field" }, [el("label", {}, "Fitness Goals"), el("div", { class: "flex-gap" }, goalChecks.map((c) => c.node))]),
      fieldRow("Ingredients (one per line: Name | Quantity)", ingredientsArea),
      fieldRow("Instructions (one step per line)", instructionsArea),
      el("button", {
        class: "btn btn-primary btn-block mt-16",
        onclick: () => {
          if (!nameInput.value.trim()) return toast("Meal name is required.", "error");
          const ingredients = ingredientsArea.value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
            const [name, qty] = l.split("|").map((s) => s.trim());
            return { name: name || l, qty: qty || "" };
          });
          const instructions = instructionsArea.value.split("\n").map((l) => l.trim()).filter(Boolean);
          const meal = {
            id: isEdit ? existing.id : slugify(nameInput.value),
            name: nameInput.value.trim(),
            image: imageInput.value.trim() || "assets/placeholder-meal.svg",
            category: categorySel.value,
            cuisine: "International",
            dietType: dietChecks.filter((c) => c.checkbox.checked).map((c) => c.value),
            fitnessGoals: goalChecks.filter((c) => c.checkbox.checked).map((c) => c.value),
            calories: Number(calInput.value) || 0,
            protein: Number(proInput.value) || 0,
            carbs: Number(carbInput.value) || 0,
            fat: Number(fatInput.value) || 0,
            prepTime: Number(prepInput.value) || 0,
            cookTime: Number(cookInput.value) || 0,
            difficulty: difficultySel.value,
            budget: budgetSel.value,
            cost: Number(costInput.value) || 0,
            tags: tagsInput.value.split(",").map((s) => s.trim()).filter(Boolean),
            ingredients,
            instructions,
          };
          const admin = store.getAdminMeals().filter((m) => m.id !== meal.id);
          admin.push(meal);
          store.setAdminMeals(admin);
          toast(isEdit ? "Meal updated" : "Meal added");
          close();
          drawMain();
        },
      }, isEdit ? "Save Changes" : "Add Meal"),
    ]);
    const close = openModal(content);
  }

  function selectEl(options, value) {
    const sel = el("select", {}, options.map((o) => el("option", { value: o }, titleCase(o))));
    sel.value = value;
    return sel;
  }
  function numInput(value) {
    return el("input", { type: "number", value });
  }
  function fieldRow(label, inputEl) {
    return el("div", { class: "field" }, [el("label", {}, label), inputEl]);
  }
  function labelField(label, inputEl) {
    return el("div", { class: "field" }, [el("label", {}, label), inputEl]);
  }
  function checkboxRow(value, checked) {
    const checkbox = el("input", { type: "checkbox", checked: checked ? "checked" : false });
    const node = el("label", { style: "display:flex;align-items:center;gap:6px;font-weight:500;font-size:.85rem;" }, [checkbox, titleCase(value)]);
    return { node, checkbox, value };
  }

  drawSidebar();
  drawMain();
}
