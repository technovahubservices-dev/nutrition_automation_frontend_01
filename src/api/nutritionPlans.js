function isObjectId(value) {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

export function getPlanPatient(plan) {
  const patient = plan.customerId;
  return isObjectId(patient?._id) ? patient : null;
}

export async function deleteNutritionPlan(api, planId, setPlans) {
  if (!isObjectId(planId)) {
    throw new Error("Invalid nutrition plan ID.");
  }

  const { data } = await api.delete(`/nutrition-plans/${planId}`);
  if (data?.deletedPlanId !== planId) {
    throw new Error("The server did not confirm the deletion.");
  }

  setPlans(plans => plans.filter(plan => plan._id !== planId));
}
