import { el } from "../utils/dom.js";

export function renderFooter(region) {
  region.innerHTML = "";
  const footer = el("footer", { class: "site-footer" }, [
    el("div", { class: "container" }, [
      el("div", { class: "footer-grid" }, [
        el("div", { class: "footer-brand" }, [
          el("a", { href: "#/", class: "brand" }, [
            el("img", { src: "assets/logo.svg", alt: "EvoWell logo" }),
            "EvoWell",
          ]),
          el("p", {}, "Personalized meals, calories, recipes and nutrition guidance built around your fitness goals. Created by Enzo."),
          el("div", { class: "social-row" }, [
            el("a", { href: "#/", "aria-label": "Instagram" }, "📷"),
            el("a", { href: "#/", "aria-label": "Twitter" }, "🐦"),
            el("a", { href: "#/", "aria-label": "TikTok" }, "🎵"),
          ]),
        ]),
        el("div", {}, [
          el("h5", {}, "Product"),
          el("ul", {}, [
            el("li", {}, el("a", { href: "#/meals" }, "Meal Database")),
            el("li", {}, el("a", { href: "#/calculator" }, "Calorie Calculator")),
            el("li", {}, el("a", { href: "#/planner" }, "Weekly Planner")),
            el("li", {}, el("a", { href: "#/shopping-list" }, "Shopping List")),
          ]),
        ]),
        el("div", {}, [
          el("h5", {}, "Company"),
          el("ul", {}, [
            el("li", {}, el("a", { href: "#/pricing" }, "Premium")),
            el("li", {}, el("a", { href: "#/onboarding" }, "Get Started")),
            el("li", {}, el("a", { href: "#/progress" }, "Progress Tracking")),
            el("li", {}, el("a", { href: "#/admin" }, "Admin")),
          ]),
        ]),
        el("div", {}, [
          el("h5", {}, "Account"),
          el("ul", {}, [
            el("li", {}, el("a", { href: "#/login" }, "Log In")),
            el("li", {}, el("a", { href: "#/signup" }, "Sign Up")),
            el("li", {}, el("a", { href: "#/profile" }, "My Profile")),
          ]),
        ]),
      ]),
      el("div", { class: "footer-bottom" }, [
        el("span", {}, `© ${new Date().getFullYear()} EvoWell. Built by Enzo. All rights reserved.`),
        el("span", {}, "Train Smarter. Eat Better. Become Better."),
      ]),
    ]),
  ]);
  region.appendChild(footer);
}
