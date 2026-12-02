import assert from "node:assert/strict";
import { test } from "node:test";
import { deleteNutritionPlan, getPlanPatient } from "../src/api/nutritionPlans.js";

const targetId = "000000000000000000000001";
const otherId = "000000000000000000000002";
const patient = { _id: "000000000000000000000003", name: "Test Patient", phone: "15550102030" };

test("only populated customers with a valid ID can be opened from a plan", () => {
  assert.equal(getPlanPatient({ customerId: patient }), patient);
  for (const customerId of [undefined, null, "", "invalid", patient._id, { name: "Orphan" }, { _id: "bad" }]) {
    assert.equal(getPlanPatient({ customerId }), null);
  }
});

test("a confirmed deletion removes just the selected row from the current list", async () => {
  let plans = [{ _id: targetId }, { _id: otherId }];
  let confirmDeletion;
  const api = {
    delete(path) {
      assert.equal(path, `/nutrition-plans/${targetId}`);
      return new Promise(resolve => { confirmDeletion = resolve; });
    }
  };
  const deletion = deleteNutritionPlan(api, targetId, update => { plans = update(plans); });
  assert.equal(plans.length, 2);
  confirmDeletion({ data: { deletedPlanId: targetId } });
  await deletion;
  assert.deepEqual(plans, [{ _id: otherId }]);
});

test("failed or unconfirmed deletes never remove a row", async () => {
  const update = () => assert.fail("The plan list must stay unchanged");
  const failure = new Error("Failed to delete nutrition plan");
  const failedApi = { delete: async () => { throw failure; } };
  await assert.rejects(deleteNutritionPlan(failedApi, targetId, update), failure);

  for (const data of [{ deletedPlanId: otherId }, "<html>Unexpected fallback</html>"]) {
    await assert.rejects(deleteNutritionPlan({ delete: async () => ({ data }) }, targetId, update), {
      message: "The server did not confirm the deletion."
    });
  }
  await assert.rejects(deleteNutritionPlan({}, "bad-id", update), { message: "Invalid nutrition plan ID." });
});
