import assert from "node:assert/strict";
import test from "node:test";
import { sortByCreatedAtDesc } from "../src/utils/sortByCreatedAt.js";

test("sortByCreatedAtDesc puts newest records first without mutating the source", () => {
  const records = [
    { id: "old", createdAt: "2026-01-01T10:00:00.000Z" },
    { id: "new", createdAt: "2026-03-01T10:00:00.000Z" },
    { id: "middle", createdAt: "2026-02-01T10:00:00.000Z" },
  ];

  assert.deepEqual(sortByCreatedAtDesc(records).map(({ id }) => id), ["new", "middle", "old"]);
  assert.deepEqual(records.map(({ id }) => id), ["old", "new", "middle"]);
});

test("sortByCreatedAtDesc safely places missing and invalid timestamps last", () => {
  const records = [
    { id: "missing" },
    { id: "new", createdAt: "2026-03-01T10:00:00.000Z" },
    { id: "invalid", createdAt: "not-a-date" },
    { id: "old", createdAt: "2026-01-01T10:00:00.000Z" },
  ];

  assert.deepEqual(sortByCreatedAtDesc(records).map(({ id }) => id), ["new", "old", "missing", "invalid"]);
});
