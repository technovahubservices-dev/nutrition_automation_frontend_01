export const assessmentSections = [
  {
    title: "Personal Information",
    fields: [
      { name: "date", label: "Date", type: "date" },
      { name: "age", label: "Age", type: "number", min: 1, max: 120, step: 1 },
      { name: "gender", label: "Please provide your gender", type: "select", options: ["Male", "Female", "Transgender"] },
      { name: "occupation", label: "Occupation", type: "text" },
      { name: "profession", label: "Profession (Please tick)", type: "select", options: ["Employed", "Business", "At Home", "Retired", "Others"] },
      { name: "professionOther", label: "If others, briefly describe", type: "text", when: (answers) => answers.profession === "Others" },
      { name: "referralSource", label: "Where did you hear about Health Nook", type: "text" },
      { name: "referralName", label: "Incase you have heard about Health Nook through a friend / family member, please share their full name", type: "text", when: (answers) => /friend|family/i.test(answers.referralSource || "") },
      { name: "referralEmail", label: "Email address of the friend / family member", type: "email", when: (answers) => /friend|family/i.test(answers.referralSource || "") },
    ],
  },
  {
    title: "Medical Information",
    fields: [
      { name: "supplements", label: "Supplements / Vitamins", type: "textarea" },
      { name: "currentMedication", label: "Current Medication if any (include Antacids, NSAIDS, Laxatives / Purgatives if any)", type: "textarea" },
      { name: "smokes", label: "Do you smoke?", type: "yesNo" },
      { name: "smokingPerDay", label: "If yes, how many per day?", type: "number", min: 0, max: 200, step: 1, when: (answers) => answers.smokes === true },
      { name: "city", label: "Please enter the name of your city of residence", type: "text" },
      { name: "maritalStatus", label: "Marital Status", type: "select", options: ["Married", "Unmarried"] },
      { name: "kids", label: "If married, do you have kids?", type: "text", when: (answers) => answers.maritalStatus === "Married" },
      { name: "previousHealthProgram", label: "Have you done any health program before?", type: "textarea" },
      { name: "healthConditions", label: "Your Health Conditions", type: "textarea" },
      { name: "familyMedicalHistory", label: "Family Medical History", type: "textarea" },
      { name: "menstrualCycle", label: "Females – Menstrual Cycle", type: "select", options: ["Regular", "Irregular"], when: (answers) => answers.gender === "Female" },
    ],
  },
  {
    title: "Body Measurements",
    fields: [
      { name: "dietaryHabits", label: "Your present dietary habits", type: "textarea" },
      { name: "heightFeet", label: "Your Height – feet", type: "number", min: 0, max: 8, step: 1 },
      { name: "heightInches", label: "Your Height – inches", type: "number", min: 0, max: 11, step: 1 },
      { name: "weightKg", label: "Your Weight (Kgs)", type: "number", min: 0.1, max: 500, step: 0.1 },
      { name: "lowestWeight5YearsKg", label: "Lowest weight in the last 5 years in kilograms", type: "number", min: 0.1, max: 500, step: 0.1 },
    ],
  },
  {
    title: "Digestive Health and Dietary Habits",
    fields: [
      { name: "digestiveHealth", label: "How is your digestive health (Any bloating, flatulence, acidity, constipation, loose stools)?", type: "textarea" },
      { name: "foodAllergies", label: "Food Allergies", type: "yesNo" },
      { name: "foodAllergyDetails", label: "If yes, describe", type: "textarea", when: (answers) => answers.foodAllergies === true },
      { name: "activityLevel", label: "Activity Level", type: "text" },
      { name: "dietRecall", label: "Please fill up your diet recall (Timings are important)", type: "textarea" },
    ],
  },
  {
    title: "Exercise and Consumption Habits",
    fields: [
      { name: "exerciseSchedule", label: "Please outline your exercise schedule and frequency of exercise", type: "textarea" },
      { name: "alcoholIntake", label: "Alcohol intake", type: "yesNo" },
      { name: "alcoholDetails", label: "If yes, mention types/mixers/frequency", type: "textarea", when: (answers) => answers.alcoholIntake === true },
      { name: "aeratedDrinkIntake", label: "Aerated Drink intake", type: "yesNo" },
      { name: "aeratedDrinkDetails", label: "If yes, mention type / frequency", type: "textarea", when: (answers) => answers.aeratedDrinkIntake === true },
      { name: "coffeeTeaIntake", label: "Coffee / Tea intake", type: "yesNo" },
      { name: "coffeeTeaDetails", label: "If yes, mention frequency, with or without milk / sugar", type: "textarea", when: (answers) => answers.coffeeTeaIntake === true },
      { name: "sweetTooth", label: "Do you have a sweet tooth", type: "text" },
      { name: "eatingOutFrequency", label: "How often do you eat outside or indulge in unhealthy meals", type: "textarea" },
    ],
  },
  {
    title: "Lifestyle and Well-being",
    fields: [
      { name: "stressLevels", label: "Stress levels", type: "textarea" },
      { name: "emotionalHealth", label: "Emotional health", type: "textarea" },
      { name: "expressOrInternalize", label: "Do you express emotions or internalize them?", type: "textarea" },
      { name: "emotionalEater", label: "Are you an emotional eater?", type: "text" },
      { name: "lifestyleSchedule", label: "Please share some details about your lifestyle – daily / weekly schedule with approximate timings (include office hours and / or travelling hours, if any)", type: "textarea" },
      { name: "sleepDurationQuality", label: "Sleep duration and sleep quality per night", type: "textarea" },
      { name: "sleepTime", label: "Sleep time", type: "time" },
      { name: "wakeUpTime", label: "Wake up time", type: "time" },
      { name: "waterLitres", label: "Water intake per day – litres", type: "number", min: 0, max: 30, step: 0.1 },
      { name: "waterGlasses", label: "Water intake per day – number of glasses", type: "number", min: 0, max: 100, step: 1 },
      { name: "eatingPace", label: "Do you eat your food – Fast or Slow", type: "text" },
    ],
  },
  {
    title: "Health Goals and Additional Information",
    fields: [
      { name: "additionalDetails", label: "Please feel free to add any more details that you think might help us while making your food plan (Medical reports’ parameters would also help)", type: "textarea" },
      { name: "goal", label: "Your Goal", type: "textarea" },
      { name: "coachingIntensity", label: "Please choose the Intensity of Coaching that you would like your Nutritionist to maintain", type: "text" },
      { name: "deeplyImpactedIncident", label: "Has there been any incident(s) in your life that has impacted you deeply? (Please share details)", type: "textarea" },
    ],
  },
];

const assessmentFields = assessmentSections.flatMap((section) => section.fields);
const booleanFields = assessmentFields.filter((field) => field.type === "yesNo").map((field) => field.name);

export function createHealthAssessment(value = {}) {
  const answers = Object.fromEntries(assessmentFields.map(({ name, type }) => [
    name,
    value[name] == null ? (type === "yesNo" ? null : "") : type === "date" && value[name]
      ? new Date(value[name]).toISOString().slice(0, 10)
      : String(value[name]),
  ]));
  for (const name of booleanFields) {
    answers[name] = typeof value[name] === "boolean" ? value[name] : null;
  }
  return answers;
}

export function hasHealthAssessmentAnswers(answers) {
  return assessmentFields.some(({ name }) => answers[name] !== "" && answers[name] != null);
}

export function updateHealthAssessmentAnswer(answers, name, value) {
  const next = { ...answers, [name]: value };
  const clear = (...keys) => keys.forEach((key) => { next[key] = ""; });

  if (name === "profession" && value !== "Others") clear("professionOther");
  if (name === "referralSource" && !/friend|family/i.test(value || "")) clear("referralName", "referralEmail");
  if (name === "smokes" && value !== true) clear("smokingPerDay");
  if (name === "maritalStatus" && value !== "Married") clear("kids");
  if (name === "gender" && value !== "Female") clear("menstrualCycle");
  if (name === "foodAllergies" && value !== true) clear("foodAllergyDetails");
  if (name === "alcoholIntake" && value !== true) clear("alcoholDetails");
  if (name === "aeratedDrinkIntake" && value !== true) clear("aeratedDrinkDetails");
  if (name === "coffeeTeaIntake" && value !== true) clear("coffeeTeaDetails");
  return next;
}

export function serializeHealthAssessment(answers) {
  const result = {};
  for (const { name, type } of assessmentFields) {
    const value = answers[name];
    if (type === "number") result[name] = value === "" || value == null ? null : Number(value);
    else if (type === "yesNo") result[name] = typeof value === "boolean" ? value : null;
    else if (type === "date") result[name] = value || null;
    else result[name] = value ?? "";
  }
  return result;
}
