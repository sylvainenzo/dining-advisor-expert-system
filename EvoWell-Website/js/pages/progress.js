import { el } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { calcTargets, GOAL_INFO } from "../utils/calculations.js";
import { planTotals } from "../utils/recommend.js";

function buildChart(entries) {
  const width = 640, height = 240, pad = 36;
  if (entries.length < 2) {
    return el("div", { class: "empty-state" }, [el("div", { class: "es-icon" }, "📈"), el("p", {}, "Log at least two weight entries to see your trend chart.")]);
  }
  const weights = entries.map((e) => e.weight);
  const min = Math.min(...weights) - 1;
  const max = Math.max(...weights) + 1;
  const xStep = (width - pad * 2) / (entries.length - 1);
  const y = (w) => height - pad - ((w - min) / (max - min || 1)) * (height - pad * 2);
  const points = entries.map((e, i) => [pad + i * xStep, y(e.weight)]);
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const areaD = `${pathD} L${points[points.length - 1][0]},${height - pad} L${points[0][0]},${height - pad} Z`;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.style.overflow = "visible";

  const area = document.createElementNS(svgNS, "path");
  area.setAttribute("d", areaD);
  area.setAttribute("fill", "rgba(31,64,48,0.08)");
  svg.appendChild(area);

  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("d", pathD);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "#1F4030");
  path.setAttribute("stroke-width", "2.5");
  svg.appendChild(path);

  points.forEach((p, i) => {
    const c = document.createElementNS(svgNS, "circle");
    c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", "4");
    c.setAttribute("fill", "#D97A3F");
    svg.appendChild(c);
    const label = document.createElementNS(svgNS, "text");
    label.setAttribute("x", p[0]); label.setAttribute("y", height - 10);
    label.setAttribute("font-size", "10"); label.setAttribute("fill", "#6C6455"); label.setAttribute("text-anchor", "middle");
    label.textContent = entries[i].date.slice(5);
    svg.appendChild(label);
  });

  return el("div", { class: "chart-wrap" }, [svg]);
}

export function renderProgress(app) {
  const profile = store.getProfile();
  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "Progress Tracking"));
  wrap.appendChild(el("p", { class: "muted" }, "Log your weight over time and see your trend toward your goal."));

  const section = el("div", { class: "container section-tight" });
  app.appendChild(section);

  const dateInput = el("input", { type: "date", value: new Date().toISOString().slice(0, 10) });
  const weightInput = el("input", { type: "number", step: "0.1", placeholder: "e.g. 69.5" });

  const form = el("div", { class: "form-card mb-24" }, [
    el("h3", {}, "Log Today's Weight"),
    el("div", { class: "field-row" }, [
      el("div", { class: "field" }, [el("label", {}, "Date"), dateInput]),
      el("div", { class: "field" }, [el("label", {}, "Weight (kg)"), weightInput]),
    ]),
    el("button", {
      class: "btn btn-primary",
      onclick: () => {
        const w = Number(weightInput.value);
        if (!w || w < 25 || w > 300) return toast("Enter a valid weight in kg.", "error");
        store.addProgressEntry({ date: dateInput.value, weight: w });
        toast("Weight logged");
        draw();
      },
    }, "Add Entry"),
  ]);
  section.appendChild(form);

  const statsRow = el("div", { class: "stat-grid mb-24" });
  const chartHolder = el("div", { class: "mb-24" });
  const tableHolder = el("div", { class: "form-card" });
  section.appendChild(statsRow);
  section.appendChild(chartHolder);
  section.appendChild(tableHolder);

  function draw() {
    const entries = store.getProgress();
    statsRow.innerHTML = "";
    chartHolder.innerHTML = "";
    tableHolder.innerHTML = "";

    const startWeight = entries[0]?.weight ?? profile?.weightKg ?? 0;
    const currentWeight = entries[entries.length - 1]?.weight ?? profile?.weightKg ?? 0;
    const diff = +(currentWeight - startWeight).toFixed(1);

    let goalMsg = "Log more entries to track your goal progress.";
    if (profile && entries.length > 1) {
      if (profile.goal === "fat-loss") goalMsg = diff < 0 ? `Down ${Math.abs(diff)}kg — great progress toward fat loss!` : diff > 0 ? `Up ${diff}kg — consider reviewing your calorie target.` : "Weight steady.";
      else if (profile.goal === "muscle-gain") goalMsg = diff > 0 ? `Up ${diff}kg — good progress toward your muscle gain goal!` : diff < 0 ? `Down ${Math.abs(diff)}kg — you may need a larger surplus.` : "Weight steady.";
      else goalMsg = Math.abs(diff) <= 1 ? "Weight is stable — right on track for maintenance." : `Changed by ${diff}kg since you started.`;
    }

    statsRow.appendChild(statCard("⚖️", `${currentWeight || "—"}kg`, "Current Weight"));
    statsRow.appendChild(statCard("📉", `${diff > 0 ? "+" : ""}${diff}kg`, "Change Since Start"));
    if (profile) {
      const targets = calcTargets({ gender: profile.gender, weightKg: currentWeight || profile.weightKg, heightCm: profile.heightCm, age: profile.age, activityLevel: profile.activityLevel, goal: profile.goal });
      const planTotal = planTotals(store.getDashboardPlan() || {});
      statsRow.appendChild(statCard("🔥", `${planTotal.calories}/${targets.calories}`, "Calories Today"));
      statsRow.appendChild(statCard("🥩", `${planTotal.protein}g/${targets.protein}g`, "Protein Today"));
    }

    chartHolder.appendChild(buildChart(entries));

    tableHolder.appendChild(el("h3", {}, "Goal Progress"));
    tableHolder.appendChild(el("p", {}, goalMsg));
    if (entries.length) {
      tableHolder.appendChild(
        el("table", { class: "data-table mt-16" }, [
          el("thead", {}, el("tr", {}, [el("th", {}, "Date"), el("th", {}, "Weight (kg)")])),
          el("tbody", {}, entries.slice().reverse().map((e) => el("tr", {}, [el("td", {}, e.date), el("td", {}, e.weight)]))),
        ])
      );
    }
  }

  function statCard(icon, value, label) {
    return el("div", { class: "stat-card" }, [el("div", { class: "stat-icon" }, icon), el("strong", {}, value), el("span", {}, label)]);
  }

  draw();
}
