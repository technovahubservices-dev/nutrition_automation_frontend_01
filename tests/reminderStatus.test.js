import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getReminderStatusLabel,
  isSuccessfulReminder
} from "../src/reminderStatus.js";

test("reminder history and dashboard use labels for all five statuses", () => {
  const statuses = ["pending", "sent", "delivered", "read", "failed"];
  assert.deepEqual(statuses.map(getReminderStatusLabel), [
    "Pending", "Sent", "Delivered", "Read", "Failed"
  ]);
  assert.equal(getReminderStatusLabel("unexpected"), "Unknown");
});

test("dashboard keeps delivered and read reminders in its successful send count", () => {
  const statuses = ["pending", "sent", "delivered", "read", "failed"];
  assert.deepEqual(statuses.filter(isSuccessfulReminder), ["sent", "delivered", "read"]);
});
