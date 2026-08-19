import { el } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { openModal } from "../components/modal.js";
import { navigate } from "../utils/router.js";

const FREE_FEATURES = ["Basic recipes", "Basic calorie calculator", "Limited meal recommendations (top 12)", "1 saved recipe list"];
const PRO_FEATURES = [
  "Personalized 7-day meal plans",
  "Unlimited meal recommendations",
  "Advanced nutrition tracking",
  "Auto-generated shopping lists",
  "Progress tracking & charts",
  "Full recipe library access",
  "Budget-based meal planning",
];

export function renderPricing(app) {
  const isPremium = store.isPremium();

  app.appendChild(
    el("div", { class: "container page-head text-center" }, [
      el("div", { class: "eyebrow" }, "Membership"),
      el("h1", {}, "Simple, honest pricing"),
      el("p", { class: "muted", style: "max-width:520px;margin:0 auto;" }, "Start free. Upgrade to Pro anytime for unlimited, budget-aware meal planning."),
    ])
  );

  const section = el("div", { class: "container section" });
  app.appendChild(section);

  section.appendChild(
    el("div", { class: "pricing-grid" }, [
      el("div", { class: "price-card" }, [
        el("h3", {}, "Free"),
        el("div", { class: "price-amt" }, ["$0", el("span", {}, "/month")]),
        el("ul", { class: "price-features" }, FREE_FEATURES.map((f) => el("li", {}, f))),
        el("button", { class: "btn btn-light btn-block mt-24", disabled: true }, "Current Plan"),
      ]),
      el("div", { class: "price-card featured" }, [
        el("div", { class: "pc-badge" }, "MOST POPULAR"),
        el("h3", {}, "Pro"),
        el("div", { class: "price-amt" }, ["$4.99", el("span", {}, "/month")]),
        el("ul", { class: "price-features" }, PRO_FEATURES.map((f) => el("li", {}, f))),
        isPremium
          ? el("button", { class: "btn btn-primary btn-block mt-24", disabled: true }, "✓ You're Pro")
          : el("button", { class: "btn btn-accent btn-block mt-24", onclick: () => openUpgradeModal() }, "Upgrade to Pro"),
      ]),
    ])
  );

  function openUpgradeModal() {
    const content = el("div", {}, [
      el("h3", {}, "Upgrade to EvoWell Pro"),
      el("p", { class: "muted mb-16" }, "This is a demo environment — no real payment is collected. Clicking confirm simply unlocks Pro features locally."),
      el("div", { class: "form-card mb-16", style: "background:var(--color-bg-alt)" }, [
        el("div", { class: "flex-between" }, [el("span", {}, "EvoWell Pro — Monthly"), el("strong", {}, "$4.99")]),
      ]),
      el("button", {
        class: "btn btn-accent btn-block",
        onclick: () => {
          store.setPremium(true);
          toast("Welcome to EvoWell Pro! 🎉");
          close();
          navigate("/dashboard");
        },
      }, "Confirm (Demo Upgrade)"),
    ]);
    const close = openModal(content);
  }

  section.appendChild(
    el("div", { class: "text-center mt-32" }, [
      el("p", { class: "muted" }, "Have an admin account? "),
      el("a", { href: "#/admin", class: "btn btn-ghost btn-sm" }, "Go to Admin Dashboard"),
    ])
  );
}
