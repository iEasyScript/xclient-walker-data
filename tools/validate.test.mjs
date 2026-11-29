// A few checks that the rules load and catch what they should. Run: node --test tools/validate.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { checkFile, checkLine, WALKER_HEADERS } from "./rules.mjs";

const DOOR = "3238 3194 0\t3171 5726 0\tEnter;Death's Domain;38426\t\t\t\t\t\t\t\t2";

test("a good door line passes", () => {
  assert.equal(checkLine("transports", DOOR).ok, true);
});

test("requirements are checked against the walker's names", () => {
  const withReqs = (skills, quests) => `3238 3194 0\t3171 5726 0\tEnter;Door;1\t${skills}\t\t\t${quests}`;
  assert.equal(checkLine("transports", withReqs("70 Agility", "Lost City")).ok, true);
  assert.equal(checkLine("transports", withReqs("70 Agilty", "")).ok, false);
  assert.equal(checkLine("transports", withReqs("", "Lost Town")).ok, false);
});

test("a teleport needs its Wilderness level", () => {
  const ring = "2440 3090 0\t\t2552\t\t\t\t\t\t20\t4\tRing of dueling: Castle Wars";
  assert.equal(checkLine("teleportation_items", ring).ok, true);
  assert.equal(checkLine("teleportation_items", ring.replace("\t20\t", "\t\t")).ok, false);
});

test("duplicates and conflicts in a file are found", () => {
  const moved = DOOR.replace("3171 5726 0", "3172 5726 0");
  const r = checkFile("transports", [WALKER_HEADERS.transports, DOOR, DOOR, moved].join("\n"));
  assert.equal(r.lines.length, 1);
  assert.equal(r.issues.length, 2);
});

test("characters that end a line for the client, and numbers with leading zeros, are refused", () => {
  for (const ch of ["\u0085", "\u2028", "\u2029"]) {
    assert.equal(checkLine("transports", DOOR + "\tYes" + ch + "x").ok, false);
  }
  assert.equal(checkLine("transports", DOOR.replace("3238", "03238")).ok, false);
  assert.equal(checkLine("transports", DOOR.replace("38426", "038426")).ok, false);
});

test("fairy rings: a ring's tile, or a destination with a code the walker can dial", () => {
  assert.equal(checkLine("fairy_rings", "2996 3114 0\t\t\t\t\t\t5").ok, true);
  assert.equal(checkLine("fairy_rings", "\t2996 3114 0\t\t\t\t\t5\tAIQ").ok, true);
  assert.equal(checkLine("fairy_rings", "\t2996 3114 0\t\t\t\t\t5\tAIZ").ok, false);
  assert.equal(checkLine("fairy_rings", "\t2996 3114 0\t\t\t\t\t5").ok, false);
  assert.equal(checkLine("fairy_rings", "2996 3114 0\t2997 3114 0\t\t\t\t\t5\tAIQ").ok, false);
});

test("network stops need the option to pick, and no fare", () => {
  assert.equal(checkLine("spirit_trees", "\t3185 3508 0\t\t\tTree Gnome Village\t\t2\t4: Grand Exchange").ok, true);
  assert.equal(checkLine("spirit_trees", "\t3185 3508 0\t\t\tTree Gnome Village\t\t2").ok, false);
  assert.equal(checkLine("minecarts", "\t1670 3833 0\t\t\t20 Coins\t\t5\t1: Arceuus").ok, false);
});

test("a boarding row that ends at its Origin is refused", () => {
  assert.equal(checkLine("fairy_rings", "2412 4434 0").ok, false);
});
