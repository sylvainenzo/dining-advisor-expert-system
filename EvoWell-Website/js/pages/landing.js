import { el, onImgError } from "../utils/dom.js";
import { img, MEALS } from "../data/meals.js";
import { TESTIMONIALS } from "../data/testimonials.js";
import { mealCard } from "../components/mealCard.js";
import { revealOnScroll } from "../utils/dom.js";

const GOALS = [
  { key: "muscle-gain", label: "Muscle Gain", sub: "Build lean mass with a calorie surplus", img: img("1517836357463-d25dfeac3438", 500) },
  { key: "fat-loss", label: "Fat Loss", sub: "Lose fat while preserving muscle", img: img("1571019613454-1cb2f99b2d8b", 500) },
  { key: "maintenance", label: "Maintenance", sub: "Stay consistent at your current weight", img: img("1544367567-0f2fcb009e0b", 500) },
  { key: "general-fitness", label: "General Fitness", sub: "Eat well to support an active lifestyle", img: img("1550345332-09e3ac987658", 500) },
];

const STEPS = [
  { n: 1, title: "Tell us about you", desc: "Age, weight, goal, diet preference, budget and food likes." },
  { n: 2, title: "Get your targets", desc: "We calculate your calories, protein, carbs and fat." },
  { n: 3, title: "Receive meal plans", desc: "Smart recommendations matched to your goal & budget." },
  { n: 4, title: "Cook & track progress", desc: "Follow simple recipes and log your results over time." },
];

function popularMeals() {
  return MEALS.filter((m) => m.tags?.includes("Crowd Favorite") || m.tags?.includes("High Protein") || m.tags?.includes("Traditional")).slice(0, 4)
    .concat(MEALS.slice(0, 4))
    .slice(0, 4);
}

export function renderLanding(app) {
  app.appendChild(
    el("section", { class: "hero" }, [
      el("div", { class: "container hero-grid" }, [
        el("div", {}, [
          el("div", { class: "hero-tag" }, [el("span", { class: "dot" }), "Personalized Nutrition, Built For You"]),
          el("h1", {}, ["EAT SMART. TRAIN HARD. ", el("span", { class: "accent" }, "EVOLVE.")]),
          el("p", { class: "hero-sub" }, "Personalized meals, calories, recipes and nutrition guidance built around your fitness goals."),
          el("div", { class: "hero-cta" }, [
            el("a", { href: "#/onboarding", class: "btn btn-primary btn-lg" }, "Get Started"),
            el("a", { href: "#/meals", class: "btn btn-outline btn-lg" }, "Explore Meals"),
          ]),
          el("div", { class: "hero-stats" }, [
            el("div", {}, [el("strong", {}, "23+"), el("span", {}, "Curated Recipes")]),
            el("div", {}, [el("strong", {}, "100%"), el("span", {}, "Verified Photos")]),
            el("div", {}, [el("strong", {}, "4"), el("span", {}, "Fitness Goals")]),
          ]),
        ]),
        el("div", { class: "hero-visual" }, [
          el("div", { class: "img-main" }, [
            (() => {
              const i = el("img", { src: img("1490645935967-10de6ba17061", 700), alt: "Healthy plated meal" });
              i.addEventListener("error", () => onImgError(i));
              return i;
            })(),
          ]),
          el("div", { class: "floating-card fc-1" }, [
            el("div", { class: "fc-icon" }, "🔥"),
            el("div", {}, [el("strong", {}, "2,340 kcal"), el("span", {}, "Daily target")]),
          ]),
          el("div", { class: "floating-card fc-2" }, [
            el("div", { class: "fc-icon" }, "💪"),
            el("div", {}, [el("strong", {}, "182g Protein"), el("span", {}, "On track today")]),
          ]),
        ]),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section" }, [
      el("div", { class: "container" }, [
        el("div", { class: "section-head center" }, [
          el("div", { class: "eyebrow" }, "Why EvoWell"),
          el("h2", {}, "Everything you need to eat for your goal"),
          el("p", {}, "No more guessing. EvoWell turns your goal, budget and preferences into a concrete daily meal plan."),
        ]),
        el("div", { class: "grid-3" }, [
          el("div", { class: "feature-card reveal" }, [
            el("div", { class: "feature-icon" }, "🎯"),
            el("h3", {}, "Personalized Nutrition"),
            el("p", {}, "Calorie and macro targets calculated from your body, activity level and goal."),
          ]),
          el("div", { class: "feature-card reveal" }, [
            el("div", { class: "feature-icon" }, "🍽️"),
            el("h3", {}, "Smart Meal Recommendations"),
            el("p", {}, "Meals matched to your diet type, budget, allergies and food preferences."),
          ]),
          el("div", { class: "feature-card reveal" }, [
            el("div", { class: "feature-icon" }, "📖"),
            el("h3", {}, "Detailed Recipes"),
            el("p", {}, "Step-by-step instructions, ingredient quantities and full nutrition breakdowns."),
          ]),
        ]),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section section-alt" }, [
      el("div", { class: "container" }, [
        el("div", { class: "results-bar" }, [
          el("div", { class: "section-head mb-0" }, [
            el("div", { class: "eyebrow" }, "Popular This Week"),
            el("h2", {}, "Meals people are loving"),
          ]),
          el("a", { href: "#/meals", class: "btn btn-outline" }, "View All Meals"),
        ]),
        el("div", { class: "grid-4" }, popularMeals().map((m) => mealCard(m))),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section" }, [
      el("div", { class: "container" }, [
        el("div", { class: "section-head center" }, [
          el("div", { class: "eyebrow" }, "Fitness Goals"),
          el("h2", {}, "Whatever your goal, we've got a plan"),
        ]),
        el(
          "div",
          { class: "grid-4" },
          GOALS.map((g) =>
            el("a", { href: `#/onboarding?goal=${g.key}`, class: "goal-card reveal" }, [
              (() => {
                const i = el("img", { src: g.img, alt: g.label });
                i.addEventListener("error", () => onImgError(i));
                return i;
              })(),
              el("div", { class: "goal-label" }, [g.label, el("span", {}, g.sub)]),
            ])
          )
        ),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section section-alt" }, [
      el("div", { class: "container" }, [
        el("div", { class: "section-head center" }, [
          el("div", { class: "eyebrow" }, "How It Works"),
          el("h2", {}, "From sign-up to your first meal, in minutes"),
        ]),
        el(
          "div",
          { class: "steps" },
          STEPS.map((s) =>
            el("div", { class: "step-card reveal" }, [
              el("div", { class: "step-num" }, String(s.n)),
              el("h4", {}, s.title),
              el("p", {}, s.desc),
            ])
          )
        ),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section" }, [
      el("div", { class: "container" }, [
        el("div", { class: "section-head center" }, [
          el("div", { class: "eyebrow" }, "Testimonials"),
          el("h2", {}, "Real people, real results"),
        ]),
        el(
          "div",
          { class: "grid-3" },
          TESTIMONIALS.slice(0, 3).map((t) =>
            el("div", { class: "testimonial-card reveal" }, [
              el("div", { class: "testimonial-stars" }, "★★★★★"),
              el("p", {}, `"${t.quote}"`),
              el("div", { class: "testimonial-person" }, [
                (() => {
                  const i = el("img", { src: t.avatar, alt: t.name });
                  i.addEventListener("error", () => onImgError(i));
                  return i;
                })(),
                el("div", {}, [el("strong", {}, t.name), el("span", {}, t.role)]),
              ]),
            ])
          )
        ),
      ]),
    ])
  );

  app.appendChild(
    el("section", { class: "section" }, [
      el("div", { class: "container" }, [
        el("div", { class: "cta-band" }, [
          el("div", {}, [
            el("h2", {}, "Ready to evolve?"),
            el("p", {}, "Take the 2-minute questionnaire and get your personalized nutrition plan today."),
          ]),
          el("a", { href: "#/onboarding", class: "btn btn-accent btn-lg" }, "Get Started Free"),
        ]),
      ]),
    ])
  );

  revealOnScroll(app);
}
