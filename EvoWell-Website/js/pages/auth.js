import { el, titleCase } from "../utils/dom.js";
import { store } from "../utils/state.js";
import { toast } from "../utils/toast.js";
import { navigate } from "../utils/router.js";
import { GOAL_INFO } from "../utils/calculations.js";

function getUsers() {
  return store.getUsers() || [];
}
function saveUsers(list) {
  store.setUsers(list);
}

function authShell(title, subtitle, formNode, switchNode) {
  const wrap = el("div", { class: "auth-wrap" }, [
    el("div", { class: "text-center mb-24" }, [el("h1", {}, title), el("p", { class: "muted" }, subtitle)]),
    el("div", { class: "form-card" }, [formNode]),
    switchNode,
  ]);
  return wrap;
}

export function renderSignup(app) {
  const nameInput = el("input", { type: "text", placeholder: "Jane Doe" });
  const emailInput = el("input", { type: "email", placeholder: "you@example.com" });
  const passInput = el("input", { type: "password", placeholder: "At least 6 characters" });
  const confirmInput = el("input", { type: "password", placeholder: "Repeat password" });

  const form = el("div", {}, [
    el("div", { class: "field" }, [el("label", {}, "Full Name"), nameInput]),
    el("div", { class: "field" }, [el("label", {}, "Email"), emailInput]),
    el("div", { class: "field" }, [el("label", {}, "Password"), passInput]),
    el("div", { class: "field" }, [el("label", {}, "Confirm Password"), confirmInput]),
    el("button", {
      class: "btn btn-primary btn-block",
      onclick: () => {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        if (!name || !email || !passInput.value) return toast("Please fill in all fields.", "error");
        if (passInput.value.length < 6) return toast("Password must be at least 6 characters.", "error");
        if (passInput.value !== confirmInput.value) return toast("Passwords do not match.", "error");
        const users = getUsers();
        if (users.some((u) => u.email === email)) return toast("An account with this email already exists.", "error");
        const newUser = { name, email, password: passInput.value, joined: new Date().toISOString(), premium: false };
        users.push(newUser);
        saveUsers(users);
        store.setAccount({ name, email });
        toast(`Welcome to EvoWell, ${name.split(" ")[0]}!`);
        navigate(store.getProfile() ? "/dashboard" : "/onboarding");
      },
    }, "Create Account"),
    el("p", { class: "field-hint text-center mt-16" }, "Demo authentication — your info stays in this browser only."),
  ]);

  app.appendChild(
    authShell(
      "Create your account",
      "Save recipes, meal plans and track your progress.",
      form,
      el("p", { class: "auth-switch" }, ["Already have an account? ", el("a", { href: "#/login" }, "Log in")])
    )
  );
}

export function renderLogin(app) {
  const emailInput = el("input", { type: "email", placeholder: "you@example.com" });
  const passInput = el("input", { type: "password", placeholder: "Your password" });

  const form = el("div", {}, [
    el("div", { class: "field" }, [el("label", {}, "Email"), emailInput]),
    el("div", { class: "field" }, [el("label", {}, "Password"), passInput]),
    el("button", {
      class: "btn btn-primary btn-block",
      onclick: () => {
        const email = emailInput.value.trim().toLowerCase();
        const users = getUsers();
        const user = users.find((u) => u.email === email && u.password === passInput.value);
        if (!user) return toast("Invalid email or password.", "error");
        store.setAccount({ name: user.name, email: user.email });
        toast(`Welcome back, ${user.name.split(" ")[0]}!`);
        navigate(store.getProfile() ? "/dashboard" : "/onboarding");
      },
    }, "Log In"),
    el("p", { class: "text-center mt-16" }, el("a", { href: "#/forgot-password", class: "muted" }, "Forgot your password?")),
  ]);

  app.appendChild(
    authShell(
      "Welcome back",
      "Log in to access your dashboard and saved meals.",
      form,
      el("p", { class: "auth-switch" }, ["Don't have an account? ", el("a", { href: "#/signup" }, "Sign up")])
    )
  );
}

export function renderForgotPassword(app) {
  const emailInput = el("input", { type: "email", placeholder: "you@example.com" });
  const confirmMsg = el("p", { class: "field-hint" });

  const form = el("div", {}, [
    el("div", { class: "field" }, [el("label", {}, "Email"), emailInput]),
    el("button", {
      class: "btn btn-primary btn-block",
      onclick: () => {
        if (!emailInput.value.trim()) return toast("Please enter your email.", "error");
        confirmMsg.textContent = `If an account exists for ${emailInput.value.trim()}, a reset link has been sent (demo only — no email is actually sent).`;
        toast("Reset link sent (demo)");
      },
    }, "Send Reset Link"),
    confirmMsg,
  ]);

  app.appendChild(
    authShell(
      "Reset your password",
      "Enter your email and we'll send a reset link.",
      form,
      el("p", { class: "auth-switch" }, ["Remembered it? ", el("a", { href: "#/login" }, "Log in")])
    )
  );
}

export function renderProfile(app) {
  const account = store.getAccount();
  if (!account) {
    app.appendChild(
      el("div", { class: "container section text-center" }, [
        el("div", { class: "empty-state" }, [
          el("div", { class: "es-icon" }, "🔒"),
          el("h3", {}, "You're not logged in"),
          el("p", {}, "Log in or create an account to view your profile."),
          el("div", { class: "flex-gap flex-center" }, [
            el("a", { href: "#/login", class: "btn btn-primary" }, "Log In"),
            el("a", { href: "#/signup", class: "btn btn-outline" }, "Sign Up"),
          ]),
        ]),
      ])
    );
    return;
  }

  const profile = store.getProfile();
  const saved = store.getSavedMeals();
  const isPremium = store.isPremium();

  const wrap = el("div", { class: "container page-head" });
  app.appendChild(wrap);
  wrap.appendChild(el("h1", {}, "My Profile"));

  const section = el("div", { class: "container section-tight" }, [
    el("div", { class: "grid-2" }, [
      el("div", { class: "form-card" }, [
        el("div", { class: "flex-between mb-16" }, [
          el("h3", { class: "mb-0" }, "Account"),
          isPremium ? el("span", { class: "tag tag-orange" }, "PRO") : el("span", { class: "tag" }, "FREE"),
        ]),
        el("p", {}, [el("strong", {}, "Name: "), account.name]),
        el("p", {}, [el("strong", {}, "Email: "), account.email]),
        el("button", {
          class: "btn btn-danger mt-16",
          onclick: () => { store.logout(); toast("Logged out"); navigate("/"); },
        }, "Log Out"),
      ]),
      el("div", { class: "form-card" }, [
        el("h3", {}, "Fitness Profile"),
        profile
          ? el("div", {}, [
              el("p", {}, [el("strong", {}, "Goal: "), GOAL_INFO[profile.goal]?.label || titleCase(profile.goal)]),
              el("p", {}, [el("strong", {}, "Diet: "), titleCase(profile.dietPreference)]),
              el("p", {}, [el("strong", {}, "Activity: "), titleCase(profile.activityLevel)]),
              el("p", {}, [el("strong", {}, "Budget: "), titleCase(profile.budget)]),
              el("a", { href: "#/onboarding", class: "btn btn-outline btn-sm" }, "Update Profile"),
            ])
          : el("div", {}, [el("p", {}, "You haven't completed onboarding yet."), el("a", { href: "#/onboarding", class: "btn btn-primary btn-sm" }, "Start Onboarding")]),
      ]),
    ]),
    el("div", { class: "grid-2 mt-24" }, [
      el("div", { class: "form-card" }, [
        el("h3", {}, `Saved Recipes (${saved.length})`),
        saved.length
          ? el("a", { href: "#/meals", class: "btn btn-light btn-sm" }, "View in Meal Database")
          : el("p", { class: "muted" }, "You haven't saved any recipes yet."),
      ]),
      el("div", { class: "form-card" }, [
        el("h3", {}, "Quick Links"),
        el("div", { class: "flex-gap" }, [
          el("a", { href: "#/planner", class: "btn btn-light btn-sm" }, "Meal Plans"),
          el("a", { href: "#/shopping-list", class: "btn btn-light btn-sm" }, "Shopping List"),
          el("a", { href: "#/progress", class: "btn btn-light btn-sm" }, "Progress"),
          el("a", { href: "#/pricing", class: "btn btn-light btn-sm" }, "Premium"),
        ]),
      ]),
    ]),
  ]);
  app.appendChild(section);
}
