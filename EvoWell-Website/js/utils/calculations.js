// Nutrition math — Mifflin-St Jeor BMR, activity-scaled TDEE, goal-adjusted calories & macros.
// Estimates only — not medical advice.

export const ACTIVITY_MULTIPLIERS = {
  sedentary: { value: 1.2, label: "Sedentary", desc: "Little or no exercise" },
  light: { value: 1.375, label: "Lightly Active", desc: "Light exercise 1–3 days/week" },
  moderate: { value: 1.55, label: "Moderately Active", desc: "Moderate exercise 3–5 days/week" },
  active: { value: 1.725, label: "Very Active", desc: "Hard exercise 6–7 days/week" },
};

export const GOAL_INFO = {
  "muscle-gain": { label: "Muscle Gain", calAdjust: 1.15, proteinPerKg: 2.0, desc: "Calorie surplus (+15%) with high protein to build lean mass." },
  "fat-loss": { label: "Fat Loss", calAdjust: 0.8, proteinPerKg: 2.2, desc: "Calorie deficit (-20%) while protecting muscle mass." },
  maintenance: { label: "Maintenance", calAdjust: 1.0, proteinPerKg: 1.6, desc: "Calories at maintenance to sustain current weight." },
  "general-fitness": { label: "General Fitness", calAdjust: 1.03, proteinPerKg: 1.8, desc: "Slightly above maintenance to support active training." },
};

export function calcBMR({ gender, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === "female" ? base - 161 : base + 5);
}

export function calcTDEE(bmr, activityLevel) {
  const mult = ACTIVITY_MULTIPLIERS[activityLevel]?.value || 1.2;
  return Math.round(bmr * mult);
}

export function calcTargets({ gender, weightKg, heightCm, age, activityLevel, goal }) {
  const bmr = calcBMR({ gender, weightKg, heightCm, age });
  const tdee = calcTDEE(bmr, activityLevel);
  const info = GOAL_INFO[goal] || GOAL_INFO.maintenance;
  const calories = Math.round(tdee * info.calAdjust);

  const protein = Math.round(info.proteinPerKg * weightKg);
  const fat = Math.round((calories * 0.25) / 9);
  const proteinCals = protein * 4;
  const fatCals = fat * 9;
  const carbs = Math.max(0, Math.round((calories - proteinCals - fatCals) / 4));

  return { bmr, tdee, calories, protein, carbs, fat };
}

export function lbsToKg(lbs) {
  return lbs * 0.453592;
}
export function kgToLbs(kg) {
  return kg / 0.453592;
}
export function ftInToCm(ft, inches) {
  return (ft * 12 + inches) * 2.54;
}
export function cmToFtIn(cm) {
  const totalIn = cm / 2.54;
  const ft = Math.floor(totalIn / 12);
  const inches = Math.round(totalIn % 12);
  return { ft, inches };
}
