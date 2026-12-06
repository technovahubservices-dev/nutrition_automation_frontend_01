import assert from "node:assert/strict";
import test from "node:test";
import {
  assessmentSections,
  createHealthAssessment,
  hasHealthAssessmentAnswers,
  serializeHealthAssessment,
  updateHealthAssessmentAnswer,
} from "../src/forms/healthAssessment.js";

test("questionnaire uses the seven requested sections and includes all source fields", () => {
  assert.deepEqual(assessmentSections.map(({ title }) => title), [
    "Personal Information",
    "Medical Information",
    "Body Measurements",
    "Digestive Health and Dietary Habits",
    "Exercise and Consumption Habits",
    "Lifestyle and Well-being",
    "Health Goals and Additional Information",
  ]);
  const names = assessmentSections.flatMap(({ fields }) => fields.map(({ name }) => name));
  for (const name of ["date", "age", "gender", "profession", "smokes", "smokingPerDay", "foodAllergies", "dietRecall", "deeplyImpactedIncident"]) {
    assert.ok(names.includes(name), `missing questionnaire answer ${name}`);
  }
});

test("conditional questions appear only for the matching answer", () => {
  const fields = assessmentSections.flatMap(({ fields: sectionFields }) => sectionFields);
  const isVisible = (name, answers) => fields.find((field) => field.name === name).when(answers);
  assert.equal(isVisible("smokingPerDay", { smokes: true }), true);
  assert.equal(isVisible("smokingPerDay", { smokes: false }), false);
  assert.equal(isVisible("referralName", { referralSource: "Friend" }), true);
  assert.equal(isVisible("referralName", { referralSource: "Website" }), false);
  assert.equal(isVisible("professionOther", { profession: "Others" }), true);
  assert.equal(isVisible("foodAllergyDetails", { foodAllergies: true }), true);
  assert.equal(isVisible("alcoholDetails", { alcoholIntake: false }), false);
  assert.equal(isVisible("menstrualCycle", { gender: "Female" }), true);
  assert.equal(isVisible("menstrualCycle", { gender: "Male" }), false);
});

test("changing a conditional answer clears hidden details", () => {
  const initial = createHealthAssessment({
    smokes: true,
    smokingPerDay: 5,
    foodAllergies: true,
    foodAllergyDetails: "Peanuts",
    profession: "Others",
    professionOther: "Consultant",
  });
  const noSmoking = updateHealthAssessmentAnswer(initial, "smokes", false);
  const noAllergy = updateHealthAssessmentAnswer(noSmoking, "foodAllergies", false);
  const employed = updateHealthAssessmentAnswer(noAllergy, "profession", "Employed");
  assert.equal(employed.smokingPerDay, "");
  assert.equal(employed.foodAllergyDetails, "");
  assert.equal(employed.professionOther, "");
});

test("serialization preserves unanswered fields and typed questionnaire values", () => {
  const answers = createHealthAssessment({
    age: 35,
    smokes: false,
    waterLitres: 2.5,
    referralEmail: "DOCTOR@EXAMPLE.COM",
  });
  const payload = serializeHealthAssessment(answers);
  assert.equal(payload.age, 35);
  assert.equal(payload.smokes, false);
  assert.equal(payload.waterLitres, 2.5);
  assert.equal(payload.referralEmail, "DOCTOR@EXAMPLE.COM");
  assert.equal(payload.gender, "");
  assert.equal(payload.smokingPerDay, null);
});

test("a patient may be created without questionnaire answers", () => {
  assert.equal(hasHealthAssessmentAnswers(createHealthAssessment()), false);
  assert.equal(hasHealthAssessmentAnswers(createHealthAssessment({ smokes: false })), true);
});
