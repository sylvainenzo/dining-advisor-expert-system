import { el } from "../utils/dom.js";
import { currentPath } from "../utils/router.js";
import { store } from "../utils/state.js";

const LINKS = [
  { path: "/", label: "Home" },
  { path: "/meals", label: "Meal Database" },
  { path: "/calculator", label: "Calculator" },
  { path: "/planner", label: "Meal Planner" },
  { path: "/pricing", label: "Pricing" },
];

export function renderNavbar(region) {
  const path = currentPath();
  const account = store.getAccount();

  region.innerHTML = "";
  const nav = el("nav", { class: "navbar" }, [
    el("div", { class: "container" }, [
      el("a", { href: "#/", class: "brand" }, [
        el("img", { src: "assets/logo.svg", alt: "EvoWell logo" }),
        el("div", {}, [
          "EvoWell",
          el("small", {}, "By Enzo"),
        ]),
      ]),
      el(
        "div",
        { class: "nav-links" },
        LINKS.map((l) =>
          el("a", { href: `#${l.path}`, class: path === l.path ? "active" : "" }, l.label)
        )
      ),
      el("div", { class: "nav-actions" }, [
        account
          ? el("a", { href: "#/dashboard", class: "btn btn-outline btn-sm" }, "Dashboard")
          : el("a", { href: "#/login", class: "btn btn-ghost btn-sm" }, "Log In"),
        account
          ? el("a", { href: "#/profile", class: "btn btn-primary btn-sm" }, `👤 ${account.name.split(" ")[0]}`)
          : el("a", { href: "#/onboarding", class: "btn btn-primary btn-sm" }, "Get Started"),
        el("button", {
          class: "nav-toggle",
          "aria-label": "Open menu",
          onclick: () => toggleMobileNav(),
        }, [el("span"), el("span"), el("span")]),
      ]),
    ]),
  ]);
  region.appendChild(nav);

  let mobile = document.getElementById("mobile-nav");
  if (!mobile) {
    mobile = el("div", { id: "mobile-nav", class: "mobile-nav" });
    document.body.appendChild(mobile);
  }
  mobile.innerHTML = "";
  LINKS.forEach((l) =>
    mobile.appendChild(
      el("a", { href: `#${l.path}`, onclick: () => toggleMobileNav(false) }, l.label)
    )
  );
  mobile.appendChild(
    el("a", { href: account ? "#/dashboard" : "#/login", onclick: () => toggleMobileNav(false) }, account ? "Dashboard" : "Log In")
  );
  mobile.appendChild(
    el("a", {
      href: account ? "#/profile" : "#/onboarding",
      class: "btn btn-primary btn-block",
      onclick: () => toggleMobileNav(false),
    }, account ? "My Profile" : "Get Started")
  );
}

function toggleMobileNav(force) {
  const mobile = document.getElementById("mobile-nav");
  if (!mobile) return;
  mobile.classList.toggle("open", force);
}
