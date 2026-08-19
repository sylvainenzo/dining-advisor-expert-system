// Lightweight localStorage-backed state store for EvoWell (mock backend).
const PREFIX = "evowell_";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export const store = {
  getProfile: () => read("profile", null),
  setProfile: (p) => write("profile", p),

  getAccount: () => read("account", null),
  setAccount: (a) => write("account", a),
  logout: () => write("account", null),

  getSavedMeals: () => read("savedMeals", []),
  toggleSavedMeal: (id) => {
    const list = read("savedMeals", []);
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(id);
    write("savedMeals", list);
    return list.includes(id);
  },

  getDashboardPlan: () => read("dashboardPlan", null),
  setDashboardPlan: (plan) => write("dashboardPlan", plan),

  getWeekPlan: () => read("weekPlan", {}),
  setWeekPlan: (plan) => write("weekPlan", plan),

  getShoppingChecked: () => read("shoppingChecked", {}),
  setShoppingChecked: (obj) => write("shoppingChecked", obj),

  getProgress: () => read("progress", []),
  addProgressEntry: (entry) => {
    const list = read("progress", []);
    list.push(entry);
    list.sort((a, b) => new Date(a.date) - new Date(b.date));
    write("progress", list);
    return list;
  },

  isPremium: () => read("premium", false),
  setPremium: (v) => write("premium", v),

  getAdminMeals: () => read("adminMeals", []),
  setAdminMeals: (arr) => write("adminMeals", arr),

  getDeletedMealIds: () => read("deletedMealIds", []),
  setDeletedMealIds: (arr) => write("deletedMealIds", arr),

  getUsers: () => read("users", null),
  setUsers: (arr) => write("users", arr),

  getRecommendCount: () => read("recommendCount", 0),
  setRecommendCount: (n) => write("recommendCount", n),

  clearAll: () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  },
};
