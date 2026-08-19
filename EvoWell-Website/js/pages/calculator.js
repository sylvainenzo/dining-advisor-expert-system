import { el } from "../utils/dom.js";
import { calcTargets, ACTIVITY_MULTIPLIERS, GOAL_INFO } from "../utils/calculations.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { navigate } from "../utils/router.js";

export function renderCalculator(app) {
  const profile = store.getProfile();
  const state = {
    gender: profile?.gender || "male",
    age: profile?.age || 25,
    heightCm: profile?.heightCm || 175,
    weightKg: profile?.weightKg || 70,
    activityLevel: profile?.activityLevel || "moderate",
    goal: profile?.goal || "maintenance",
  };

  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "Calorie & Macro Calculator"));
  wrap.appendChild(el("p", { class: "muted", style: "max-width:600px" }, "Estimate your BMR, TDEE and daily macro targets using the Mifflin-St Jeor formula."));

  const section = el("div", { class: "container section-tight calc-grid" });
  app.appendChild(section);

  const form = el("div", { class: "form-card" });
  const resultCol = el("div", {});
  section.appendChild(form);
  section.appendChild(resultCol);

  function field(labelText, inputEl) {
    return el("div", { class: "field" }, [el("label", {}, labelText), inputEl]);
  }

  const genderSel = el("select", { onchange: (e) => { state.gender = e.target.value; draw(); } }, [
    el("option", { value: "male" }, "Male"),
    el("option", { value: "female" }, "Female"),
  ]);
  genderSel.value = state.gender;

  const ageInput = el("input", { type: "number", value: state.age, oninput: (e) => { state.age = Number(e.target.value) || 0; draw(); } });
  const heightInput = el("input", { type: "number", value: state.heightCm, oninput: (e) => { state.heightCm = Number(e.target.value) || 0; draw(); } });
  const weightInput = el("input", { type: "number", value: state.weightKg, oninput: (e) => { state.weightKg = Number(e.target.value) || 0; draw(); } });

  const activitySel = el(
    "select",
    { onchange: (e) => { state.activityLevel = e.target.value; draw(); } },
    Object.entries(ACTIVITY_MULTIPLIERS).map(([key, v]) => el("option", { value: key }, `${v.label} — ${v.desc}`))
  );
  activitySel.value = state.activityLevel;

  const goalSel = el(
    "select",
    { onchange: (e) => { state.goal = e.target.value; draw(); } },
    Object.entries(GOAL_INFO).map(([key, v]) => el("option", { value: key }, v.label))
  );
  goalSel.value = state.goal;

  form.appendChild(el("h3", {}, "Your Details"));
  form.appendChild(field("Gender", genderSel));
  form.appendChild(field("Age", ageInput));
  form.appendChild(field("Height (cm)", heightInput));
  form.appendChild(field("Weight (kg)", weightInput));
  form.appendChild(field("Activity Level", activitySel));
  form.appendChild(field("Goal", goalSel));

  const saveBtn = el("button", { class: "btn btn-primary btn-block mt-16" }, "Save & Update My Dashboard");
  saveBtn.addEventListener("click", () => {
    const current = store.getProfile();
    if (!current) {
      toast("Create your profile first via Get Started.", "error");
      navigate("/onboarding");
      return;
    }
    store.setProfile({ ...current, ...state });
    toast("Targets updated — check your dashboard!");
    navigate("/dashboard");
  });
  form.appendChild(saveBtn);

  function draw() {
    resultCol.innerHTML = "";
    const valid = state.age > 0 && state.heightCm > 0 && state.weightKg > 0;
    if (!valid) {
      resultCol.appendChild(el("div", { class: "empty-state" }, "Enter your details to see results."));
      return;
    }
    const t = calcTargets(state);
    const card = el("div", { class: "calc-result-card" }, [
      el("h3", {}, "Daily Calorie Target"),
      el("div", { class: "calc-big" }, `${t.calories}`),
      el("span", {}, `kcal/day for ${GOAL_INFO[state.goal].label}`),
      el("div", { class: "calc-macro-grid" }, [
        macroBox(`${t.protein}g`, "Protein"),
        macroBox(`${t.carbs}g`, "Carbs"),
        macroBox(`${t.fat}g`, "Fat"),
      ]),
      el("div", { class: "flex-gap mt-24", style: "border-top:1px solid rgba(247,241,227,.15); padding-top:20px;" }, [
        smallStat("BMR", `${t.bmr} kcal`),
        smallStat("TDEE", `${t.tdee} kcal`),
      ]),
    ]);
    resultCol.appendChild(card);
    resultCol.appendChild(
      el("div", { class: "disclaimer" }, [
        el("span", {}, "⚠️"),
        el("span", {}, "These figures are estimates based on standard formulas (Mifflin-St Jeor) and general activity multipliers. They are not medical advice — consult a healthcare professional or registered dietitian for personalized guidance, especially if you have a medical condition."),
      ])
    );
  }

  function macroBox(val, label) {
    return el("div", {}, [el("strong", {}, val), el("span", {}, label)]);
  }
  function smallStat(label, val) {
    return el("div", { style: "flex:1" }, [el("span", { style: "display:block;opacity:.7;font-size:.78rem;" }, label), el("strong", { style: "font-family:var(--font-display);font-size:1.1rem;" }, val)]);
  }

  draw();
}
