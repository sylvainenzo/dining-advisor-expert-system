import { registerRoute, setNotFound, setOnNavigate, initRouter } from "./utils/router.js";

// Prevent the browser from restoring a stale scroll position after reload —
// our router already resets scroll on every navigation.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import { el } from "./utils/dom.js";

import { renderLanding } from "./pages/landing.js";
import { renderOnboarding } from "./pages/onboarding.js";
import { renderDashboard } from "./pages/dashboard.js";
import { renderDatabase } from "./pages/database.js";
import { renderRecipe } from "./pages/recipe.js";
import { renderCalculator } from "./pages/calculator.js";
import { renderShoppingList } from "./pages/shoppingList.js";
import { renderPlanner } from "./pages/planner.js";
import { renderSignup, renderLogin, renderForgotPassword, renderProfile } from "./pages/auth.js";
import { renderProgress } from "./pages/progress.js";
import { renderPricing } from "./pages/pricing.js";
import { renderAdmin } from "./pages/admin.js";

const navbarRegion = document.getElementById("navbar-region");
const footerRegion = document.getElementById("footer-region");
const appEl = document.getElementById("app");

registerRoute("/", renderLanding);
registerRoute("/onboarding", renderOnboarding);
registerRoute("/dashboard", renderDashboard);
registerRoute("/meals", renderDatabase);
registerRoute("/recipe/:id", renderRecipe);
registerRoute("/calculator", renderCalculator);
registerRoute("/shopping-list", renderShoppingList);
registerRoute("/planner", renderPlanner);
registerRoute("/signup", renderSignup);
registerRoute("/login", renderLogin);
registerRoute("/forgot-password", renderForgotPassword);
registerRoute("/profile", renderProfile);
registerRoute("/progress", renderProgress);
registerRoute("/pricing", renderPricing);
registerRoute("/admin", renderAdmin);

setNotFound((app) => {
  app.appendChild(
    el("div", { class: "container section text-center" }, [
      el("div", { class: "empty-state" }, [
        el("div", { class: "es-icon" }, "🧭"),
        el("h3", {}, "Page not found"),
        el("p", {}, "The page you're looking for doesn't exist."),
        el("a", { href: "#/", class: "btn btn-primary" }, "Back to Home"),
      ]),
    ])
  );
});

setOnNavigate(() => {
  renderNavbar(navbarRegion);
  document.getElementById("mobile-nav")?.classList.remove("open");
});

renderNavbar(navbarRegion);
renderFooter(footerRegion);
initRouter(appEl);
